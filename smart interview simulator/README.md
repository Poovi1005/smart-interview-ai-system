# 🎯 AI-Powered Smart Interview Simulator

A production-ready web application that simulates real interviews and provides AI-driven feedback on facial expressions, voice patterns, and answer quality using Firebase-only backend architecture.

## 🌟 Features

### Core Functionality
- **Multi-Modal AI Analysis**
  - 👁️ Face Analysis (MediaPipe Face Mesh): Eye contact, emotions, head stability
  - 🎤 Voice Analysis (Web Audio API): Speaking rate, pauses, filler words, pitch variation
  - 📝 Answer Quality (NLP): Semantic similarity, keyword coverage, coherence

- **Interview Types**
  - HR Interview (5 questions)
  - Technical Interview (5 questions)
  - Behavioral Interview (5 questions)

- **Real-Time Feedback**
  - Live transcription during interview
  - Timer with warnings
  - Recording indicators

- **Comprehensive Results Dashboard**
  - Overall score (0-100) with grade
  - Category breakdown (Face, Voice, Answer, Body Language)
  - Interactive charts (Radar, Line)
  - Detailed feedback with strengths, improvements, and recommendations

### Authentication
- Email/Password authentication
- Google Sign-In
- Secure session management

## 🛠️ Technology Stack

### Frontend
- **React.js** - Component-based UI
- **Vite** - Fast build tool
- **Chart.js** - Data visualization
- **MediaPipe Face Mesh** - Face landmark detection
- **Web Audio API** - Voice analysis
- **Web Speech API** - Speech-to-text

### Backend (Serverless)
- **Firebase Authentication** - User management
- **Firestore Database** - NoSQL data storage
- **Firebase Cloud Functions** - Serverless backend logic
- **Firebase Hosting** - Static site hosting

## 📁 Project Structure

```
smart-interview-simulator/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── AuthProvider.jsx
│   │   │   └── Auth.css
│   │   ├── interview/
│   │   │   ├── InterviewTypeSelector.jsx
│   │   │   ├── InterviewSession.jsx
│   │   │   └── Interview.css
│   │   └── results/
│   │       ├── ResultsDashboard.jsx
│   │       └── Results.css
│   ├── services/
│   │   ├── firebase.js
│   │   ├── auth.service.js
│   │   ├── firestore.service.js
│   │   ├── faceAnalysis.service.js
│   │   ├── voiceAnalysis.service.js
│   │   ├── speechToText.service.js
│   │   └── nlp.service.js
│   ├── utils/
│   │   ├── scoringEngine.js
│   │   └── constants.js
│   ├── styles/
│   │   └── global.css
│   ├── App.jsx
│   └── main.jsx
├── public/
├── functions/
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ and npm
- Firebase account
- Modern browser (Chrome 90+, Firefox 88+, Edge 90+)

### Installation

1. **Clone or navigate to the project directory**
   ```bash
   cd "smart interview simulator"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project
   - Enable Authentication (Email/Password and Google)
   - Create a Firestore database
   - Copy your Firebase config

4. **Update Firebase Configuration**
   Edit `src/services/firebase.js` with your Firebase credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

5. **Set up Firestore Security Rules**
   In Firebase Console → Firestore Database → Rules:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
         
         match /interviews/{sessionId} {
           allow read, write: if request.auth != null && request.auth.uid == userId;
         }
       }
     }
   }
   ```

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   Navigate to `http://localhost:5173`

## 📊 Scoring Algorithm

### Total Score: 100 Points

1. **Face Confidence (25 points)**
   - Eye Contact (40%): Percentage of time looking at camera
   - Head Stability (30%): Minimal head movement
   - Emotion (30%): Positive emotional expression

2. **Voice Clarity (25 points)**
   - Speaking Rate (35%): Ideal 120-150 WPM
   - Pause Management (25%): Minimal excessive pauses
   - Filler Words (25%): Reduced um, uh, like
   - Pitch Variation (15%): Natural modulation

3. **Answer Quality (40 points)**
   - Semantic Similarity (40%): Relevance to question
   - Keyword Coverage (30%): Expected terms mentioned
   - Completeness (15%): Adequate length
   - Coherence (15%): Logical flow

4. **Body Language (10 points)**
   - Movement (50%): Controlled gestures
   - Posture (50%): Stable positioning

### Grading Scale
- **90-100**: A+ (Excellent - Interview Ready)
- **80-89**: A (Very Good)
- **75-79**: B+ (Good)
- **60-74**: B (Fair)
- **0-59**: C (Needs Improvement)

## 🔒 Privacy & Security

- ✅ No raw video/audio storage
- ✅ All processing happens in browser
- ✅ Firestore security rules enforce user isolation
- ✅ Explicit camera/microphone permission required
- ✅ HTTPS encryption for all data transmission

## 🎓 Academic Use

This project is suitable for:
- Final year computer science projects
- AI/ML course projects
- Web development portfolios
- Research on interview analysis

### Key Algorithms
1. Face landmark detection (MediaPipe)
2. Pitch detection (Autocorrelation)
3. Semantic similarity (Keyword matching + overlap)
4. Coherence analysis (Transition words + sentence variation)

## 🐛 Troubleshooting

### Camera/Microphone Access Denied
- Check browser permissions
- Use HTTPS or localhost
- Try different browser

### Speech Recognition Not Working
- Ensure microphone is working
- Check browser compatibility
- Speak clearly and at moderate pace

### Firebase Errors
- Verify Firebase configuration
- Check Firestore rules
- Ensure Authentication is enabled

## 📝 Future Enhancements

- [ ] PDF report generation
- [ ] Interview history with analytics
- [ ] Custom question banks
- [ ] Multi-language support
- [ ] AI-generated follow-up questions
- [ ] Peer comparison analytics
- [ ] Mobile app (React Native)

## 📄 License

This project is open source and available for educational purposes.

## 👥 Contributors

Built as a comprehensive final-year project demonstrating:
- Full-stack development
- AI/ML integration
- Real-time data processing
- Modern web technologies

## 🙏 Acknowledgments

- MediaPipe by Google
- Firebase by Google
- Chart.js community
- React.js team

---

**⚠️ Disclaimer**: This AI analysis is for practice purposes only and should not be considered as definitive assessment of interview performance.
