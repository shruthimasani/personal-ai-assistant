import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="footer-container">
                <div className="footer-content">
                    <div className="footer-section">
                        <div className="footer-brand">
                            <span className="brand-icon">🧠</span>
                            <span className="brand-text">Maya</span>
                        </div>
                        <p className="footer-description">
                            Your intelligent AI assistant that understands, learns, and adapts to your unique needs.
                        </p>
                        <div className="social-links">
                            <a href="#" className="social-link" aria-label="Twitter">
                                <span className="social-icon">🐦</span>
                            </a>
                            <a href="#" className="social-link" aria-label="LinkedIn">
                                <span className="social-icon">💼</span>
                            </a>
                            <a href="#" className="social-link" aria-label="GitHub">
                                <span className="social-icon">📚</span>
                            </a>
                            <a href="#" className="social-link" aria-label="Discord">
                                <span className="social-icon">💬</span>
                            </a>
                        </div>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Product</h3>
                        <ul className="footer-links">
                            <li><Link to="/features">Features</Link></li>
                            <li><Link to="/pricing">Pricing</Link></li>
                            <li><Link to="/api">API</Link></li>
                            <li><Link to="/integrations">Integrations</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Resources</h3>
                        <ul className="footer-links">
                            <li><Link to="/docs">Documentation</Link></li>
                            <li><Link to="/tutorials">Tutorials</Link></li>
                            <li><Link to="/blog">Blog</Link></li>
                            <li><Link to="/support">Support</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Company</h3>
                        <ul className="footer-links">
                            <li><Link to="/about">About</Link></li>
                            <li><Link to="/careers">Careers</Link></li>
                            <li><Link to="/privacy">Privacy</Link></li>
                            <li><Link to="/terms">Terms</Link></li>
                        </ul>
                    </div>

                    <div className="footer-section">
                        <h3 className="footer-title">Newsletter</h3>
                        <p className="newsletter-text">Stay updated with the latest features and AI insights.</p>
                        <div className="newsletter-form">
                            <input 
                                type="email" 
                                placeholder="Enter your email" 
                                className="newsletter-input"
                            />
                            <button className="newsletter-btn">
                                <span className="btn-icon">📧</span>
                                Subscribe
                            </button>
                        </div>
                    </div>
                </div>

                <div className="footer-bottom">
                    <div className="footer-bottom-content">
                        <p className="copyright">
                            © {currentYear} Maya AI. All rights reserved.
                        </p>
                        <div className="footer-bottom-links">
                            <Link to="/privacy">Privacy Policy</Link>
                            <Link to="/terms">Terms of Service</Link>
                            <Link to="/cookies">Cookie Policy</Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
