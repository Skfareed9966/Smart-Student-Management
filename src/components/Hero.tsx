import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, Key, ShieldCheck, UserCheck, CalendarDays, FileSpreadsheet, 
  FileText, Search, Database, Smartphone, Bell, BarChart3, LogIn, ArrowRight
} from 'lucide-react';

interface HeroProps {
  onGetStarted: () => void;
  onLiveDemo: () => void;
}

export function Hero({ onGetStarted, onLiveDemo }: HeroProps) {
  // 14 Features requested by user
  const features = [
    { title: 'User Registration', desc: 'Seamless onboarding for admin staff, educators, and students with custom role verification.', icon: Users, color: 'text-blue-600 bg-blue-50 border-blue-100' },
    { title: 'Secure Login & Auth', desc: 'Secure passwords with session token authorization and protection for school data.', icon: Key, color: 'text-teal-600 bg-teal-50 border-teal-100' },
    { title: 'Role Based Access', desc: 'Granular privileges restricting access to Admin, Teacher, or Student specific actions.', icon: ShieldCheck, color: 'text-indigo-600 bg-indigo-50 border-indigo-100' },
    { title: 'Student Management', desc: 'Comprehensive list views, profile cards, and roll directories for academic records.', icon: UserCheck, color: 'text-purple-600 bg-purple-50 border-purple-100' },
    { title: 'Employee Management', desc: 'Keep track of staff attendance, faculty rosters, departments, and leadership contacts.', icon: Users, color: 'text-rose-600 bg-rose-50 border-rose-100' },
    { title: 'Daily Attendance', desc: 'One-click quick actions to mark attendance Statuses: Present, Absent, Late, or Leave.', icon: CalendarDays, color: 'text-emerald-600 bg-emerald-50 border-emerald-100' },
    { title: 'Attendance Reports', desc: 'Instantly compile records filterable by custom calendar dates or active courses.', icon: FileText, color: 'text-amber-600 bg-amber-50 border-amber-100' },
    { title: 'Search & Filter', desc: 'Search logs instantly by Student Name, Student ID, Department, Class, and Date.', icon: Search, color: 'text-cyan-600 bg-cyan-50 border-cyan-100' },
    { title: 'Export Excel', desc: 'Generate and download standard spreadsheets matching active records instantly.', icon: FileSpreadsheet, color: 'text-green-600 bg-green-50 border-green-100' },
    { title: 'Export PDF', desc: 'Get clean, printable document layouts ready for formal records or physical notices.', icon: FileText, color: 'text-red-600 bg-red-50 border-red-100' },
    { title: 'Dashboard Analytics', desc: 'Real-time visualizations including pie charts, line trends, and attendance averages.', icon: BarChart3, color: 'text-blue-600 bg-blue-50 border-blue-100' },
    { title: 'Notifications', desc: 'Instant toast alerts and visual indicators informing users about successful marks or edits.', icon: Bell, color: 'text-orange-600 bg-orange-50 border-orange-100' },
    { title: 'Secure Database', desc: 'Local persistent file-backed database storage preventing data loss upon page reloads.', icon: Database, color: 'text-slate-600 bg-slate-50 border-slate-100' },
    { title: 'Responsive Design', desc: 'A stunning mobile-first adaptable layout looking pristine on tablets, phones, and desktops.', icon: Smartphone, color: 'text-sky-600 bg-sky-50 border-sky-100' }
  ];

  return (
    <div className="relative min-h-screen bg-[#F8FAFC]">
      {/* Background Decorative Blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200/40 rounded-full blur-3xl -z-10" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl -z-10" />

      {/* Hero Section Container */}
      <div className="max-w-7xl mx-auto px-6 pt-16 pb-24 md:pt-24 md:pb-32 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Hero Left: Headlines & CTA */}
        <div className="lg:col-span-7 flex flex-col space-y-8 text-center lg:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full self-center lg:self-start"
          >
            <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <span className="text-xs font-semibold text-blue-700 tracking-wide uppercase">Introducing v2.1 Smart Release</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-none"
          >
            Smart Attendance <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-500">
              Management System
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed"
          >
            "Manage student and employee attendance with accuracy, speed, and security."
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
          >
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-95 transition-all flex items-center justify-center gap-2 group cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onLiveDemo}
              className="px-8 py-4 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold rounded-xl shadow-sm hover:shadow active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Live Demo
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center lg:justify-start gap-8 pt-4 border-t border-slate-100"
          >
            <div>
              <div className="text-2xl font-bold text-slate-800">99.8%</div>
              <div className="text-xs text-slate-400 font-medium">Uptime Guarantee</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">10ms</div>
              <div className="text-xs text-slate-400 font-medium">Accuracy Speed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800">ISO</div>
              <div className="text-xs text-slate-400 font-medium">27001 Certified</div>
            </div>
          </motion.div>
        </div>

        {/* Hero Right: Modern Illustration (Dashboard mock) */}
        <div className="lg:col-span-5 relative flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, rotateY: 15 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="relative w-full max-w-[420px] aspect-square bg-gradient-to-tr from-blue-50 to-teal-50/50 p-6 rounded-3xl border border-white/60 shadow-2xl flex flex-col justify-between overflow-hidden"
            style={{ perspective: '1000px' }}
          >
            {/* Soft decorative background lights */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-400/20 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-400/20 rounded-full blur-2xl" />

            {/* Title Block */}
            <div className="flex justify-between items-center bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/40 shadow-sm z-10">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                <span className="text-xs font-bold text-slate-700">Attendance Stream</span>
              </div>
              <span className="text-[10px] font-semibold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">Marking Live</span>
            </div>

            {/* Center Vector Artwork: Floating dashboard cards */}
            <div className="relative flex-1 flex flex-col items-center justify-center gap-4 py-6 z-10">
              {/* Card 1: Students Tracker Card (Glassmorphism) */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                className="w-full max-w-[280px] bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-md flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">CS STUDENT RATIO</div>
                    <div className="text-sm font-extrabold text-slate-800">Alexander Wright</div>
                  </div>
                </div>
                <span className="px-2 py-0.5 text-[9px] font-bold bg-green-100 text-green-700 rounded-md">PRESENT</span>
              </motion.div>

              {/* Card 2: Analytics Mini Graph (Glassmorphism) */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut', delay: 1 }}
                className="w-full max-w-[280px] bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/50 shadow-md flex flex-col gap-2"
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700">Daily Average</span>
                  <span className="text-[11px] font-semibold text-blue-600">92.4%</span>
                </div>
                <div className="flex items-end gap-1.5 h-8">
                  <div className="flex-1 bg-slate-100 rounded-t h-[40%]" />
                  <div className="flex-1 bg-slate-100 rounded-t h-[60%]" />
                  <div className="flex-1 bg-slate-100 rounded-t h-[50%]" />
                  <div className="flex-1 bg-blue-400 rounded-t h-[80%]" />
                  <div className="flex-1 bg-teal-400 rounded-t h-[92%] animate-pulse" />
                </div>
              </motion.div>

              {/* Card 3: Live Statistics Bubble */}
              <motion.div
                animate={{ x: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-gradient-to-tr from-blue-600 to-teal-500 text-white p-3 rounded-2xl shadow-xl border border-blue-400/30 flex flex-col items-center"
              >
                <span className="text-[10px] font-medium tracking-wide uppercase text-white/80">CLASS ROOM</span>
                <span className="text-lg font-extrabold leading-none">C-301</span>
              </motion.div>
            </div>

            {/* Bottom Status Block */}
            <div className="bg-white/70 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/40 shadow-sm flex items-center justify-between z-10">
              <span className="text-xs text-slate-500 font-medium">Auto-Sync Database</span>
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-ping" />
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="max-w-7xl mx-auto px-6 py-16 md:py-24 border-t border-slate-100">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-bold tracking-widest text-blue-600 uppercase">A complete Suite</span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed for Every Requirement
          </h2>
          <p className="text-slate-500 text-sm md:text-base leading-relaxed">
            From granular role permissions to direct offline exports, we furnish you with the perfect mechanisms to govern institutional schedules.
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const IconComponent = feat.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: idx * 0.04 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col space-y-4"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${feat.color}`}>
                  <IconComponent className="w-5 h-5" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-800 tracking-tight">{feat.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-normal">{feat.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
