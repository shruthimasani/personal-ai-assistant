import React, { useState, useEffect } from 'react';
import chatService from '../services/chatService';
import authService from '../services/auth';
import './TaskManager.css';

const TaskManager = () => {
    const [tasks, setTasks] = useState([]);
    const [completedTasks, setCompletedTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('active'); // 'active', 'completed', 'statistics'
    const [editingTask, setEditingTask] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [statistics, setStatistics] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        category: '',
        search: '',
        overdue_only: false
    });
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    
    const [newTask, setNewTask] = useState({
        content: '',
        due_date: '',
        priority: 'medium',
        category: 'general',
        description: '',
        tags: [],
        estimated_duration: '',
        reminder_time: '',
        recurring: false,
        recurring_pattern: ''
    });

    useEffect(() => {
        // Check if user is authenticated
        const user = authService.getCurrentUser();
        if (!user || !user.access_token) {
            setError('Please log in to access task management');
            setLoading(false);
            return;
        }
        
        fetchTasks();
        fetchStatistics();
    }, [filters]);

    // Real-time updates via WebSocket
    useEffect(() => {
        let ws;
        let heartbeat;
        try {
            ws = new WebSocket('ws://localhost:8000/tasks/ws');
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (!data || !data.type) return;
                    const typesToRefresh = new Set([
                        'task_created', 'task_updated', 'task_deleted',
                        'task_completed', 'task_progress', 'tasks_bulk_updated'
                    ]);
                    if (typesToRefresh.has(data.type)) {
                        fetchTasks();
                        fetchStatistics();
                    }
                } catch (e) {
                    // ignore
                }
            };
            ws.onopen = () => {
                // Heartbeat to keep connection active through proxies
                heartbeat = setInterval(() => {
                    try { ws.send('ping'); } catch (e) {}
                }, 25000);
            };
        } catch (e) {
            // WebSocket not available
        }
        return () => {
            try { heartbeat && clearInterval(heartbeat); } catch (e) {}
            try { ws && ws.close(); } catch (e) {}
        };
    }, []);

    const sanitizeFilters = (raw) => {
        const cleaned = {};
        if (raw.status && raw.status.trim()) cleaned.status = raw.status;
        if (raw.priority && raw.priority.trim()) cleaned.priority = raw.priority;
        if (raw.category && raw.category.trim()) cleaned.category = raw.category;
        if (raw.search && raw.search.trim()) cleaned.search = raw.search.trim();
        if (raw.overdue_only) cleaned.overdue_only = true;
        return cleaned;
    };

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError(null);

            const cleaned = sanitizeFilters(filters);
            const [activeTasksRes, completedTasksRes] = await Promise.allSettled([
                chatService.getTasks(cleaned),
                chatService.getTasks({ ...cleaned, completed_only: true })
            ]);

            if (activeTasksRes.status === 'rejected') {
                console.error('Error fetching active tasks:', activeTasksRes.reason);
                if (activeTasksRes.reason.response?.status === 401) {
                    setError('Authentication required. Please log in again.');
                    return;
                }
            }

            if (completedTasksRes.status === 'rejected') {
                console.error('Error fetching completed tasks:', completedTasksRes.reason);
                if (completedTasksRes.reason.response?.status === 401) {
                    setError('Authentication required. Please log in again.');
                    return;
                }
            }

            const activeTasks = activeTasksRes.status === 'fulfilled' ? activeTasksRes.value.data || activeTasksRes.value : [];
            const completedTasksData = completedTasksRes.status === 'fulfilled' ? completedTasksRes.value.data || completedTasksRes.value : [];

            setTasks(activeTasks);
            setCompletedTasks(completedTasksData);
        } catch (err) {
            console.error('Error fetching tasks:', err);
            if (err.response?.status === 401) {
                setError('Authentication required. Please log in again.');
            } else {
                setError('Failed to load tasks. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchStatistics = async () => {
        try {
            const response = await chatService.getTaskStatistics();
            setStatistics(response.data || response);
        } catch (err) {
            console.error('Error fetching statistics:', err);
            if (err.response?.status === 401) {
                setError('Authentication required. Please log in again.');
            }
        }
    };

    const handleCreateTask = async () => {
        try {
            // Clear any previous errors
            setError(null);
            
            const taskData = {
                ...newTask,
                // Ensure consistent types/format
                due_date: newTask.due_date ? new Date(newTask.due_date).toISOString() : null,
                estimated_duration: newTask.estimated_duration ? parseInt(newTask.estimated_duration) : null,
                tags: newTask.tags.filter(tag => tag.trim() !== '')
            };

            console.log('Sending task data:', taskData);
            
            const response = await chatService.createTask(taskData);
            console.log('Task creation response:', response);
            
            // Check for successful response - handle different response formats
            const created = response?.data || response;
            
            if (created && (created.id || created._id || created.content)) {
                console.log('Task created successfully:', created);
                
                // Reset form
                setNewTask({
                    content: '',
                    due_date: '',
                    priority: 'medium',
                    category: 'general',
                    description: '',
                    tags: [],
                    estimated_duration: '',
                    reminder_time: '',
                    recurring: false,
                    recurring_pattern: ''
                });
                setShowCreateForm(false);

                // Optimistic update - add to the beginning of the list
                const createdTask = created.data ? created.data : created;
                setTasks(prev => [createdTask, ...prev]);

                // Success toast with slide-down animation
                setToastMessage('Task created successfully! 🎉');
                setShowToast(true);
                setTimeout(() => setShowToast(false), 3000);

                // Refresh lists/statistics in background
                fetchTasks();
                fetchStatistics();
                return;
            }

            // If we reach here, treat as failure
            console.error('Task creation failed - invalid response format:', response);
            setError('Failed to create task. Please try again.');
            
        } catch (err) {
            console.error('Error creating task:', err);
            console.error('Error details:', {
                message: err.message,
                response: err.response?.data,
                status: err.response?.status,
                statusText: err.response?.statusText
            });
            
            let errorMessage = 'Failed to create task. Please try again.';
            
            if (err.response?.status === 400) {
                errorMessage = err.response.data?.detail || 'Invalid task data. Please check your input.';
            } else if (err.response?.status === 401) {
                errorMessage = 'Authentication required. Please log in again.';
            } else if (err.response?.status === 500) {
                errorMessage = 'Server error. Please try again later.';
            } else if (err.code === 'NETWORK_ERROR') {
                errorMessage = 'Network error. Please check your connection.';
            }
            
            setError(errorMessage);
        }
    };

    const handleUpdateTask = async (taskId, updatedData) => {
        try {
            await chatService.updateTask(taskId, updatedData);
            setEditingTask(null);
            fetchTasks();
            fetchStatistics();
        } catch (err) {
            console.error('Error updating task:', err);
            setError('Failed to update task. Please try again.');
        }
    };

    const handleDeleteTask = async (taskId) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await chatService.deleteTask(taskId);
                fetchTasks();
                fetchStatistics();
            } catch (err) {
                console.error('Error deleting task:', err);
                setError('Failed to delete task. Please try again.');
            }
        }
    };

    const handleMarkAsCompleted = async (taskId) => {
        try {
            await chatService.completeTask(taskId);
            fetchTasks();
            fetchStatistics();
        } catch (err) {
            console.error('Error marking task as completed:', err);
            setError('Failed to mark task as completed. Please try again.');
        }
    };

    const handleUpdateProgress = async (taskId, progress) => {
        try {
            await chatService.updateTaskProgress(taskId, progress);
            fetchTasks();
            fetchStatistics();
        } catch (err) {
            console.error('Error updating task progress:', err);
            setError('Failed to update task progress. Please try again.');
        }
    };

    const handleBulkAction = async (action, taskIds) => {
        try {
            let updates = {};
            
            switch (action) {
                case 'complete':
                    updates = { status: 'completed' };
                    break;
                case 'delete':
                    if (window.confirm(`Are you sure you want to delete ${taskIds.length} tasks?`)) {
                        await Promise.all(taskIds.map(id => chatService.deleteTask(id)));
                        setSelectedTasks([]);
                        setShowBulkActions(false);
                        fetchTasks();
                        fetchStatistics();
                        return;
                    }
                    return;
                case 'priority_high':
                    updates = { priority: 'high' };
                    break;
                case 'priority_medium':
                    updates = { priority: 'medium' };
                    break;
                case 'priority_low':
                    updates = { priority: 'low' };
                    break;
                default:
                    return;
            }
            
            await chatService.bulkUpdateTasks(taskIds, updates);
            setSelectedTasks([]);
            setShowBulkActions(false);
            fetchTasks();
            fetchStatistics();
        } catch (err) {
            console.error('Error performing bulk action:', err);
            setError('Failed to perform bulk action. Please try again.');
        }
    };

    const handleTaskSelection = (taskId) => {
        setSelectedTasks(prev => 
            prev.includes(taskId) 
                ? prev.filter(id => id !== taskId)
                : [...prev, taskId]
        );
    };

    const getPriorityColor = (priority) => {
        switch (priority) {
            case 'urgent': return '#dc2626';
            case 'high': return '#ef4444';
            case 'medium': return '#f59e0b';
            case 'low': return '#10b981';
            default: return '#6b7280';
        }
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'work': return '💼';
            case 'personal': return '👤';
            case 'health': return '🏥';
            case 'finance': return '💰';
            case 'education': return '📚';
            case 'shopping': return '🛒';
            case 'travel': return '✈️';
            case 'home': return '🏠';
            case 'family': return '👨‍👩‍👧‍👦';
            default: return '📝';
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'No due date';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    const formatDuration = (minutes) => {
        if (!minutes) return '';
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    };

    if (loading) {
        return (
            <div className="task-manager">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading your tasks...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="task-manager">
                <div className="error-container">
                    <p className="error-message">{error}</p>
                    {error.includes('Authentication required') ? (
                        <button 
                            onClick={() => window.location.href = '/login'} 
                            className="login-btn"
                        >
                            Go to Login
                        </button>
                    ) : (
                        <button onClick={fetchTasks} className="retry-btn">Retry</button>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="task-manager">
            {showToast && (
                <div className="task-toast show">
                    {toastMessage || 'Success'}
                </div>
            )}
            <div className="task-header">
                <div className="task-header-content">
                    <h1 className="task-title">Task Manager</h1>
                    <p className="task-subtitle">Manage your tasks and stay organized</p>
                </div>
                <div className="task-header-actions">
                    {selectedTasks.length > 0 && (
                        <div className="bulk-actions">
                            <span className="selected-count">{selectedTasks.length} selected</span>
                            <button 
                                className="bulk-action-btn"
                                onClick={() => setShowBulkActions(!showBulkActions)}
                            >
                                Bulk Actions ▼
                            </button>
                            {showBulkActions && (
                                <div className="bulk-actions-dropdown">
                                    <button onClick={() => handleBulkAction('complete', selectedTasks)}>
                                        Mark Complete
                                    </button>
                                    <button onClick={() => handleBulkAction('priority_high', selectedTasks)}>
                                        Set High Priority
                                    </button>
                                    <button onClick={() => handleBulkAction('priority_medium', selectedTasks)}>
                                        Set Medium Priority
                                    </button>
                                    <button onClick={() => handleBulkAction('priority_low', selectedTasks)}>
                                        Set Low Priority
                                    </button>
                                    <button 
                                        className="delete-action"
                                        onClick={() => handleBulkAction('delete', selectedTasks)}
                                    >
                                        Delete Selected
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                    <button 
                        className="create-task-btn"
                        onClick={() => setShowCreateForm(true)}
                    >
                        <span className="btn-icon">➕</span>
                        Create Task
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="task-filters">
                <div className="filter-row">
                    <input
                        type="text"
                        placeholder="Search tasks..."
                        value={filters.search}
                        onChange={(e) => setFilters({...filters, search: e.target.value})}
                        className="filter-input"
                    />
                    <select
                        value={filters.status}
                        onChange={(e) => setFilters({...filters, status: e.target.value})}
                        className="filter-select"
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                    </select>
                    <select
                        value={filters.priority}
                        onChange={(e) => setFilters({...filters, priority: e.target.value})}
                        className="filter-select"
                    >
                        <option value="">All Priorities</option>
                        <option value="urgent">Urgent</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                    <select
                        value={filters.category}
                        onChange={(e) => setFilters({...filters, category: e.target.value})}
                        className="filter-select"
                    >
                        <option value="">All Categories</option>
                        <option value="work">Work</option>
                        <option value="personal">Personal</option>
                        <option value="health">Health</option>
                        <option value="finance">Finance</option>
                        <option value="education">Education</option>
                        <option value="shopping">Shopping</option>
                        <option value="travel">Travel</option>
                        <option value="home">Home</option>
                        <option value="family">Family</option>
                    </select>
                    <label className="filter-checkbox">
                        <input
                            type="checkbox"
                            checked={filters.overdue_only}
                            onChange={(e) => setFilters({...filters, overdue_only: e.target.checked})}
                        />
                        Overdue Only
                    </label>
                    <button
                        className="reset-filters-btn"
                        onClick={() => setFilters({ status: '', priority: '', category: '', search: '', overdue_only: false })}
                        title="Reset filters"
                    >
                        Reset
                    </button>
                </div>
            </div>

            <div className="task-tabs">
                <button 
                    className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
                    onClick={() => setActiveTab('active')}
                >
                    <span className="tab-icon">📋</span>
                    Active Tasks ({tasks.length})
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'completed' ? 'active' : ''}`}
                    onClick={() => setActiveTab('completed')}
                >
                    <span className="tab-icon">✅</span>
                    Completed ({completedTasks.length})
                </button>
                <button 
                    className={`tab-btn ${activeTab === 'statistics' ? 'active' : ''}`}
                    onClick={() => setActiveTab('statistics')}
                >
                    <span className="tab-icon">📊</span>
                    Statistics
                </button>
            </div>

            {/* Create Task Modal */}
            {showCreateForm && (
                <div className="modal-overlay">
                    <div className="modal-content large">
                        <div className="modal-header">
                            <h3>Create New Task</h3>
                            <button 
                                className="close-btn"
                                onClick={() => setShowCreateForm(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Task Title *</label>
                                <input
                                    type="text"
                                    value={newTask.content}
                                    onChange={(e) => setNewTask({...newTask, content: e.target.value})}
                                    placeholder="Enter task title"
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={newTask.description}
                                    onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                                    placeholder="Enter task description (optional)"
                                    className="form-textarea"
                                    rows="3"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Due Date</label>
                                    <input
                                        type="datetime-local"
                                        value={newTask.due_date}
                                        onChange={(e) => setNewTask({...newTask, due_date: e.target.value})}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Estimated Duration (minutes)</label>
                                    <input
                                        type="number"
                                        value={newTask.estimated_duration}
                                        onChange={(e) => setNewTask({...newTask, estimated_duration: e.target.value})}
                                        placeholder="e.g., 30"
                                        className="form-input"
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Priority</label>
                                    <select
                                        value={newTask.priority}
                                        onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                                        className="form-select"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Category</label>
                                    <select
                                        value={newTask.category}
                                        onChange={(e) => setNewTask({...newTask, category: e.target.value})}
                                        className="form-select"
                                    >
                                        <option value="general">General</option>
                                        <option value="work">Work</option>
                                        <option value="personal">Personal</option>
                                        <option value="health">Health</option>
                                        <option value="finance">Finance</option>
                                        <option value="education">Education</option>
                                        <option value="shopping">Shopping</option>
                                        <option value="travel">Travel</option>
                                        <option value="home">Home</option>
                                        <option value="family">Family</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Tags (comma-separated)</label>
                                <input
                                    type="text"
                                    value={newTask.tags.join(', ')}
                                    onChange={(e) => setNewTask({...newTask, tags: e.target.value.split(',').map(tag => tag.trim())})}
                                    placeholder="e.g., important, project, meeting"
                                    className="form-input"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="checkbox-label">
                                        <input
                                            type="checkbox"
                                            checked={newTask.recurring}
                                            onChange={(e) => setNewTask({...newTask, recurring: e.target.checked})}
                                        />
                                        Recurring Task
                                    </label>
                                </div>
                                {newTask.recurring && (
                                    <div className="form-group">
                                        <label>Recurring Pattern</label>
                                        <select
                                            value={newTask.recurring_pattern}
                                            onChange={(e) => setNewTask({...newTask, recurring_pattern: e.target.value})}
                                            className="form-select"
                                        >
                                            <option value="">Select pattern</option>
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button 
                                className="cancel-btn"
                                onClick={() => setShowCreateForm(false)}
                            >
                                Cancel
                            </button>
                            <button 
                                className="create-btn"
                                onClick={handleCreateTask}
                                disabled={!newTask.content.trim()}
                            >
                                Create Task
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Task Modal */}
            {editingTask && (
                <div className="modal-overlay">
                    <div className="modal-content large">
                        <div className="modal-header">
                            <h3>Edit Task</h3>
                            <button 
                                className="close-btn"
                                onClick={() => setEditingTask(null)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Task Title *</label>
                                <input
                                    type="text"
                                    value={editingTask.content}
                                    onChange={(e) => setEditingTask({...editingTask, content: e.target.value})}
                                    className="form-input"
                                />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={editingTask.description || ''}
                                    onChange={(e) => setEditingTask({...editingTask, description: e.target.value})}
                                    className="form-textarea"
                                    rows="3"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Due Date</label>
                                    <input
                                        type="datetime-local"
                                        value={editingTask.due_date ? editingTask.due_date.slice(0, 16) : ''}
                                        onChange={(e) => setEditingTask({...editingTask, due_date: e.target.value})}
                                        className="form-input"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Estimated Duration (minutes)</label>
                                    <input
                                        type="number"
                                        value={editingTask.estimated_duration || ''}
                                        onChange={(e) => setEditingTask({...editingTask, estimated_duration: e.target.value})}
                                        className="form-input"
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Priority</label>
                                    <select
                                        value={editingTask.priority}
                                        onChange={(e) => setEditingTask({...editingTask, priority: e.target.value})}
                                        className="form-select"
                                    >
                                        <option value="low">Low</option>
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Category</label>
                                    <select
                                        value={editingTask.category}
                                        onChange={(e) => setEditingTask({...editingTask, category: e.target.value})}
                                        className="form-select"
                                    >
                                        <option value="general">General</option>
                                        <option value="work">Work</option>
                                        <option value="personal">Personal</option>
                                        <option value="health">Health</option>
                                        <option value="finance">Finance</option>
                                        <option value="education">Education</option>
                                        <option value="shopping">Shopping</option>
                                        <option value="travel">Travel</option>
                                        <option value="home">Home</option>
                                        <option value="family">Family</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Progress (%)</label>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={editingTask.progress || 0}
                                    onChange={(e) => setEditingTask({...editingTask, progress: parseInt(e.target.value)})}
                                    className="progress-slider"
                                />
                                <span className="progress-value">{editingTask.progress || 0}%</span>
                            </div>
                            <div className="form-group">
                                <label>Tags (comma-separated)</label>
                                <input
                                    type="text"
                                    value={(editingTask.tags || []).join(', ')}
                                    onChange={(e) => setEditingTask({...editingTask, tags: e.target.value.split(',').map(tag => tag.trim())})}
                                    className="form-input"
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button 
                                className="cancel-btn"
                                onClick={() => setEditingTask(null)}
                            >
                                Cancel
                            </button>
                            <button 
                                className="save-btn"
                                onClick={() => handleUpdateTask(editingTask.id, editingTask)}
                                disabled={!editingTask.content.trim()}
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="task-content">
                {activeTab === 'active' && (
                    <div className="task-list">
                        {tasks.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">📝</div>
                                <h3>No active tasks</h3>
                                <p>Create your first task to get started!</p>
                                <button 
                                    className="create-first-btn"
                                    onClick={() => setShowCreateForm(true)}
                                >
                                    Create Task
                                </button>
                            </div>
                        ) : (
                            tasks.map((task) => (
                                <div 
                                    key={task.id} 
                                    className={`task-card ${isOverdue(task.due_date) ? 'overdue' : ''}`}
                                >
                                    <div className="task-header-row">
                                        <div className="task-selection">
                                            <input
                                                type="checkbox"
                                                checked={selectedTasks.includes(task.id)}
                                                onChange={() => handleTaskSelection(task.id)}
                                                className="task-checkbox"
                                            />
                                        </div>
                                        <div className="task-info">
                                            <div className="task-category">
                                                <span className="category-icon">
                                                    {getCategoryIcon(task.category)}
                                                </span>
                                                <span className="category-text">{task.category}</span>
                                            </div>
                                            <div 
                                                className="task-priority"
                                                style={{ backgroundColor: getPriorityColor(task.priority) }}
                                            >
                                                {task.priority}
                                            </div>
                                        </div>
                                        <div className="task-actions">
                                            <button 
                                                className="action-btn edit-btn"
                                                onClick={() => setEditingTask(task)}
                                                title="Edit Task"
                                            >
                                                ✏️
                                            </button>
                                            <button 
                                                className="action-btn complete-btn"
                                                onClick={() => handleMarkAsCompleted(task.id)}
                                                title="Mark as Completed"
                                            >
                                                ✅
                                            </button>
                                            <button 
                                                className="action-btn delete-btn"
                                                onClick={() => handleDeleteTask(task.id)}
                                                title="Delete Task"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                    <div className="task-content-text">
                                        <h4 className="task-title">{task.content}</h4>
                                        {task.description && (
                                            <p className="task-description">{task.description}</p>
                                        )}
                                        {task.tags && task.tags.length > 0 && (
                                            <div className="task-tags">
                                                {task.tags.map((tag, index) => (
                                                    <span key={index} className="tag">{tag}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="task-progress">
                                        <div className="progress-bar">
                                            <div 
                                                className="progress-fill"
                                                style={{ width: `${task.progress || 0}%` }}
                                            ></div>
                                        </div>
                                        <span className="progress-text">{task.progress || 0}%</span>
                                        <button 
                                            className="progress-btn"
                                            onClick={() => {
                                                const newProgress = Math.min(100, (task.progress || 0) + 25);
                                                handleUpdateProgress(task.id, newProgress);
                                            }}
                                        >
                                            +25%
                                        </button>
                                    </div>
                                    <div className="task-footer">
                                        <div className="task-due-date">
                                            <span className="due-label">Due:</span>
                                            <span className={`due-date ${isOverdue(task.due_date) ? 'overdue' : ''}`}>
                                                {formatDate(task.due_date)}
                                            </span>
                                        </div>
                                        {task.estimated_duration && (
                                            <div className="task-duration">
                                                <span className="duration-icon">⏱️</span>
                                                {formatDuration(task.estimated_duration)}
                                            </div>
                                        )}
                                        {isOverdue(task.due_date) && (
                                            <div className="overdue-badge">Overdue</div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'completed' && (
                    <div className="task-list">
                        {completedTasks.length === 0 ? (
                            <div className="empty-state">
                                <div className="empty-icon">✅</div>
                                <h3>No completed tasks</h3>
                                <p>Complete some tasks to see them here!</p>
                            </div>
                        ) : (
                            completedTasks.map((task) => (
                                <div key={task.id} className="task-card completed">
                                    <div className="task-header-row">
                                        <div className="task-info">
                                            <div className="task-category">
                                                <span className="category-icon">
                                                    {getCategoryIcon(task.category)}
                                                </span>
                                                <span className="category-text">{task.category}</span>
                                            </div>
                                            <div className="completed-badge">Completed</div>
                                        </div>
                                        <div className="task-actions">
                                            <button 
                                                className="action-btn delete-btn"
                                                onClick={() => handleDeleteTask(task.id)}
                                                title="Delete Task"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                    <div className="task-content-text">
                                        <h4 className="task-title">{task.content}</h4>
                                        {task.description && (
                                            <p className="task-description">{task.description}</p>
                                        )}
                                        {task.tags && task.tags.length > 0 && (
                                            <div className="task-tags">
                                                {task.tags.map((tag, index) => (
                                                    <span key={index} className="tag">{tag}</span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="task-footer">
                                        <div className="task-due-date">
                                            <span className="due-label">Was due:</span>
                                            <span className="due-date">{formatDate(task.due_date)}</span>
                                        </div>
                                        <div className="completed-date">
                                            Completed: {formatDate(task.completed_at)}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'statistics' && statistics && (
                    <div className="statistics-container">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <h3>Total Tasks</h3>
                                <div className="stat-value">{statistics.total_tasks}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Completed</h3>
                                <div className="stat-value">{statistics.completed_tasks}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Pending</h3>
                                <div className="stat-value">{statistics.pending_tasks}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Overdue</h3>
                                <div className="stat-value overdue">{statistics.overdue_tasks}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Completion Rate</h3>
                                <div className="stat-value">{statistics.completion_rate.toFixed(1)}%</div>
                            </div>
                            <div className="stat-card">
                                <h3>Avg. Completion Time</h3>
                                <div className="stat-value">
                                    {statistics.average_completion_time 
                                        ? `${statistics.average_completion_time.toFixed(1)}h`
                                        : 'N/A'
                                    }
                                </div>
                            </div>
                        </div>
                        
                        <div className="stats-charts">
                            <div className="chart-section">
                                <h3>Tasks by Priority</h3>
                                <div className="chart-bars">
                                    {Object.entries(statistics.tasks_by_priority).map(([priority, count]) => (
                                        <div key={priority} className="chart-bar">
                                            <div className="bar-label">{priority}</div>
                                            <div className="bar-container">
                                                <div 
                                                    className="bar-fill"
                                                    style={{ 
                                                        width: `${(count / statistics.total_tasks) * 100}%`,
                                                        backgroundColor: getPriorityColor(priority)
                                                    }}
                                                ></div>
                                            </div>
                                            <div className="bar-value">{count}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="chart-section">
                                <h3>Tasks by Category</h3>
                                <div className="chart-bars">
                                    {Object.entries(statistics.tasks_by_category).map(([category, count]) => (
                                        <div key={category} className="chart-bar">
                                            <div className="bar-label">{category}</div>
                                            <div className="bar-container">
                                                <div 
                                                    className="bar-fill"
                                                    style={{ 
                                                        width: `${(count / statistics.total_tasks) * 100}%`,
                                                        backgroundColor: '#3b82f6'
                                                    }}
                                                ></div>
                                            </div>
                                            <div className="bar-value">{count}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskManager;
