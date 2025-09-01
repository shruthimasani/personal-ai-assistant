// frontend/src/services/chatService.js

import apiClient from './api';

const chatService = {
  sendMessage(message) {
    return apiClient.post('/chat/', { message });
  },

  getHistory() {
    return apiClient.get('/chat/history');
  },

  // Enhanced Task Management Methods
  /**
   * Get tasks with filtering and pagination.
   * @param {object} filters - Filter options (status, priority, category, search, etc.)
   * @param {number} limit - Number of tasks to fetch
   * @param {number} offset - Offset for pagination
   */
  getTasks(filters = {}, limit = 50, offset = 0) {
    const params = { limit, offset, ...filters };
    return apiClient.get('/tasks/', { params });
  },

  /**
   * Get a specific task by ID.
   * @param {string} taskId - The task ID
   */
  getTask(taskId) {
    return apiClient.get(`/tasks/${taskId}`);
  },

  /**
   * Create a new task with enhanced features.
   * @param {object} taskData - Complete task data
   */
  createTask(taskData) {
    return apiClient.post('/tasks/', taskData);
  },

  /**
   * Update a task with enhanced features.
   * @param {string} taskId - The task ID
   * @param {object} taskData - Updated task data
   */
  updateTask(taskId, taskData) {
    return apiClient.put(`/tasks/${taskId}`, taskData);
  },

  /**
   * Delete a task.
   * @param {string} taskId - The task ID
   */
  deleteTask(taskId) {
    return apiClient.delete(`/tasks/${taskId}`);
  },

  /**
   * Mark a task as completed.
   * @param {string} taskId - The task ID
   */
  completeTask(taskId) {
    return apiClient.put(`/tasks/${taskId}/complete`);
  },

  /**
   * Update task progress.
   * @param {string} taskId - The task ID
   * @param {number} progress - Progress percentage (0-100)
   */
  updateTaskProgress(taskId, progress) {
    return apiClient.put(`/tasks/${taskId}/progress?progress=${progress}`);
  },

  /**
   * Bulk update multiple tasks.
   * @param {Array} taskIds - Array of task IDs
   * @param {object} updates - Updates to apply
   */
  bulkUpdateTasks(taskIds, updates) {
    return apiClient.post('/tasks/bulk-update', {
      task_ids: taskIds,
      updates: updates
    });
  },

  /**
   * Get task statistics.
   */
  getTaskStatistics() {
    return apiClient.get('/tasks/statistics/overview');
  },

  /**
   * Get overdue tasks.
   */
  getOverdueTasks() {
    return apiClient.get('/tasks/overdue');
  },

  /**
   * Get upcoming tasks.
   * @param {number} days - Number of days to look ahead
   */
  getUpcomingTasks(days = 7) {
    return apiClient.get(`/tasks/upcoming?days=${days}`);
  },

  // Legacy methods for backward compatibility
  /**
   * @deprecated Use getTasks() instead
   */
  getTasksLegacy() {
    return apiClient.get('/chat/tasks');
  },

  /**
   * @deprecated Use getTaskHistory() instead
   */
  getTaskHistory() {
    return apiClient.get('/chat/tasks/history');
  },

  /**
   * @deprecated Use createTask() instead
   */
  createTaskLegacy(content, dueDate) {
    return apiClient.post('/chat/tasks', { content, due_date: dueDate });
  },

  /**
   * @deprecated Use updateTask() instead
   */
  updateTaskLegacy(taskId, taskData) {
    return apiClient.put(`/chat/tasks/${taskId}`, taskData);
  },

  /**
   * @deprecated Use completeTask() instead
   */
  markTaskAsDone(taskId) {
    return apiClient.put(`/chat/tasks/${taskId}/done`);
  },

  /**
   * Sends a request to clear the user's chat history.
   */
  clearHistory() {
    return apiClient.delete('/chat/history/clear');
  },

  // New enhanced features

  /**
   * Upload a file to the chat.
   * @param {File} file - The file to upload.
   * @param {string} description - Optional description for the file.
   */
  uploadFile(file, description = '') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('description', description);
    
    return apiClient.post('/chat/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Send a voice message.
   * @param {Blob} audioBlob - The audio blob from recording.
   */
  sendVoiceMessage(audioBlob) {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'voice-message.wav');
    
    return apiClient.post('/chat/voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Add a reaction to a message.
   * @param {string} messageId - The ID of the message.
   * @param {string} reaction - The reaction emoji.
   */
  addReaction(messageId, reaction) {
    return apiClient.post(`/chat/messages/${messageId}/reactions`, {
      reaction,
    });
  },

  /**
   * Get message reactions.
   * @param {string} messageId - The ID of the message.
   */
  getMessageReactions(messageId) {
    return apiClient.get(`/chat/messages/${messageId}/reactions`);
  },

  /**
   * Get user analytics.
   */
  getUserAnalytics() {
    return apiClient.get('/chat/analytics/user');
  },

  /**
   * Get chat analytics.
   * @param {string} sessionId - Optional session ID for specific session analytics.
   */
  getChatAnalytics(sessionId = null) {
    const params = sessionId ? { session_id: sessionId } : {};
    return apiClient.get('/chat/analytics/chat', { params });
  },

  /**
   * Get user notifications.
   * @param {boolean} unreadOnly - Whether to fetch only unread notifications.
   */
  getNotifications(unreadOnly = false) {
    const params = unreadOnly ? { unread: true } : {};
    return apiClient.get('/chat/notifications', { params });
  },

  /**
   * Mark notification as read.
   * @param {string} notificationId - The ID of the notification.
   */
  markNotificationAsRead(notificationId) {
    return apiClient.put(`/chat/notifications/${notificationId}/read`);
  },

  /**
   * Get user profile.
   */
  getUserProfile() {
    return apiClient.get('/chat/profile');
  },

  /**
   * Update user profile.
   * @param {object} profileData - The profile data to update.
   */
  updateUserProfile(profileData) {
    return apiClient.put('/chat/profile', profileData);
  },

  /**
   * Get user settings.
   */
  getUserSettings() {
    return apiClient.get('/chat/settings');
  },

  /**
   * Update user settings.
   * @param {object} settingsData - The settings data to update.
   */
  updateUserSettings(settingsData) {
    return apiClient.put('/chat/settings', settingsData);
  },

  /**
   * Search through chat history, tasks, and files.
   * @param {string} query - The search query.
   * @param {object} filters - Optional filters for the search.
   */
  search(query, filters = {}) {
    return apiClient.post('/chat/search', {
      query,
      filters,
    });
  },

  /**
   * Get chat sessions.
   * @param {number} limit - Number of sessions to fetch.
   * @param {number} offset - Offset for pagination.
   */
  getChatSessions(limit = 10, offset = 0) {
    return apiClient.get('/chat/sessions', {
      params: { limit, offset },
    });
  },

  /**
   * Get files uploaded by the user.
   * @param {number} limit - Number of files to fetch.
   * @param {number} offset - Offset for pagination.
   */
  getUserFiles(limit = 10, offset = 0) {
    return apiClient.get('/chat/files', {
      params: { limit, offset },
    });
  },

  /**
   * Delete a file.
   * @param {string} fileId - The ID of the file to delete.
   */
  deleteFile(fileId) {
    return apiClient.delete(`/chat/files/${fileId}`);
  },

  /**
   * Get file download URL.
   * @param {string} fileId - The ID of the file.
   */
  getFileDownloadUrl(fileId) {
    return apiClient.get(`/chat/files/${fileId}/download`);
  },

  /**
   * Get all chat sessions.
   */
  getChatSessions() {
    return apiClient.get('/chat/sessions/');
  },

  /**
   * Start a new chat session.
   * @param {string} name - The name of the session.
   */
  startChatSession(name) {
    return apiClient.post('/chat/sessions/', { name });
  },

  /**
   * End a chat session.
   * @param {string} sessionId - The ID of the session to end.
   */
  endChatSession(sessionId) {
    return apiClient.delete(`/chat/sessions/${sessionId}/`);
  },

  /**
   * Get messages for a specific session.
   * @param {string} sessionId - The ID of the session.
   */
  getSessionMessages(sessionId) {
    return apiClient.get(`/chat/sessions/${sessionId}/messages/`);
  },

  /**
   * Send message to a specific session.
   * @param {string} sessionId - The ID of the session.
   * @param {string} message - The message to send.
   */
  sendMessageToSession(sessionId, message) {
    return apiClient.post(`/chat/sessions/${sessionId}/messages/`, { message });
  },

  /**
   * Get dashboard statistics.
   */
  getDashboardStats() {
    return apiClient.get('/chat/dashboard/stats');
  },

  /**
   * Get recent activities.
   * @param {number} limit - Number of activities to fetch.
   */
  getRecentActivities(limit = 10) {
    return apiClient.get('/chat/activities/recent', {
      params: { limit },
    });
  },

  /**
   * Export chat data.
   * @param {string} format - The export format (json, csv, pdf).
   * @param {object} filters - Optional filters for the export.
   */
  exportChatData(format = 'json', filters = {}) {
    return apiClient.post('/chat/export', {
      format,
      filters,
    });
  },

  /**
   * Get AI insights and recommendations.
   */
  getAIInsights() {
    return apiClient.get('/chat/insights');
  },

  /**
   * Send feedback about the AI response.
   * @param {string} messageId - The ID of the message.
   * @param {string} feedback - The feedback (positive, negative, neutral).
   * @param {string} comment - Optional comment.
   */
  sendFeedback(messageId, feedback, comment = '') {
    return apiClient.post(`/chat/messages/${messageId}/feedback`, {
      feedback,
      comment,
    });
  },

  /**
   * Get conversation summary.
   * @param {string} sessionId - The session ID to summarize.
   */
  getConversationSummary(sessionId) {
    return apiClient.get(`/chat/sessions/${sessionId}/summary`);
  },

  /**
   * Generate conversation summary for a date range.
   * @param {string} startDate - Start date in YYYY-MM-DD format.
   * @param {string} endDate - End date in YYYY-MM-DD format.
   */
  getConversationSummaryByDate(startDate, endDate) {
    return apiClient.get('/chat/summary/by-date', {
      params: { start_date: startDate, end_date: endDate },
    });
  },
};

export default chatService;
