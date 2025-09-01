# Project Overview

This document explains how your personal AI assistant project works, with references to file names and line numbers for each major part.

---

## 1. API Routes (Endpoints)
- **Files:**
  - `backend/app/routers/auth.py` (lines 1–end)
  - `backend/app/routers/chat.py` (lines 1–end)
  - `backend/app/routers/analytics.py` (lines 1–end)
  - `backend/app/routers/tasks.py` (lines 1–end)
- **Purpose:**
  - These files define endpoints for authentication, chat, analytics, and task management.
  - Example endpoints:
    - `/login`, `/register` in `auth.py`
    - `/chat/send` in `chat.py`
    - `/analytics/data` in `analytics.py`
    - `/tasks/create` in `tasks.py`

## 2. Request & Response Structures
- **Files:**
  - Each router file above (see lines where endpoints are defined)
- **Purpose:**
  - Uses Pydantic models to validate requests and format responses.
  - Example:
    - Login request: `{ "username": "user", "password": "pass" }`
    - Chat response: `{ "message": "Hello!", "sender": "AI" }`

## 3. Business Logic
- **Files:**
  - `backend/app/services/ai_service.py` (lines 1–end)
  - `backend/app/services/gemini.py` (lines 1–end)
  - `backend/app/services/openai_service.py` (lines 1–end)
  - `backend/app/services/nlu.py` (lines 1–end)
  - `backend/app/services/redis_cache.py` (lines 1–end)
- **Purpose:**
  - Handles AI chat, NLU, caching, and external AI integrations.
  - Example: When a chat message is sent, `ai_service.py` processes it using OpenAI or Gemini models and returns a response.

## 4. Middleware
- **Files:**
  - `backend/app/main.py` (app setup, lines 1–end)
  - `backend/app/security.py` (auth logic, lines 1–end)
- **Purpose:**
  - Middleware handles authentication, logging, and error handling before/after requests reach endpoints.

## 5. Database Models (Schemas)
- **File:**
  - `backend/app/models.py` (lines 1–end)
- **Purpose:**
  - Defines classes for users, chat messages, tasks, etc., mapping Python objects to database tables.
  - Example:
    - `User` model: username, password hash, email
    - `ChatMessage` model: sender, receiver, message, timestamp

## 6. Tech Stack Details
- **Backend:** Python, FastAPI, Celery, SQLAlchemy, Redis, Pydantic
- **Frontend:** React (JS), CSS, HTML
- **Database:** PostgreSQL or SQLite (see `backend/app/database.py`)
- **AI Services:** OpenAI, Gemini (see `backend/app/services/openai_service.py`, `gemini.py`)

---

**For more details, see the referenced files and their line numbers.**
