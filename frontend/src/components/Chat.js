import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import chatService from '../services/chatService';
import ttsService from '../services/ttsService';
import { safeMarkdownRender } from '../utils/markdownRenderer';
import './Chat.css';

const Chat = () => {
    const { isDark } = useTheme();
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingHistory, setLoadingHistory] = useState(true);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [showFileUpload, setShowFileUpload] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [messageReactions, setMessageReactions] = useState({});
    const [chatMode, setChatMode] = useState('chat');
    const [isMuted, setIsMuted] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearch, setShowSearch] = useState(false);
    const [editingMessage, setEditingMessage] = useState(null);
    const [editText, setEditText] = useState('');
    const [showSessions, setShowSessions] = useState(false);
    const [sessions, setSessions] = useState([]);
    const [currentSession, setCurrentSession] = useState(null);
    const [sessionName, setSessionName] = useState('');
    const [showNewSessionModal, setShowNewSessionModal] = useState(false);
    const [userAtBottom, setUserAtBottom] = useState(true);
    
    // Refs
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const fileInputRef = useRef(null);
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);
    const messagesContainerRef = useRef(null);

    // Load draft from localStorage
    useEffect(() => {
        const savedDraft = localStorage.getItem('chatDraft');
        if (savedDraft) {
            setInputMessage(savedDraft);
        }
    }, []);

    // Save draft to localStorage
    useEffect(() => {
        if (inputMessage.trim()) {
            localStorage.setItem('chatDraft', inputMessage);
        } else {
            localStorage.removeItem('chatDraft');
        }
    }, [inputMessage]);

    // Load sessions
    useEffect(() => {
        loadSessions();
    }, []);

    // Load messages when session changes
    useEffect(() => {
        if (currentSession) {
            loadSessionMessages(currentSession.id);
        } else {
            loadChatHistory();
        }
    }, [currentSession]);

    // Auto-scroll to bottom only when user is at bottom
    useEffect(() => {
        if (userAtBottom) {
            scrollToBottom();
        }
    }, [messages, userAtBottom]);

    // Handle scroll position detection
    const handleScroll = useCallback(() => {
        if (messagesContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current;
            const isAtBottom = scrollTop + clientHeight >= scrollHeight - 100;
            setUserAtBottom(isAtBottom);
        }
    }, []);

    // Add scroll listener
    useEffect(() => {
        const container = messagesContainerRef.current;
        if (container) {
            container.addEventListener('scroll', handleScroll);
            return () => container.removeEventListener('scroll', handleScroll);
        }
    }, [handleScroll]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const loadSessions = async () => {
        try {
            const response = await chatService.getChatSessions();
            const sessionsData = response.data || [];
            setSessions(sessionsData);
            
            if (!currentSession && sessionsData.length > 0) {
                setCurrentSession(sessionsData[0]);
            }
        } catch (error) {
            console.error('Error loading sessions:', error);
        }
    };

    const loadSessionMessages = async (sessionId) => {
        try {
            setLoadingHistory(true);
            const response = await chatService.getSessionMessages(sessionId);
            const sessionMessages = response.data || [];
            
            if (sessionMessages.length === 0) {
                setMessages([{
                    id: 1,
                    type: 'ai',
                    content: 'Hello! I\'m Maya, your personal AI assistant. How can I help you today?',
                    timestamp: new Date(),
                    avatar: '🧠',
                    reactions: {}
                }]);
            } else {
                const formattedMessages = sessionMessages.map((msg, index) => ({
                    id: index + 1,
                    type: msg.sender === 'user' ? 'user' : 'ai',
                    content: msg.text,
                    timestamp: new Date(msg.timestamp || Date.now()),
                    avatar: msg.sender === 'user' ? '👤' : '🧠',
                    reactions: msg.reactions || {}
                }));
                setMessages(formattedMessages);
            }
        } catch (error) {
            console.error('Error loading session messages:', error);
            
            let errorMessage = 'Hello! I\'m Maya, your personal AI assistant. How can I help you today?';
            
            if (error.response?.status === 500) {
                errorMessage = 'Unable to load chat history due to database error. Starting fresh conversation.';
            } else if (error.response?.status === 404) {
                errorMessage = 'Session not found. Starting a new conversation.';
            }
            
            setMessages([{
                id: 1,
                type: 'ai',
                content: errorMessage,
                timestamp: new Date(),
                avatar: '🧠',
                reactions: {}
            }]);
        } finally {
            setLoadingHistory(false);
        }
    };

    const loadChatHistory = async () => {
        try {
            setLoadingHistory(true);
            const response = await chatService.getHistory();
            const history = response?.data || [];
            
            if (!Array.isArray(history) || history.length === 0) {
                setMessages([{
                    id: 1,
                    type: 'ai',
                    content: 'Hello! I\'m Maya, your personal AI assistant. How can I help you today?',
                    timestamp: new Date(),
                    avatar: '🧠',
                    reactions: {}
                }]);
            } else {
                const formattedMessages = history.map((msg, index) => ({
                    id: index + 1,
                    type: msg.sender === 'user' ? 'user' : 'ai',
                    content: msg.text,
                    timestamp: new Date(),
                    avatar: msg.sender === 'user' ? '👤' : '🧠',
                    reactions: {}
                }));
                setMessages(formattedMessages);
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
            setMessages([{
                id: 1,
                type: 'ai',
                content: 'Hello! I\'m Maya, your personal AI assistant. How can I help you today?',
                timestamp: new Date(),
                avatar: '🧠',
                reactions: {}
            }]);
        } finally {
            setLoadingHistory(false);
        }
    };

    const createNewSession = async () => {
        if (!sessionName.trim()) return;
        
        try {
            const response = await chatService.startChatSession(sessionName.trim());
            const newSession = response.data;
            setSessions(prev => [newSession, ...prev]);
            setCurrentSession(newSession);
            setSessionName('');
            setShowNewSessionModal(false);
            
            setMessages([{
                id: 1,
                type: 'ai',
                content: `Hello! I'm Maya, your personal AI assistant. This is a new conversation: "${sessionName.trim()}". How can I help you today?`,
                timestamp: new Date(),
                avatar: '🧠',
                reactions: {}
            }]);
        } catch (error) {
            console.error('Error creating new session:', error);
            alert('Failed to create new session. Please try again.');
        }
    };

    const switchSession = (session) => {
        setCurrentSession(session);
        setShowSessions(false);
    };

    const deleteSession = async (sessionId) => {
        if (!window.confirm('Are you sure you want to delete this session?')) return;
        
        try {
            await chatService.endChatSession(sessionId);
            setSessions(prev => prev.filter(s => s.id !== sessionId));
            
            if (currentSession && currentSession.id === sessionId) {
                setCurrentSession(null);
                loadChatHistory();
            }
        } catch (error) {
            console.error('Error deleting session:', error);
        }
    };

    const startNewChat = () => {
        setCurrentSession(null);
        setMessages([{
            id: 1,
            type: 'ai',
            content: 'Hello! I\'m Maya, your personal AI assistant. This is a completely new conversation. How can I help you today?',
            timestamp: new Date(),
            avatar: '🧠',
            reactions: {}
        }]);
        setInputMessage('');
        localStorage.removeItem('chatDraft');
    };

    const clearChat = () => {
        if (window.confirm('Are you sure you want to clear this conversation? This action cannot be undone.')) {
            setMessages([{
                id: 1,
                type: 'ai',
                content: 'Hello! I\'m Maya, your personal AI assistant. How can I help you today?',
                timestamp: new Date(),
                avatar: '🧠',
                reactions: {}
            }]);
            setInputMessage('');
            localStorage.removeItem('chatDraft');
        }
    };

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || isLoading) return;

        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: inputMessage.trim(),
            timestamp: new Date(),
            avatar: '👤',
            reactions: {}
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsLoading(true);
        setIsTyping(true);
        setShowEmojiPicker(false);

        try {
            let response;
            if (currentSession) {
                response = await chatService.sendMessageToSession(currentSession.id, inputMessage.trim());
            } else {
                response = await chatService.sendMessage(inputMessage.trim());
            }
            
            const aiResponse = {
                id: Date.now() + 1,
                type: 'ai',
                content: response.data.response,
                timestamp: new Date(),
                avatar: '🧠',
                reactions: {}
            };
            
            setMessages(prev => [...prev, aiResponse]);
            
            // Auto-play TTS if not muted
            if (!isMuted && ttsService.isSupported()) {
                ttsService.speak(response.data.response);
            }
        } catch (error) {
            console.error('Error sending message:', error);
            
            let errorMessage = 'Sorry, I encountered an error. Please try again.';
            
            if (error.response?.status === 500) {
                errorMessage = 'Database connection error. Please try again in a moment.';
            } else if (error.response?.status === 401) {
                errorMessage = 'Authentication error. Please log in again.';
            } else if (error.response?.status === 404) {
                errorMessage = 'Session not found. Please create a new chat session.';
            }
            
            const errorResponse = {
                id: Date.now() + 1,
                type: 'ai',
                content: errorMessage,
                timestamp: new Date(),
                avatar: '🧠',
                reactions: {}
            };
            
            setMessages(prev => [...prev, errorResponse]);
        } finally {
            setIsLoading(false);
            setIsTyping(false);
        }
    };

    const handleEditMessage = (message) => {
        setEditingMessage(message.id);
        setEditText(message.content);
    };

    const handleEditSubmit = async () => {
        if (!editText.trim() || !editingMessage) return;

        // Update the message in the UI
        setMessages(prev => prev.map(msg => 
            msg.id === editingMessage 
                ? { ...msg, content: editText.trim() }
                : msg
        ));

        // Re-send the edited message
        setInputMessage(editText.trim());
        setEditingMessage(null);
        setEditText('');
        
        // Send the edited message
        await handleSendMessage();
    };

    const handleEditCancel = () => {
        setEditingMessage(null);
        setEditText('');
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (editingMessage) {
                handleEditSubmit();
            } else {
                handleSendMessage();
            }
        }
    };

    const handleEmojiClick = (emoji) => {
        if (editingMessage) {
            setEditText(prev => prev + emoji);
        } else {
            setInputMessage(prev => prev + emoji);
        }
        setShowEmojiPicker(false);
    };

    const handleVoiceRecord = async () => {
        if (!isRecording) {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                mediaRecorderRef.current = new MediaRecorder(stream);
                audioChunksRef.current = [];

                mediaRecorderRef.current.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };

                mediaRecorderRef.current.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
                    // Here you would typically send the audio to a speech-to-text service
                    // For now, we'll simulate it
                    const simulatedText = "This is a simulated voice message";
                    setInputMessage(simulatedText);
                };

                mediaRecorderRef.current.start();
                setIsRecording(true);
            } catch (error) {
                console.error('Error accessing microphone:', error);
                alert('Unable to access microphone. Please check permissions.');
            }
        } else {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
            mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
        }
    };

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            setShowFileUpload(true);
        }
    };

    const handleFileSend = async () => {
        if (!selectedFile) return;

        const fileMessage = {
            id: Date.now(),
            type: 'user',
            content: `📎 ${selectedFile.name}`,
            timestamp: new Date(),
            avatar: '👤',
            reactions: {},
            file: selectedFile
        };

        setMessages(prev => [...prev, fileMessage]);
        setSelectedFile(null);
        setShowFileUpload(false);
        setChatMode('chat');
    };

    const handleReaction = (messageId, reaction) => {
        setMessageReactions(prev => ({
            ...prev,
            [messageId]: {
                ...prev[messageId],
                [reaction]: (prev[messageId]?.[reaction] || 0) + 1
            }
        }));
    };

    const copyMessage = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            // You could add a toast notification here
        } catch (error) {
            console.error('Failed to copy message:', error);
        }
    };

    const speakMessage = (text) => {
        if (!isMuted && ttsService.isSupported()) {
            ttsService.speak(text);
        }
    };

    const toggleMute = () => {
        setIsMuted(prev => !prev);
        if (isMuted) {
            ttsService.stop();
        }
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatSessionDate = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Today';
        if (diffDays === 2) return 'Yesterday';
        if (diffDays <= 7) return `${diffDays - 1} days ago`;
        return date.toLocaleDateString();
    };

    // Filter messages for search
    const filteredMessages = searchQuery 
        ? messages.filter(msg => 
            msg.content.toLowerCase().includes(searchQuery.toLowerCase())
          )
        : messages;

    if (loadingHistory) {
        return (
            <div className="chat-container">
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p>Loading chat...</p>
                </div>
            </div>
        );
    }

    // Find the last user message to determine if AI is currently responding
    const lastMessage = messages[messages.length - 1];
    return (
        <div className={`chat-container ${isDark ? 'dark-theme' : ''}`}>
            {/* Sessions Sidebar */}
            {showSessions && (
                <div className="sessions-sidebar">
                    <div className="sessions-header">
                        <h3>Chat Sessions</h3>
                        <button 
                            className="close-sessions-btn"
                            onClick={() => setShowSessions(false)}
                        >
                            ✕
                        </button>
                    </div>
                    
                    <div className="sessions-list">
                        <button 
                            className="new-session-btn"
                            onClick={() => setShowNewSessionModal(true)}
                        >
                            <span className="btn-icon">➕</span>
                            New Chat
                        </button>
                        
                        {sessions.map((session) => (
                            <div 
                                key={session.id} 
                                className={`session-item ${currentSession?.id === session.id ? 'active' : ''}`}
                            >
                                <div 
                                    className="session-content"
                                    onClick={() => switchSession(session)}
                                >
                                    <div className="session-info">
                                        <h4 className="session-name">{session.name}</h4>
                                        <p className="session-date">{formatSessionDate(session.created_at)}</p>
                                    </div>
                                    <div className="session-message-count">
                                        {session.message_count || 0} messages
                                    </div>
                                </div>
                                <button 
                                    className="delete-session-btn"
                                    onClick={() => deleteSession(session.id)}
                                    title="Delete session"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Main Chat Area */}
            <div className="chat-main">
                {/* Chat Header */}
                <div className="chat-header">
                    <div className="chat-header-info">
                        <button 
                            className="sessions-toggle-btn"
                            onClick={() => setShowSessions(!showSessions)}
                            title="Toggle sessions"
                        >
                            📋
                        </button>
                        <div className="chat-avatar">
                            <span className="avatar-icon">🧠</span>
                        </div>
                        <div className="chat-details">
                            <h3>{currentSession ? currentSession.name : 'Maya AI Assistant'}</h3>
                            <div className="chat-status">
                                <span className="status-dot"></span>
                                <span className="status-text">Online</span>
                            </div>
                        </div>
                    </div>
                    <div className="chat-actions">
                        <button 
                            className="action-btn search-btn"
                            onClick={() => setShowSearch(!showSearch)}
                            title="Search messages"
                        >
                            🔍
                        </button>
                        <button 
                            className="action-btn clear-chat-btn"
                            onClick={clearChat}
                            title="Clear chat"
                        >
                            🗑️
                        </button>
                        <button 
                            className="action-btn new-chat-btn"
                            onClick={startNewChat}
                            title="New Chat"
                        >
                            ➕
                        </button>
                        <button 
                            className={`action-btn ${chatMode === 'voice' ? 'active' : ''}`}
                            onClick={() => setChatMode(chatMode === 'voice' ? 'chat' : 'voice')}
                            title="Voice Mode"
                        >
                            🎤
                        </button>
                        <button 
                            className={`action-btn ${chatMode === 'file' ? 'active' : ''}`}
                            onClick={() => setChatMode(chatMode === 'file' ? 'chat' : 'file')}
                            title="File Upload"
                        >
                            📁
                        </button>
                        <button 
                            className={`action-btn mute-btn ${isMuted ? 'muted' : ''}`}
                            onClick={toggleMute}
                            title={isMuted ? 'Unmute TTS' : 'Mute TTS'}
                        >
                            {isMuted ? '🔇' : '🔊'}
                        </button>
                        <button 
                            className="action-btn"
                            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                            title="Emoji"
                        >
                            😊
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                {showSearch && (
                    <div className="search-container">
                        <input
                            type="text"
                            placeholder="Search messages..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="search-input"
                        />
                        <button 
                            className="close-search-btn"
                            onClick={() => {
                                setShowSearch(false);
                                setSearchQuery('');
                            }}
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Chat Messages */}
                <div className="chat-messages" ref={messagesContainerRef}>
                    {filteredMessages.map((message, idx) => (
                        <div key={message.id} className={`message message-${message.type}`}>
                            <div className="message-avatar">
                                {message.avatar}
                            </div>
                            <div className="message-content">
                                <div className={`message-bubble`}>
                                    {editingMessage === message.id ? (
                                        <div className="edit-message-container">
                                            <textarea
                                                value={editText}
                                                onChange={(e) => setEditText(e.target.value)}
                                                onKeyDown={handleKeyDown}
                                                className="edit-message-input"
                                                autoFocus
                                            />
                                            <div className="edit-actions">
                                                <button 
                                                    className="edit-save-btn"
                                                    onClick={handleEditSubmit}
                                                >
                                                    Save
                                                </button>
                                                <button 
                                                    className="edit-cancel-btn"
                                                    onClick={handleEditCancel}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div 
                                                className="message-text"
                                                dangerouslySetInnerHTML={{ 
                                                    __html: safeMarkdownRender(message.content) 
                                                }}
                                            />
                                            <span className="message-time" title={message.timestamp.toLocaleString()}>
                                                {formatTime(message.timestamp)}
                                            </span>
                                            {/* Message Reactions */}
                                            {Object.keys(message.reactions || {}).length > 0 && (
                                                <div className="message-reactions">
                                                    {Object.entries(message.reactions).map(([reaction, count]) => (
                                                        <span key={reaction} className="reaction-badge">
                                                            {reaction} {count}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                            {/* Message Actions */}
                                            <div className="message-actions">
                                                {message.type === 'user' && (
                                                    <button 
                                                        className="action-btn edit-btn"
                                                        onClick={() => handleEditMessage(message)}
                                                        title="Edit message"
                                                    >
                                                        ✏️
                                                    </button>
                                                )}
                                                {message.type === 'ai' && (
                                                    <>
                                                        <button 
                                                            className="action-btn copy-btn"
                                                            onClick={() => copyMessage(message.content)}
                                                            title="Copy message"
                                                        >
                                                            📋
                                                        </button>
                                                        <button 
                                                            className="action-btn tts-btn"
                                                            onClick={() => speakMessage(message.content)}
                                                            title="Read aloud"
                                                        >
                                                            🔊
                                                        </button>
                                                    </>
                                                )}
                                                <button 
                                                    className="reaction-btn"
                                                    onClick={() => handleReaction(message.id, '👍')}
                                                    title="Thumbs up"
                                                >
                                                    👍
                                                </button>
                                                <button 
                                                    className="reaction-btn"
                                                    onClick={() => handleReaction(message.id, '👎')}
                                                    title="Thumbs down"
                                                >
                                                    👎
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {/* Dedicated AI thinking bubble at the end */}
                    {isTyping && (
                        <div className="message message-ai">
                            <div className="message-avatar">🧠</div>
                            <div className="message-content">
                                <div className="message-bubble">
                                    <div className="typing-indicator">
                                        <span className="typing-text">Typing<span className="typing-dots"><span>.</span><span>.</span><span>.</span></span></span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Chat Input */}
                <div className="chat-input-container">
                    <div className="chat-input-wrapper">
                        
                        <div className="input-field-container">
                            <textarea
                                ref={inputRef}
                                className="chat-input"
                                value={inputMessage}
                                onChange={(e) => setInputMessage(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask Maya..."
                                disabled={chatMode !== 'chat'}
                                rows="1"
                            />
                            
                            {showEmojiPicker && (
                                <div className="emoji-picker">
                                    <div className="emoji-grid">
                                        {['😊', '😂', '❤️', '👍', '🎉', '🔥', '💯', '✨', '🌟', '💪', '👏', '🙏', '🤔', '😎', '🥳', '😍'].map((emoji) => (
                                            <button 
                                                key={emoji}
                                                className="emoji-btn"
                                                onClick={() => handleEmojiClick(emoji)}
                                            >
                                                {emoji}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        <button 
                            className={`send-btn ${inputMessage.trim() ? 'active' : ''}`}
                            onClick={handleSendMessage}
                            disabled={!inputMessage.trim() || isLoading || chatMode !== 'chat'}
                        >
                            ➤
                        </button>
                    </div>
                    
                    {/* Chat Suggestions */}
                    <div className="chat-suggestions">
                        <button 
                            className="suggestion-btn"
                            onClick={() => setInputMessage('Tell me a joke')}
                        >
                            Tell me a joke
                        </button>
                        <button 
                            className="suggestion-btn"
                            onClick={() => setInputMessage('What\'s the weather like?')}
                        >
                            Weather
                        </button>
                        <button 
                            className="suggestion-btn"
                            onClick={() => setInputMessage('Help me with a task')}
                        >
                            Create a task
                        </button>
                        <button 
                            className="suggestion-btn"
                            onClick={() => setInputMessage('What can you do?')}
                        >
                            Your capabilities
                        </button>
                    </div>
                </div>
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                style={{ display: 'none' }}
                accept="*/*"
            />

            {/* File Upload Modal */}
            {showFileUpload && (
                <div className="file-upload-modal">
                    <div className="file-upload-content">
                        <h3>Upload File</h3>
                        <p>Selected file: {selectedFile?.name}</p>
                        <div className="file-upload-actions">
                            <button 
                                className="cancel-btn"
                                onClick={() => {
                                    setShowFileUpload(false);
                                    setSelectedFile(null);
                                }}
                            >
                                Cancel
                            </button>
                            <button 
                                className="send-file-btn"
                                onClick={handleFileSend}
                            >
                                Send File
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* New Session Modal */}
            {showNewSessionModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Create New Chat Session</h3>
                            <button 
                                className="close-btn"
                                onClick={() => setShowNewSessionModal(false)}
                            >
                                ✕
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Session Name</label>
                                <input
                                    type="text"
                                    value={sessionName}
                                    onChange={(e) => setSessionName(e.target.value)}
                                    placeholder="Enter session name"
                                    className="form-input"
                                    onKeyDown={(e) => e.key === 'Enter' && createNewSession()}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button 
                                className="cancel-btn"
                                onClick={() => setShowNewSessionModal(false)}
                            >
                                Cancel
                            </button>
                            <button 
                                className="create-btn"
                                onClick={createNewSession}
                                disabled={!sessionName.trim()}
                            >
                                Create Session
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Chat;
