# backend/app/models.py

from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum

# --- User Models ---

class UserCreate(BaseModel):
    """Model for creating a new user. Expects email and password."""
    email: EmailStr
    password: str

class UserInDB(BaseModel):
    """Model representing a user as stored in the database."""
    email: EmailStr
    hashed_password: str

class UserPublic(BaseModel):
    """Model for user data that is safe to be sent to the client."""
    id: str
    email: EmailStr

# --- Token Models ---

class Token(BaseModel):
    """Model for the response when a user logs in."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class TokenRefresh(BaseModel):
    """Model for the request to refresh an access token."""
    refresh_token: str

# --- Chat Models ---

class ChatMessage(BaseModel):
    """Model for chat messages."""
    message: str

class ChatResponse(BaseModel):
    """Model for AI chat responses."""
    response: str
    intent: Optional[str] = None
    confidence: Optional[float] = None
    entities: Optional[List[Dict[str, Any]]] = None

class MessageReaction(BaseModel):
    """Model for message reactions."""
    message_id: str
    reaction: str
    user_id: str
    timestamp: datetime

class ChatSession(BaseModel):
    """Model for chat sessions."""
    session_id: str
    user_id: str
    start_time: datetime
    end_time: Optional[datetime] = None
    message_count: int = 0
    session_type: str = "text"  # text, voice, file

# --- Task Models ---

class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"

class TaskCategory(str, Enum):
    WORK = "work"
    PERSONAL = "personal"
    GENERAL = "general"
    HEALTH = "health"
    FINANCE = "finance"
    EDUCATION = "education"
    SHOPPING = "shopping"
    TRAVEL = "travel"
    HOME = "home"
    FAMILY = "family"

class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    OVERDUE = "overdue"

class TaskCreate(BaseModel):
    """Model for creating a new task."""
    content: str
    due_date: Optional[str] = None
    priority: TaskPriority = TaskPriority.MEDIUM
    category: TaskCategory = TaskCategory.GENERAL
    description: Optional[str] = None
    tags: Optional[List[str]] = None
    estimated_duration: Optional[int] = None  # in minutes
    reminder_time: Optional[str] = None
    recurring: Optional[bool] = False
    recurring_pattern: Optional[str] = None  # daily, weekly, monthly

class TaskUpdate(BaseModel):
    """Model for updating a task."""
    content: Optional[str] = None
    due_date: Optional[str] = None
    priority: Optional[TaskPriority] = None
    category: Optional[TaskCategory] = None
    description: Optional[str] = None
    tags: Optional[List[str]] = None
    status: Optional[TaskStatus] = None
    estimated_duration: Optional[int] = None
    reminder_time: Optional[str] = None
    recurring: Optional[bool] = None
    recurring_pattern: Optional[str] = None
    progress: Optional[int] = None  # 0-100 percentage

class TaskResponse(BaseModel):
    """Model for task responses."""
    id: str
    content: str
    due_date: Optional[str] = None
    priority: TaskPriority
    category: TaskCategory
    description: Optional[str] = None
    tags: Optional[List[str]] = None
    status: TaskStatus
    estimated_duration: Optional[int] = None
    reminder_time: Optional[str] = None
    recurring: bool = False
    recurring_pattern: Optional[str] = None
    progress: int = 0
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime] = None
    user_id: str

class TaskFilter(BaseModel):
    """Model for filtering tasks."""
    status: Optional[TaskStatus] = None
    priority: Optional[TaskPriority] = None
    category: Optional[TaskCategory] = None
    tags: Optional[List[str]] = None
    due_date_from: Optional[str] = None
    due_date_to: Optional[str] = None
    search: Optional[str] = None
    overdue_only: Optional[bool] = False
    completed_only: Optional[bool] = False

class TaskBulkUpdate(BaseModel):
    """Model for bulk updating tasks."""
    task_ids: List[str]
    updates: TaskUpdate

class TaskStatistics(BaseModel):
    """Model for task statistics."""
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    overdue_tasks: int
    completion_rate: float
    average_completion_time: Optional[float] = None
    tasks_by_priority: Dict[str, int]
    tasks_by_category: Dict[str, int]
    tasks_by_status: Dict[str, int]

# --- File Management Models ---

class FileUpload(BaseModel):
    """Model for file uploads."""
    filename: str
    file_type: str
    file_size: int
    description: Optional[str] = None

class FileResponse(BaseModel):
    """Model for file responses."""
    id: str
    filename: str
    file_type: str
    file_size: int
    description: Optional[str] = None
    upload_date: datetime
    download_url: Optional[str] = None
    processed: bool = False

# --- User Profile Models ---

class UserProfile(BaseModel):
    """Model for user profiles."""
    user_id: str
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None
    timezone: str = "UTC"
    language: str = "en"
    preferences: Dict[str, Any] = {}
    created_at: datetime
    updated_at: datetime

class UserProfileUpdate(BaseModel):
    """Model for updating user profiles."""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    avatar_url: Optional[str] = None
    timezone: Optional[str] = None
    language: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None

# --- Analytics Models ---

class UserAnalytics(BaseModel):
    """Model for user analytics."""
    user_id: str
    total_messages: int = 0
    total_tasks: int = 0
    completed_tasks: int = 0
    total_sessions: int = 0
    average_session_duration: float = 0.0
    most_used_features: List[str] = []
    last_active: datetime
    created_at: datetime
    updated_at: datetime

class ChatAnalytics(BaseModel):
    """Model for chat analytics."""
    session_id: str
    user_id: str
    message_count: int
    response_time_avg: float
    intent_distribution: Dict[str, int] = {}
    sentiment_score: Optional[float] = None
    session_duration: float
    created_at: datetime

# --- Notification Models ---

class NotificationType(str, Enum):
    TASK_REMINDER = "task_reminder"
    MESSAGE_RECEIVED = "message_received"
    SYSTEM_UPDATE = "system_update"
    ACHIEVEMENT = "achievement"

class Notification(BaseModel):
    """Model for notifications."""
    id: str
    user_id: str
    type: NotificationType
    title: str
    message: str
    read: bool = False
    action_url: Optional[str] = None
    created_at: datetime
    expires_at: Optional[datetime] = None

class NotificationCreate(BaseModel):
    """Model for creating notifications."""
    user_id: str
    type: NotificationType
    title: str
    message: str
    action_url: Optional[str] = None
    expires_at: Optional[datetime] = None

# --- Voice Models ---

class VoiceMessage(BaseModel):
    """Model for voice messages."""
    audio_data: bytes
    duration: float
    format: str = "wav"
    sample_rate: int = 16000

class VoiceResponse(BaseModel):
    """Model for voice responses."""
    text: str
    audio_url: Optional[str] = None
    confidence: float
    language: str = "en"

# --- Search Models ---

class SearchQuery(BaseModel):
    """Model for search queries."""
    query: str
    filters: Optional[Dict[str, Any]] = None
    limit: int = 10
    offset: int = 0

class SearchResult(BaseModel):
    """Model for search results."""
    id: str
    type: str  # message, task, file
    title: str
    content: str
    relevance_score: float
    created_at: datetime
    metadata: Optional[Dict[str, Any]] = None

# --- Settings Models ---

class UserSettings(BaseModel):
    """Model for user settings."""
    user_id: str
    theme: str = "light"  # light, dark, auto
    notifications_enabled: bool = True
    email_notifications: bool = True
    push_notifications: bool = True
    auto_save: bool = True
    language: str = "en"
    timezone: str = "UTC"
    privacy_level: str = "standard"  # standard, enhanced, strict
    created_at: datetime
    updated_at: datetime

class SettingsUpdate(BaseModel):
    """Model for updating user settings."""
    theme: Optional[str] = None
    notifications_enabled: Optional[bool] = None
    email_notifications: Optional[bool] = None
    push_notifications: Optional[bool] = None
    auto_save: Optional[bool] = None
    language: Optional[str] = None
    timezone: Optional[str] = None
    privacy_level: Optional[str] = None

# --- API Response Models ---

class APIResponse(BaseModel):
    """Generic API response model."""
    success: bool
    message: str
    data: Optional[Any] = None
    error_code: Optional[str] = None

class PaginatedResponse(BaseModel):
    """Model for paginated responses."""
    items: List[Any]
    total: int
    page: int
    per_page: int
    has_next: bool
    has_prev: bool

# --- Error Models ---

class ErrorResponse(BaseModel):
    """Model for error responses."""
    error: str
    message: str
    error_code: Optional[str] = None
    details: Optional[Dict[str, Any]] = None
