# backend/app/routers/analytics.py

from fastapi import APIRouter, Depends
from app.database import get_chat_log_collection, get_tasks_collection
from app.security import TokenData, verify_token
from fastapi.security import OAuth2PasswordBearer
from datetime import datetime, timedelta
from pymongo.collection import Collection

router = APIRouter(prefix="/chat", tags=["Analytics"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    from fastapi import HTTPException, status
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"}
    )
    return verify_token(token, credentials_exception)

@router.get("/analytics/user")
async def get_user_analytics(
    current_user: TokenData = Depends(get_current_user),
    chat_logs: Collection = Depends(get_chat_log_collection),
    tasks: Collection = Depends(get_tasks_collection)
):
    user_email = current_user.username
    now = datetime.utcnow()
    last_week = now - timedelta(days=7)

    # Get chat statistics
    total_messages = chat_logs.count_documents({"email": user_email})
    recent_messages = chat_logs.count_documents({
        "email": user_email,
        "timestamp": {"$gte": last_week}
    })

    # Get task statistics
    total_tasks = tasks.count_documents({"email": user_email})
    completed_tasks = tasks.count_documents({
        "email": user_email,
        "status": "completed"
    })
    pending_tasks = tasks.count_documents({
        "email": user_email,
        "status": "pending"
    })

    return {
        "total_messages": total_messages,
        "recent_messages": recent_messages,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks
    }

@router.get("/activities/recent")
async def get_recent_activities(
    limit: int = 5,
    current_user: TokenData = Depends(get_current_user),
    chat_logs: Collection = Depends(get_chat_log_collection),
    tasks: Collection = Depends(get_tasks_collection)
):
    user_email = current_user.username

    # Get recent chat messages
    recent_chats = list(chat_logs.find(
        {"email": user_email}
    ).sort("timestamp", -1).limit(limit))

    # Get recent task updates
    recent_tasks = list(tasks.find(
        {"email": user_email}
    ).sort("created_at", -1).limit(limit))

    activities = []
    for chat in recent_chats:
        activities.append({
            "type": "chat",
            "content": chat["text"],
            "timestamp": chat["timestamp"]
        })

    for task in recent_tasks:
        activities.append({
            "type": "task",
            "content": task["content"],
            "timestamp": task["created_at"]
        })

    # Sort combined activities by timestamp
    activities.sort(key=lambda x: x["timestamp"], reverse=True)
    return activities[:limit]

@router.get("/notifications")
async def get_notifications(
    unread: bool = True,
    current_user: TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    user_email = current_user.username
    now = datetime.utcnow()

    # Get upcoming tasks due in the next 24 hours
    upcoming_tasks = list(tasks.find({
        "email": user_email,
        "status": "pending",
        "due_date_str": {
            "$gte": now.strftime('%Y-%m-%d %H:%M'),
            "$lte": (now + timedelta(days=1)).strftime('%Y-%m-%d %H:%M')
        }
    }))

    notifications = []
    for task in upcoming_tasks:
        notifications.append({
            "type": "task_due",
            "content": f"Task due soon: {task['content']}",
            "due_date": task['due_date_str'],
            "task_id": str(task['_id'])
        })

    return notifications
