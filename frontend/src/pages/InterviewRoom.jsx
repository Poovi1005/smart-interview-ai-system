import { useEffect, useRef, useState } from 'react';
import { useFaceAnalysis } from '../hooks/useFaceAnalysis';
import { useVoiceAnalysis } from '../hooks/useVoiceAnalysis';
import { useSpeechAnalysis } from '../hooks/useSpeechAnalysis';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { evaluateAnswer } from '../services/nlpService';
import SpeakingWaveform from '../components/SpeakingWaveform';
import { Loader2, Mic, MicOff, Video, VideoOff, BrainCircuit, Play, Square, SkipForward, ArrowRight, Eye, Volume2, Activity } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_QUESTIONS = [
    "Could you walk me through your most complex project, your role in it, and the technologies you used?",
    "Describe a situation where you had to adapt to a significant change in a project's requirements.",
    "What is your strategy for debugging a critical issue in an unfamiliar codebase?"
];

export default function InterviewRoom() {
    const videoRef = useRef(null);
    const navigate = useNavigate();
    const location = useLocation();
    const [stream, setStream] = useState(null);
    const [micEnabled, setMicEnabled] = useState(true);
    const [camEnabled, setCamEnabled] = useState(true);

    // Load custom AI questions or use fallback
    const customQuestionsRaw = location.state?.customQuestions || [];
    const customQuestions = customQuestionsRaw.map(q => typeof q === 'string' ? q : q.question);
    const MOCK_QUESTIONS = customQuestions.length > 0 ? customQuestions : DEFAULT_QUESTIONS;

    // Interview Lifecycle State
    const [isStarted, setIsStarted] = useState(false);
    const [questionIndex, setQuestionIndex] = useState(0);
    const [aiIsSpeaking, setAiIsSpeaking] = useState(false);
    const [isAnswering, setIsAnswering] = useState(false);
    const [processingAnswer, setProcessingAnswer] = useState(false);

    // Hooks
    const [videoEl, setVideoEl] = useState(null);
    const { isModelLoaded, faceData } = useFaceAnalysis(videoEl);
    const voiceMetrics = useVoiceAnalysis(stream);
    const { transcript, isListening, startListening, stopListening, resetTranscript } = useSpeechAnalysis();
    const { speak, stop: stopSpeaking } = useTextToSpeech();

    useEffect(() => {
        const initMedia = async () => {
            try {
                const userStream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true,
                });
                setStream(userStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = userStream;
                    setVideoEl(videoRef.current);
                }
            } catch (err) {
                console.error("Failed to get media devices:", err);
            }
        };
        initMedia();

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            stopSpeaking();
        };
    }, []);

    const handleStartInterview = () => {
        setIsStarted(true);
        askQuestion(0);
    };

    const askQuestion = (index) => {
        if (index >= MOCK_QUESTIONS.length) {
            // Finish Interview
            navigate('/dashboard');
            return;
        }

        stopListening();
        resetTranscript();
        setAiIsSpeaking(true);
        setIsAnswering(false);

        speak(MOCK_QUESTIONS[index], () => {
            setAiIsSpeaking(false);
            setIsAnswering(true);
            startListening();
        });
    };

    const handleNextQuestion = async () => {
        stopListening();
        setIsAnswering(false);
        setProcessingAnswer(true);

        // Process Answer via NLP
        const result = await evaluateAnswer(MOCK_QUESTIONS[questionIndex], transcript);
        console.log("Answer Evaluated:", result);
        // In a real app, we would save this to the Zustand store/Firestore before moving on

        setProcessingAnswer(false);
        setQuestionIndex(prev => prev + 1);
        askQuestion(questionIndex + 1);
    };

    const handleEndSession = () => {
        stopListening();
        stopSpeaking();
        navigate('/dashboard');
    };

    const toggleMic = () => {
        if (stream) {
            const audioTrack = stream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setMicEnabled(audioTrack.enabled);
            }
        }
    };

    const toggleCam = () => {
        if (stream) {
            const videoTrack = stream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                setCamEnabled(videoTrack.enabled);
            }
        }
    };

    if (!stream) {
        return (
            <div className="flex-grow flex items-center justify-center flex-col gap-6 min-h-[70vh] font-sans">
                <div className="w-24 h-24 rounded-[2rem] bg-indigo-50 flex items-center justify-center border border-indigo-100 shadow-[0_0_30px_rgba(99,102,241,0.1)]">
                    <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
                </div>
                <div className="text-center">
                    <h3 className="text-2xl font-black text-slate-800 mb-2">Initializing Studio</h3>
                    <p className="text-slate-500 font-medium">Requesting Camera & Microphone Access...</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-7xl mx-auto p-4 flex flex-col lg:flex-row gap-6 h-[calc(100vh-6rem)] w-full overflow-hidden font-sans"
        >
            {/* Main View - AI Interviewer */}
            <div className="flex-1 bg-white rounded-[2rem] border border-slate-200 shadow-sm flex flex-col relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/50 to-transparent pointer-events-none" />

                <div className="p-6 border-b border-slate-100 flex justify-between items-center z-10 bg-white/50 backdrop-blur-md">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 border border-indigo-100">
                            <BrainCircuit className="w-7 h-7" />
                        </div>
                        <div>
                            <h2 className="font-black text-2xl tracking-tight text-slate-800">Gemini Interviewer</h2>
                            <p className="text-sm flex items-center gap-2 font-bold mt-1">
                                <span className={`w-3 h-3 rounded-full ${aiIsSpeaking ? 'bg-indigo-500 animate-pulse shadow-[0_0_8px_rgba(99,102,241,0.5)]' : isAnswering ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-300'}`}></span>
                                <span className={aiIsSpeaking ? 'text-indigo-600' : isAnswering ? 'text-emerald-600' : 'text-slate-500'}>
                                    {aiIsSpeaking ? 'Speaking...' : isAnswering ? 'Listening to you...' : 'System Ready'}
                                </span>
                            </p>
                        </div>
                    </div>
                    {isStarted && (
                        <div className="text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-4 py-2 rounded-xl shadow-sm">
                            Question {questionIndex + 1} <span className="text-indigo-400">of</span> {MOCK_QUESTIONS.length}
                        </div>
                    )}
                </div>

                <div className="flex-grow flex items-center justify-center bg-slate-50 relative overflow-hidden">
                    {/* Abstract AI Visualization */}
                    <div className="relative z-10 flex items-center justify-center">
                        <div className={`z-10 w-48 h-48 md:w-64 md:h-64 rounded-full bg-white shadow-lg flex items-center justify-center transition-all duration-700 ease-in-out border border-slate-100
                            ${aiIsSpeaking
                                ? 'animate-[pulse_1.5s_ease-in-out_infinite] scale-105 shadow-[0_0_80px_rgba(99,102,241,0.2)] border-indigo-200'
                                : isAnswering
                                    ? 'shadow-[0_0_40px_rgba(16,185,129,0.15)] scale-100 border-emerald-100'
                                    : 'scale-95 shadow-[0_0_40px_rgba(99,102,241,0.05)]'
                            }`}>
                            <BrainCircuit className={`w-24 h-24 md:w-32 md:h-32 transition-colors duration-500 ${aiIsSpeaking ? 'text-indigo-500' : 'text-slate-300 saturate-50'}`} />
                        </div>

                        {/* Decorative background rings */}
                        <AnimatePresence>
                            {aiIsSpeaking && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 1.1 }}
                                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                                >
                                    <div className="absolute w-[300px] h-[300px] md:w-[500px] md:h-[500px] border border-indigo-200/50 rounded-full animate-[spin_4s_linear_infinite]" />
                                    <div className="absolute w-[400px] h-[400px] md:w-[700px] md:h-[700px] border border-sky-200/50 rounded-full animate-[spin_8s_linear_infinite_reverse]" />
                                    <div className="absolute w-[500px] h-[500px] md:w-[900px] md:h-[900px] border border-purple-200/30 rounded-full animate-[spin_12s_linear_infinite]" />
                                    <div className="absolute inset-0 bg-indigo-50/50 blur-3xl rounded-full animate-pulse" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="p-6 md:p-10 border-t border-slate-100 bg-white/80 backdrop-blur-md flex flex-col z-10 min-h-[220px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={questionIndex + (isStarted ? 'started' : 'not')}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="flex flex-col items-center justify-center w-full"
                        >
                            <p className="text-2xl md:text-3xl text-center font-bold max-w-4xl mx-auto leading-relaxed text-slate-800 tracking-tight">
                                {isStarted ? MOCK_QUESTIONS[questionIndex] : "Click Start Interview when you are ready to begin."}
                            </p>

                            {isStarted && !aiIsSpeaking && !isAnswering && !processingAnswer && (
                                <p className="text-indigo-500 mt-6 text-base font-bold animate-pulse">Waiting for next steps...</p>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {isAnswering && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-10 flex flex-col items-center gap-6 w-full max-w-4xl mx-auto"
                        >
                            <div className="w-full bg-slate-50/80 backdrop-blur-sm p-6 rounded-3xl border border-slate-200 min-h-[140px] max-h-[200px] overflow-y-auto shadow-sm relative">
                                <div className="absolute top-4 left-5 flex gap-2 items-center">
                                    <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                                    <span className="text-xs font-black text-emerald-600 uppercase tracking-wider">Live Transcript</span>
                                </div>
                                <p className="text-slate-700 text-lg leading-relaxed mt-6 font-medium">
                                    {transcript || <span className="text-slate-400 italic">Listening to your answer...</span>}
                                </p>
                            </div>
                            <button
                                onClick={handleNextQuestion}
                                disabled={processingAnswer}
                                className="bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white px-10 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-70 disabled:hover:scale-100 disabled:active:scale-100 w-full sm:w-auto min-w-[280px] text-lg"
                            >
                                {processingAnswer ? <Loader2 className="w-6 h-6 animate-spin" /> : <ArrowRight className="w-6 h-6" />}
                                {processingAnswer ? 'Evaluating Answer...' : 'Submit Answer & Proceed'}
                            </button>
                        </motion.div>
                    )}
                </div>
            </div>

            {/* Sidebar - User View & Live Metrics */}
            <div className="w-full lg:w-[420px] flex flex-col gap-6 shrink-0 h-full overflow-y-auto pb-6 lg:pb-0 hide-scrollbar">

                {/* Camera View */}
                <div className="bg-slate-900 rounded-[2rem] overflow-hidden aspect-video relative shadow-sm ring-1 ring-slate-200 shrink-0 group">
                    <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity duration-500 ${!camEnabled ? 'opacity-0 scale-105' : 'opacity-100 scale-100'}`} />
                    {!camEnabled && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 bg-slate-100">
                            <VideoOff className="w-12 h-12 mb-3 opacity-50" />
                            <span className="text-sm font-bold">Camera Disabled</span>
                        </div>
                    )}

                    {/* Controls Overlay */}
                    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-4 backdrop-blur-xl bg-slate-900/60 p-3 rounded-2xl border border-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-xl">
                        <button onClick={toggleMic} className={`p-4 rounded-xl transition-all ${micEnabled ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}>
                            {micEnabled ? <Mic className="w-6 h-6" /> : <MicOff className="w-6 h-6" />}
                        </button>
                        <button onClick={toggleCam} className={`p-4 rounded-xl transition-all ${camEnabled ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'}`}>
                            {camEnabled ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
                        </button>
                    </div>

                    {/* Recording indicator */}
                    {isStarted && camEnabled && (
                        <div className="absolute top-5 left-5 flex items-center gap-2 bg-slate-900/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                            <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-xs font-bold text-white tracking-wider">REC</span>
                        </div>
                    )}
                </div>

                {/* Metrics Panel */}
                <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 flex flex-col gap-8 w-full shrink-0">
                    <div className="flex items-center justify-between">
                        <h3 className="font-black text-slate-800 flex items-center gap-3 text-lg"><Activity className="w-5 h-5 text-indigo-500" /> Live Telemetry</h3>
                        {!isModelLoaded && <Loader2 className="w-5 h-5 animate-spin text-slate-400" />}
                    </div>

                    <div className="space-y-6">
                        {/* Eye Contact */}
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-sm font-bold text-slate-600 flex items-center gap-2"><Eye className="w-4 h-4" /> Eye Contact</span>
                                <span className={`text-xs font-black px-3 py-1 rounded-lg ${faceData?.isEyeContact ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-amber-50 text-amber-600 border border-amber-100'}`}>
                                    {faceData?.isEyeContact ? 'Optimal' : 'Needs Focus'}
                                </span>
                            </div>
                            <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden p-0.5">
                                <div className={`h-full transition-all duration-500 rounded-full ${faceData?.isEyeContact ? 'bg-emerald-500 w-[95%] shadow-sm' : 'bg-amber-400 w-[45%]'}`} />
                            </div>
                        </div>

                        {/* Speaking Pace */}
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <span className="text-sm font-bold text-slate-600 flex items-center gap-2"><Volume2 className="w-4 h-4" /> Pace (WPM)</span>
                                <span className="text-xl font-black text-slate-800">{voiceMetrics.wordsPerMinuteEstimation || '--'}</span>
                            </div>
                            <div className="h-3 w-full bg-slate-200 rounded-full overflow-hidden p-0.5">
                                <div className="h-full bg-indigo-500 rounded-full transition-all duration-300 shadow-sm" style={{ width: `${Math.min(((voiceMetrics.wordsPerMinuteEstimation || 0) / 200) * 100, 100)}%` }} />
                            </div>
                        </div>

                        {/* Audio Waveform */}
                        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div>
                                <span className="block text-sm font-bold text-slate-600">Mic Input</span>
                                <span className={`text-xs font-bold mt-1 ${voiceMetrics.isSpeaking ? 'text-emerald-500' : 'text-slate-400'}`}>
                                    {voiceMetrics.isSpeaking ? 'Voice detected' : 'Silent'}
                                </span>
                            </div>
                            <div className="scale-75 origin-right opacity-80 mix-blend-multiply">
                                <SpeakingWaveform isSpeaking={voiceMetrics.isSpeaking} volume={voiceMetrics.volume} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-auto shrink-0 pb-2">
                    {!isStarted ? (
                        <button onClick={handleStartInterview} className="w-full py-5 rounded-2xl font-bold text-lg text-white shadow-lg shadow-indigo-500/25 transition-all hover:scale-[1.02] active:scale-95 bg-gradient-to-r from-indigo-600 to-indigo-500 flex flex-col items-center justify-center gap-1">
                            <span className="flex items-center justify-center gap-2"><Play className="w-6 h-6 fill-current" /> Start Interview</span>
                            <span className="text-xs font-medium text-indigo-100 opacity-80 mt-1">Session will be recorded</span>
                        </button>
                    ) : (
                        <button onClick={handleEndSession} className="w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 bg-rose-500 hover:bg-rose-600">
                            <span className="flex items-center justify-center gap-2"><Square className="w-5 h-5 fill-current opacity-80" /> End Session</span>
                        </button>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
