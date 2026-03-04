import { useStore } from '../store/useStore';
import { useNavigate, Navigate } from 'react-router-dom';
import { History, TrendingUp, Settings, Plus, UploadCloud } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
    const { user } = useStore();
    const navigate = useNavigate();

    // Mock data for the charts since we don't have a backend history endpoint yet
    const mockData = [
        { date: 'Mon', score: 65, type: 'Technical Interview' },
        { date: 'Tue', score: 72, type: 'Behavioral Skills' },
        { date: 'Wed', score: 68, type: 'System Design Mock' },
        { date: 'Thu', score: 85, type: 'React Developer Mock' },
        { date: 'Fri', score: 82, type: 'Python Engineer Mock' },
        { date: 'Sat', score: 90, type: 'Leadership Behavioral' },
    ];

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full font-sans">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-slate-800 tracking-tight">Welcome back, {user.displayName || 'User'}</h1>
                    <p className="text-slate-500 font-medium mt-2 text-lg">Ready for your next mock interview?</p>
                </div>
                <button
                    onClick={() => navigate('/interview')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 transition-all hover:scale-105 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    New Interview
                </button>
            </div>

            {/* Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center group hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5 transition-all">
                    <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm">
                        <UploadCloud className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-slate-800">AI Resume Analyzer</h3>
                    <p className="text-slate-500 font-medium mb-8 max-w-sm leading-relaxed">
                        Upload your resume for instant AI feedback and custom-generated interview questions.
                    </p>
                    <button
                        onClick={() => navigate('/resume-upload')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-8 rounded-xl shadow-md transition-all hover:scale-105 active:scale-95"
                    >
                        Upload Resume
                    </button>
                </div>

                <div className="bg-white border border-slate-200 p-8 rounded-3xl shadow-sm flex flex-col items-center justify-center text-center group hover:border-sky-300 hover:shadow-xl hover:shadow-sky-500/5 transition-all">
                    <div className="w-20 h-20 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-sm">
                        <Plus className="w-10 h-10" />
                    </div>
                    <h3 className="text-2xl font-bold mb-3 text-slate-800">Quick Mock Interview</h3>
                    <p className="text-slate-500 font-medium mb-8 max-w-sm leading-relaxed">
                        Jump straight into a standard technical and behavioral mock interview session.
                    </p>
                    <button
                        onClick={() => navigate('/interview')}
                        className="bg-white hover:bg-slate-50 text-slate-700 font-bold py-3.5 px-8 rounded-xl border-2 border-slate-200 hover:border-slate-300 shadow-sm transition-all hover:scale-105 active:scale-95"
                    >
                        Start Quick Session
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mb-4 border border-indigo-100">
                        <History className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-600 mb-1">Total Interviews</h3>
                    <p className="text-4xl font-black text-slate-800">{mockData.length}</p>
                </div>

                <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4 border border-emerald-100">
                        <TrendingUp className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-600 mb-1">Average Score</h3>
                    <p className="text-4xl font-black text-slate-800">{mockData.length ? Math.round(mockData.reduce((acc, curr) => acc + curr.score, 0) / mockData.length) : '--'}<span className="text-2xl text-slate-400 font-medium">/100</span></p>
                </div>

                <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4 border border-purple-100">
                        <Settings className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-600 mb-1">Voice Clarity</h3>
                    <p className="text-4xl font-black text-slate-800">92<span className="text-2xl text-slate-400 font-medium">%</span></p>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <h2 className="text-2xl font-bold text-slate-800">Performance Over Time</h2>
                </div>
                <div className="p-8 h-[350px] w-full bg-white relative">
                    {mockData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#94A3B8" fontSize={13} fontStyle="bold" tickLine={false} axisLine={false} />
                                <YAxis stroke="#94A3B8" fontSize={13} fontStyle="bold" tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                                    cursor={{ stroke: '#4F46E5', strokeWidth: 1, strokeDasharray: '3 3' }}
                                />
                                <Area type="monotone" dataKey="score" stroke="#4F46E5" strokeWidth={4} fillOpacity={1} fill="url(#colorScore)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full w-full flex items-center justify-center text-slate-500 font-medium">
                            <p>Complete your first interview to see progress charts.</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-2xl font-bold text-slate-800">Recent Sessions</h2>
                </div>
                {mockData.length > 0 ? (
                    <div className="divide-y divide-slate-100">
                        {mockData.map((session, i) => (
                            <div key={i} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer">
                                <div>
                                    <h4 className="font-bold text-lg text-slate-800">{session.type}</h4>
                                    <p className="text-sm font-medium text-slate-500 mt-1">{session.date}</p>
                                </div>
                                <div className="text-right">
                                    <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 font-bold text-sm shadow-sm">
                                        Score: {session.score}/100
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center text-slate-500 font-medium">
                        <p>No interview sessions yet. Start a new interview to see your progress!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
