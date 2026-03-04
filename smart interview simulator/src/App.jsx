import React, { useState } from 'react';
import { AuthProvider, useAuth } from './components/auth/AuthProvider';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import InterviewTypeSelector from './components/interview/InterviewTypeSelector';
import InterviewSession from './components/interview/InterviewSession';
import ResultsDashboard from './components/results/ResultsDashboard';
import authService from './services/auth.service';
import LandingPage from './components/layout/LandingPage';
import './styles/global.css';

const AppContent = () => {
    const { currentUser } = useAuth();
    // viewState: 'landing' | 'login' | 'signup'
    const [viewState, setViewState] = useState('landing');

    // Legacy support for internal logic (if any)
    const setShowLogin = (show) => setViewState(show ? 'login' : 'signup');

    const [selectedInterviewType, setSelectedInterviewType] = useState(null);
    const [interviewResults, setInterviewResults] = useState(null);

    const handleLogout = async () => {
        await authService.signOut();
        setSelectedInterviewType(null);
        setInterviewResults(null);
        setViewState('landing');
    };

    const handleInterviewComplete = (results) => {
        setInterviewResults(results);
        setSelectedInterviewType(null);
    };

    const handleNewInterview = () => {
        setInterviewResults(null);
        setSelectedInterviewType(null);
    };

    // Not authenticated
    if (!currentUser) {
        switch (viewState) {
            case 'landing':
                return <LandingPage onGetStarted={() => setViewState('login')} />;
            case 'login':
                return (
                    <Login
                        onSwitchToSignup={() => setViewState('signup')}
                        onLoginSuccess={() => { }}
                    />
                );
            case 'signup':
                return (
                    <Signup
                        onSwitchToLogin={() => setViewState('login')}
                        onSignupSuccess={() => { }}
                    />
                );
            default:
                return <LandingPage onGetStarted={() => setViewState('login')} />;
        }
    }

    // Authenticated - show main app
    return (
        <div className="app">
            <nav className="navbar">
                <div className="navbar-content">
                    <div className="navbar-brand">
                        <h2>🎯 AI Interview Simulator</h2>
                    </div>
                    <div className="navbar-user">
                        <span className="user-name">{currentUser.displayName || currentUser.email}</span>
                        <button className="btn-logout" onClick={handleLogout}>
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <main className="main-content">
                {interviewResults ? (
                    <ResultsDashboard
                        scores={interviewResults.scores}
                        feedback={interviewResults.feedback}
                        responses={interviewResults.responses}
                        onNewInterview={handleNewInterview}
                        onViewHistory={() => alert('History feature coming soon!')}
                    />
                ) : selectedInterviewType ? (
                    <InterviewSession
                        interviewType={selectedInterviewType}
                        onComplete={handleInterviewComplete}
                        onExit={handleNewInterview}
                    />
                ) : (
                    <InterviewTypeSelector
                        onSelectType={setSelectedInterviewType}
                    />
                )}
            </main>

            <footer className="footer">
                <p>© 2026 AI Interview Simulator | Powered by Firebase & MediaPipe</p>
                <p className="disclaimer">
                    <small>
                        ⚠️ This AI analysis is for practice purposes only and should not be considered as definitive assessment.
                    </small>
                </p>
            </footer>
        </div>
    );
};

function App() {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
}

export default App;
