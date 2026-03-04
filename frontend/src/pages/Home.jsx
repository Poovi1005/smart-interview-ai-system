import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { BrainCircuit, Video, BarChart, ArrowRight, CheckCircle2, Mic, FileText, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
    const { user } = useStore();
    const navigate = useNavigate();

    const fadeIn = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="flex flex-col min-h-screen relative overflow-hidden bg-slate-50 font-sans text-slate-900">
            {/* Top Navigation for Landing */}
            <nav className="fixed top-0 inset-x-0 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                            <BrainCircuit className="w-5 h-5" />
                        </div>
                        <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-indigo-900">
                            Smart Interview
                        </span>
                    </Link>
                    <div className="flex items-center gap-4">
                        {user ? (
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors shadow-md shadow-indigo-500/20"
                            >
                                Go to Dashboard
                            </button>
                        ) : (
                            <button
                                onClick={() => navigate('/register')}
                                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition-colors shadow-md shadow-indigo-500/20"
                            >
                                Sign In
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Background elements */}
            <div className="absolute top-0 inset-x-0 h-[600px] bg-gradient-to-b from-indigo-50/80 to-transparent -z-10" />
            <div className="absolute top-1/4 -right-1/4 w-[600px] h-[600px] bg-indigo-200/50 blur-[140px] rounded-full -z-10" />
            <div className="absolute top-1/3 -left-1/4 w-[600px] h-[600px] bg-sky-200/50 blur-[140px] rounded-full -z-10" />

            {/* Hero Section */}
            <section className="flex-1 flex flex-col items-center justify-center pt-32 pb-20 px-4 text-center max-w-5xl mx-auto z-10">
                <motion.div
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.5 }}
                    variants={fadeIn}
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100/50 text-indigo-700 font-bold text-sm mb-8 border border-indigo-200/50 shadow-sm backdrop-blur-sm shadow-indigo-500/10">
                        <span className="flex h-2.5 w-2.5 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-500"></span>
                        </span>
                        Next-Gen AI Interview Trainer
                    </div>
                </motion.div>

                <motion.h1
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.5, delay: 0.1 }}
                    variants={fadeIn}
                    className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-tight text-slate-800"
                >
                    Practice smarter, <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-sky-500 drop-shadow-sm">
                        get hired faster.
                    </span>
                </motion.h1>

                <motion.p
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.5, delay: 0.2 }}
                    variants={fadeIn}
                    className="text-xl md:text-2xl text-slate-600 max-w-3xl leading-relaxed mb-12 font-medium"
                >
                    Upload your resume, get tailored AI mock interviews, and practice with real-time feedback on your speech, confidence, and content.
                </motion.p>

                <motion.div
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.5, delay: 0.3 }}
                    variants={fadeIn}
                    className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
                >
                    <button
                        onClick={() => navigate(user ? '/dashboard' : '/register')}
                        className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-700 hover:to-indigo-600 text-white font-bold text-lg shadow-xl shadow-indigo-500/30 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3"
                    >
                        Start Practicing Free <ArrowRight className="w-6 h-6" />
                    </button>
                    <button
                        onClick={() => navigate('/interview')}
                        className="px-8 py-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-lg transition-all hover:-translate-y-1 flex items-center justify-center gap-3 shadow-sm"
                    >
                        Try Live Demo
                    </button>
                </motion.div>

                {/* Hero Feature Tags */}
                <motion.div
                    initial="hidden"
                    animate="visible"
                    transition={{ duration: 0.5, delay: 0.4 }}
                    variants={fadeIn}
                    className="flex flex-wrap justify-center gap-x-8 gap-y-4 mt-16 text-sm text-slate-500 font-semibold"
                >
                    <span className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Free to use</span>
                    <span className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Powered by Gemini AI</span>
                    <span className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-emerald-500" /> Real-time feedback</span>
                </motion.div>
            </section>

            {/* Features Section */}
            <section className="bg-white py-24 border-y border-slate-200 relative z-10">
                <div className="absolute inset-0 bg-slate-50/50 pointer-events-none" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="text-center max-w-3xl mx-auto mb-20">
                        <h2 className="text-4xl md:text-5xl font-black mb-6 text-slate-800">Complete Interview Preparation</h2>
                        <p className="text-xl text-slate-600 font-medium">Everything you need to ace your next job interview, seamlessly integrated into one platform.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <FeatureCard
                            icon={<FileText className="w-8 h-8" />}
                            title="Resume Analyzer"
                            description="Upload your resume for deep AI analysis. Get instant feedback on skills, formatting, and areas to improve."
                            color="blue"
                        />
                        <FeatureCard
                            icon={<BrainCircuit className="w-8 h-8" />}
                            title="AI Question Generator"
                            description="Receive custom interview questions specifically tailored to the skills and projects mentioned in your resume."
                            color="purple"
                        />
                        <FeatureCard
                            icon={<Video className="w-8 h-8" />}
                            title="Mock Simulator"
                            description="Practice with our AI interviewer. Experience a realistic interface with live webcam feed and vocal analysis."
                            color="indigo"
                        />
                        <FeatureCard
                            icon={<BarChart className="w-8 h-8" />}
                            title="Performance Analytics"
                            description="Get detailed reports on your confidence, communication clarity, and answer relevance after every session."
                            color="emerald"
                        />
                    </div>
                </div>
            </section>

            {/* How it works simple section */}
            <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col md:flex-row items-center gap-16">
                    <div className="md:w-1/2">
                        <h2 className="text-4xl md:text-5xl font-black mb-8 text-slate-800">How it works</h2>
                        <div className="space-y-8">
                            <Step number="1" title="Upload Resume" desc="Share your PDF or DOCX resume. Our AI extracts your key skills and experience instantly." />
                            <Step number="2" title="Review AI Feedback" desc="Get a score out of 100, read improvement suggestions, and fix formatting issues." />
                            <Step number="3" title="Start Mock Interview" desc="The AI generates custom questions based on your resume and asks them via text-to-speech." />
                            <Step number="4" title="Get Analyzed" desc="Answer via microphone. We track your eye contact, speaking pace, and content relevance to score you." />
                        </div>
                    </div>
                    <div className="md:w-1/2 w-full h-full relative">
                        <div className="aspect-square rounded-full bg-gradient-to-tr from-indigo-300 to-sky-300 opacity-40 absolute inset-0 blur-3xl"></div>
                        <div className="bg-white/80 backdrop-blur-xl border border-white rounded-3xl p-8 shadow-2xl relative z-10 flex flex-col items-center justify-center h-[500px]">
                            <div className="p-6 rounded-3xl bg-indigo-50 mb-8 border border-indigo-100 shadow-inner">
                                <BrainCircuit className="w-24 h-24 text-indigo-600 animate-pulse" />
                            </div>
                            <h3 className="text-3xl font-black text-center text-slate-800 mb-4">Intelligent, Unbiased <br /> Interview Training</h3>
                            <p className="text-center text-slate-500 font-medium px-6">Built for candidates who want to practice in a realistic, pressure-free environment.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 py-12 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white font-bold shadow-sm">
                            AI
                        </div>
                        <span className="font-bold text-lg tracking-tight text-slate-800">Smart Interview</span>
                    </div>
                    <div className="flex gap-8 text-sm text-slate-500 font-semibold">
                        <a href="#" className="hover:text-indigo-600 transition-colors">Contact</a>
                        <a href="#" className="hover:text-indigo-600 transition-colors">About</a>
                        <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-indigo-600 transition-colors">Terms of Service</a>
                    </div>
                    <div className="text-sm font-medium text-slate-400">
                        &copy; {new Date().getFullYear()} Smart Interview. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, description, color }) {
    const colorClasses = {
        blue: "bg-blue-50 text-blue-600 border-blue-100",
        purple: "bg-purple-50 text-purple-600 border-purple-100",
        indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-100"
    };

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300"
        >
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border ${colorClasses[color]} mb-8`}>
                {icon}
            </div>
            <h3 className="text-2xl font-bold mb-4 text-slate-800">{title}</h3>
            <p className="text-slate-500 font-medium leading-relaxed">{description}</p>
        </motion.div>
    );
}

function Step({ number, title, desc }) {
    return (
        <div className="flex gap-6 group">
            <div className="flex-shrink-0 w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-2xl border border-indigo-100 shadow-sm group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                {number}
            </div>
            <div>
                <h4 className="text-2xl font-bold mb-2 text-slate-800">{title}</h4>
                <p className="text-slate-500 font-medium leading-relaxed text-lg">{desc}</p>
            </div>
        </div>
    )
}
