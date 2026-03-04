import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import { Loader2, CheckCircle2, AlertCircle, ArrowRight, Star, TrendingUp, Presentation, Code, BrainCircuit, Lightbulb, User } from 'lucide-react';
import { useStore } from '../store/useStore';
import { motion } from 'framer-motion';

export default function ResumeFeedback() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useStore();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [analysis, setAnalysis] = useState(null);

    const filePath = location.state?.filePath;
    const fileType = location.state?.fileType;

    useEffect(() => {
        if (!filePath) {
            navigate('/resume-upload');
            return;
        }

        const analyze = async () => {
            try {
                const analyzeResumeCall = httpsCallable(functions, 'analyzeResume');
                const response = await analyzeResumeCall({ filePath, fileType });
                setAnalysis(response.data.data);
            } catch (err) {
                console.error("Analysis Error:", err);
                setError(err.message || 'Failed to analyze resume. Make sure backend is running and Gemini API key is configured.');
            } finally {
                setLoading(false);
            }
        };

        analyze();
    }, [filePath, fileType, navigate]);

    const startInterview = () => {
        if (!analysis || !analysis.generatedQuestions) return;
        navigate('/interview', {
            state: { customQuestions: analysis.generatedQuestions }
        });
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center p-8 min-h-[70vh] font-sans">
                <div className="flex flex-col items-center space-y-8 max-w-sm text-center">
                    <div className="relative w-36 h-36">
                        <div className="absolute inset-0 rounded-full border-[10px] border-slate-100 shadow-inner"></div>
                        <div className="absolute inset-0 rounded-full border-[10px] border-indigo-500 border-t-transparent animate-spin"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BrainCircuit className="w-12 h-12 text-indigo-500 animate-pulse" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-3xl font-black text-slate-800 mb-3">Analyzing Resume</h2>
                        <p className="text-slate-500 text-base font-medium leading-relaxed">
                            Our Gemini AI is extracting your experience, scoring your format, and generating custom mock questions tailored to your background.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex-1 flex items-center justify-center p-4 min-h-[70vh] font-sans">
                <div className="max-w-md w-full bg-white p-10 rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/50 text-center">
                    <div className="w-24 h-24 bg-red-50 text-red-500 mx-auto rounded-[2rem] flex items-center justify-center mb-8 border border-red-100 shadow-sm">
                        <AlertCircle className="w-12 h-12" />
                    </div>
                    <h2 className="text-3xl font-black text-slate-800 mb-4">Analysis Failed</h2>
                    <p className="text-slate-500 mb-10 font-medium">{error}</p>
                    <button
                        onClick={() => navigate('/resume-upload')}
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 px-4 rounded-xl transition-all shadow-md active:scale-[0.98] text-lg"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    if (!analysis) return null;

    const overallScore = analysis.scores?.overall || 0;
    const scoreColor = overallScore >= 80 ? 'text-emerald-500' : overallScore >= 60 ? 'text-indigo-500' : 'text-rose-500';
    const strokeColor = overallScore >= 80 ? '#10b981' : overallScore >= 60 ? '#6366f1' : '#f43f5e';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 space-y-8 font-sans"
        >
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 p-8 rounded-[2rem] bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-[80px] -z-10" />

                <div className="z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs mb-5 border border-indigo-100 uppercase tracking-wider shadow-sm">
                        <User className="w-4 h-4" /> Candidate Profile
                    </div>
                    <h1 className="text-4xl font-black mb-3 tracking-tight text-slate-800">Resume Intelligence Report</h1>
                    <p className="text-slate-500 text-lg font-medium">
                        AI evaluation of your professional background and extracted skills.
                    </p>
                </div>
                <button
                    onClick={startInterview}
                    className="flex items-center justify-center gap-3 z-10 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-bold py-4 px-8 rounded-2xl shadow-xl shadow-indigo-500/25 transition-all hover:scale-105 active:scale-95 text-lg"
                >
                    Start Custom Mock Interview <ArrowRight className="w-6 h-6" />
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                {/* Main Score Card */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="col-span-1 md:col-span-3 lg:col-span-1 bg-white rounded-[2rem] p-10 shadow-sm border border-slate-200 flex flex-col items-center justify-center text-center relative overflow-hidden"
                >
                    <h3 className="text-xl font-bold text-slate-700 mb-10 w-full text-left flex items-center gap-2 z-10">
                        Overall ATS Score
                    </h3>

                    <div className="relative w-52 h-52 z-10">
                        {/* Background glowing blur behind circle */}
                        <div className={`absolute inset-0 bg-${scoreColor.split('-')[1]}-100 rounded-full blur-2xl`} />

                        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                            <path
                                className="text-slate-100 stroke-current"
                                strokeWidth="3"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <motion.path
                                initial={{ strokeDasharray: "0, 100" }}
                                animate={{ strokeDasharray: `${overallScore}, 100` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className={`${scoreColor} stroke-current drop-shadow-sm`}
                                strokeWidth="3"
                                fill="none"
                                strokeLinecap="round"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-6xl font-black text-slate-800 tracking-tighter">{overallScore}</span>
                            <span className="text-base font-bold text-slate-400 uppercase tracking-widest mt-1">out of 100</span>
                        </div>
                    </div>
                    <p className="mt-10 text-base text-slate-500 z-10 font-bold leading-relaxed px-4">
                        {overallScore > 80 ? "Stunning profile! Ready for top-tier applications." :
                            overallScore > 60 ? "Solid foundation, but optimize the keyword density." :
                                "Needs significant revisions to pass modern ATS systems."}
                    </p>
                </motion.div>

                {/* Sub-Scores */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="col-span-1 md:col-span-3 lg:col-span-2 bg-white rounded-[2rem] p-10 shadow-sm border border-slate-200"
                >
                    <h3 className="text-xl font-bold text-slate-700 mb-10">Detailed Metrics</h3>
                    <div className="space-y-8">
                        <ScoreBar label="Skills Coverage" score={analysis.scores?.skills || 0} icon={<Code className="w-6 h-6" />} />
                        <ScoreBar label="Project Impact" score={analysis.scores?.projects || 0} icon={<Presentation className="w-6 h-6" />} />
                        <ScoreBar label="Experience Clarity" score={analysis.scores?.experience || 0} icon={<TrendingUp className="w-6 h-6" />} />
                        <ScoreBar label="Formatting & Grammar" score={analysis.scores?.formatting || 0} icon={<Star className="w-6 h-6" />} />
                    </div>
                </motion.div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Strengths */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-white rounded-[2rem] p-10 shadow-sm border border-emerald-100 relative overflow-hidden group hover:shadow-md hover:shadow-emerald-500/5 transition-all"
                >
                    <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-50 rounded-full blur-3xl group-hover:bg-emerald-100 transition-colors" />
                    <h3 className="text-2xl font-black text-emerald-600 mb-8 flex items-center gap-4 relative z-10">
                        <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-100 shadow-sm">
                            <CheckCircle2 className="w-7 h-7" />
                        </div>
                        Key Strengths
                    </h3>
                    <ul className="space-y-5 relative z-10">
                        {analysis.strengths?.map((strength, i) => (
                            <li key={i} className="flex gap-4 text-slate-600 text-lg font-medium leading-relaxed">
                                <span className="text-emerald-500 shrink-0 mt-1"><CheckCircle2 className="w-5 h-5" /></span> {strength}
                            </li>
                        ))}
                    </ul>
                </motion.div>

                {/* Improvements */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white rounded-[2rem] p-10 shadow-sm border border-amber-100 relative overflow-hidden group hover:shadow-md hover:shadow-amber-500/5 transition-all"
                >
                    <div className="absolute top-0 right-0 w-40 h-40 bg-amber-50 rounded-full blur-3xl group-hover:bg-amber-100 transition-colors" />
                    <h3 className="text-2xl font-black text-amber-500 mb-8 flex items-center gap-4 relative z-10">
                        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-100 shadow-sm">
                            <Lightbulb className="w-7 h-7" />
                        </div>
                        Areas to Improve
                    </h3>
                    <ul className="space-y-5 relative z-10">
                        {analysis.improvements?.map((imp, i) => (
                            <li key={i} className="flex gap-4 text-slate-600 text-lg font-medium leading-relaxed">
                                <span className="text-amber-500 shrink-0 mt-1"><AlertCircle className="w-5 h-5" /></span> {imp}
                            </li>
                        ))}
                    </ul>
                </motion.div>
            </div>

            {/* Recommended base skills */}
            {analysis.recommendedSkills?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white rounded-[2rem] p-10 shadow-sm border border-indigo-100"
                >
                    <h3 className="text-xl font-bold text-slate-700 mb-8">Recommended Keywords to Include</h3>
                    <div className="flex flex-wrap gap-4">
                        {analysis.recommendedSkills.map((skill, i) => (
                            <span key={i} className="px-5 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl text-base font-bold border border-indigo-100 shadow-sm hover:bg-indigo-100 transition-colors cursor-default">
                                + {skill}
                            </span>
                        ))}
                    </div>
                </motion.div>
            )}

        </motion.div>
    );
}

function ScoreBar({ label, score, icon }) {
    const isGood = score >= 80;
    const isAvg = score >= 60 && score < 80;

    const bgColors = isGood ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : isAvg ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-rose-50 text-rose-600 border-rose-100';
    const barColor = isGood ? 'bg-emerald-500' : isAvg ? 'bg-indigo-500' : 'bg-rose-500';

    return (
        <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center text-base font-bold">
                <span className="flex items-center gap-4 text-slate-700">
                    <span className={`p-2 rounded-xl border shadow-sm ${bgColors}`}>
                        {icon}
                    </span>
                    {label}
                </span>
                <span className="font-black text-xl text-slate-800 tracking-wider">{score}<span className="text-slate-400 font-bold ml-1">/100</span></span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-4 border border-slate-200 p-0.5">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score}%` }}
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    className={`h-full rounded-full ${barColor} shadow-sm`}
                ></motion.div>
            </div>
        </div>
    )
}
