import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import authService from '../services/auth';
import './Header.css';

const Header = ({ currentUser, onLogout }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const location = useLocation();
    const { isDark, toggleTheme } = useTheme();

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 50);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const toggleMenu = () => {
        setIsMenuOpen(!isMenuOpen);
    };

    const handleLogout = () => {
        setIsMenuOpen(false);
        setShowDropdown(false);
        onLogout();
    };

    const isActive = (path) => location.pathname === path;

    return (
        <header className={`header ${isScrolled ? 'header-scrolled' : ''}`}>
            <div className="header-container">
                <Link to={currentUser ? "/dashboard" : "/"} className="header-brand">
                    <div className="brand-logo">
                        <span className="brand-icon">🧠</span>
                        <span className="brand-text">Maya</span>
                    </div>
                </Link>

                <nav className={`header-nav ${isMenuOpen ? 'nav-open' : ''}`}>
                    {currentUser ? (
                        <>
                            <Link 
                                to="/dashboard" 
                                className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Dashboard
                            </Link>
                            <Link 
                                to="/chat" 
                                className={`nav-link ${isActive('/chat') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Chat
                            </Link>
                            <Link 
                                to="/tasks" 
                                className={`nav-link ${isActive('/tasks') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Tasks
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link 
                                to="/" 
                                className={`nav-link ${isActive('/') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Home
                            </Link>
                            <Link 
                                to="/about" 
                                className={`nav-link ${isActive('/about') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                About
                            </Link>
                            <Link 
                                to="/features" 
                                className={`nav-link ${isActive('/features') ? 'active' : ''}`}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Features
                            </Link>
                        </>
                    )}
                </nav>

                <div className="header-actions">
                    {/* Theme Toggle */}
                    <button 
                        className="theme-toggle-btn"
                        onClick={toggleTheme}
                        aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                        title={`Switch to ${isDark ? 'light' : 'dark'} theme`}
                    >
                        {isDark ? '☀️' : '🌙'}
                    </button>
                    
                    {currentUser ? (
                        <div className="user-menu">
                            <button 
                                className="user-avatar"
                                onClick={() => setShowDropdown(!showDropdown)}
                                aria-label="User menu"
                            >
                                <span className="avatar-initial">
                                    {currentUser.email ? currentUser.email[0].toUpperCase() : 'U'}
                                </span>
                            </button>
                            
                            {showDropdown && (
                                <div className="user-dropdown">
                                    <div className="user-info">
                                        <span className="user-email">{currentUser.email}</span>
                                    </div>
                                    <div className="dropdown-divider"></div>
                                    <button 
                                        className="dropdown-item"
                                        onClick={handleLogout}
                                    >
                                        <span className="dropdown-icon">🚪</span>
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="btn btn-outline">
                                Login
                            </Link>
                            <Link to="/register" className="btn btn-primary">
                                Get Started
                            </Link>
                        </div>
                    )}

                    <button 
                        className={`mobile-menu-toggle ${isMenuOpen ? 'active' : ''}`}
                        onClick={toggleMenu}
                        aria-label="Toggle menu"
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;
