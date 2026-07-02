import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Hero } from './components/Hero';
import { LoginForm } from './components/LoginForm';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { AdminDashboard } from './components/AdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentDashboard } from './components/StudentDashboard';
import { ProfileSettings } from './components/ProfileSettings';
import { CheckCircle2, AlertTriangle, LogIn, ChevronRight, X, User } from 'lucide-react';
import { UserRole } from './types';

export default function App() {
  // Session authentication states
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Layout parameters
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Dynamic Toast Notifications
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error'; id: number } | null>(null);

  // Show dynamic toast alerts
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ message, type, id });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Sync dark mode style tag
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle successful logins
  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    setShowLoginModal(false);
    setActiveTab('dashboard');
    showToast(`Welcome back, ${user.name}! Access verified.`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('dashboard');
    showToast('Secure session closed. You have logged out.', 'success');
  };

  return (
    <div className={`min-h-screen font-sans ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'}`}>
      {/* GLOBAL TOAST ALERTS */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-6 right-6 z-50 max-w-sm w-full bg-white border border-slate-100 shadow-2xl rounded-2xl p-4 flex items-start gap-3.5"
          >
            <div className={`p-1.5 rounded-xl ${
              toast.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
              {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div className="flex-1 text-left space-y-0.5">
              <span className="text-xs font-bold text-slate-800 block">
                {toast.type === 'success' ? 'Task Succeeded' : 'Request Failed'}
              </span>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button 
              onClick={() => setToast(null)}
              className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GUEST MODE: SaaS Landing & Authentication */}
      {!currentUser ? (
        <div className="flex flex-col min-h-screen">
          {/* Guest Navbar Header */}
          <header className="h-16 border-b border-slate-150/40 bg-white/70 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span className="text-sm font-black tracking-wider text-slate-800 uppercase font-sans">
                SMART ATTEND
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  const featSec = document.getElementById('features');
                  if (featSec) featSec.scrollIntoView({ behavior: 'smooth' });
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 hidden sm:block cursor-pointer"
              >
                Features
              </button>
              <button
                onClick={() => setShowLoginModal(true)}
                className="px-4.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-sm cursor-pointer active:scale-95 transition-all flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" /> Staff Sign In
              </button>
            </div>
          </header>

          {/* SaaS Landing hero container */}
          <main className="flex-1">
            <Hero 
              onGetStarted={() => setShowLoginModal(true)} 
              onLiveDemo={() => setShowLoginModal(true)} 
            />
          </main>

          {/* Global guest Footer */}
          <footer className="py-8 bg-slate-900 border-t border-slate-800 text-slate-400 text-center text-xs">
            <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span className="font-extrabold text-white text-[11px] uppercase tracking-widest">Smart Attendance Corp</span>
              </div>
              <p className="text-slate-500 text-[11px]">
                &copy; {new Date().getFullYear()} Smart Attendance Management System. Secure Local File Integration. All Rights Reserved.
              </p>
            </div>
          </footer>

          {/* Login modal backdrop and trigger */}
          <AnimatePresence>
            {showLoginModal && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
                <LoginForm 
                  onLoginSuccess={handleLoginSuccess} 
                  onClose={() => setShowLoginModal(false)} 
                />
              </div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* AUTHENTICATED SYSTEM MODE (Admin / Teacher / Student layouts) */
        <div className="flex min-h-screen">
          {/* Dashboard Left Sidebar navigation */}
          <Sidebar 
            role={currentUser.role} 
            user={currentUser}
            activeTab={activeTab} 
            onTabChange={(tab) => {
              setActiveTab(tab);
            }} 
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />

          {/* Dashboard Main Workspace section */}
          <div className="flex-1 flex flex-col min-h-screen">
            <Navbar 
              user={currentUser} 
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              onLogout={handleLogout}
              onOpenProfile={() => setActiveTab('profile')}
            />

            <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
              {/* Profile subview trigger */}
              {activeTab === 'profile' ? (
                <ProfileSettings 
                  user={currentUser} 
                  onUpdateSuccess={(usr) => setCurrentUser(usr)}
                  onSuccess={(msg) => showToast(msg, 'success')}
                  onError={(err) => showToast(err, 'error')}
                />
              ) : (
                /* CONDITIONAL DASHBOARD RENDERS ACCORDING TO USER ROLE */
                <>
                  {currentUser.role === 'admin' && (
                    <AdminDashboard 
                      user={currentUser} 
                      activeTab={activeTab} 
                      onSuccess={(msg) => showToast(msg, 'success')}
                      onError={(msg) => showToast(msg, 'error')}
                    />
                  )}

                  {currentUser.role === 'teacher' && (
                    <TeacherDashboard 
                      user={currentUser} 
                      activeTab={activeTab} 
                      onSuccess={(msg) => showToast(msg, 'success')}
                      onError={(msg) => showToast(msg, 'error')}
                    />
                  )}

                  {currentUser.role === 'student' && (
                    <StudentDashboard 
                      user={currentUser} 
                      activeTab={activeTab} 
                      onSuccess={(msg) => showToast(msg, 'success')}
                      onError={(msg) => showToast(msg, 'error')}
                    />
                  )}
                </>
              )}
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
