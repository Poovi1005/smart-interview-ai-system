// Application Constants

// Interview Types
export const INTERVIEW_TYPES = {
    HR: 'HR',
    TECHNICAL: 'Technical',
    BEHAVIORAL: 'Behavioral'
};

// Interview Questions Database
export const INTERVIEW_QUESTIONS = {
    HR: [
        {
            id: 'hr1',
            text: 'Tell me about yourself and your background.',
            category: 'Introduction',
            expectedKeywords: ['experience', 'education', 'skills', 'background', 'career'],
            idealWordCount: 120
        },
        {
            id: 'hr2',
            text: 'Why do you want to work for our company?',
            category: 'Motivation',
            expectedKeywords: ['company', 'values', 'mission', 'culture', 'opportunity', 'growth'],
            idealWordCount: 100
        },
        {
            id: 'hr3',
            text: 'What are your greatest strengths?',
            category: 'Self-Assessment',
            expectedKeywords: ['strength', 'skill', 'ability', 'expertise', 'proficient'],
            idealWordCount: 80
        },
        {
            id: 'hr4',
            text: 'What is your biggest weakness and how are you working to improve it?',
            category: 'Self-Awareness',
            expectedKeywords: ['weakness', 'improve', 'learning', 'develop', 'working on'],
            idealWordCount: 90
        },
        {
            id: 'hr5',
            text: 'Where do you see yourself in 5 years?',
            category: 'Career Goals',
            expectedKeywords: ['goal', 'career', 'growth', 'develop', 'position', 'leadership'],
            idealWordCount: 80
        }
    ],

    TECHNICAL: [
        {
            id: 'tech1',
            text: 'Explain the difference between var, let, and const in JavaScript.',
            category: 'Programming Fundamentals',
            expectedKeywords: ['scope', 'hoisting', 'block', 'reassign', 'const', 'let', 'var'],
            idealWordCount: 100
        },
        {
            id: 'tech2',
            text: 'What is the difference between SQL and NoSQL databases? When would you use each?',
            category: 'Database Knowledge',
            expectedKeywords: ['relational', 'schema', 'scalability', 'flexibility', 'structured', 'document'],
            idealWordCount: 120
        },
        {
            id: 'tech3',
            text: 'Explain what REST API is and its key principles.',
            category: 'Web Development',
            expectedKeywords: ['HTTP', 'stateless', 'resource', 'endpoint', 'GET', 'POST', 'PUT', 'DELETE'],
            idealWordCount: 110
        },
        {
            id: 'tech4',
            text: 'What is the difference between authentication and authorization?',
            category: 'Security',
            expectedKeywords: ['authentication', 'authorization', 'identity', 'permission', 'access', 'verify'],
            idealWordCount: 80
        },
        {
            id: 'tech5',
            text: 'Describe your experience with version control systems like Git.',
            category: 'Development Tools',
            expectedKeywords: ['git', 'commit', 'branch', 'merge', 'repository', 'collaboration'],
            idealWordCount: 100
        }
    ],

    BEHAVIORAL: [
        {
            id: 'beh1',
            text: 'Describe a time when you had to work under pressure. How did you handle it?',
            category: 'Stress Management',
            expectedKeywords: ['pressure', 'deadline', 'prioritize', 'manage', 'handle', 'situation', 'result'],
            idealWordCount: 130
        },
        {
            id: 'beh2',
            text: 'Tell me about a time when you had a conflict with a team member. How did you resolve it?',
            category: 'Conflict Resolution',
            expectedKeywords: ['conflict', 'disagreement', 'communication', 'resolve', 'compromise', 'solution'],
            idealWordCount: 140
        },
        {
            id: 'beh3',
            text: 'Give an example of a project where you demonstrated leadership.',
            category: 'Leadership',
            expectedKeywords: ['lead', 'team', 'initiative', 'responsibility', 'guide', 'motivate', 'result'],
            idealWordCount: 130
        },
        {
            id: 'beh4',
            text: 'Describe a situation where you failed. What did you learn from it?',
            category: 'Learning from Failure',
            expectedKeywords: ['failure', 'mistake', 'learn', 'improve', 'experience', 'growth'],
            idealWordCount: 120
        },
        {
            id: 'beh5',
            text: 'Tell me about a time when you had to learn something new quickly.',
            category: 'Adaptability',
            expectedKeywords: ['learn', 'adapt', 'quickly', 'challenge', 'new', 'skill', 'success'],
            idealWordCount: 110
        }
    ]
};

// Time limits (in seconds)
export const TIME_LIMITS = {
    PER_QUESTION: 180, // 3 minutes per question
    WARNING_THRESHOLD: 30 // Show warning at 30 seconds remaining
};

// MediaPipe Configuration
export const MEDIAPIPE_CONFIG = {
    maxNumFaces: 1,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
};

// Audio Analysis Configuration
export const AUDIO_CONFIG = {
    sampleRate: 44100,
    fftSize: 2048,
    silenceThreshold: 0.01,
    minPauseDuration: 0.5 // seconds
};

// Filler Words List
export const FILLER_WORDS = [
    'um', 'uh', 'like', 'you know', 'basically', 'actually',
    'literally', 'so', 'well', 'i mean', 'kind of', 'sort of'
];

// Emotion Labels
export const EMOTIONS = {
    NEUTRAL: 'neutral',
    HAPPY: 'happy',
    CONFIDENT: 'confident',
    NERVOUS: 'nervous'
};

// Score Thresholds
export const SCORE_THRESHOLDS = {
    EXCELLENT: 90,
    GOOD: 75,
    FAIR: 60,
    POOR: 0
};

// Chart Colors
export const CHART_COLORS = {
    primary: '#4F46E5',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6',
    purple: '#8B5CF6',
    pink: '#EC4899'
};

// Local Storage Keys
export const STORAGE_KEYS = {
    USER_PROFILE: 'interview_simulator_user',
    INTERVIEW_HISTORY: 'interview_simulator_history'
};
