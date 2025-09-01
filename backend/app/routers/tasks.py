# backend/app/routers/tasks.py

from fastapi import APIRouter, Depends, status, HTTPException, Query
from fastapi import WebSocket, WebSocketDisconnect
from pymongo.collection import Collection
from bson import ObjectId, errors
from datetime import datetime, timedelta
from typing import List, Optional
import asyncio
import logging
from app import security
from app.database import (
    get_tasks_collection, 
    get_task_templates_collection,
    get_task_analytics_collection,
    get_task_reminders_collection,
    get_task_categories_collection,
    get_task_tags_collection
)
from app.models import (
    TaskCreate, TaskUpdate, TaskResponse, TaskFilter, 
    TaskBulkUpdate, TaskStatistics, TaskPriority, TaskCategory, TaskStatus
)
from fastapi.security import OAuth2PasswordBearer
from app.celery_worker import celery_app

# Configure logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/tasks", tags=["Tasks"])
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    from fastapi import HTTPException
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED, 
        detail="Could not validate credentials", 
        headers={"WWW-Authenticate": "Bearer"}
    )
    return security.verify_token(token, credentials_exception)

# --- Improved WebSocket connection manager for task updates ---
class TaskWSManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []
        self._lock = asyncio.Lock()

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        async with self._lock:
            self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total connections: {len(self.active_connections)}")

    async def disconnect(self, websocket: WebSocket):
        async with self._lock:
            if websocket in self.active_connections:
                self.active_connections.remove(websocket)
        logger.info(f"WebSocket disconnected. Total connections: {len(self.active_connections)}")

    async def broadcast(self, message: dict):
        if not self.active_connections:
            return
            
        dead_connections: list[WebSocket] = []
        async with self._lock:
            connections = self.active_connections.copy()
        
        for connection in connections:
            try:
                await connection.send_json(message)
            except Exception as e:
                logger.warning(f"Failed to send message to WebSocket: {e}")
                dead_connections.append(connection)
        
        # Clean up dead connections
        if dead_connections:
            async with self._lock:
                for dead_conn in dead_connections:
                    if dead_conn in self.active_connections:
                        self.active_connections.remove(dead_conn)
            logger.info(f"Cleaned up {len(dead_connections)} dead WebSocket connections")

task_ws_manager = TaskWSManager()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await task_ws_manager.connect(websocket)
    try:
        while True:
            # Keep connection alive with ping/pong
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        await task_ws_manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        await task_ws_manager.disconnect(websocket)

@router.post("/", response_model=TaskResponse)
async def create_task(
    task_data: TaskCreate,
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Create a new task."""
    try:
        user_email = current_user.username
        
        # Validate due date if provided
        due_date_obj = None
        if task_data.due_date:
            try:
                # Handle different date formats
                if 'T' in task_data.due_date:
                    due_date_obj = datetime.fromisoformat(task_data.due_date.replace('Z', '+00:00'))
                else:
                    # If only date is provided, add time
                    due_date_obj = datetime.fromisoformat(f"{task_data.due_date}T00:00:00")
            except ValueError as e:
                raise HTTPException(status_code=400, detail=f"Invalid due date format: {str(e)}")
        
        # Normalize content
        if not task_data.content or not task_data.content.strip():
            raise HTTPException(status_code=400, detail="Task content is required")
        
        # Create task document
        task_doc = {
            "user_id": user_email,
            "content": task_data.content.strip(),
            "due_date": due_date_obj,
            "priority": task_data.priority,
            "category": task_data.category,
            "description": task_data.description.strip() if task_data.description else None,
            "tags": [tag.strip() for tag in (task_data.tags or []) if tag.strip()],
            "status": TaskStatus.PENDING,
            "estimated_duration": task_data.estimated_duration,
            "reminder_time": task_data.reminder_time,
            "recurring": task_data.recurring or False,
            "recurring_pattern": task_data.recurring_pattern,
            "progress": 0,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Insert task into database
        result = tasks.insert_one(task_doc)
        task_doc["_id"] = result.inserted_id
        
        # Schedule reminder if due date is provided and in the future
        if due_date_obj and due_date_obj > datetime.utcnow():
            delay = (due_date_obj - datetime.utcnow()).total_seconds()
            if delay > 0:
                try:
                    # Schedule Celery task for reminder using .delay()
                    from app.celery_worker import send_reminder_email
                    send_reminder_email.apply_async(
                        args=[user_email, task_data.content.strip()],
                        countdown=int(delay)
                    )
                    logger.info(f"Scheduled reminder for task '{task_data.content}' to {user_email} in {delay} seconds")
                except Exception as e:
                    logger.error(f"Failed to schedule reminder: {e}")
                    # Don't fail task creation if reminder scheduling fails
        
        # Prepare response model
        created_response = TaskResponse(
            id=str(result.inserted_id),
            user_id=user_email,
            content=task_doc["content"],
            due_date=task_doc["due_date"].isoformat() if task_doc["due_date"] else None,
            priority=task_doc["priority"],
            category=task_doc["category"],
            description=task_doc["description"],
            tags=task_doc["tags"],
            status=task_doc["status"],
            estimated_duration=task_doc["estimated_duration"],
            reminder_time=task_doc["reminder_time"],
            recurring=task_doc["recurring"],
            recurring_pattern=task_doc["recurring_pattern"],
            progress=task_doc["progress"],
            created_at=task_doc["created_at"],
            updated_at=task_doc["updated_at"],
            completed_at=None
        )

        # Broadcast created event
        try:
            await task_ws_manager.broadcast({
                "type": "task_created",
                "task_id": created_response.id
            })
        except Exception as e:
            print(f"Failed to broadcast task creation: {e}")
            # Don't fail task creation if broadcasting fails

        return created_response
        
    except HTTPException:
        # Re-raise HTTP exceptions as-is
        raise
    except Exception as e:
        print(f"Unexpected error in create_task: {e}")
        raise HTTPException(status_code=500, detail="Internal server error while creating task")

@router.get("/", response_model=List[TaskResponse])
async def get_tasks(
    status: Optional[TaskStatus] = Query(None),
    priority: Optional[TaskPriority] = Query(None),
    category: Optional[TaskCategory] = Query(None),
    search: Optional[str] = Query(None),
    overdue_only: bool = Query(False),
    completed_only: bool = Query(False),
    limit: int = Query(50, le=100),
    offset: int = Query(0),
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Get tasks with filtering and pagination."""
    user_email = current_user.username
    
    # Build filter query
    filter_query = {"user_id": user_email}
    
    if status:
        filter_query["status"] = status
    if priority:
        filter_query["priority"] = priority
    if category:
        filter_query["category"] = category
    if search:
        filter_query["$or"] = [
            {"content": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"tags": {"$in": [search]}}
        ]
    if overdue_only:
        filter_query["due_date"] = {"$lt": datetime.utcnow()}
        filter_query["status"] = {"$in": [TaskStatus.PENDING, TaskStatus.IN_PROGRESS]}
    if completed_only:
        filter_query["status"] = TaskStatus.COMPLETED
    
    # Get tasks with pagination
    cursor = tasks.find(filter_query).sort("created_at", -1).skip(offset).limit(limit)
    
    task_list = []
    for task in cursor:
        task_list.append(TaskResponse(
            id=str(task["_id"]),
            user_id=task["user_id"],
            content=task["content"],
            due_date=task.get("due_date").isoformat() if task.get("due_date") else None,
            priority=task["priority"],
            category=task["category"],
            description=task.get("description"),
            tags=task.get("tags", []),
            status=task["status"],
            estimated_duration=task.get("estimated_duration"),
            reminder_time=task.get("reminder_time"),
            recurring=task.get("recurring", False),
            recurring_pattern=task.get("recurring_pattern"),
            progress=task.get("progress", 0),
            created_at=task["created_at"],
            updated_at=task["updated_at"],
            completed_at=task.get("completed_at")
        ))
    
    return task_list

@router.get("/{task_id}", response_model=TaskResponse)
async def get_task(
    task_id: str,
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Get a specific task by ID."""
    user_email = current_user.username
    
    try:
        task = tasks.find_one({"_id": ObjectId(task_id), "user_id": user_email})
        if not task:
            raise HTTPException(status_code=404, detail="Task not found")
        
        return TaskResponse(
            id=str(task["_id"]),
            user_id=task["user_id"],
            content=task["content"],
            due_date=task.get("due_date").isoformat() if task.get("due_date") else None,
            priority=task["priority"],
            category=task["category"],
            description=task.get("description"),
            tags=task.get("tags", []),
            status=task["status"],
            estimated_duration=task.get("estimated_duration"),
            reminder_time=task.get("reminder_time"),
            recurring=task.get("recurring", False),
            recurring_pattern=task.get("recurring_pattern"),
            progress=task.get("progress", 0),
            created_at=task["created_at"],
            updated_at=task["updated_at"],
            completed_at=task.get("completed_at")
        )
    except errors.InvalidId:
        raise HTTPException(status_code=400, detail="Invalid task ID")

@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    task_update: TaskUpdate,
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Update a specific task."""
    user_email = current_user.username
    
    # Build update data
    update_data = {"updated_at": datetime.utcnow()}
    
    if task_update.content is not None:
        update_data["content"] = task_update.content
    if task_update.due_date is not None:
        try:
            update_data["due_date"] = datetime.fromisoformat(task_update.due_date.replace('Z', '+00:00'))
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid due date format")
    if task_update.priority is not None:
        update_data["priority"] = task_update.priority
    if task_update.category is not None:
        update_data["category"] = task_update.category
    if task_update.description is not None:
        update_data["description"] = task_update.description
    if task_update.tags is not None:
        update_data["tags"] = task_update.tags
    if task_update.status is not None:
        update_data["status"] = task_update.status
        if task_update.status == TaskStatus.COMPLETED:
            update_data["completed_at"] = datetime.utcnow()
    if task_update.estimated_duration is not None:
        update_data["estimated_duration"] = task_update.estimated_duration
    if task_update.reminder_time is not None:
        update_data["reminder_time"] = task_update.reminder_time
    if task_update.recurring is not None:
        update_data["recurring"] = task_update.recurring
    if task_update.recurring_pattern is not None:
        update_data["recurring_pattern"] = task_update.recurring_pattern
    if task_update.progress is not None:
        update_data["progress"] = max(0, min(100, task_update.progress))
    
    try:
        result = tasks.update_one(
            {"_id": ObjectId(task_id), "user_id": user_email},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Task not found")
        
        # Return updated task
        updated = await get_task(task_id, current_user, tasks)

        # Broadcast updated event
        try:
            await task_ws_manager.broadcast({
                "type": "task_updated",
                "task_id": task_id
            })
        except Exception:
            pass

        return updated
        
    except errors.InvalidId:
        raise HTTPException(status_code=400, detail="Invalid task ID")

@router.delete("/{task_id}")
async def delete_task(
    task_id: str,
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Delete a specific task."""
    user_email = current_user.username
    
    try:
        result = tasks.delete_one({"_id": ObjectId(task_id), "user_id": user_email})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Task not found")
        
        # Broadcast deleted event
        try:
            await task_ws_manager.broadcast({
                "type": "task_deleted",
                "task_id": task_id
            })
        except Exception:
            pass

        return {"status": "success", "message": "Task deleted successfully"}
        
    except errors.InvalidId:
        raise HTTPException(status_code=400, detail="Invalid task ID")

@router.put("/{task_id}/complete")
async def complete_task(
    task_id: str,
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Mark a task as completed."""
    user_email = current_user.username
    
    try:
        result = tasks.update_one(
            {"_id": ObjectId(task_id), "user_id": user_email},
            {
                "$set": {
                    "status": TaskStatus.COMPLETED,
                    "completed_at": datetime.utcnow(),
                    "progress": 100,
                    "updated_at": datetime.utcnow()
                }
            }
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Task not found")
        
        try:
            await task_ws_manager.broadcast({
                "type": "task_completed",
                "task_id": task_id
            })
        except Exception:
            pass

        return {"status": "success", "message": "Task marked as completed"}
        
    except errors.InvalidId:
        raise HTTPException(status_code=400, detail="Invalid task ID")

@router.put("/{task_id}/progress")
async def update_task_progress(
    task_id: str,
    progress: int = Query(..., ge=0, le=100),
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Update task progress (0-100%)."""
    user_email = current_user.username
    
    try:
        update_data = {
            "progress": progress,
            "updated_at": datetime.utcnow()
        }
        
        # Auto-update status based on progress
        if progress == 100:
            update_data["status"] = TaskStatus.COMPLETED
            update_data["completed_at"] = datetime.utcnow()
        elif progress > 0:
            update_data["status"] = TaskStatus.IN_PROGRESS
        
        result = tasks.update_one(
            {"_id": ObjectId(task_id), "user_id": user_email},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Task not found")
        
        try:
            await task_ws_manager.broadcast({
                "type": "task_progress",
                "task_id": task_id,
                "progress": progress
            })
        except Exception:
            pass

        return {"status": "success", "message": f"Task progress updated to {progress}%"}
        
    except errors.InvalidId:
        raise HTTPException(status_code=400, detail="Invalid task ID")

@router.post("/bulk-update")
async def bulk_update_tasks(
    bulk_update: TaskBulkUpdate,
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Bulk update multiple tasks."""
    user_email = current_user.username
    
    # Build update data
    update_data = {"updated_at": datetime.utcnow()}
    
    if bulk_update.updates.status is not None:
        update_data["status"] = bulk_update.updates.status
        if bulk_update.updates.status == TaskStatus.COMPLETED:
            update_data["completed_at"] = datetime.utcnow()
    if bulk_update.updates.priority is not None:
        update_data["priority"] = bulk_update.updates.priority
    if bulk_update.updates.category is not None:
        update_data["category"] = bulk_update.updates.category
    if bulk_update.updates.tags is not None:
        update_data["tags"] = bulk_update.updates.tags
    
    try:
        object_ids = [ObjectId(task_id) for task_id in bulk_update.task_ids]
        result = tasks.update_many(
            {"_id": {"$in": object_ids}, "user_id": user_email},
            {"$set": update_data}
        )
        
        # Broadcast bulk updated event
        try:
            await task_ws_manager.broadcast({
                "type": "tasks_bulk_updated",
                "task_ids": bulk_update.task_ids
            })
        except Exception:
            pass

        return {
            "status": "success", 
            "message": f"Updated {result.modified_count} tasks",
            "modified_count": result.modified_count
        }
        
    except errors.InvalidId:
        raise HTTPException(status_code=400, detail="Invalid task ID in list")

@router.get("/statistics/overview", response_model=TaskStatistics)
async def get_task_statistics(
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Get task statistics for the user."""
    user_email = current_user.username
    
    # Get basic counts
    total_tasks = tasks.count_documents({"user_id": user_email})
    completed_tasks = tasks.count_documents({"user_id": user_email, "status": TaskStatus.COMPLETED})
    pending_tasks = tasks.count_documents({"user_id": user_email, "status": TaskStatus.PENDING})
    overdue_tasks = tasks.count_documents({
        "user_id": user_email,
        "due_date": {"$lt": datetime.utcnow()},
        "status": {"$in": [TaskStatus.PENDING, TaskStatus.IN_PROGRESS]}
    })
    
    # Calculate completion rate
    completion_rate = (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0
    
    # Get tasks by priority
    tasks_by_priority = {}
    for priority in TaskPriority:
        count = tasks.count_documents({"user_id": user_email, "priority": priority})
        tasks_by_priority[priority] = count
    
    # Get tasks by category
    tasks_by_category = {}
    for category in TaskCategory:
        count = tasks.count_documents({"user_id": user_email, "category": category})
        tasks_by_category[category] = count
    
    # Get tasks by status
    tasks_by_status = {}
    for status in TaskStatus:
        count = tasks.count_documents({"user_id": user_email, "status": status})
        tasks_by_status[status] = count
    
    # Calculate average completion time
    completed_tasks_cursor = tasks.find({
        "user_id": user_email,
        "status": TaskStatus.COMPLETED,
        "completed_at": {"$exists": True},
        "created_at": {"$exists": True}
    })
    
    total_completion_time = 0
    completion_count = 0
    
    for task in completed_tasks_cursor:
        if task.get("completed_at") and task.get("created_at"):
            completion_time = (task["completed_at"] - task["created_at"]).total_seconds() / 3600  # hours
            total_completion_time += completion_time
            completion_count += 1
    
    average_completion_time = (total_completion_time / completion_count) if completion_count > 0 else None
    
    return TaskStatistics(
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        overdue_tasks=overdue_tasks,
        completion_rate=completion_rate,
        average_completion_time=average_completion_time,
        tasks_by_priority=tasks_by_priority,
        tasks_by_category=tasks_by_category,
        tasks_by_status=tasks_by_status
    )

@router.get("/overdue")
async def get_overdue_tasks(
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Get all overdue tasks."""
    user_email = current_user.username
    
    cursor = tasks.find({
        "user_id": user_email,
        "due_date": {"$lt": datetime.utcnow()},
        "status": {"$in": [TaskStatus.PENDING, TaskStatus.IN_PROGRESS]}
    }).sort("due_date", 1)
    
    overdue_tasks = []
    for task in cursor:
        overdue_tasks.append({
            "id": str(task["_id"]),
            "content": task["content"],
            "due_date": task["due_date"].isoformat(),
            "priority": task["priority"],
            "category": task["category"],
            "days_overdue": (datetime.utcnow() - task["due_date"]).days
        })
    
    return overdue_tasks

@router.get("/upcoming")
async def get_upcoming_tasks(
    days: int = Query(7, ge=1, le=30),
    current_user: security.TokenData = Depends(get_current_user),
    tasks: Collection = Depends(get_tasks_collection)
):
    """Get tasks due in the next N days."""
    user_email = current_user.username
    end_date = datetime.utcnow() + timedelta(days=days)
    
    cursor = tasks.find({
        "user_id": user_email,
        "due_date": {
            "$gte": datetime.utcnow(),
            "$lte": end_date
        },
        "status": {"$in": [TaskStatus.PENDING, TaskStatus.IN_PROGRESS]}
    }).sort("due_date", 1)
    
    upcoming_tasks = []
    for task in cursor:
        upcoming_tasks.append({
            "id": str(task["_id"]),
            "content": task["content"],
            "due_date": task["due_date"].isoformat(),
            "priority": task["priority"],
            "category": task["category"],
            "days_until_due": (task["due_date"] - datetime.utcnow()).days
        })
    
    return upcoming_tasks
