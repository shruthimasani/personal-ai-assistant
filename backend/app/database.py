# backend/app/database.py

from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError
from app.config import settings
import logging
from typing import Optional
import time

# Configure logging
logger = logging.getLogger(__name__)

class Database:
    def __init__(self):
        self.client: Optional[MongoClient] = None
        self.db = None
        self._connect_with_retry()

    def _connect_with_retry(self, max_retries: int = 3, retry_delay: float = 2.0):
        """Connect to MongoDB with retry logic and better error handling."""
        for attempt in range(max_retries):
            try:
                logger.info(f"Attempting to connect to MongoDB (attempt {attempt + 1}/{max_retries})")
                
                # Configure MongoDB client with connection pooling and timeouts
                self.client = MongoClient(
                    settings.DATABASE_URL,
                    serverSelectionTimeoutMS=10000,  # 10 seconds
                    connectTimeoutMS=10000,
                    socketTimeoutMS=10000,
                    maxPoolSize=10,
                    minPoolSize=1,
                    maxIdleTimeMS=30000,
                    retryWrites=True,
                    retryReads=True
                )
                
                # Test the connection
                self.client.server_info()
                self.db = self.client["assistant_db"]
                
                logger.info("Successfully connected to MongoDB")
                return
                
            except (ConnectionFailure, ServerSelectionTimeoutError) as e:
                logger.error(f"MongoDB connection attempt {attempt + 1} failed: {e}")
                if attempt < max_retries - 1:
                    logger.info(f"Retrying in {retry_delay} seconds...")
                    time.sleep(retry_delay)
                    retry_delay *= 2  # Exponential backoff
                else:
                    logger.error("Failed to connect to MongoDB after all retry attempts")
                    raise Exception("Database connection failed. Please ensure MongoDB is running and accessible.")
            except Exception as e:
                logger.error(f"Unexpected error during MongoDB connection: {e}")
                raise Exception(f"Database connection failed: {str(e)}")

    def _ensure_connection(self):
        """Ensure database connection is active, reconnect if necessary."""
        try:
            if self.client:
                self.client.server_info()
        except Exception:
            logger.warning("Database connection lost, attempting to reconnect...")
            self._connect_with_retry()

    def get_user_collection(self) -> Collection:
        self._ensure_connection()
        return self.db.users
        
    def get_user_profile_collection(self) -> Collection:
        self._ensure_connection()
        return self.db.user_profiles

    def get_chat_log_collection(self) -> Collection:
        """Returns a reference to the 'chat_logs' collection."""
        self._ensure_connection()
        return self.db.chat_logs

    def get_tasks_collection(self) -> Collection:
        """Returns a reference to the 'tasks' collection."""
        self._ensure_connection()
        return self.db.tasks

    def get_task_templates_collection(self) -> Collection:
        """Returns a reference to the 'task_templates' collection."""
        self._ensure_connection()
        return self.db.task_templates

    def get_task_analytics_collection(self) -> Collection:
        """Returns a reference to the 'task_analytics' collection."""
        self._ensure_connection()
        return self.db.task_analytics

    def get_task_reminders_collection(self) -> Collection:
        """Returns a reference to the 'task_reminders' collection."""
        self._ensure_connection()
        return self.db.task_reminders

    def get_task_categories_collection(self) -> Collection:
        """Returns a reference to the 'task_categories' collection."""
        self._ensure_connection()
        return self.db.task_categories

    def get_task_tags_collection(self) -> Collection:
        """Returns a reference to the 'task_tags' collection."""
        self._ensure_connection()
        return self.db.task_tags

    def get_chat_sessions_collection(self) -> Collection:
        """Returns a reference to the 'chat_sessions' collection."""
        self._ensure_connection()
        return self.db.chat_sessions

    def get_message_reactions_collection(self) -> Collection:
        """Returns a reference to the 'message_reactions' collection."""
        self._ensure_connection()
        return self.db.message_reactions

    def get_files_collection(self) -> Collection:
        """Returns a reference to the 'files' collection."""
        self._ensure_connection()
        return self.db.files

    def get_user_analytics_collection(self) -> Collection:
        """Returns a reference to the 'user_analytics' collection."""
        self._ensure_connection()
        return self.db.user_analytics

    def get_chat_analytics_collection(self) -> Collection:
        """Returns a reference to the 'chat_analytics' collection."""
        self._ensure_connection()
        return self.db.chat_analytics

    def get_notifications_collection(self) -> Collection:
        """Returns a reference to the 'notifications' collection."""
        self._ensure_connection()
        return self.db.notifications

    def get_user_settings_collection(self) -> Collection:
        """Returns a reference to the 'user_settings' collection."""
        self._ensure_connection()
        return self.db.user_settings

    def get_voice_messages_collection(self) -> Collection:
        """Returns a reference to the 'voice_messages' collection."""
        self._ensure_connection()
        return self.db.voice_messages

    def get_search_index_collection(self) -> Collection:
        """Returns a reference to the 'search_index' collection."""
        self._ensure_connection()
        return self.db.search_index

    def close(self):
        """Close the database connection."""
        if self.client:
            self.client.close()
            logger.info("Database connection closed")

# Global database instance
db_client = Database()

def get_user_collection() -> Collection:
    return db_client.get_user_collection()

def get_user_profile_collection() -> Collection:
    return db_client.get_user_profile_collection()

def get_chat_log_collection() -> Collection:
    return db_client.get_chat_log_collection()

def get_tasks_collection() -> Collection:
    return db_client.get_tasks_collection()

def get_task_templates_collection() -> Collection:
    return db_client.get_task_templates_collection()

def get_task_analytics_collection() -> Collection:
    return db_client.get_task_analytics_collection()

def get_task_reminders_collection() -> Collection:
    return db_client.get_task_reminders_collection()

def get_task_categories_collection() -> Collection:
    return db_client.get_task_categories_collection()

def get_task_tags_collection() -> Collection:
    return db_client.get_task_tags_collection()

def get_chat_sessions_collection() -> Collection:
    return db_client.get_chat_sessions_collection()

def get_message_reactions_collection() -> Collection:
    return db_client.get_message_reactions_collection()

def get_files_collection() -> Collection:
    return db_client.get_files_collection()

def get_user_analytics_collection() -> Collection:
    return db_client.get_user_analytics_collection()

def get_chat_analytics_collection() -> Collection:
    return db_client.get_chat_analytics_collection()

def get_notifications_collection() -> Collection:
    return db_client.get_notifications_collection()

def get_user_settings_collection() -> Collection:
    return db_client.get_user_settings_collection()

def get_voice_messages_collection() -> Collection:
    return db_client.get_voice_messages_collection()

def get_search_index_collection() -> Collection:
    return db_client.get_search_index_collection()
