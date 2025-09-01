import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/auth';

const internalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap');

    :root {
        --primary-color: #6a5acd;
        --primary-color-light: #8979e0;
        --background-color: #f5f5f5; /* UPDATED: page background white */
        --surface-color: rgba(255, 255, 255, 0.15); /* Semi-transparent for glass effect */
        --text-color: #0d0c22;
        --text-muted-color: #666;
        --error-color: #ff5252;
        --success-color: #4caf50;
        --border-color: rgba(0, 0, 0, 0.1);
    }

    body, html {
        height: 100%;
        margin: 0;
        padding: 0;
    }

    .login-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 90vh; /* cover full viewport height */
    width: 1600px;       /* fixed width */
    margin-left: 0px; /* push container to the right */
    background-color: rgba(235, 232, 232, 1); /* semi-transparent white background */
    font-family: 'Inter', sans-serif;
    padding: 20px;
    position: relative;
    overflow: hidden;
    border-radius: 16px; /* optional rounded corners */
}


    .login-card {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 480px; /* slightly wider */
        padding: 40px;
        background-color: var(--surface-color); /* UPDATED: semi-transparent white */
        border: 1px solid var(--border-color);
        border-radius: 16px;
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
        text-align: center;
        transform: scale(0.95);
        opacity: 0;
        animation: fade-in-up 0.6s ease-out forwards;
        margin: auto; /* center */
    }

    @keyframes fade-in-up {
        to {
            transform: scale(1);
            opacity: 1;
        }
    }

    .login-title {
        font-size: 1.8rem;
        font-weight: 700;
        color: var(--text-color);
        margin-bottom: 8px;
        background: linear-gradient(90deg, var(--primary-color), var(--primary-color-light));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    .login-subtitle {
        color: var(--text-muted-color);
        margin-bottom: 24px;
    }

    .message-container {
        padding: 12px;
        border-radius: 8px;
        margin-bottom: 20px;
        font-size: 0.9rem;
        animation: slide-down 0.3s ease-out;
    }

    @keyframes slide-down {
        from { opacity: 0; transform: translateY(-10px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .message-error {
        background-color: rgba(255, 82, 82, 0.1);
        color: var(--error-color);
        border: 1px solid var(--error-color);
    }

    .message-success {
        background-color: rgba(76, 175, 80, 0.1);
        color: var(--success-color);
        border: 1px solid var(--success-color);
    }

    .login-form {
        display: flex;
        flex-direction: column;
        gap: 20px;
    }

    .form-group {
        text-align: left;
    }

    .form-label {
        display: block;
        margin-bottom: 8px;
        font-size: 0.9rem;
        color: var(--text-muted-color);
    }

    .form-input {
        width: 100%;
        padding: 14px;
        border: 1px solid var(--border-color);
        border-radius: 8px;
        background-color: rgba(255,255,255,0.2); /* lighter transparent input */
        color: var(--text-color);
        font-size: 1rem;
        transition: all 0.2s ease-in-out;
    }

    .form-input::placeholder {
        color: var(--text-muted-color);
    }

    .form-input:focus {
        outline: none;
        border-color: var(--primary-color);
        box-shadow: 0 0 0 3px rgba(106, 90, 205, 0.3);
    }

    .password-input-container { position: relative; }

    .password-toggle {
        position: absolute;
        top: 50%;
        right: 15px;
        transform: translateY(-50%);
        background: none;
        border: none;
        cursor: pointer;
        color: var(--text-muted-color);
        padding: 0;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .password-toggle:hover { color: var(--primary-color); }

    .password-input-container .form-input { padding-right: 45px; }

    .submit-button {
        padding: 15px;
        border: none;
        border-radius: 8px;
        background: linear-gradient(90deg, var(--primary-color), var(--primary-color-light));
        background-size: 200% auto;
        color: white;
        font-size: 1rem;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.3s ease;
    }

    .submit-button:hover:not(:disabled) {
        background-position: right center;
        box-shadow: 0 4px 15px 0 rgba(106, 90, 205, 0.4);
        transform: translateY(-2px);
    }

    .submit-button:disabled { opacity: 0.6; cursor: not-allowed; }

    .form-switch-link { margin-top: 24px; font-size: 0.9rem; color: var(--text-muted-color); }

    .form-switch-link a {
        color: var(--primary-color-light);
        text-decoration: none;
        font-weight: 500;
        transition: color 0.2s ease;
    }

    .form-switch-link a:hover { text-decoration: underline; color: #a496f2; }

    @media (max-width: 576px) {
        .login-container { padding: 0 20px; }
        .login-card { padding: 30px; }
    }
`;

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const response = await authService.login(email, password);
            authService.storeTokens(response.data);
            setSuccess('Login successful! Redirecting...');
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1000);
        } catch (err) {
            setError(err.response?.data?.detail || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <style>{internalStyles}</style>
            <div className="login-container">
                <div className="login-card">
                    <h2 className="login-title">Personal AI Assistant</h2>
                    <p className="login-subtitle">Login to access your tasks and chat</p>

                    {error && <div className="message-container message-error">{error}</div>}
                    {success && <div className="message-container message-success">{success}</div>}

                    <form className="login-form" onSubmit={handleLogin}>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="form-input"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="Enter your email"
                            />
                        </div>

                        <div className="form-group password-input-container">
                            <label className="form-label">Password</label>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                className="form-input"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24" width="20" height="20">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M13.875 18.825A10.05 10.05 0 0112 19c-5.523 0-10-5-10-5s1.818-2.274 4.54-3.642M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                    </svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24" width="20" height="20">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                                    </svg>
                                )}
                            </button>
                        </div>

                        <button type="submit" className="submit-button" disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>

                    <p className="form-switch-link">
                        Don't have an account? <Link to="/register">Sign Up</Link>
                    </p>
                </div>
            </div>
        </>
    );
};

export default Login;
