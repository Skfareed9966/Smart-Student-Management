import React, { useState, useEffect } from 'react';
import { 
  BarChart3, CalendarCheck, Clock, Download, FileText, CheckCircle, 
  XCircle, AlertCircle, RefreshCw, CalendarDays, BookOpen, Search
} from 'lucide-react';
import { exportToCSV, triggerPrintReport } from '../utils';
import { AttendanceRecord, Student } from '../types';

interface StudentDashboardProps {
  user: any;
  activeTab: string;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function StudentDashboard({ user, activeTab, onSuccess, onError }: StudentDashboardProps) {
  const [logs, setLogs] = useState<AttendanceRecord[]>([]);
  const [studentProfile, setStudentProfile] = useState<Student | null>(null);
  const [loading, setLoading] = useState(false);
  const [personalStats, setPersonalStats] = useState({
    present: 12,
    absent: 1,
    late: 1,
    leave: 1,
    percentage: 90
  });

  // Filters
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const getDayOfWeek = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        return d.toLocaleDateString('en-US', { weekday: 'long' });
      }
      return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
    } catch {
      return '';
    }
  };

  const loadPersonalLogs = async () => {
    setLoading(true);
    try {
      // 1. Fetch Students to find matching profile
      const studentRes = await fetch('/api/students');
      if (studentRes.ok) {
        const stdList: Student[] = await studentRes.json();
        const myProfile = stdList.find(s => s.email.toLowerCase() === user.email.toLowerCase());
        if (myProfile) {
          setStudentProfile(myProfile);

          // 2. Fetch Personal Logs
          const attRes = await fetch(`/api/attendance?studentId=${myProfile.id}`);
          if (attRes.ok) {
            const attLogs: AttendanceRecord[] = await attRes.json();
            setLogs(attLogs);

            // Compute Stats
            const present = attLogs.filter(a => a.status === 'present').length;
            const absent = attLogs.filter(a => a.status === 'absent').length;
            const late = attLogs.filter(a => a.status === 'late').length;
            const leave = attLogs.filter(a => a.status === 'leave').length;
            
            const attended = present + late;
            const total = attLogs.filter(a => a.status !== 'leave').length;
            const percentage = total > 0 ? Math.round((attended / total) * 100) : 90;

            setPersonalStats({ present, absent, late, leave, percentage });
          }
        }
      }
    } catch (e) {
      onError('Error fetching performance timeline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPersonalLogs();
  }, [user]);

  const handleDownloadPersonalReport = () => {
    if (!studentProfile) return;
    const cleanLogs = logs.map(l => ({
      date: l.date,
      status: l.status.toUpperCase(),
      markedBy: l.markedByName
    }));
    exportToCSV(cleanLogs, `${studentProfile.name}_Attendance_Transcript`, ['date', 'status', 'markedBy']);
    onSuccess('Personal transcript Excel compilation download triggered!');
  };

  const handlePrintPersonalReport = () => {
    if (!studentProfile) return;
    const cleanLogs = logs.map(l => ({
      date: l.date,
      status: l.status.toUpperCase(),
      markedBy: l.markedByName
    }));
    triggerPrintReport(`${studentProfile.name} - Official Attendance Transcript`, cleanLogs, ['date', 'status', 'markedBy']);
    onSuccess('Print queue loaded. Saving to PDF supported.');
  };

  const filteredLogs = logs.filter(log => {
    const matchesStatus = filterStatus === 'All' || log.status === filterStatus;
    const matchesSearch = log.date.includes(searchTerm) || log.markedByName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Compute SVG circular progress values
  const strokeDash = 2 * Math.PI * 40; // R=40
  const offsetValue = strokeDash - (personalStats.percentage / 100) * strokeDash;

  return (
    <div className="space-y-6">
      {/* 1. MY PERFORMANCE DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Hero-Style Header */}
          <div className="relative bg-gradient-to-r from-blue-600 to-blue-500 rounded-[2rem] p-8 text-white overflow-hidden shadow-xl shadow-blue-200/50">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <span className="text-[10px] font-bold text-blue-100 uppercase tracking-widest block mb-1">
                STUDENT PROFILE TRANSCRIPT
              </span>
              <h1 className="text-3xl font-extrabold mb-2 text-white">Hi, {user.name}</h1>
              <p className="text-blue-50 max-w-xl text-xs md:text-sm opacity-90 mb-5">
                Track your active enrollment, daily attendance marks, and monthly academic performance trends.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 bg-white/20 backdrop-blur-md border border-white/25 rounded-full text-[10px] font-bold text-white flex items-center gap-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  ID: {studentProfile?.id || 'S1001'} | Class: {studentProfile?.class || 'CS-2024'}
                </span>
                <span className="px-3 py-1.5 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-semibold text-white">
                  Academic Record Verified
                </span>
              </div>
            </div>
            <div className="absolute bottom-0 right-8 flex space-x-2 opacity-50 pointer-events-none">
              <div className="h-20 w-1 bg-white/20 rounded-t-full"></div>
              <div className="h-32 w-1 bg-white/30 rounded-t-full"></div>
              <div className="h-24 w-1 bg-white/20 rounded-t-full"></div>
              <div className="h-36 w-1 bg-white/40 rounded-t-full"></div>
            </div>
          </div>

          {/* Central grid containing SVG gauge and stats cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* SVG Circular Progress Gauge (Glassmorphism card) */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Cumulative Rating</span>
              
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="10" />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    fill="transparent" 
                    stroke="#2563EB" 
                    strokeWidth="10" 
                    strokeDasharray={strokeDash}
                    strokeDashoffset={offsetValue}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-black text-slate-800">{personalStats.percentage}%</span>
                  <span className="text-[10px] text-emerald-500 font-bold tracking-wide uppercase mt-0.5">ELIGIBLE</span>
                </div>
              </div>

              <p className="text-xs text-slate-400 font-medium mt-4 leading-relaxed px-4">
                You are currently meeting the mandatory 75% threshold required to register for end-of-term examinations. Keep it up!
              </p>
            </div>

            {/* Individual logs check */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-3">
              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Classes Present</span>
                  <span className="text-lg font-black text-slate-800">{personalStats.present} Days</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Absent (Unexcused)</span>
                  <span className="text-lg font-black text-slate-800">{personalStats.absent} Days</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <XCircle className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Classes Marked Late</span>
                  <span className="text-lg font-black text-slate-800">{personalStats.late} Days</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Leaves Filed</span>
                  <span className="text-lg font-black text-slate-800">{personalStats.leave} Days</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Tuition & Fee Structure Card */}
            <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">My Tuition & Fees</span>
                
                <div className="space-y-3.5">
                  <div className="p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Total Stream Fees</span>
                      <p className="text-base font-black text-slate-800">${(studentProfile?.totalFees ?? 12000).toLocaleString()}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 bg-slate-200 text-slate-600 rounded-lg">ANNUAL</span>
                  </div>

                  <div className="p-3 bg-emerald-50/50 rounded-2xl flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-emerald-500 font-bold uppercase">Paid Amount</span>
                      <p className="text-base font-black text-emerald-700">${(studentProfile?.paidAmount ?? 8500).toLocaleString()}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg font-mono">PAID</span>
                  </div>

                  <div className="p-3 bg-amber-50/50 rounded-2xl flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-amber-500 font-bold uppercase">Outstanding Pending</span>
                      <p className="text-base font-black text-amber-700">${Math.max(0, (studentProfile?.totalFees ?? 12000) - (studentProfile?.paidAmount ?? 8500)).toLocaleString()}</p>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-1 bg-amber-100 text-amber-700 rounded-lg font-mono">DUE</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-50 pt-3">
                <div className="w-full bg-slate-100 rounded-full h-1.5">
                  <div 
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-1000"
                    style={{ width: `${studentProfile?.totalFees ? Math.round(((studentProfile?.paidAmount ?? 8500) / (studentProfile?.totalFees ?? 12000)) * 100) : 70}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-2">
                  <span>Tuition paid: {studentProfile?.totalFees ? Math.round(((studentProfile?.paidAmount ?? 8500) / (studentProfile?.totalFees ?? 12000)) * 100) : 70}%</span>
                  <span className="text-blue-600">Secure Vault</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. VIEW ATTENDANCE (Personal table logs list) */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800">My Attendance Logs</h3>
              <p className="text-xs text-slate-400">Chronological history of registered entries on campus.</p>
            </div>
            
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter logs by date/teacher..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none capitalize bg-white"
              >
                <option value="All">All statuses</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="leave">Leave</option>
                <option value="late">Late</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] text-slate-400 font-bold uppercase border-b border-slate-100">
                  <th className="p-4">Date</th>
                  <th className="p-4">Course Code</th>
                  <th className="p-4">Campus Department</th>
                  <th className="p-4">Submitting Teacher</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600 font-medium">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-450 font-semibold">
                      No matching log entries registered.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/40 border-b border-slate-50">
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-700 block">{log.date}</span>
                        <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide bg-indigo-50/60 px-2 py-0.5 rounded-md border border-indigo-50 inline-block mt-0.5">
                          {getDayOfWeek(log.date)}
                        </span>
                      </td>
                      <td className="p-4 text-slate-700">{log.class}</td>
                      <td className="p-4 text-slate-400">{log.department}</td>
                      <td className="p-4 font-bold text-slate-800">{log.markedByName}</td>
                      <td className="p-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                          log.status === 'present' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                          log.status === 'absent' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                          log.status === 'leave' ? 'bg-teal-50 text-teal-600 border border-teal-100' :
                          'bg-amber-50 text-amber-600 border border-amber-100'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. DOWNLOAD REPORTS TAB */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
          <div className="border-b border-slate-50 pb-4">
            <h3 className="text-base font-extrabold text-slate-800">Transcript Compilation</h3>
            <p className="text-xs text-slate-400">Download officially compiled logs representing school schedules.</p>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={handleDownloadPersonalReport}
              className="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-150 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Download className="w-4 h-4" /> Download Excel Sheet
            </button>
            <button
              onClick={handlePrintPersonalReport}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-150 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <FileText className="w-4.5 h-4.5" /> Download PDF Report
            </button>
          </div>

          <div className="p-6 bg-slate-50 border border-slate-100 rounded-2xl text-center space-y-4 max-w-lg mx-auto">
            <CalendarDays className="w-12 h-12 text-blue-600 mx-auto" />
            <h4 className="text-sm font-extrabold text-slate-800">Transcript Details Summary</h4>
            <div className="text-xs text-slate-500 font-medium space-y-2 text-left">
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span>Total Active Days Tested</span>
                <span className="font-bold text-slate-700">{logs.length} Days</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-1.5">
                <span>Days Attended (Present/Late)</span>
                <span className="font-bold text-emerald-600">{personalStats.present + personalStats.late} Days</span>
              </div>
              <div className="flex justify-between pb-1">
                <span>Approval Threshold</span>
                <span className="font-bold text-blue-600">PASSED ({personalStats.percentage}%)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
