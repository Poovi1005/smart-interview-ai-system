# Smart Interview Simulator

An AI-driven mock interview simulator that uses Computer Vision, Web Audio Analysis, and Natural Language Processing to provide real-time feedback on user performance.

## 🚀 Features

*   **Real-Time AI Interviewer**: Asks context-aware questions using browser-native Text-to-Speech.
*   **Live Speech Analysis**: Converts spoken answers (including Tanglish) to text and evaluates semantic relevance, grammar, and keyword coverage.
*   **Computer Vision (Face Analysis)**: Utilizes MediaPipe WASM to track facial landmarks and evaluate "Eye Contact" and attention directly in the browser.
*   **Voice Analytics**: Extracts live volume and estimates speaking pace (WPM) using the Web Audio API without sending audio streams to a server.
*   **Modern Interactive UI**: A stunning React frontend with Framer Motion animations, Dark Mode, and a responsive layout using Tailwind CSS v4.
*   **Serverless Ready**: Pre-configured Firebase authentication and Firestore schemas for persisting interview history and metrics.

## 🛠️ Technology Stack

*   **Frontend Library:** React 19 (Vite)
*   **Styling:** Tailwind CSS v4, Framer Motion
*   **Backend & DB:** Firebase Authentication & Cloud Firestore
*   **Computer Vision:** `@mediapipe/tasks-vision`
*   **Speech & NLP Support:** Web Speech API (`SpeechRecognition` & `speechSynthesis`), Simulated NLP engine (Ready for OpenAI/Gemini Cloud Function hooks)
*   **State Management:** Zustand
*   **Routing:** React Router DOM (v7)

## 📦 Getting Started

### Prerequisites
*   Node.js (v18 or higher recommended)
*   A Firebase project (Free tier works perfectly)

### Installation

1.  **Navigate to the frontend directory:**
    ```bash
    cd frontend
    ```

2.  **Install the dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Firebase:**
    *   Open `src/firebase/config.js`.
    *   Replace the placeholder values in `firebaseConfig` with your actual Firebase project settings, or set them up in a `.env` file at the root of `frontend`:
        ```env
        VITE_FIREBASE_API_KEY=your_api_key
        VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
        VITE_FIREBASE_PROJECT_ID=your_project_id
        VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
        VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
        VITE_FIREBASE_APP_ID=1:1234:web:5678
        ```

4.  **Start the development server:**
    ```bash
    npm run dev
    ```

5.  **Open in Browser:**
    Navigate to `http://localhost:5173` (or the port provided by Vite).

## 💡 Usage Guide

1.  **Authentication**: Start by signing up via Email/Password or continuing with Google.
2.  **Dashboard**: Once logged in, view your historical mock interview scores.
3.  **Interview Room**: Click **"New Interview"**. 
    *   *Note: Allow the browser permission to access your Camera and Microphone.*
4.  **Mock Session**: The AI will greet you and ask the first question. Speak your answer clearly into the microphone. You will see real-time indicators for eye contact, volume, and speaking pace.
5.  **Next Steps**: Click **"Next Question"** when you are finished speaking to pass your transcript to the NLP engine for evaluation.

## 📈 Future Enhancements

*   **Advanced LLM Hook**: Replace the mock `nlpService.js` evaluator with a server-to-server call to Gemini or ChatGPT to generate dynamic follow-up questions in real-time.
*   **Resume Parsing**: Implement PDF text extraction on the backend to dynamically seed the initial question list based on the user's uploaded CV.
*   **Comprehensive Reports**: Use `jspdf` to generate downloadable PDFs of the radar charts and full interview feedback.
