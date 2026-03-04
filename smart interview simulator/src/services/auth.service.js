// Authentication Service (MOCKED)
// import { auth } from './firebase'; // Not used in mock
// import firestoreService from './firestore.service'; // Not used in mock

const MOCK_USER = {
    uid: "mock-user-123",
    email: "demo@interview.ai",
    displayName: "Demo Candidate",
    photoURL: null,
    emailVerified: true
};

class AuthService {
    constructor() {
        // Initialize with null or MOCK_USER depending on if you want auto-login
        // For now start logged out, but actions will succeed immediately
        this.currentUser = null;
        this.listeners = [];
    }

    _notifyListeners() {
        this.listeners.forEach(cb => cb(this.currentUser));
    }

    /**
     * Sign up with email and password
     */
    async signUp(email, password, displayName) {
        console.log("Mock SignUp:", { email, displayName });
        this.currentUser = { ...MOCK_USER, email, displayName };
        this._notifyListeners();
        return { success: true, user: this.currentUser };
    }

    /**
     * Sign in with email and password
     */
    async signIn(email, password) {
        console.log("Mock SignIn:", email);
        this.currentUser = { ...MOCK_USER, email };
        this._notifyListeners();
        return { success: true, user: this.currentUser };
    }

    /**
     * Sign in with Google
     */
    async signInWithGoogle() {
        console.log("Mock Google SignIn");
        this.currentUser = MOCK_USER;
        this._notifyListeners();
        return { success: true, user: this.currentUser };
    }

    /**
     * Sign out
     */
    async signOut() {
        console.log("Mock SignOut");
        this.currentUser = null;
        this._notifyListeners();
        return { success: true };
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Listen to auth state changes
     */
    onAuthStateChange(callback) {
        this.listeners.push(callback);
        // Trigger immediately with current state
        setTimeout(() => callback(this.currentUser), 100);
        return () => {
            this.listeners = this.listeners.filter(cb => cb !== callback);
        };
    }
}

export default new AuthService();

