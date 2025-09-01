import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import chatService from '../services/chatService';
import authService from '../services/auth';
// import './Dashboard.css';
import '../styles/Dashboard.css';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalChats: 0,
        totalTasks: 0,
        completedTasks: 0,
        aiResponses: 0
    });

    const [recentActivities, setRecentActivities] = useState([]);
    const [upcomingTasks, setUpcomingTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [quickActions] = useState([
        {
            id: 1,
            title: 'Start Chat',
            description: 'Begin a conversation with Maya',
            icon: '💬',
            color: '#667eea',
            link: '/chat'
        },
        {
            id: 2,
            title: 'Voice Chat',
            description: 'Talk to Maya with voice',
            icon: '🎤',
            color: '#10b981',
            link: '/chat'
        },
        {
            id: 3,
            title: 'Upload File',
            description: 'Share files with Maya',
            icon: '📁',
            color: '#f59e0b',
            link: '/chat'
        },
        {
            id: 4,
            title: 'Create Task',
            description: 'Add a new task to your list',
            icon: '📝',
            color: '#8b5cf6',
            link: '/chat'
        },
        {
            id: 5,
            title: 'View Analytics',
            description: 'Check your usage statistics',
            icon: '📊',
            color: '#ec4899',
            link: '/chat'
        },
        {
            id: 6,
            title: 'Search History',
            description: 'Find past conversations',
            icon: '🔍',
            color: '#06b6d4',
            link: '/chat'
        }
    ]);

    const [weather, setWeather] = useState({
        temperature: 22,
        condition: 'Sunny',
        location: 'New York, NY',
        icon: '☀️'
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch all data in parallel for better performance
            const [
                chatHistory,
                currentTasks,
                completedTasks,
                userAnalytics,
                recentActivitiesResponse,
                notificationsResponse
            ] = await Promise.allSettled([
                chatService.getHistory(),
                chatService.getTasks(),
                chatService.getTaskHistory(),
                chatService.getUserAnalytics(),
                chatService.getRecentActivities(5),
                chatService.getNotifications(true) // Only unread notifications
            ]);

            // Handle chat history
            const history = chatHistory.status === 'fulfilled' ? chatHistory.value.data : [];
            const totalChats = history.length;
            const aiResponses = Math.floor(totalChats / 2);

            // Handle tasks
            const tasks = currentTasks.status === 'fulfilled' ? currentTasks.value.data : [];
            const completedTasksData = completedTasks.status === 'fulfilled' ? completedTasks.value.data : [];
            const totalTasks = tasks.length;
            const completedTasksCount = completedTasksData.length;

            // Handle analytics
            const analytics = userAnalytics.status === 'fulfilled' ? userAnalytics.value.data : null;
            
            setStats({
                totalChats: analytics?.total_messages || totalChats,
                totalTasks: analytics?.total_tasks || totalTasks,
                completedTasks: analytics?.completed_tasks || completedTasksCount,
                aiResponses: analytics?.total_messages ? Math.floor(analytics.total_messages / 2) : aiResponses
            });

            // Process recent activities
            let activities = [];
            if (recentActivitiesResponse.status === 'fulfilled') {
                activities = recentActivitiesResponse.value.data.map((activity, index) => ({
                    id: index + 1,
                    type: activity.type || 'chat',
                    title: activity.title || 'Activity',
                    description: activity.description || 'Recent activity',
                    time: activity.time || 'Just now',
                    icon: activity.icon || '💬'
                }));
            } else {
                // Fallback to chat history
                activities = history.slice(-5).map((msg, index) => ({
                    id: index + 1,
                    type: msg.sender === 'user' ? 'chat' : 'ai',
                    title: msg.sender === 'user' ? 'Message Sent' : 'AI Response',
                    description: msg.text.length > 50 ? msg.text.substring(0, 50) + '...' : msg.text,
                    time: 'Just now',
                    icon: msg.sender === 'user' ? '💬' : '🧠'
                }));
            }

            setRecentActivities(activities);

            // Process upcoming tasks
            const upcomingTasksData = tasks.slice(0, 3).map((task, index) => ({
                id: task.id,
                text: task.content,
                time: task.due_date || 'No due date',
                completed: false,
                priority: task.priority || 'medium',
                category: task.category || 'general'
            }));

            setUpcomingTasks(upcomingTasksData);

            // Handle notifications
            const notifications = notificationsResponse.status === 'fulfilled' ? notificationsResponse.value.data : [];
            if (notifications.length > 0) {
                // You could add a notification badge or display notifications
                console.log('Unread notifications:', notifications.length);
            }

        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getCompletionRate = () => {
        if (stats.totalTasks === 0) return 0;
        return Math.round((stats.completedTasks / (stats.totalTasks + stats.completedTasks)) * 100);
    };

    if (loading) {
        return (
            <div className="dashboard">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading your dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard">
                <div className="error-container">
                    <p className="error-message">{error}</p>
                    <button onClick={fetchDashboardData} className="retry-btn">Retry</button>
                </div>
            </div>
        );
    }

    return (
    <div className="dashboard" style={{ overflowY: 'scroll', height: '100vh' }}>
            <div className="dashboard-header">
                <div className="dashboard-welcome">
                    <h1 className="welcome-title">Welcome back! 👋</h1>
                    <p className="welcome-subtitle">Here's what's happening with Maya today</p>
                </div>
                <div className="dashboard-weather">
                    <div className="weather-info">
                        <span className="weather-icon">{weather.icon}</span>
                        <div className="weather-details">
                            <span className="weather-temp">{weather.temperature}°C</span>
                            <span className="weather-location">{weather.location}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                        <span className="stat-emoji">💬</span>
                    </div>
                    <div className="stat-content">
                        <h3 className="stat-number">{stats.totalChats}</h3>
                        <p className="stat-label">Total Chats</p>
                        <div className="stat-trend positive">
                            <span className="trend-icon">↗</span>
                            <span className="trend-text">Real-time data</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' }}>
                        <span className="stat-emoji">📝</span>
                    </div>
                    <div className="stat-content">
                        <h3 className="stat-number">{stats.totalTasks}</h3>
                        <p className="stat-label">Active Tasks</p>
                        <div className="stat-trend positive">
                            <span className="trend-icon">↗</span>
                            <span className="trend-text">From database</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}>
                        <span className="stat-emoji">✅</span>
                    </div>
                    <div className="stat-content">
                        <h3 className="stat-number">{getCompletionRate()}%</h3>
                        <p className="stat-label">Completion Rate</p>
                        <div className="stat-trend positive">
                            <span className="trend-icon">↗</span>
                            <span className="trend-text">Based on real data</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)' }}>
                        <span className="stat-emoji">🧠</span>
                    </div>
                    <div className="stat-content">
                        <h3 className="stat-number">{stats.aiResponses}</h3>
                        <p className="stat-label">AI Responses</p>
                        <div className="stat-trend positive">
                            <span className="trend-icon">↗</span>
                            <span className="trend-text">Live count</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="dashboard-main">
                    <div className="quick-actions-section">
                        <h2 className="section-title">Quick Actions</h2>
                        <div className="quick-actions-grid">
                            {quickActions.map((action) => (
                                <Link key={action.id} to={action.link} className="quick-action-card">
                                    <div className="action-icon" style={{ backgroundColor: action.color }}>
                                        <span className="action-emoji">{action.icon}</span>
                                    </div>
                                    <div className="action-content">
                                        <h3 className="action-title">{action.title}</h3>
                                        <p className="action-description">{action.description}</p>
                                    </div>
                                    <div className="action-arrow">→</div>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="recent-activity-section">
                        <h2 className="section-title">Recent Activity</h2>
                        <div className="activity-list">
                            {recentActivities.length > 0 ? (
                                recentActivities.map((activity) => (
                                    <div key={activity.id} className="activity-item">
                                        <div className="activity-icon">
                                            <span className="activity-emoji">{activity.icon}</span>
                                        </div>
                                        <div className="activity-content">
                                            <h4 className="activity-title">{activity.title}</h4>
                                            <p className="activity-description">{activity.description}</p>
                                            <span className="activity-time">{activity.time}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-activity">
                                    <p>No recent activity. Start a conversation with Maya!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="dashboard-sidebar">
                    <div className="ai-insights-card">
                        <div className="insights-header">
                            <h3 className="insights-title">AI Insights</h3>
                            <span className="insights-icon">🧠</span>
                        </div>
                        <div className="insights-content">
                            <div className="insight-item">
                                <div className="insight-icon">📈</div>
                                <div className="insight-text">
                                    <p>You've had {stats.totalChats} conversations with Maya!</p>
                                </div>
                            </div>
                            <div className="insight-item">
                                <div className="insight-icon">🎯</div>
                                <div className="insight-text">
                                    <p>You have {stats.totalTasks} active tasks to complete</p>
                                </div>
                            </div>
                            <div className="insight-item">
                                <div className="insight-icon">💡</div>
                                <div className="insight-text">
                                    <p>Your completion rate is {getCompletionRate()}%</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="upcoming-tasks-card">
                        <h3 className="card-title">Upcoming Tasks</h3>
                        <div className="tasks-list">
                            {upcomingTasks.length > 0 ? (
                                upcomingTasks.map((task) => (
                                    <div key={task.id} className="task-item">
                                        <div className="task-checkbox"></div>
                                        <div className="task-content">
                                            <p className="task-text">{task.text}</p>
                                            <span className="task-time">{task.time}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="no-tasks">
                                    <p>No upcoming tasks. Create one in chat!</p>
                                </div>
                            )}
                        </div>
                        <Link to="/chat" className="view-all-btn">View All Tasks</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
