# backend/app/main.py

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, chat, tasks, analytics
from datetime import datetime
from pymongo import MongoClient
import redis
from app.config import settings

app = FastAPI(title="Personal AI Assistant API")

# --- CORS Configuration ---
# This is the crucial part to fix the "Network Error".
# It explicitly gives permission to your frontend (running on http://localhost:3000)
# to make requests to this backend.

origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # Allows your React app's origin
    allow_credentials=True, # Allows cookies/tokens to be sent
    allow_methods=["*"],    # Allows all request methods (POST, GET, etc.)
    allow_headers=["*"],    # Allows all request headers
)


# Include the application routers
app.include_router(auth.router)
app.include_router(chat.router)
app.include_router(tasks.router)
app.include_router(analytics.router)

@app.get("/", tags=["Root"])
def read_root():
    """A simple endpoint to confirm the API is running."""
    return {"status": "API is running"}

@app.get("/health", tags=["Health"])
async def health_check():
    """Health check endpoint that verifies all service connections."""
    health_status = {
        "status": "healthy",
        "services": {
            "database": "ok",
            "redis": "ok",
            "ai_services": {
                "gemini": "ok",
                "cohere": "ok",
                "anthropic": "ok"
            }
        },
        "timestamp": datetime.utcnow().isoformat()
    }
    
    try:
        # Check database connection
        client = MongoClient(settings.DATABASE_URL, serverSelectionTimeoutMS=2000)
        client.server_info()
    except Exception as e:
        health_status["services"]["database"] = f"error: {str(e)}"
        health_status["status"] = "degraded"
    
    try:
        # Check Redis connection
        redis_client = redis.Redis(
            host=settings.REDIS_HOST,
            port=settings.REDIS_PORT,
            password=settings.REDIS_PASSWORD,
            socket_timeout=2
        )
        redis_client.ping()
    except Exception as e:
        health_status["services"]["redis"] = f"error: {str(e)}"
        health_status["status"] = "degraded"
    
    # Check AI services
    for service in ["gemini", "cohere", "anthropic"]:
        try:
            if service == "gemini" and not settings.GEMINI_API_KEYS:
                raise ValueError("API key not configured")
            elif service == "cohere" and not settings.COHERE_API_KEY:
                raise ValueError("API key not configured")
            elif service == "anthropic" and not settings.ANTHROPIC_API_KEY:
                raise ValueError("API key not configured")
        except Exception as e:
            health_status["services"]["ai_services"][service] = f"error: {str(e)}"
            health_status["status"] = "degraded"
    
    return health_status
