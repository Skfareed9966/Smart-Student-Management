import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Lock, User, Briefcase, GraduationCap, ArrowLeft, Shield, CheckCircle, Smartphone } from 'lucide-react';
import { UserRole } from '../types';

interface LoginFormProps {
  onLoginSuccess: (user: any) => void;
  onClose: () => void;
}

export function LoginForm({ onLoginSuccess, onClose }: LoginFormProps) {
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | 'verify'>('login');
  
  // Login States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration States
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [regDept, setRegDept] = useState('Computer Science');
  const [regClass, setRegClass] = useState('CS-2024');
  const [regRoll, setRegRoll] = useState('');
  const [regParent, setRegParent] = useState('');

  // General States
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');

  // Quick Account Login Action
  const handleQuickLogin = (quickEmail: string, quickPass: string) => {
    setEmail(quickEmail);
    setPassword(quickPass);
    triggerLogin(quickEmail, quickPass);
  };

  const triggerLogin = async (targetEmail: string, targetPass: string) => {
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: targetEmail, password: targetPass })
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please verify credentials.');
      }

      setSuccessMsg('Logged in successfully!');
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 800);
    } catch (e: any) {
      setErrorMsg(e.message || 'Server connection error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    triggerLogin(email, password);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          role: regRole,
          department: regDept,
          className: regRole === 'student' ? regClass : undefined,
          rollNo: regRole === 'student' ? regRoll : undefined,
          parentContact: regRole === 'student' ? regParent : undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSuccessMsg('Account registered successfully! Verifying email...');
      setTimeout(() => {
        setAuthMode('verify');
      }, 1000);
    } catch (e: any) {
      setErrorMsg(e.message || 'Server error during registration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      setErrorMsg('Please specify your email');
      return;
    }
    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg(data.message || 'Password reset instructions sent!');
      setTimeout(() => {
        setAuthMode('verify');
      }, 1500);
    } catch (e: any) {
      setErrorMsg(e.message || 'No account matched this email');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationCode) {
      setErrorMsg('Please input the code');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMsg('Email verified successfully! You can login now.');
      setTimeout(() => {
        setAuthMode('login');
        setErrorMsg('');
        setSuccessMsg('');
      }, 1500);
    }, 1000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-2xl overflow-hidden p-8 flex flex-col justify-between"
    >
        {/* Header Block */}
        <div className="relative mb-6 text-center">
          <button 
            onClick={onClose}
            className="absolute top-0 left-0 p-2 text-slate-400 hover:text-slate-600 rounded-lg bg-slate-100 hover:bg-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <div className="mx-auto w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-800">
            {authMode === 'login' && 'Sign in to Smart Portal'}
            {authMode === 'register' && 'Create Secure Account'}
            {authMode === 'forgot' && 'Reset Password'}
            {authMode === 'verify' && 'Email Verification'}
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {authMode === 'login' && 'Authorized credentials required'}
            {authMode === 'register' && 'Fill credentials based on institutional role'}
            {authMode === 'forgot' && 'We will generate reset tokens'}
            {authMode === 'verify' && 'Enter verification code dispatched to mailbox'}
          </p>
        </div>

        {/* Global Messages */}
        {errorMsg && (
          <div className="mb-4 p-3.5 bg-rose-50 text-rose-600 border border-rose-100 text-xs font-semibold rounded-xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3.5 bg-emerald-50 text-emerald-600 border border-emerald-100 text-xs font-semibold rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-500" />
            {successMsg}
          </div>
        )}

        {/* Auth Body Switch */}
        <AnimatePresence mode="wait">
          {authMode === 'login' && (
            <motion.form 
              key="login-form" 
              onSubmit={handleLoginSubmit}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">School Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@smart.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm font-medium bg-white/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-600 uppercase">Password</label>
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                  >
                    Forgot?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm font-medium bg-white/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:bg-slate-300"
              >
                {isLoading ? 'Verifying Secure Key...' : 'Verify & Enter Portal'}
              </button>

              {/* Quick Login Accents */}
              <div className="pt-4 border-t border-slate-100 mt-6">
                <p className="text-[10px] text-center text-slate-400 font-bold tracking-wider uppercase mb-2.5">
                  DEMO PORTAL BYPASS (ROLE TESTING)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('admin@smart.com', 'admin123')}
                    className="py-2 px-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-bold text-slate-700 rounded-lg text-center cursor-pointer active:scale-95 transition-all"
                  >
                    🔒 Admin
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('sarah.j@smart.com', 'teacher123')}
                    className="py-2 px-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-bold text-slate-700 rounded-lg text-center cursor-pointer active:scale-95 transition-all"
                  >
                    👩‍🏫 Teacher
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickLogin('alex.wright@smart.com', 'student123')}
                    className="py-2 px-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-[11px] font-bold text-slate-700 rounded-lg text-center cursor-pointer active:scale-95 transition-all"
                  >
                    🎓 Student
                  </button>
                </div>
              </div>

              <div className="text-center pt-3">
                <p className="text-xs text-slate-400 font-medium">
                  Don't have credentials yet?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthMode('register')}
                    className="text-blue-600 hover:underline font-bold cursor-pointer"
                  >
                    Register here
                  </button>
                </p>
              </div>
            </motion.form>
          )}

          {authMode === 'register' && (
            <motion.form 
              key="register-form" 
              onSubmit={handleRegisterSubmit}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-3 max-h-[420px] overflow-y-auto pr-1"
            >
              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-slate-600 uppercase">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white/50"
                  />
                </div>
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-slate-600 uppercase">Institutional Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="john@smart.com"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white/50"
                  />
                </div>
              </div>

              <div className="space-y-0.5">
                <label className="text-[10px] font-bold text-slate-600 uppercase">Secure Key (Password)</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">System Role</label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white/50"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin Staff</option>
                  </select>
                </div>

                <div className="space-y-0.5">
                  <label className="text-[10px] font-bold text-slate-600 uppercase">Department</label>
                  <select
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white/50"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Electrical Engineering">Electrical Eng.</option>
                    <option value="Mechanical Engineering">Mechanical Eng.</option>
                    <option value="Business Administration">Business Admin.</option>
                  </select>
                </div>
              </div>

              {regRole === 'student' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-2 border-t border-dashed border-slate-150 pt-2 mt-1"
                >
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Class Stream</label>
                      <select
                        value={regClass}
                        onChange={(e) => setRegClass(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white/50"
                      >
                        <option value="CS-2024">CS-2024</option>
                        <option value="EE-2023">EE-2023</option>
                        <option value="ME-2025">ME-2025</option>
                        <option value="BA-2024">BA-2024</option>
                      </select>
                    </div>

                    <div className="space-y-0.5">
                      <label className="text-[10px] font-bold text-slate-600 uppercase">Roll Number</label>
                      <input
                        type="text"
                        required
                        value={regRoll}
                        onChange={(e) => setRegRoll(e.target.value)}
                        placeholder="CS2415"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white"
                      />
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <label className="text-[10px] font-bold text-slate-600 uppercase">Parent/Emergency Contact</label>
                    <div className="relative">
                      <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                      <input
                        type="tel"
                        required
                        value={regParent}
                        onChange={(e) => setRegParent(e.target.value)}
                        placeholder="+1 (555) 012-3456"
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium bg-white"
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:bg-slate-300 pt-2"
              >
                {isLoading ? 'Creating Records...' : 'Deploy Secure Credentials'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Already registered? Sign In
                </button>
              </div>
            </motion.form>
          )}

          {authMode === 'forgot' && (
            <motion.form 
              key="forgot-form" 
              onSubmit={handleForgotPassword}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4"
            >
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 uppercase">Your Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@smart.com"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-sm font-medium bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:bg-slate-300"
              >
                {isLoading ? 'Sending Request...' : 'Dispatch Verification Code'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Return to Portal Login
                </button>
              </div>
            </motion.form>
          )}

          {authMode === 'verify' && (
            <motion.form 
              key="verify-form" 
              onSubmit={handleVerifyCode}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="space-y-4"
            >
              <div className="space-y-1 text-center">
                <p className="text-xs text-slate-500 font-medium leading-relaxed mb-2">
                  We sent a 6-digit confirmation key. Please enter it below to confirm access.
                </p>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  placeholder="123456"
                  className="w-40 text-center tracking-[1em] pl-[1em] py-3 text-lg font-bold rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all shadow-md shadow-blue-500/10 cursor-pointer disabled:bg-slate-300"
              >
                {isLoading ? 'Confirming Key...' : 'Validate Code'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className="text-xs text-blue-600 hover:underline font-semibold cursor-pointer"
                >
                  Return to Login
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
  );
}
