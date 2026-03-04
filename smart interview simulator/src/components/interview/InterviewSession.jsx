import React, { useState, useEffect, useRef } from 'react';
import { INTERVIEW_QUESTIONS } from '../../utils/constants';
import FaceAnalysisService from '../../services/faceAnalysis.service';
import VoiceAnalysisService from '../../services/voiceAnalysis.service';
import SpeechToTextService from '../../services/speechToText.service';
import NLPService from '../../services/nlp.service';
import TextToSpeechService from '../../services/textToSpeech.service';
import firestoreService from '../../services/firestore.service';
import { useAuth } from '../auth/AuthProvider';
import { calculateTotalScore, generateFeedback } from '../../utils/scoringEngine';
import './Interview.css';

const INTERVIEW_STATES = {
    GREETING: 'GREETING',
    ASKING: 'ASKING',
    LISTENING: 'LISTENING',
    PROCESSING: 'PROCESSING',
    FEEDBACK: 'FEEDBACK',
    DECISION: 'DECISION',
    ENDING: 'ENDING',
    IDLE: 'IDLE'
};


const InterviewSession = ({ interviewType, onComplete, onExit }) => {
    const { currentUser } = useAuth();
    const [currentState, setCurrentState] = useState(INTERVIEW_STATES.IDLE);

    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [transcript, setTranscript] = useState('');
    const [sessionId, setSessionId] = useState(null);
    const [responses, setResponses] = useState([]);

    // Media & Services Refs
    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const faceAnalyzerRef = useRef(null);
    const voiceAnalyzerRef = useRef(null);
    const speechServiceRef = useRef(null);
    const nlpServiceRef = useRef(null);
    const ttsServiceRef = useRef(null);

    // Initial Questions
    const [questionQueue, setQuestionQueue] = useState([]);

    useEffect(() => {
        const initialQuestions = INTERVIEW_QUESTIONS[interviewType.toUpperCase()] || [];
        setQuestionQueue(initialQuestions);
        if (initialQuestions.length > 0) {
            setCurrentQuestion(initialQuestions[0]);
        }

        return () => cleanupServices();
    }, []);

    // Helper to attach stream when video element becomes available
    useEffect(() => {
        if (currentState !== INTERVIEW_STATES.IDLE && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [currentState]);

    // State Machine Effect
    useEffect(() => {
        if (currentState !== INTERVIEW_STATES.IDLE) {
            handleStateChange();
        }
    }, [currentState]);

    const startInterview = async () => {
        try {
            await TextToSpeechService.init();

            // Request permissions first
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            streamRef.current = stream;

            faceAnalyzerRef.current = new FaceAnalysisService();
            voiceAnalyzerRef.current = new VoiceAnalysisService();
            speechServiceRef.current = new SpeechToTextService();
            nlpServiceRef.current = new NLPService();
            ttsServiceRef.current = TextToSpeechService;

            // Initialize speech recognition IMMEDIATELY (no DOM needed)
            const speechReady = speechServiceRef.current.initialize();
            if (!speechReady) {
                alert('Speech Recognition is not supported in this browser. Please use Chrome.');
                return;
            }
            console.log('✅ Speech recognition initialized successfully');

            // Create backend session
            const id = await firestoreService.createInterviewSession(
                currentUser?.uid || 'anon',
                interviewType,
                INTERVIEW_QUESTIONS[interviewType.toUpperCase()]
            );
            setSessionId(id);

            // Transition to GREETING - UI renders video element
            setCurrentState(INTERVIEW_STATES.GREETING);

            // Wait a tick for the video element to render, then attach stream & init video-dependent services
            setTimeout(async () => {
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    await faceAnalyzerRef.current.initialize(videoRef.current);
                    await voiceAnalyzerRef.current.initialize(stream);
                }
            }, 100);

        } catch (error) {
            console.error("Init Error:", error);
            alert("Error starting interview: " + error.message);
        }
    };

    const handleStateChange = async () => {
        // If services aren't ready yet (race condition with setTimeout), wait?
        // simple check
        if (currentState === INTERVIEW_STATES.GREETING) {
            // We just set this in startInterview. The timeout init is running.
            // We should wait to speak until init is done? 
            // Let's just speak.
            await speak("Hello, I am your AI interviewer today. I will be asking you a few questions. Let's begin.");
            setCurrentState(INTERVIEW_STATES.ASKING);
            return;
        }

        switch (currentState) {
            case INTERVIEW_STATES.ASKING:
                if (!currentQuestion) return;
                await speak(currentQuestion.text);
                setCurrentState(INTERVIEW_STATES.LISTENING);
                break;

            case INTERVIEW_STATES.LISTENING:
                startListening();
                break;

            case INTERVIEW_STATES.PROCESSING:
                await processAnswer();
                break;

            case INTERVIEW_STATES.FEEDBACK:
                await provideBriefFeedback();
                setCurrentState(INTERVIEW_STATES.DECISION);
                break;

            case INTERVIEW_STATES.DECISION:
                decideNextStep();
                break;

            case INTERVIEW_STATES.ENDING:
                await speak("Thank you for your time. The interview is now complete.");
                finishInterview();
                break;
        }
    };

    const speak = (text) => {
        return new Promise((resolve) => {
            const safeResolve = () => {
                if (!resolved) {
                    resolved = true;
                    resolve();
                }
            };
            let resolved = false;

            const wordCount = text.split(' ').length;
            const estimatedDuration = Math.max(2000, (wordCount / 2) * 1000);

            setTimeout(safeResolve, estimatedDuration + 2000);

            if (ttsServiceRef.current) {
                ttsServiceRef.current.speak(text, () => { }, safeResolve);
            } else {
                safeResolve();
            }
        });
    };

    const startListening = () => {
        setTranscript('');
        faceAnalyzerRef.current?.start();
        voiceAnalyzerRef.current?.start();

        // Defensive: ensure speech recognition is initialized
        if (speechServiceRef.current && !speechServiceRef.current.recognition) {
            console.warn('⚠️ Speech recognition not initialized, re-initializing...');
            speechServiceRef.current.initialize();
        }

        const started = speechServiceRef.current?.start(
            ({ final, interim }) => setTranscript(final + interim),
            (finalText) => {
                console.log('🎤 Final transcript chunk:', finalText);
            }
        );
        console.log('🎤 Speech recognition started:', started);
    };

    const stopListening = () => {
        const finalTranscript = speechServiceRef.current?.stop() || '';
        faceAnalyzerRef.current?.stop();
        voiceAnalyzerRef.current?.stop();
        setTranscript(finalTranscript);
        setCurrentState(INTERVIEW_STATES.PROCESSING);
    };

    const processAnswer = async () => {
        const answerText = speechServiceRef.current?.getTranscript() || '';
        const faceMetrics = faceAnalyzerRef.current?.getMetrics() || {};
        const voiceMetrics = voiceAnalyzerRef.current?.getMetrics(answerText, 10) || {};

        // Ensure NLP service is ready with timeout safeguard
        let nlpMetrics = {};
        try {
            if (nlpServiceRef.current) {
                // Create a timeout promise
                const timeoutPromise = new Promise((resolve) =>
                    setTimeout(() => resolve({ error: 'timeout' }), 3000)
                );

                // Race actual analysis against timeout
                const result = await Promise.race([
                    nlpServiceRef.current.analyzeAnswer(answerText, currentQuestion),
                    timeoutPromise
                ]);

                if (result.error !== 'timeout') {
                    nlpMetrics = result;
                } else {
                    console.warn("NLP Analysis timed out, proceeding without metrics.");
                }
            }
        } catch (err) {
            console.error("NLP Analysis failed:", err);
        }

        const newResponse = {
            questionId: currentQuestion.id,
            questionText: currentQuestion.text,
            answer: answerText,
            metrics: { face: faceMetrics, voice: voiceMetrics, nlp: nlpMetrics },
            timestamp: new Date()
        };

        console.log('📝 Answer recorded:', answerText.substring(0, 80) + '...');
        setResponses(prev => [...prev, newResponse]);

        // Persist the response to storage
        try {
            await firestoreService.saveResponse(
                currentUser?.uid || 'anon',
                sessionId,
                newResponse
            );
        } catch (err) {
            console.error('Failed to save response:', err);
        }

        // Safer follow-up generation
        try {
            if (nlpServiceRef.current) {
                const followUp = nlpServiceRef.current.generateFollowUp(answerText, currentQuestion);
                if (followUp && !currentQuestion.isFollowUp) {
                    setQuestionQueue(prevQueue => {
                        const newQueue = [...prevQueue];
                        newQueue.splice(currentQuestionIndex + 1, 0, followUp);
                        return newQueue;
                    });
                }
            }
        } catch (err) {
            console.error("Follow-up generation failed:", err);
        }

        setCurrentState(INTERVIEW_STATES.FEEDBACK);
    };

    const provideBriefFeedback = async () => {
        const feedbackPhrases = ["Thank you.", "I see.", "That's interesting.", "Okay."];
        const randomPhrase = feedbackPhrases[Math.floor(Math.random() * feedbackPhrases.length)];
        await speak(randomPhrase);
    };

    const decideNextStep = () => {
        if (currentQuestionIndex < questionQueue.length - 1) {
            const nextIndex = currentQuestionIndex + 1;
            setCurrentQuestionIndex(nextIndex);
            setCurrentQuestion(questionQueue[nextIndex]);
            setCurrentState(INTERVIEW_STATES.ASKING);
        } else {
            setCurrentState(INTERVIEW_STATES.ENDING);
        }
    };

    const finishInterview = async () => {
        // Calculate real scores based on responses
        const scores = calculateTotalScore(responses);
        const feedback = generateFeedback(scores, responses);

        // Persist final results to storage
        try {
            await firestoreService.completeInterview(
                currentUser?.uid || 'anon',
                sessionId,
                scores,
                feedback
            );
            console.log('✅ Interview results saved to storage');
        } catch (err) {
            console.error('Failed to save interview results:', err);
        }

        onComplete({
            sessionId,
            responses,
            scores,
            feedback
        });
    };

    const cleanupServices = () => {
        ttsServiceRef.current?.cancel();
        speechServiceRef.current?.stop();
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
    };

    // Render
    if (currentState === INTERVIEW_STATES.IDLE) {
        return (
            <div className="interview-intro-screen">
                <h2>{interviewType.charAt(0).toUpperCase() + interviewType.slice(1)} Interview</h2>
                <div className="intro-content">
                    <p>The AI will ask you a series of questions.</p>
                    <p>Please ensure your camera and microphone are ready.</p>
                </div>
                <button className="btn-start-interview" onClick={startInterview}>
                    Start Interview
                </button>
                <div style={{ marginTop: '1rem' }}>
                    <button className="btn-exit" onClick={onExit} style={{ background: 'transparent', border: '1px solid #ccc', color: '#666', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>
                        Cancel & Go Home
                    </button>
                </div>
                <style jsx>{`
                    .interview-intro-screen {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        height: 60vh;
                        padding: 2rem;
                        background: white;
                        border-radius: 12px;
                        box-shadow: 0 4px 6px rgba(0,0,0,0.05);
                        text-align: center;
                    }
                    .btn-start-interview {
                        margin-top: 2rem;
                        padding: 12px 32px;
                        background: #3498db;
                        color: white;
                        border: none;
                        border-radius: 8px;
                        font-size: 1.2rem;
                        cursor: pointer;
                        transition: background 0.2s;
                    }
                    .btn-start-interview:hover {
                        background: #2980b9;
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="interview-container">
            <div className="main-stage">
                <button
                    className="btn-force-exit"
                    onClick={() => { cleanupServices(); onExit(); }}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: '#e74c3c',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        zIndex: 100
                    }}
                >
                    Exit Interview
                </button>

                <div className="ai-avatar">
                    <div className={`avatar-circle ${currentState === INTERVIEW_STATES.ASKING ? 'speaking' : ''}`}>
                        {/* Placeholder for "Human" AI - Using a professionally styled image or icon if real image fails */}
                        <img
                            src="https://img.freepik.com/free-photo/portrait-young-businesswoman-holding-eyeglasses-hand-against-gray-background_23-2148029483.jpg?size=338&ext=jpg"
                            alt="AI Interviewer"
                            className="ai-image"
                            onError={(e) => { e.target.style.display = 'none'; e.target.parentElement.classList.add('fallback-avatar') }}
                        />
                        <span className="fallback-text">AI</span>
                    </div>
                    <div className="ai-status">
                        {currentState === INTERVIEW_STATES.ASKING ? "Speaking..." :
                            currentState === INTERVIEW_STATES.LISTENING ? "Listening..." : "Thinking..."}
                    </div>
                </div>

                <div className="question-display">
                    <h2>{currentQuestion?.text || "Preparing..."}</h2>
                </div>

                <div className="user-video-container">
                    <video ref={videoRef} autoPlay muted playsInline className="user-video" />
                    {currentState === INTERVIEW_STATES.LISTENING && (
                        <div className="live-transcript">
                            <p>{transcript || "Start speaking..."}</p>
                        </div>
                    )}
                </div>

                <div className="controls">
                    {currentState === INTERVIEW_STATES.LISTENING && (
                        <button className="btn-stop-talking" onClick={stopListening}>
                            Done Speaking
                        </button>
                    )}
                </div>
            </div>

            <style jsx>{`
                .interview-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    padding: 2rem;
                    max-width: 800px;
                    margin: 0 auto;
                    height: 90vh;
                    background: #f8f9fa;
                }
                .main-stage {
                    width: 100%;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 2rem;
                }
                .ai-avatar {
                    text-align: center;
                    position: relative;
                }
                .avatar-circle {
                    width: 120px;
                    height: 120px;
                    background: #2c3e50;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                    margin: 0 auto 10px;
                    border: 4px solid #fff;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                    transition: all 0.3s;
                }
                .ai-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                .fallback-text {
                    display: none;
                    color: white;
                    font-size: 2rem;
                    font-weight: bold;
                }
                .fallback-avatar .fallback-text {
                    display: block;
                }
                .avatar-circle.speaking {
                    border-color: #3498db;
                    transform: scale(1.05);
                    box-shadow: 0 0 0 8px rgba(52, 152, 219, 0.2);
                }
                
                .question-display h2 {
                    text-align: center;
                    font-size: 1.6rem;
                    color: #2c3e50;
                    max-width: 700px;
                    line-height: 1.4;
                }
                .user-video-container {
                    position: relative;
                    width: 400px;
                    height: 300px;
                    border-radius: 12px;
                    overflow: hidden;
                    box-shadow: 0 10px 20px rgba(0,0,0,0.15);
                    background: #000;
                }
                .user-video {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transform: scaleX(-1); /* Mirror effect */
                }
                .live-transcript {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                    background: rgba(0,0,0,0.7);
                    color: white;
                    padding: 1rem;
                    min-height: 50px;
                    max-height: 100px;
                    overflow-y: auto;
                    font-size: 0.9rem;
                    text-align: center;
                }
                .btn-stop-talking {
                    padding: 12px 30px;
                    background: #e74c3c;
                    color: white;
                    border: none;
                    border-radius: 50px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: transform 0.2s, background 0.2s;
                    box-shadow: 0 4px 6px rgba(231, 76, 60, 0.3);
                }
                .btn-stop-talking:hover {
                    background: #c0392b;
                    transform: translateY(-2px);
                }
            `}</style>
        </div>
    );
};


export default InterviewSession;
