import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../services/auth';

const internalStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap');

:root {
    --primary-color: #6a5acd;
    --primary-color-light: #8979e0;
    --background-color: #ffffff; /* page background */
    --surface-color: rgba(255, 255, 255, 0.1); /* glass effect */
    --text-color: #0d0c22;
    --text-muted-color: #555;
    --error-color: #ff5252;
    --success-color: #4caf50;
    --border-color: rgba(0, 0, 0, 0.1);
}

.registration-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 90vh;
    width: 100%;
    background-color: rgba(235, 232, 232, 1); /* semi-transparent white background */
    padding: 20px;
    position: relative;
}

.registration-card {
    width: 500px;
    max-width: 90%;
    background-color: var(--surface-color);
    padding: 40px;
    border-radius: 16px;
    border: 1px solid var(--border-color);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    box-shadow: 0 8px 32px 0 rgba(0,0,0,0.37);
    text-align: center;
    position: relative;
}

.registration-title {
    font-size: 1.8rem;
    font-weight: 700;
    color: var(--text-color);
    margin-bottom: 8px;
    background: linear-gradient(90deg, var(--primary-color), var(--primary-color-light));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
}

.registration-subtitle {
    color: var(--text-muted-color);
    margin-bottom: 24px;
}

.message-container {
    padding: 12px;
    border-radius: 8px;
    margin-bottom: 20px;
    font-size: 0.9rem;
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

.registration-form {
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
    background-color: rgba(255, 255, 255, 0.3);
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
    box-shadow: 0 0 0 3px rgba(106,90,205,0.3);
}

.password-input-container {
    position: relative;
}

.password-toggle {
    position: absolute;
    top: 50%;
    right: 15px;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: var(--text-muted-color);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
}

.password-toggle:hover {
    color: var(--primary-color);
}

.password-input-container .form-input {
    padding-right: 45px;
}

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

.submit-button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.form-switch-link {
    margin-top: 24px;
    font-size: 0.9rem;
    color: var(--text-muted-color);
}

.form-switch-link a {
    color: var(--primary-color-light);
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s ease;
}

.form-switch-link a:hover {
    text-decoration: underline;
    color: #a496f2;
}
`;

const Register = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const [successful, setSuccessful] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage('');
        setSuccessful(false);
        setIsLoading(true);

        try {
            await authService.register(email, password);
            setMessage('Registration successful! You can now log in.');
            setSuccessful(true);
        } catch (error) {
            const resMessage =
                (error.response &&
                    error.response.data &&
                    error.response.data.detail) ||
                error.message ||
                error.toString();
            setMessage(resMessage);
            setSuccessful(false);
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <>
            <style>{internalStyles}</style>
            <div className="registration-container">
                <div className="registration-card">
                    <h2 className="registration-title">Create Account</h2>
                    <p className="registration-subtitle">Join us today and start your journey</p>
                    
                    <form className="registration-form" onSubmit={handleRegister}>
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">Email Address</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                required
                                className="form-input"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        
                        <div className="form-group password-input-container">
                            <label htmlFor="password" className="form-label">Password</label>
                            <input
                                id="password"
                                name="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
                                required
                                className="form-input"
                                placeholder="Create a strong password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                                type="button"
                                className="password-toggle"
                                onClick={togglePasswordVisibility}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? '👁️' : '🙈'}
                            </button>
                        </div>
                        
                        {message && (
                            <div className={`message-container ${successful ? 'message-success' : 'message-error'}`}>
                                {message}
                            </div>
                        )}
                        
                        <button
                            type="submit"
                            className="submit-button"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Creating Account...' : 'Sign Up'}
                        </button>
                    </form>
                    <p className="form-switch-link">
                        Already have an account? <Link to="/login">Sign In</Link>
                    </p>
                </div>
            </div>
        </>
    );
};

export default Register;
