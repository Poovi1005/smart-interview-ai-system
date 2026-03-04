import React from 'react';
import './LandingPage.css';

const LandingPage = ({ onGetStarted }) => {
    return (
        <div className="landing-container">
            <div className="landing-hero">
                <div className="hero-content">
                    <h1 className="hero-title">Master Your Next Interview</h1>
                    <p className="hero-subtitle">
                        Practice with our AI-powered simulator. Get real-time feedback on your answers,
                        body language, and speaking pace.
                    </p>
                    <button className="btn-cta" onClick={onGetStarted}>
                        Get Started
                    </button>
                </div>
                <div className="hero-visual">
                    <div className="floating-card card-1">
                        <span>🤖</span> AI Analysis
                    </div>
                    <div className="floating-card card-2">
                        <span>📊</span> Instant Feedback
                    </div>
                    <div className="floating-card card-3">
                        <span>🎯</span> Confidence Boost
                    </div>
                </div>
            </div>

            <div className="features-section">
                <h2>Why Choose Us?</h2>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">🎙️</div>
                        <h3>Voice Analysis</h3>
                        <p>We analyze your tone, pace, and clarity to help you speak with confidence.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">👁️</div>
                        <h3>Body Language</h3>
                        <p>Get feedback on your eye contact, posture, and facial expressions.</p>
                    </div>
                    <div className="feature-card">
                        <div className="feature-icon">🧠</div>
                        <h3>Smart Questions</h3>
                        <p>Our AI adapts to your answers and asks relevant follow-up questions.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
