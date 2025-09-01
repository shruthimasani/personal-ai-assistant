import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Hero from './components/Hero';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import TaskManager from './components/TaskManager';
import About from './components/About';
import Features from './components/Features';

import { ThemeProvider } from './contexts/ThemeContext';
import authService from './services/auth';
import './styles/App.css';

// A wrapper to protect routes that require authentication
const PrivateRoute = ({ children }) => {
    const currentUser = authService.getCurrentUser();
    return currentUser ? children : <Navigate to="/login" />;
};

function App() {
    const [currentUser, setCurrentUser] = useState(undefined);

    useEffect(() => {
        const user = authService.getCurrentUser();
        setCurrentUser(user);
    }, []);

    const handleLogout = () => {
        authService.logout();
        setCurrentUser(undefined);
        window.location.href = "/";
    };

    return (
        <ThemeProvider>
            <Router>
                <div className="app-container">
                    <Header currentUser={currentUser} onLogout={handleLogout} />
                    
                    <main className="app-content">
                        <Routes>
                            <Route path="/" element={<Hero />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />
                            <Route 
                                path="/dashboard" 
                                element={
                                    <PrivateRoute>
                                        <Dashboard />
                                    </PrivateRoute>
                                } 
                            />
                            <Route
                                path="/chat"
                                element={
                                    <PrivateRoute>
                                        <Chat />
                                    </PrivateRoute>
                                }
                            />
                            <Route
                                path="/tasks"
                                element={
                                    <PrivateRoute>
                                        <TaskManager />
                                    </PrivateRoute>
                                }
                            />
                                <Route path="/about" element={<About />} />
                                <Route path="/features" element={<Features />} />

                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </main>
                </div>
            </Router>
        </ThemeProvider>
    );
}

export default App;