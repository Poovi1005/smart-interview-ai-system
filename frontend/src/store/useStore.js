import { create } from 'zustand';

export const useStore = create((set) => ({
    user: null,
    authLoading: true,
    theme: 'dark',

    // Actions
    setUser: (user) => set({ user }),
    setAuthLoading: (loading) => set({ authLoading: loading }),
    toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

    // Interview Session State
    currentSessionId: null,
    sessionScores: {
        confidence: 0,
        clarity: 0,
        relevance: 0,
        bodyLanguage: 0,
    },

    setSessionId: (id) => set({ currentSessionId: id }),
    updateScore: (metric, value) => set((state) => ({
        sessionScores: { ...state.sessionScores, [metric]: value }
    }))
}));
