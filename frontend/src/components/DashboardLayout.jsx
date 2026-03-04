import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { logoutUser } from '../services/authService';
import { LayoutDashboard, FileText, Video, BarChart, Settings, LogOut, Menu, X, BrainCircuit } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../utils';

export default function DashboardLayout({ children }) {
    const { user } = useStore();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Resume Analyzer', href: '/resume-upload', icon: FileText },
        { name: 'Interview Practice', href: '/interview', icon: Video },
        { name: 'Analytics', href: '/report', icon: BarChart },
        { name: 'Settings', href: '#', icon: Settings, disabled: true },
    ];

    const currentPath = location.pathname;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans">

            {/* Mobile Header */}
            <div className="md:hidden sticky top-0 z-50 flex items-center justify-between p-4 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
                <Link to="/dashboard" className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-500/20">
                        AI
                    </div>
                    <span className="font-bold text-lg tracking-tight text-slate-800">Smart Interview</span>
                </Link>
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="p-2 text-slate-500 hover:text-slate-800 transition-colors"
                >
                    {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 shadow-[4px_0_24px_rgba(0,0,0,0.02)] transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:flex md:flex-col",
                sidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="h-20 flex items-center px-6 border-b border-slate-100 hidden md:flex">
                    <Link to="/dashboard" className="flex items-center gap-3 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/30 group-hover:scale-105 transition-transform">
                            <BrainCircuit className="w-5 h-5" />
                        </div>
                        <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-indigo-900">
                            Smart Interview
                        </span>
                    </Link>
                </div>

                <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-2">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentPath === item.href;
                        return (
                            <Link
                                key={item.name}
                                to={item.disabled ? '#' : item.href}
                                onClick={() => setSidebarOpen(false)}
                                className={cn(
                                    "flex items-center gap-3 px-3 py-2.5 rounded-xl font-semibold transition-all group",
                                    isActive
                                        ? "bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100/50"
                                        : "text-slate-500 hover:text-indigo-600 hover:bg-slate-50",
                                    item.disabled && "opacity-40 cursor-not-allowed pointer-events-none"
                                )}
                            >
                                <Icon className={cn("w-5 h-5 transition-colors", isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500")} />
                                {item.name}
                            </Link>
                        );
                    })}
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                    <div className="flex items-center gap-3 px-3 py-2 mb-4 bg-white rounded-xl shadow-sm border border-slate-100 p-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-200 border border-indigo-300/30 flex items-center justify-center font-bold text-indigo-700 shadow-inner">
                            {user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-800 truncate">
                                {user?.displayName || 'User'}
                            </p>
                            <p className="text-xs font-medium text-slate-500 truncate">
                                {user?.email}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={logoutUser}
                        className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors font-semibold border border-transparent hover:border-red-100"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/20 z-30 md:hidden backdrop-blur-sm"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-slate-50">
                {/* Soft decorative gradient background */}
                <div className="absolute top-0 right-0 -mr-64 -mt-64 w-[600px] h-[600px] bg-indigo-200/40 rounded-full blur-[120px] pointer-events-none" />
                <div className="absolute top-64 left-0 -ml-64 w-[500px] h-[500px] bg-sky-200/40 rounded-full blur-[100px] pointer-events-none" />

                <div className="flex-1 overflow-y-auto z-10 p-4 md:p-8 relative">
                    {children}
                </div>
            </main>

        </div>
    );
}
