import React, { useEffect, useRef } from 'react';

// Inject CSS dynamically
const pageStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&display=swap');

:root {
    --primary-color: #6a5acd;
    --secondary-color: #00bfff;
    --background-color: #0d0c22;
    --surface-color: rgba(26, 25, 54, 0.6);
    --text-color: #e0e0e0;
    --text-muted-color: #a0a0a0;
    --border-color: rgba(255, 255, 255, 0.1);
    --mouse-x: 50%;
    --mouse-y: 50%;
}

* {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
}

body {
    font-family: 'Inter', sans-serif;
    background-color: var(--background-color);
    color: var(--text-color);
    line-height: 1.6;
    overflow-x: hidden;
}

/* Scrollbar */
::-webkit-scrollbar {
    width: 8px;
}
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb {
    background-color: #1a1936;
    border-radius: 10px;
    border: 2px solid var(--background-color);
}
::-webkit-scrollbar-thumb:hover { background-color: var(--primary-color); }

/* Animations */
.animate-on-scroll { opacity: 0; transform: translateY(30px) scale(0.95); transition: opacity 0.6s ease-out, transform 0.6s ease-out; }
.animate-in { opacity: 1; transform: translateY(0) scale(1); }
.animate-on-scroll:nth-child(2) { transition-delay: 0.1s; }
.animate-on-scroll:nth-child(3) { transition-delay: 0.2s; }
.animate-on-scroll:nth-child(4) { transition-delay: 0.3s; }
.animate-on-scroll:nth-child(5) { transition-delay: 0.4s; }

/* Hero Section */
.hero {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    padding: 60px 20px;
    text-align: center;
    overflow: hidden;
}

/* Interactive Spotlight */
.hero::before {
    content: '';
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    background: radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(106, 90, 205, 0.2), transparent 80%);
    z-index: 0;
    transition: background 0.1s linear;
}

/* WIDER HERO CONTENT */
.hero-container {
    position: relative;
    z-index: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 60px; /* Increased gap for wider look */
    max-width: 1600px; /* Increased from 1200px to make page wider */
    width: 95%; /* allows a little padding on edges */
    margin: 0 auto;
}

.hero-content {
    text-align: left;
}

.hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    background-color: var(--surface-color);
    border: 1px solid var(--border-color);
    border-radius: 999px;
    font-size: 14px;
    font-weight: 500;
    margin-bottom: 24px;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
}

.hero-title {
    font-size: 3.5rem;
    font-weight: 900;
    line-height: 1.1;
    margin-bottom: 24px;
}

.gradient-text {
    background: linear-gradient(90deg, var(--primary-color), var(--secondary-color), var(--primary-color));
    background-size: 200% auto;
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    animation: shimmer 5s linear infinite;
}

@keyframes shimmer { to { background-position: 200% center; } }

.hero-description {
    font-size: 1.1rem;
    color: var(--text-muted-color);
    max-width: 500px;
    margin-bottom: 32px;
}

.hero-actions {
    display: flex;
    gap: 16px;
}

.hero-btn {
    padding: 14px 28px;
    border-radius: 8px;
    font-weight: 700;
    border: none;
    position: relative;
    overflow: hidden;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.hero-btn:hover { transform: translateY(-4px); box-shadow: 0 10px 20px rgba(0,0,0,0.3); }

.hero-btn-primary {
    background: linear-gradient(45deg, var(--primary-color), var(--secondary-color));
    background-size: 150% 150%;
    color: white;
    transition: background-position 0.4s ease-in-out, transform 0.2s ease, box-shadow 0.2s ease;
}
.hero-btn-primary:hover { background-position: 100% 100%; }

.hero-btn-secondary {
    background-color: var(--surface-color);
    color: var(--text-color);
    border: 1px solid var(--border-color);
    backdrop-filter: blur(10px);
}

.hero-visual { display: flex; align-items: center; justify-content: center; }
.ai-brain { position: relative; width: 250px; height: 250px; animation: brain-float 6s ease-in-out infinite; }
@keyframes brain-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }
.brain-core { position: absolute; top: 50%; left: 50%; width: 100px; height: 100px; background: radial-gradient(circle, var(--primary-color) 0%, rgba(106,90,205,0.5) 60%); border-radius: 50%; transform: translate(-50%, -50%); animation: brain-pulse 3s infinite ease-in-out; }
@keyframes brain-pulse { 0%,100% { transform: translate(-50%, -50%) scale(0.95); box-shadow:0 0 30px var(--primary-color); } 50% { transform: translate(-50%, -50%) scale(1.05); box-shadow:0 0 50px var(--secondary-color); } }

/* Features Section */
.features-section { padding: 100px 20px; background-color: #100f28; overflow: hidden; }
.features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 40px; max-width: 1600px; margin: 0 auto; } /* widened features */

/* Feature Card */
.feature-card {
    background-color: var(--surface-color);
    padding: 30px;
    border-radius: 12px;
    border: 1px solid var(--border-color);
    text-align: left;
    transition: transform 0.3s ease;
    backdrop-filter: blur(10px);
    position: relative;
    overflow: hidden;
}
.feature-card::before {
    content: "";
    position: absolute; top:0; left:0; right:0; bottom:0;
    border-radius:12px;
    border:2px solid transparent;
    background: linear-gradient(45deg, var(--primary-color), var(--secondary-color)) border-box;
    -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: destination-out;
    mask-composite: exclude;
    opacity:0; transition: opacity 0.3s ease-in-out;
}
.feature-card:hover { transform: translateY(-10px); }
.feature-card:hover::before { opacity:1; }
.feature-card .feature-icon { font-size: 2.5rem; margin-bottom: 20px; background: linear-gradient(45deg, var(--primary-color), var(--secondary-color)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; display:inline-block; }
.feature-card h3 { font-size:1.3rem; margin-bottom:10px; }

/* Footer */
.footer { padding: 50px 20px; text-align:center; border-top:1px solid var(--border-color); max-width:1600px; margin:0 auto; } /* widened footer */
.footer-links a:hover { color: var(--primary-color); text-shadow:0 0 10px var(--primary-color); }

/* Responsive */
@media (max-width: 992px) {
    .hero-container { grid-template-columns: 1fr; text-align:center; }
    .hero-content { text-align:center; }
    .hero-visual { margin-top:60px; }
}
@media (max-width: 576px) {
    .hero-title { font-size: 2.5rem; }
    .hero-actions { flex-direction: column; width: 100%; align-items: center; }
    .hero-btn { width: 80%; justify-content: center; }
}
`;

const StyleInjector = ({ css }) => {
    useEffect(() => {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        return () => document.head.removeChild(style);
    }, [css]);
    return null;
};

// Hero Component
const Hero = () => {
    const heroRef = useRef(null);

    useEffect(() => {
        const heroElement = heroRef.current;
        if (!heroElement) return;
        const handleMouseMove = (e) => {
            const { left, top } = heroElement.getBoundingClientRect();
            heroElement.style.setProperty('--mouse-x', `${e.clientX - left}px`);
            heroElement.style.setProperty('--mouse-y', `${e.clientY - top}px`);
        };
        heroElement.addEventListener('mousemove', handleMouseMove);
        return () => heroElement.removeEventListener('mousemove', handleMouseMove);
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => { entries.forEach((entry) => { if (entry.isIntersecting) entry.target.classList.add('animate-in'); }); },
            { threshold: 0.1 }
        );
        const elements = document.querySelectorAll('.animate-on-scroll');
        elements.forEach((el) => observer.observe(el));
        return () => elements.forEach((el) => observer.unobserve(el));
    }, []);

    return (
        <section ref={heroRef} className="hero">
            <div className="hero-container">
                <div className="hero-content">
                    <div className="hero-badge animate-on-scroll">
                        <span role="img" aria-label="rocket">🚀</span> AI-Powered Assistant
                    </div>
                    <h1 className="hero-title animate-on-scroll">
                        Meet <span className="gradient-text">Maya</span><br />
                        Your Personal AI Companion
                    </h1>
                    <p className="hero-description animate-on-scroll">
                        Experience the future of personal assistance. Powered by advanced AI, Maya understands your needs, remembers your preferences, and adapts to your unique style.
                    </p>
                    <div className="hero-actions animate-on-scroll">
                        <a href="#" className="hero-btn hero-btn-primary">
                            <span role="img" aria-label="sparkles">✨</span> Get Started Free
                        </a>
                        <a href="#" className="hero-btn hero-btn-secondary">
                            <span role="img" aria-label="video camera">🎥</span> Watch Demo
                        </a>
                    </div>
                </div>
                <div className="hero-visual animate-on-scroll">
                    <div className="ai-brain">
                        <div className="brain-core"></div>
                    </div>
                </div>
            </div>
        </section>
    );
};

// Features Component
const Features = () => (
    <section className="features-section">
        <div className="container">
            <h2 className="section-title animate-on-scroll gradient-text">Why Choose Maya?</h2>
            <div className="features-grid">
                <div className="feature-card animate-on-scroll">
                    <div className="feature-icon">🧠</div>
                    <h3>Intelligent Memory</h3>
                    <p>Maya remembers your conversations and learns from your interactions to provide more personalized responses.</p>
                </div>
                <div className="feature-card animate-on-scroll">
                    <div className="feature-icon">🎯</div>
                    <h3>Smart Task Management</h3>
                    <p>Create, organize, and track your tasks with intelligent reminders and automated scheduling.</p>
                </div>
                <div className="feature-card animate-on-scroll">
                    <div className="feature-icon">⚡</div>
                    <h3>Real-time Processing</h3>
                    <p>Get instant responses and real-time updates with our powerful AI processing engine.</p>
                </div>
                <div className="feature-card animate-on-scroll">
                    <div className="feature-icon">🔒</div>
                    <h3>Secure & Private</h3>
                    <p>Your data is encrypted and secure. We prioritize your privacy and data protection.</p>
                </div>
            </div>
        </div>
    </section>
);

const Footer = () => {
    const footerStyles = {
        padding: '50px 20px',
        textAlign: 'center',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        maxWidth: '1600px',
        margin: '0 auto',
        color: '#e0e0e0',
        fontFamily: "'Inter', sans-serif",
    };

    const logoStyles = {
        fontSize: '1.5rem',
        fontWeight: '700',
        background: 'linear-gradient(90deg, #6a5acd, #00bfff, #6a5acd)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        marginBottom: '20px',
        display: 'inline-block',
    };

    const linksListStyles = {
        display: 'flex',
        gap: '20px',
        justifyContent: 'center',
        listStyle: 'none',
        padding: 0,
        marginBottom: '20px',
    };

    const linkStyles = {
        color: '#a0a0a0',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
    };

    const copyrightStyles = {
        fontSize: '0.9rem',
        color: '#a0a0a0',
    };

    return (
        <footer style={footerStyles}>
            <div style={logoStyles}>Maya AI</div>
            <ul style={linksListStyles}>
                <li><a style={linkStyles} href="#">Features</a></li>
                <li><a style={linkStyles} href="#">Pricing</a></li>
                <li><a style={linkStyles} href="#">Docs</a></li>
                <li><a style={linkStyles} href="#">Contact</a></li>
            </ul>
            <p style={copyrightStyles}>
                &copy; {new Date().getFullYear()} Maya AI. All rights reserved.
            </p>
        </footer>
    );
};

// Then in your App component, just keep the rest as is:
export default function App() {
    return (
        <>
            <StyleInjector css={pageStyles} />
            <main>
                <Hero />
                <Features />
                <Footer /> {/* Uses inline CSS now */}
            </main>
        </>
    );
}
