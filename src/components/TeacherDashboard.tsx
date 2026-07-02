import React, { useState, useEffect } from 'react';
import { 
  BarChart3, CalendarCheck, Users, FileText, CheckCircle, XCircle, 
  HelpCircle, Clock, RefreshCw, Smartphone, Mail, Download, Printer, Search
} from 'lucide-react';
import { AttendanceTable } from './AttendanceTable';
import { exportToCSV, triggerPrintReport } from '../utils';
import { Student, AttendanceRecord } from '../types';

interface TeacherDashboardProps {
  user: any;
  activeTab: string;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function TeacherDashboard({ user, activeTab, onSuccess, onError }: TeacherDashboardProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [personalStats, setPersonalStats] = useState({
    myClassesCount: 1,
    myStudentsCount: 4,
    markedToday: false,
    rateThisMonth: 94
  });
  const [isLoading, setIsLoading] = useState(false);
  const [rosterSearch, setRosterSearch] = useState('');

  // Report States
  const [reportClass, setReportClass] = useState('CS-2024');
  const [reportMonth, setReportMonth] = useState('All');

  const loadTeacherData = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/students');
      if (res.ok) {
        const allStudents = await res.json();
        // Filter students belonging to the teacher's department or active classes
        const myStudents = allStudents.filter((s: Student) => s.department === (user.department || 'Computer Science'));
        setStudents(myStudents);

        setPersonalStats({
          myClassesCount: user.class ? 1 : 2,
          myStudentsCount: myStudents.length,
          markedToday: true,
          rateThisMonth: 93
        });
      }
    } catch (e) {
      onError('Failed to sync roster.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeacherData();
  }, [user]);

  const handleExportRosterCSV = () => {
    exportToCSV(students, `Roster_${user.department || 'CS'}`, ['id', 'name', 'class', 'rollNo', 'parentContact']);
    onSuccess('Student roster spreadsheet download triggered!');
  };

  const filteredRoster = students.filter(s => 
    s.name.toLowerCase().includes(rosterSearch.toLowerCase()) || 
    s.id.toLowerCase().includes(rosterSearch.toLowerCase()) ||
    s.rollNo.toLowerCase().includes(rosterSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* 1. OVERVIEW DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Hero-Style Header */}
          <div className="relative bg-gradient-to-r from-blue-600 to-blue-500 rounded-[2rem] p-8 text-white overflow-hidden shadow-xl shadow-blue-200/50">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
            <div className="relative z-10">
              <span className="text-[10px] font-bold text-blue-100 uppercase tracking-widest block mb-1">
                Faculty of {user.department || 'Computer Science'}
              </span>
              <h1 className="text-3xl font-extrabold mb-2 text-white">Welcome, {user.name}</h1>
              <p className="text-blue-50 max-w-xl text-xs md:text-sm opacity-90 mb-5">
                Manage student attendance, course rosters, and monthly trends under your department with accuracy and speed.
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 bg-white/20 backdrop-blur-md border border-white/25 rounded-full text-[10px] font-bold text-white flex items-center gap-1.5 shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Course Sessions Active
                </span>
                <span className="px-3 py-1.5 bg-white/10 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-semibold text-white">
                  Instructor Dashboard Synced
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

          {/* Core metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">My Class Streams</span>
                <span className="text-2xl font-black text-slate-800">{personalStats.myClassesCount} Courses</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                1
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Allocated Students</span>
                <span className="text-2xl font-black text-slate-800">{personalStats.myStudentsCount} Members</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                {personalStats.myStudentsCount}
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Attendance Submissions</span>
                <span className="text-2xl font-black text-slate-800">Today Marked</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Monthly Avg Rate</span>
                <span className="text-2xl font-black text-slate-800">{personalStats.rateThisMonth}%</span>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                ↗
              </div>
            </div>
          </div>

          {/* Instructions board */}
          <div className="p-6 bg-gradient-to-tr from-blue-900 to-slate-900 text-white rounded-3xl shadow-lg relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/5 rounded-full blur-2xl" />
            <h3 className="text-base font-bold mb-2">Faculty Task Guidelines</h3>
            <ul className="space-y-2 text-xs text-white/80 list-disc pl-5">
              <li>Open the <span className="text-teal-300 font-bold cursor-pointer underline" onClick={() => onSuccess("Navigation hint: Head over to Mark Attendance tab")}>Mark Attendance</span> view on the sidebar to log today's course indicators.</li>
              <li>Always cross-check roll call listings before finalizing batches to sync credentials.</li>
              <li>You can download the student rosters in the View Student List tab as a CSV file compatible with Excel.</li>
            </ul>
          </div>
        </div>
      )}

      {/* 2. MARK ATTENDANCE (Teacher triggers attendance table in MARK mode) */}
      {activeTab === 'mark-attendance' && (
        <AttendanceTable 
          mode="mark" 
          markedByUserId={user.id} 
          markedByUserName={user.name} 
          onSuccess={onSuccess} 
          onError={onError} 
        />
      )}

      {/* 3. ROSTER / VIEW STUDENT LIST */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-50 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800">Classroom Student Rosters</h3>
              <p className="text-xs text-slate-400">Review all active student records under your department.</p>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search students..."
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                onClick={handleExportRosterCSV}
                className="px-3.5 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Download className="w-4 h-4" /> Export Roster
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] text-slate-400 font-bold uppercase border-b border-slate-100">
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Full Name</th>
                  <th className="p-4">Roll ID</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Emergency Contact</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600 font-medium">
                {filteredRoster.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50 border-b border-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-400">{s.id}</td>
                    <td className="p-4 flex items-center gap-2.5">
                      <img
                        src={s.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(s.name)}`}
                        alt="avatar"
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-full object-cover shadow-sm bg-slate-100"
                      />
                      <span className="font-bold text-slate-800">{s.name}</span>
                    </td>
                    <td className="p-4 font-mono font-bold text-slate-500">{s.rollNo}</td>
                    <td className="p-4">{s.class}</td>
                    <td className="p-4 font-mono text-[11px] text-slate-400">{s.parentContact}</td>
                    <td className="p-4">
                      <span className={`inline-block w-2 h-2 rounded-full ${s.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                      <span className="ml-1.5 font-bold">{s.isActive ? 'Registered' : 'On Leave'}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. ATTENDANCE REPORTS */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-4 shadow-sm">
          <div className="border-b border-slate-50 pb-4">
            <h3 className="text-base font-extrabold text-slate-800">Classroom Metrics & Transcripts</h3>
            <p className="text-xs text-slate-400">Review cumulative monthly trends and print course summaries.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Target Stream</label>
              <select
                value={reportClass}
                onChange={(e) => setReportClass(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none"
              >
                <option value="CS-2024">CS-2024 (Computer Science)</option>
                <option value="EE-2023">EE-2023 (Electrical Eng.)</option>
                <option value="ME-2025">ME-2025 (Mechanical Eng.)</option>
                <option value="BA-2024">BA-2024 (Business Admin.)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Billing / Chronology Month</label>
              <select
                value={reportMonth}
                onChange={(e) => setReportMonth(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none"
              >
                <option value="All">All Active Terms (Annual)</option>
                <option value="July">July 2026 (Active)</option>
                <option value="June">June 2026</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end">
            <button
              onClick={() => {
                const compileData = students.map(s => ({
                  id: s.id,
                  name: s.name,
                  class: s.class,
                  department: s.department,
                  rollNo: s.rollNo,
                  rate: '94%'
                }));
                exportToCSV(compileData, `Term_Report_${reportClass}`, ['id', 'name', 'class', 'department', 'rollNo', 'rate']);
                onSuccess('Excel report compilation successfully downloaded.');
              }}
              className="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 border border-green-150 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Download className="w-4 h-4" /> Download Excel
            </button>
            <button
              onClick={() => {
                const compileData = students.map(s => ({
                  id: s.id,
                  name: s.name,
                  class: s.class,
                  department: s.department,
                  rollNo: s.rollNo,
                  rate: '94%'
                }));
                triggerPrintReport(`Smart Attendance - ${reportClass} Term Report`, compileData, ['id', 'name', 'class', 'department', 'rollNo', 'rate']);
                onSuccess('Print queue loaded. Saving to PDF supported.');
              }}
              className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-150 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <FileText className="w-4.5 h-4.5" /> Download PDF
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-100">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] text-slate-400 font-bold uppercase border-b border-slate-100">
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Name</th>
                  <th className="p-4">Class</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Roll Number</th>
                  <th className="p-4 text-right">Avg Rate</th>
                </tr>
              </thead>
              <tbody className="text-xs text-slate-600 font-medium">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/40 border-b border-slate-50">
                    <td className="p-4 font-mono font-bold text-slate-400">{s.id}</td>
                    <td className="p-4 font-bold text-slate-800">{s.name}</td>
                    <td className="p-4 text-slate-500">{s.class}</td>
                    <td className="p-4 text-slate-400">{s.department}</td>
                    <td className="p-4 font-mono font-bold text-slate-400">{s.rollNo}</td>
                    <td className="p-4 text-right font-bold text-slate-800">94%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
