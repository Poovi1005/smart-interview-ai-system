import { Routes, Route, Link } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useStore } from './store/useStore';
import { Loader2, BrainCircuit } from 'lucide-react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import InterviewRoom from './pages/InterviewRoom';
import Report from './pages/Report';
import ResumeUpload from './pages/ResumeUpload';
import ResumeFeedback from './pages/ResumeFeedback';
import Home from './pages/Home';
import DashboardLayout from './components/DashboardLayout';

function App() {
  useAuth();
  const { user, authLoading } = useStore();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background-dark">
        <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased text-gray-100 bg-background-dark selection:bg-primary-500/30 selection:text-primary-200">

      <Routes>
        {/* Public Routes with Top Nav */}
        <Route path="/" element={
          <>
            <nav className="fixed inset-x-0 top-0 z-50 bg-background-dark/80 backdrop-blur-xl border-b border-gray-800/50">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-primary-500/20 group-hover:scale-105 transition-transform duration-300">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400">Smart Interview</span>
                </Link>
                <div className="flex items-center gap-6">
                  {user ? (
                    <Link to="/dashboard" className="text-sm font-semibold hover:text-primary-400 transition-colors">Go to Dashboard</Link>
                  ) : (
                    <>
                      <Link to="/login" className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">Sign In</Link>
                      <Link to="/register" className="text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-primary-500/20 hover:-translate-y-0.5">
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </nav>
            <main className="flex-grow pt-20">
              <Home />
            </main>
          </>
        } />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Login />} />

        {/* Authenticated Routes with Sidebar Layout */}
        <Route path="/dashboard" element={<DashboardLayout><Dashboard /></DashboardLayout>} />
        <Route path="/resume-upload" element={<DashboardLayout><ResumeUpload /></DashboardLayout>} />
        <Route path="/resume-feedback" element={<DashboardLayout><ResumeFeedback /></DashboardLayout>} />
        <Route path="/interview" element={<DashboardLayout><InterviewRoom /></DashboardLayout>} />
        <Route path="/report" element={<DashboardLayout><Report /></DashboardLayout>} />
      </Routes>
    </div>
  )
}

export default App;
