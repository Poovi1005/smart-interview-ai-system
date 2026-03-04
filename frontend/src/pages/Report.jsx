import { useStore } from '../store/useStore';
import { Navigate, Link } from 'react-router-dom';
import { ArrowLeft, Download, CheckCircle, BarChart3, TrendingUp, Award, Zap, BrainCircuit, Activity } from 'lucide-react';
import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { motion } from 'framer-motion';

export default function Report() {
    const { user, sessionScores } = useStore();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Use actual scores if available, otherwise fallback to demo 
    const confidence = sessionScores?.confidence || 85;
    const clarity = sessionScores?.clarity || 92;
    const relevance = sessionScores?.relevance || 78;
    const keywordAuth = Math.max(relevance - 10, 65);
    const pacing = Math.max(clarity - 5, 80);

    const overallScore = Math.round((confidence + clarity + relevance + keywordAuth + pacing) / 5);

    const radarData = [
        { subject: 'Confidence', A: confidence, fullMark: 100 },
        { subject: 'Vocal Clarity', A: clarity, fullMark: 100 },
        { subject: 'Answer Relevance', A: relevance, fullMark: 100 },
        { subject: 'Keywords', A: keywordAuth, fullMark: 100 },
        { subject: 'Pacing', A: pacing, fullMark: 100 },
    ];

    const barData = [
        { name: 'Confidence', score: confidence, fill: '#6366f1' }, // indigo-500
        { name: 'Audio Clarity', score: clarity, fill: '#0ea5e9' },   // sky-500
        { name: 'NLP Match', score: relevance, fill: '#8b5cf6' },    // violet-500
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    return (
        <motion.div
            initial="hidden"
            animate="show"
            variants={containerVariants}
            className="max-w-7xl mx-auto px-4 py-8 lg:py-12 w-full"
        >
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                    <Link to="/dashboard" className="p-3 bg-surface-dark border border-gray-800 hover:bg-surface-darker hover:border-gray-700 text-gray-300 rounded-xl transition-colors shadow-sm active:scale-95">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">Interview Report</h1>
                        <p className="text-gray-400 mt-1 font-medium">Detailed analysis of your recent AI session</p>
                    </div>
                </div>
                <button className="bg-surface-dark/80 backdrop-blur-md border border-gray-700 hover:border-primary-500 hover:bg-primary-500/10 text-white px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 group">
                    <Download className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform text-primary-400" />
                    Download PDF Report
                </button>
            </motion.div>

            {/* Performance Banner */}
            <motion.div variants={itemVariants} className="relative overflow-hidden bg-gradient-to-r from-emerald-900/40 to-teal-900/20 backdrop-blur-xl rounded-3xl border border-emerald-500/30 shadow-2xl p-8 mb-8 flex flex-col md:flex-row items-center gap-8 text-center md:text-left group">
                <div className="absolute top-0 right-0 -m-32 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-colors duration-700" />

                <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(52,211,153,0.3)] flex-shrink-0 z-10">
                    <Award className="w-12 h-12 text-white" />
                </div>
                <div className="flex-grow z-10">
                    <h2 className="text-3xl font-bold mb-2 text-white flex items-center justify-center md:justify-start gap-3">
                        Excellent Performance! <span className="text-emerald-400 text-4xl">{overallScore}/100</span>
                    </h2>
                    <p className="text-emerald-100/80 text-lg max-w-3xl leading-relaxed">
                        The AI analyzed your facial expressions, vocal tonality, and answers. You demonstrated strong communication skills and structural clarity.
                    </p>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Radar Chart */}
                <motion.div variants={itemVariants} className="bg-surface-dark/80 backdrop-blur-xl rounded-3xl border border-gray-800 shadow-xl p-8 flex flex-col relative overflow-hidden group">
                    <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors" />

                    <div className="flex items-center gap-4 mb-2 relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-inner">
                            <Activity className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-xl text-white">Skill Distribution</h3>
                            <p className="text-sm text-gray-400 font-medium tracking-wide">MULTIDIMENSIONAL ANALYSIS</p>
                        </div>
                    </div>

                    <div className="flex-grow min-h-[350px] w-full flex items-center justify-center mt-6 relative z-10">
                        <ResponsiveContainer width="100%" height={350}>
                            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                                <PolarGrid stroke="#374151" strokeDasharray="3 3" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 13, fontWeight: 600 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar
                                    name="Score"
                                    dataKey="A"
                                    stroke="#818cf8"
                                    strokeWidth={3}
                                    fill="url(#colorUv)"
                                    fillOpacity={0.6}
                                />
                                <defs>
                                    <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.2} />
                                    </linearGradient>
                                </defs>
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                                    itemStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Bar Chart & Text */}
                <motion.div variants={itemVariants} className="bg-surface-dark/80 backdrop-blur-xl rounded-3xl border border-gray-800 shadow-xl p-8 flex flex-col relative overflow-hidden group">
                    <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl group-hover:bg-sky-500/20 transition-colors" />

                    <div className="flex items-center gap-4 mb-2 relative z-10">
                        <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center shadow-inner">
                            <TrendingUp className="w-6 h-6" />
                        </div>
                        <div>
                            <h3 className="font-bold text-xl text-white">Core Metrics</h3>
                            <p className="text-sm text-gray-400 font-medium tracking-wide">EVALUATION CRITERIA</p>
                        </div>
                    </div>

                    <div className="h-[220px] w-full mt-8 mb-6 relative z-10">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                                <XAxis type="number" domain={[0, 100]} hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#d1d5db', fontSize: 13, fontWeight: 500 }} width={110} />
                                <Tooltip
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                                    itemStyle={{ color: '#e2e8f0', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={28}>
                                    {barData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="bg-surface-darker/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-800 inline-block w-full relative z-10 shadow-inner">
                        <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                            <BrainCircuit className="w-5 h-5 text-primary-400" /> AI Coach Summary
                        </h4>
                        <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
                            <div className="flex gap-3">
                                <span className="text-emerald-400 mt-0.5"><Zap className="w-5 h-5" /></span>
                                <div>
                                    <strong className="text-emerald-400 block mb-1">Strengths</strong>
                                    Maintained excellent eye contact. Speech pacing was steady and well-enunciated.
                                </div>
                            </div>
                            <div className="flex gap-3 pt-3 border-t border-gray-800">
                                <span className="text-amber-400 mt-0.5"><Zap className="w-5 h-5" /></span>
                                <div>
                                    <strong className="text-amber-400 block mb-1">Areas for Improvement</strong>
                                    Try to incorporate more specific technical keywords related to the framework asked about in the second question to boost your NLP score.
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
