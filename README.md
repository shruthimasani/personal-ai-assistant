# Maya AI Assistant 🧠

A modern, intelligent AI assistant built with React, FastAPI, and advanced AI technologies. Maya understands your needs, remembers your preferences, and adapts to your unique style.

## ✨ Features

- **🧠 Intelligent Memory**: Remembers conversations and learns from interactions
- **🎯 Smart Task Management**: Create, organize, and track tasks with AI-powered reminders
- **⚡ Real-time Chat**: Instant responses with typing indicators and suggestions
- **📊 Beautiful Dashboard**: Modern UI with statistics and insights
- **🔒 Secure Authentication**: JWT-based authentication with refresh tokens
- **📱 Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **🎨 Modern UI/UX**: Beautiful gradients, animations, and smooth interactions

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB
- Redis

### One-Command Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd personal-ai-assistant
   ```

2. **Configure environment variables**
   ```bash
   cd backend
   cp env.example .env
   # Edit .env with your API keys and settings
   ```

3. **Start all services**
   ```bash
   python start.py
   ```

That's it! The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## 🏗️ Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **React Router** - Client-side routing
- **CSS3** - Custom CSS with modern features (Grid, Flexbox, Animations)
- **Responsive Design** - Mobile-first approach

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **MongoDB** - NoSQL database for flexible data storage
- **Redis** - Caching and session management
- **Celery** - Asynchronous task processing
- **JWT** - Secure authentication

### AI & Services
- **Google Gemini Pro** - Advanced language model
- **Cohere** - Text processing and embeddings
- **Anthropic Claude** - Alternative AI provider
- **Email Integration** - SMTP for notifications

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority
SECRET_KEY=your-super-secret-key-here-make-it-long-and-random
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# AI API Keys
GEMINI_API_KEYS=your-gemini-api-key-here
COHERE_API_KEY=your-cohere-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here

# Email Configuration
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password-here
MAIL_FROM=your-email@gmail.com
MAIL_PORT=587
MAIL_SERVER=smtp.gmail.com
MAIL_STARTTLS=true
MAIL_SSL_TLS=false

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
```

## 🏗️ Project Structure

```
personal-ai-assistant/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application
│   │   ├── config.py            # Configuration settings
│   │   ├── database.py          # Database connection
│   │   ├── models.py            # Pydantic models
│   │   ├── security.py          # Authentication & security
│   │   ├── celery_worker.py     # Celery tasks
│   │   ├── routers/
│   │   │   ├── auth.py          # Authentication routes
│   │   │   ├── chat.py          # Chat routes
│   │   │   ├── tasks.py         # Task management routes
│   │   │   └── analytics.py     # Analytics routes
│   │   └── services/
│   │       ├── ai_service.py    # AI service integration
│   │       ├── gemini.py        # Gemini AI service
│   │       ├── openai_service.py # OpenAI service
│   │       ├── nlu.py           # Natural language processing
│   │       └── redis_cache.py   # Redis caching
│   ├── requirements.txt
│   ├── env.example
│   └── start_services.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.js        # Navigation header
│   │   │   ├── Hero.js          # Landing page hero
│   │   │   ├── Dashboard.js     # User dashboard
│   │   │   ├── Chat.js          # Chat interface
│   │   │   ├── Login.js         # Login form
│   │   │   ├── Register.js      # Registration form
│   │   │   ├── TaskManager.js   # Task management
│   │   │   └── Footer.js        # Footer component
│   │   ├── services/
│   │   │   ├── api.js           # API client
│   │   │   ├── auth.js          # Authentication service
│   │   │   ├── chatService.js   # Chat service
│   │   │   └── ttsService.js    # Text-to-speech service
│   │   ├── contexts/
│   │   │   └── ThemeContext.js  # Theme management
│   │   ├── utils/
│   │   │   └── markdownRenderer.js # Markdown rendering
│   │   ├── styles/
│   │   │   └── App.css          # Global styles
│   │   └── App.js               # Main application
│   ├── package.json
│   └── public/
├── start.py                     # Main startup script
└── README.md
```

## 🔧 API Endpoints

### Authentication
- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token

### Chat
- `POST /chat/` - Send message to AI
- `GET /chat/history` - Get chat history
- `DELETE /chat/history/clear` - Clear chat history
- `GET /chat/sessions/` - Get chat sessions
- `POST /chat/sessions/` - Create new chat session

### Tasks
- `GET /tasks/` - Get user tasks
- `POST /tasks/` - Create new task
- `PUT /tasks/{id}` - Update task
- `DELETE /tasks/{id}` - Delete task
- `PUT /tasks/{id}/complete` - Mark task as completed
- `GET /tasks/statistics/overview` - Get task statistics

### Analytics
- `GET /analytics/user` - Get user analytics
- `GET /analytics/chat` - Get chat analytics

## 🎨 Design Features

- **Modern UI**: Clean, minimalist design with beautiful gradients
- **Responsive**: Works perfectly on all device sizes
- **Animations**: Smooth transitions and hover effects
- **Accessibility**: WCAG compliant with proper focus management
- **Dark/Light Mode**: Automatic theme detection
- **Loading States**: Beautiful loading indicators
- **Error Handling**: User-friendly error messages

## 🚀 Deployment

### Backend Deployment
1. Set up a production server (AWS, DigitalOcean, etc.)
2. Install Python, MongoDB, and Redis
3. Configure environment variables
4. Use Gunicorn for production server
5. Set up Celery with Redis broker

### Frontend Deployment
1. Build the production version: `npm run build`
2. Deploy to Vercel, Netlify, or any static hosting
3. Configure environment variables for API endpoints

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt password hashing
- **CORS Protection**: Configured CORS middleware
- **Input Validation**: Comprehensive input validation
- **Rate Limiting**: API rate limiting (configurable)
- **Secure Headers**: Security headers middleware

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Ensure MongoDB is running
   - Check DATABASE_URL in .env file
   - Verify network connectivity

2. **Redis Connection Failed**
   - Ensure Redis is running
   - Check Redis configuration in .env
   - Verify Redis port accessibility

3. **AI Services Not Working**
   - Verify API keys in .env file
   - Check internet connectivity
   - Ensure API quotas are not exceeded

4. **Frontend Not Loading**
   - Check if backend is running on port 8000
   - Verify CORS configuration
   - Check browser console for errors

### Health Checks

- Backend Health: http://localhost:8000/health
- API Documentation: http://localhost:8000/docs
- Frontend: http://localhost:3000

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Add tests if applicable
5. Commit your changes: `git commit -m 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Google Gemini Pro for AI capabilities
- FastAPI for the excellent web framework
- React team for the amazing frontend library
- All contributors and supporters

## 📞 Support

For support, email support@maya-ai.com or create an issue in the repository.

---

Built with ❤️ by the Maya AI Team
