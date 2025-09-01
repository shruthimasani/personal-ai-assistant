# Maya Backend API: Endpoints, Workflow, Database, Middleware (Simple English)

## 1. Routers & Endpoints

### 1.1 Auth Router (`backend/app/routers/auth.py`)
- **register_user**: User registration (POST). Checks email, password, saves user to DB.
- **login_for_access_token**: User login (POST). Checks credentials, returns access/refresh tokens.
- **refresh_token**: Get new access token using refresh token (POST).
- **validate_email**: Helper to check email format.

**Workflow:**
- User sends request (register/login).
- Router checks data, calls DB functions.
- If valid, returns tokens or user info.

### 1.2 Chat Router (`backend/app/routers/chat.py`)
- **handle_chat_message**: Send message to AI (POST). Stores message, gets AI reply.
- **get_chat_history**: Get all chat messages for user (GET).
- **get_tasks**: Get user's tasks (GET).
- **get_task_history**: Get history of a task (GET).
- **create_task**: Add new task (POST).
- **update_task**: Update task info (PUT).
- **mark_task_as_done**: Mark task as done (POST).
- **delete_task**: Delete a task (DELETE).
- **clear_chat_history**: Delete all chat messages (DELETE).
- **get_chat_sessions**: List chat sessions (GET).
- **create_chat_session**: Start new chat session (POST).
- **delete_chat_session**: Remove chat session (DELETE).
- **get_session_messages**: Get messages for a session (GET).
- **send_message_to_session**: Send message in a session (POST).

**Workflow:**
- User sends chat/task request.
- Router checks user (token), calls DB/service functions.
- Returns chat/task data.

### 1.3 Tasks Router (`backend/app/routers/tasks.py`)
- **websocket_endpoint**: Real-time updates (WebSocket).
- **create_task**: Add new task (POST).
- **get_tasks**: List all tasks (GET).
- **get_task**: Get one task (GET).
- **update_task**: Change task info (PUT).
- **delete_task**: Remove task (DELETE).
- **complete_task**: Mark as complete (POST).
- **update_task_progress**: Update progress (POST).
- **bulk_update_tasks**: Update many tasks (POST).
- **get_task_statistics**: Get stats (GET).
- **get_overdue_tasks**: List overdue tasks (GET).
- **get_upcoming_tasks**: List upcoming tasks (GET).

**Workflow:**
- User sends task request.
- Router checks user, calls DB/service functions.
- Returns task info or updates.

### 1.4 Analytics Router (`backend/app/routers/analytics.py`)
- **get_user_analytics**: Get analytics for user (GET).
- **get_recent_activities**: Get recent user actions (GET).
- **get_notifications**: Get user notifications (GET).

**Workflow:**
- User sends analytics request.
- Router checks user, fetches analytics from DB.
- Returns analytics data.

---

## 2. Database Schema (`backend/app/models.py`)
- **UserCreate, UserInDB, UserPublic**: User info (email, password, etc.)
- **Token, TokenRefresh**: For authentication.
- **ChatMessage, ChatResponse, MessageReaction**: Chat data.
- **ChatSession**: Chat session info.
- **TaskPriority**: Task priority (enum).
- **Other Task/Analytics models**: For tasks and analytics.

---

## 3. Middleware & Security (`backend/app/security.py`)
- **validate_password**: Checks password strength.
- **verify_password**: Checks password match.
- **get_password_hash**: Hashes password.
- **TokenData**: Stores token info.
- **create_access_token, create_refresh_token**: Makes tokens.
- **verify_token**: Checks token validity.

**How it works:**
- Every protected endpoint uses token check (Depends on security functions).
- If token is valid, user can access.
- If not, request is denied.

---

## 4. Config, Database, Services
- **Config** (`backend/app/config.py`): Stores app settings (DB URL, secret keys).
- **Database** (`backend/app/database.py`): Connects to database, handles queries.
- **Celery Worker** (`backend/app/celery_worker.py`): Handles background jobs (like sending emails).
- **Services** (`backend/app/services/`): AI, chat, NLU, OpenAI, Redis cache, etc.

---

## 5. Request & Response Flow (Step by Step)
1. User sends request (e.g., login, chat, create task).
2. Router receives request, checks for token (if needed).
3. Middleware/security checks token validity.
4. Router calls database/service functions.
5. Database/service does work (save, fetch, update).
6. Router sends response (data, success, error).

---

## 6. File Locations
- Routers: `backend/app/routers/`
- Models: `backend/app/models.py`
- Security/Middleware: `backend/app/security.py`
- Config: `backend/app/config.py`
- Database: `backend/app/database.py`
- Celery: `backend/app/celery_worker.py`
- Services: `backend/app/services/`

---

## 7. Simple Example (Login)
- User sends POST to `/login` with email & password.
- `auth.py` checks credentials, calls `security.py` for password check.
- If OK, creates token, returns to user.
- If not, returns error.

---

**This file explains all endpoints, workflow, database schema, middleware, and where each part is located.**
