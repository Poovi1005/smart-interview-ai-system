// Firestore Service — localStorage-based persistence
// Stores interview sessions, responses, and results locally

const STORAGE_KEY = 'interview_sessions';

class FirestoreService {
    /**
     * Read all sessions from localStorage
     */
    _readStore() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : {};
        } catch {
            return {};
        }
    }

    /**
     * Write store to localStorage
     */
    _writeStore(store) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    }

    /**
     * Create a new interview session
     */
    async createInterviewSession(userId, interviewType, questions) {
        const sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const store = this._readStore();

        if (!store[userId]) {
            store[userId] = {};
        }

        store[userId][sessionId] = {
            id: sessionId,
            interviewType,
            status: 'in-progress',
            createdAt: new Date().toISOString(),
            questions: questions.map(q => ({ id: q.id, text: q.text })),
            responses: [],
            finalScores: null,
            feedback: null
        };

        this._writeStore(store);
        console.log('📦 Session created:', sessionId);
        return sessionId;
    }

    /**
     * Save response for a question
     */
    async saveResponse(userId, sessionId, response) {
        const store = this._readStore();

        if (store[userId] && store[userId][sessionId]) {
            // Serialize the response (strip non-serializable data)
            const serializableResponse = {
                questionId: response.questionId,
                questionText: response.questionText,
                answer: response.answer,
                metrics: response.metrics,
                timestamp: response.timestamp instanceof Date
                    ? response.timestamp.toISOString()
                    : response.timestamp
            };

            store[userId][sessionId].responses.push(serializableResponse);
            this._writeStore(store);
            console.log('📦 Response saved for session:', sessionId, '| Answer preview:', response.answer?.substring(0, 50));
        } else {
            console.warn('⚠️ Session not found for saving response:', sessionId);
        }
    }

    /**
     * Complete interview session with final scores and feedback
     */
    async completeInterview(userId, sessionId, finalScores, feedback) {
        const store = this._readStore();

        if (store[userId] && store[userId][sessionId]) {
            store[userId][sessionId].status = 'completed';
            store[userId][sessionId].completedAt = new Date().toISOString();
            store[userId][sessionId].finalScores = finalScores;
            store[userId][sessionId].feedback = feedback;
            this._writeStore(store);
            console.log('📦 Interview completed & saved:', sessionId, '| Score:', finalScores?.totalScore);
        } else {
            console.warn('⚠️ Session not found for completing:', sessionId);
        }
    }

    /**
     * Get interview session
     */
    async getInterviewSession(userId, sessionId) {
        const store = this._readStore();

        if (store[userId] && store[userId][sessionId]) {
            return store[userId][sessionId];
        }

        return null;
    }

    /**
     * Get all interviews for a user (sorted newest first)
     */
    async getUserInterviews(userId) {
        const store = this._readStore();
        const userSessions = store[userId] || {};

        return Object.values(userSessions)
            .map(session => ({
                ...session,
                createdAt: {
                    toDate: () => new Date(session.createdAt)
                }
            }))
            .sort((a, b) => new Date(b.createdAt.toDate()) - new Date(a.createdAt.toDate()));
    }

    /**
     * Delete interview session
     */
    async deleteInterview(userId, sessionId) {
        const store = this._readStore();

        if (store[userId] && store[userId][sessionId]) {
            delete store[userId][sessionId];
            this._writeStore(store);
            console.log('🗑️ Session deleted:', sessionId);
        }
    }

    /**
     * Create or update user profile
     */
    async saveUserProfile(userId, profileData) {
        const key = `user_profile_${userId}`;
        localStorage.setItem(key, JSON.stringify(profileData));
        console.log('📦 Profile saved for user:', userId);
    }

    /**
     * Get user profile
     */
    async getUserProfile(userId) {
        const key = `user_profile_${userId}`;
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : {
                email: 'demo@interview.ai',
                displayName: 'Demo Candidate'
            };
        } catch {
            return {
                email: 'demo@interview.ai',
                displayName: 'Demo Candidate'
            };
        }
    }
}

export default new FirestoreService();
