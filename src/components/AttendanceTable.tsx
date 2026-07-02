import React, { useState, useEffect } from 'react';
import { 
  Search, SlidersHorizontal, CalendarCheck, Check, X, FileClock, 
  RefreshCw, Save, CheckSquare, XSquare, PlusCircle
} from 'lucide-react';
import { AttendanceRecord, Student, AttendanceStatus } from '../types';

interface AttendanceTableProps {
  mode: 'view' | 'mark';
  markedByUserId: string;
  markedByUserName: string;
  onSuccess: (message: string) => void;
  onError: (error: string) => void;
  userRole?: string;
}

export function AttendanceTable({ mode, markedByUserId, markedByUserName, onSuccess, onError, userRole = 'teacher' }: AttendanceTableProps) {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState(() => {
    const tzoffset = new Date().getTimezoneOffset() * 60000;
    return (new Date(Date.now() - tzoffset)).toISOString().slice(0, 10);
  });
  const [filterDept, setFilterDept] = useState('All');
  const [filterClass, setFilterClass] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  // Mark Mode States
  const [selectedClass, setSelectedClass] = useState('CS-2024');
  const [selectedDept, setSelectedDept] = useState('Computer Science');
  const [markRecords, setMarkRecords] = useState<{ [studentId: string]: AttendanceStatus }>({});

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

  const loadData = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch Students
      const studentRes = await fetch('/api/students');
      if (studentRes.ok) {
        const studentData = await studentRes.json();
        setStudents(studentData);
      }

      // 2. Fetch Attendance Records for selected date
      const attendanceRes = await fetch(`/api/attendance?date=${filterDate}`);
      if (attendanceRes.ok) {
        const attendanceData = await attendanceRes.json();
        setAttendance(attendanceData);

        // Pre-fill existing marks if any
        const initialMarks: { [id: string]: AttendanceStatus } = {};
        attendanceData.forEach((rec: AttendanceRecord) => {
          initialMarks[rec.studentId] = rec.status;
        });
        setMarkRecords(initialMarks);
      }
    } catch (e) {
      onError('Failed to fetch attendance data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterDate, mode]);

  // Handle class/department filter adjustments inside marking mode
  useEffect(() => {
    if (mode === 'mark') {
      const classMap: { [key: string]: string } = {
        'CS-2024': 'Computer Science',
        'EE-2023': 'Electrical Engineering',
        'ME-2025': 'Mechanical Engineering',
        'BA-2024': 'Business Administration'
      };
      setSelectedDept(classMap[selectedClass] || 'Computer Science');
    }
  }, [selectedClass, mode]);

  // Bulk set status helper
  const handleBulkSetStatus = (status: AttendanceStatus) => {
    const marks = { ...markRecords };
    studentsToMark.forEach(std => {
      marks[std.id] = status;
    });
    setMarkRecords(marks);
    onSuccess(`All visible students marked as ${status.toUpperCase()}`);
  };

  // Submit Marked Attendance
  const handleSaveAttendance = async () => {
    setIsLoading(true);
    try {
      // Prepare records body
      const preparedRecords = studentsToMark
        .map(std => {
          const status = markRecords[std.id];
          return {
            studentId: std.id,
            status: status || (userRole === 'admin' ? 'present' : undefined)
          };
        })
        .filter(rec => rec.status !== undefined);

      const res = await fetch('/api/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: filterDate,
          records: preparedRecords,
          markedBy: markedByUserId,
          markedByName: markedByUserName
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onSuccess(data.message || 'Attendance saved successfully!');
      loadData();
    } catch (e: any) {
      onError(e.message || 'Error occurred while saving attendance.');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper lists
  const departments = ['All', 'Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Business Administration'];
  const classes = ['All', 'CS-2024', 'EE-2023', 'ME-2025', 'BA-2024'];
  const statuses = ['All', 'present', 'absent', 'leave', 'late'];

  // Students filter in view mode
  const filteredRecords = attendance.filter(rec => {
    const matchesSearch = rec.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          rec.studentId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = filterDept === 'All' || rec.department === filterDept;
    const matchesClass = filterClass === 'All' || rec.class === filterClass;
    const matchesStatus = filterStatus === 'All' || rec.status === filterStatus;

    return matchesSearch && matchesDept && matchesClass && matchesStatus;
  });

  // Students list in marking mode
  const studentsToMark = students.filter(s => {
    const matchesDept = s.department === selectedDept;
    const matchesClass = s.class === selectedClass;
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.id.toLowerCase().includes(searchTerm.toLowerCase());
    return s.isActive && matchesDept && matchesClass && matchesSearch;
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-6">
      {/* Table Headers */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-slate-50 pb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <CalendarCheck className="w-5 h-5 text-blue-600" />
            {mode === 'mark' ? 'Daily Attendance Session' : 'Attendance Log Registry'}
          </h3>
          <p className="text-xs text-slate-400 font-medium mt-1">
            {mode === 'mark' 
              ? `Authorized teacher workspace. Marking attendance for classes.` 
              : `Review overall archive lists and download logs.`}
          </p>
        </div>

        {/* Action controls / Date Selector */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 shadow-inner">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date</span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="text-xs font-bold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
            />
          </div>

          <div className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-[10px] font-extrabold border border-indigo-100 uppercase tracking-wider shadow-sm flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
            {getDayOfWeek(filterDate) || 'Day'}
          </div>

          <button
            onClick={loadData}
            disabled={isLoading}
            className="p-2.5 text-slate-500 hover:text-blue-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all cursor-pointer border border-slate-200"
            title="Refresh Registry"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-500' : ''}`} />
          </button>

          {mode === 'mark' && studentsToMark.length > 0 && (
            <button
              onClick={handleSaveAttendance}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-500/10 cursor-pointer disabled:bg-slate-300"
            >
              <Save className="w-4 h-4" />
              Save Attendance ({studentsToMark.length})
            </button>
          )}
        </div>
      </div>

      {/* FILTER PANEL */}
      <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Search bar */}
        <div className="md:col-span-4 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search Student Name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium text-slate-700"
          />
        </div>

        {/* View mode specific dropdowns */}
        {mode === 'view' ? (
          <>
            <div className="md:col-span-3 flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Dept</span>
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium text-slate-700"
              >
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Class</span>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium text-slate-700"
              >
                {classes.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Status</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-medium text-slate-700 capitalize"
              >
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </>
        ) : (
          /* Mark Mode specific class dropdown */
          <>
            <div className="md:col-span-4 flex items-center gap-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Selected Course (Class)</span>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-3 py-2 bg-white rounded-xl border border-slate-200 focus:border-blue-500 focus:outline-none text-xs font-semibold text-slate-700"
              >
                <option value="CS-2024">CS-2024 (Computer Science)</option>
                <option value="EE-2023">EE-2023 (Electrical Eng.)</option>
                <option value="ME-2025">ME-2025 (Mechanical Eng.)</option>
                <option value="BA-2024">BA-2024 (Business Admin.)</option>
              </select>
            </div>

             <div className="md:col-span-4 flex justify-end gap-2">
              {userRole === 'admin' ? (
                <>
                  <button
                    onClick={() => handleBulkSetStatus('present')}
                    className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all border border-emerald-200"
                  >
                    <CheckSquare className="w-4 h-4" />
                    All Present
                  </button>
                  <button
                    onClick={() => handleBulkSetStatus('absent')}
                    className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all border border-rose-200"
                  >
                    <XSquare className="w-4 h-4" />
                    All Absent
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => handleBulkSetStatus('late')}
                    className="px-3 py-2 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all border border-amber-200"
                  >
                    <CheckSquare className="w-4 h-4" />
                    All Late
                  </button>
                  <button
                    onClick={() => handleBulkSetStatus('leave')}
                    className="px-3 py-2 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all border border-teal-200"
                  >
                    <XSquare className="w-4 h-4" />
                    All Leave
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>

      {/* RENDER GRID TABLE */}
      <div className="overflow-x-auto rounded-2xl border border-slate-100">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Student ID</th>
              <th className="px-6 py-4">Student Name</th>
              <th className="px-6 py-4">Class</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-xs text-slate-600 font-medium">
            {isLoading ? (
              <tr>
                <td colSpan={6} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
                    <span className="text-xs text-slate-400 font-bold">Querying Active Sessions...</span>
                  </div>
                </td>
              </tr>
            ) : mode === 'view' ? (
              filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    No matching attendance logs found for this date.
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/40 transition-all">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-slate-700 block">{rec.date}</span>
                      <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide bg-indigo-50/60 px-2 py-0.5 rounded-md border border-indigo-50">
                        {getDayOfWeek(rec.date)}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{rec.studentId}</td>
                    <td className="px-6 py-4 flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-[10px] font-bold flex items-center justify-center text-blue-600">
                        {rec.studentName.charAt(0)}
                      </div>
                      <span className="font-semibold text-slate-800">{rec.studentName}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">{rec.class}</td>
                    <td className="px-6 py-4 text-slate-500">{rec.department}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        rec.status === 'present' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                        rec.status === 'absent' ? 'bg-rose-50 text-rose-600 border border-rose-100' :
                        rec.status === 'leave' ? 'bg-teal-50 text-teal-600 border border-teal-100' :
                        'bg-amber-50 text-amber-600 border border-amber-100'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                  </tr>
                ))
              )
            ) : (
              /* MARK MODE STUDENT LIST */
              studentsToMark.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400">
                    No active students listed for course {selectedClass}.
                  </td>
                </tr>
              ) : (
                studentsToMark.map((std) => {
                  const activeStatus = markRecords[std.id] || 'present';
                  return (
                    <tr key={std.id} className="hover:bg-slate-50/40 transition-all">
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-slate-700 block">{filterDate}</span>
                        <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide bg-indigo-50/60 px-2 py-0.5 rounded-md border border-indigo-50">
                          {getDayOfWeek(filterDate)}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">{std.id}</td>
                      <td className="px-6 py-4 flex items-center gap-2.5">
                        <img 
                          src={std.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(std.name)}`}
                          alt="avatar" 
                          referrerPolicy="no-referrer"
                          className="w-7 h-7 rounded-full object-cover shadow-sm"
                        />
                        <span className="font-bold text-slate-800">{std.name}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{std.class}</td>
                      <td className="px-6 py-4 text-slate-500">{std.department}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex justify-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-150 max-w-[280px] mx-auto">
                            {(['present', 'absent', 'leave', 'late'] as AttendanceStatus[]).map((st) => {
                              const isDisabled = (userRole !== 'admin' && userRole !== 'teacher');
                              const displayActive = activeStatus === st;
                              
                              return (
                                <button
                                  key={st}
                                  disabled={isDisabled}
                                  type="button"
                                  onClick={() => setMarkRecords({ ...markRecords, [std.id]: st })}
                                  className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer ${
                                    isDisabled
                                      ? 'opacity-30 cursor-not-allowed bg-slate-100 text-slate-300'
                                      : displayActive
                                        ? st === 'present' ? 'bg-emerald-600 text-white shadow-sm font-extrabold' :
                                          st === 'absent' ? 'bg-rose-600 text-white shadow-sm font-extrabold' :
                                          st === 'leave' ? 'bg-teal-600 text-white shadow-sm font-extrabold' :
                                          'bg-amber-500 text-white shadow-sm font-extrabold'
                                        : 'text-slate-400 hover:text-slate-700'
                                  }`}
                                  title={isDisabled ? "Unauthorized to mark attendance" : `Mark as ${st}`}
                                >
                                  {st.slice(0, 3)}
                                </button>
                              );
                            })}
                          </div>
                          {(userRole === 'admin' || userRole === 'teacher') ? (
                            <span className="text-[9px] text-emerald-600 font-bold">✨ Live Roll Call (Present/Absent Enabled)</span>
                          ) : (
                            <span className="text-[9px] text-slate-400 font-medium">🔒 Editing restricted to Admins & Teachers</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
