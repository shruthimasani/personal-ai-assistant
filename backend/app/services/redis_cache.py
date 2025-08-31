# backend/app/services/redis_cache.py

import redis
import json
from typing import List, Dict, Optional
from app.config import settings
import logging
from collections import defaultdict

CONTEXT_EXPIRATION_SECONDS = 3600  # 1 hour

# Fallback in-memory storage when Redis is not available
memory_storage = defaultdict(list)

class RedisManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(RedisManager, cls).__new__(cls)
            cls._instance.client = None
            try:
                cls._instance.connect()
            except:
                logging.warning("Redis connection failed, using in-memory storage")
        return cls._instance

    def connect(self):
        try:
            self.client = redis.Redis(
                host=settings.REDIS_HOST,
                port=settings.REDIS_PORT,
                password=settings.REDIS_PASSWORD,
                db=0,
                decode_responses=True,
                socket_timeout=5,
                retry_on_timeout=True
            )
            # Test the connection
            self.client.ping()
            logging.info("Successfully connected to Redis")
        except Exception as e:
            logging.warning(f"Redis connection failed: {e}")
            self.client = None

    def get_client(self) -> Optional[redis.Redis]:
        return self.client

redis_manager = RedisManager()
redis_client = redis_manager.get_client()

def get_conversation_context(session_id: str) -> List[Dict[str, str]]:
    """Retrieves the recent conversation history."""
    if redis_client:
        try:
            context_json = redis_client.get(session_id)
            if context_json:
                return json.loads(context_json)
        except Exception as e:
            logging.error(f"Error retrieving from Redis: {e}")
    # Fallback to memory storage
    return memory_storage[session_id]

def set_conversation_context(session_id: str, new_message: Dict[str, str]):
    """Adds a new message to the conversation history."""
    current_context = get_conversation_context(session_id)
    current_context.append(new_message)
    
    # Keep only the last 10 messages
    updated_context = current_context[-10:]
    
    if redis_client:
        try:
            redis_client.set(
                session_id, 
                json.dumps(updated_context), 
                ex=CONTEXT_EXPIRATION_SECONDS
            )
        except Exception as e:
            logging.error(f"Error setting in Redis: {e}")
    
    # Always update memory storage as fallback
    memory_storage[session_id] = updated_context

def get_conversation_context(session_id: str) -> List[Dict[str, str]]:
    """Retrieves the recent conversation history for a given session ID."""
    if not redis_client:
        return []
    try:
        context_json = redis_client.get(session_id)
        if context_json:
            return json.loads(context_json)
        return []
    except Exception as e:
        print(f"Error retrieving context from Redis: {e}")
        return []

def set_conversation_context(session_id: str, new_message: Dict[str, str]):
    """Adds a new message to the conversation history and resets the expiration time."""
    if not redis_client:
        return
    try:
        current_context = get_conversation_context(session_id)
        current_context.append(new_message)
        
        # Keep only the last 10 messages to prevent the context from growing too large
        updated_context = current_context[-10:]
        
        redis_client.set(session_id, json.dumps(updated_context), ex=CONTEXT_EXPIRATION_SECONDS)
    except Exception as e:
        print(f"Error setting context in Redis: {e}")

