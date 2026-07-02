export type UserRole = 'admin' | 'teacher' | 'student';

export type AttendanceStatus = 'present' | 'absent' | 'leave' | 'late';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
  class?: string;
  createdAt: string;
  isActive: boolean;
}

export interface Student {
  id: string; // Student ID
  name: string;
  email: string;
  class: string;
  department: string;
  rollNo: string;
  parentContact: string;
  isActive: boolean;
  avatar?: string;
  totalFees?: number;
  paidAmount?: number;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  subject: string;
  isActive: boolean;
  avatar?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  studentName: string;
  class: string;
  department: string;
  status: AttendanceStatus;
  markedBy: string; // User ID of Teacher/Admin
  markedByName: string;
  updatedAt: string;
}

export interface Class {
  id: string;
  name: string;
  teacherId: string;
  teacherName: string;
  room: string;
}

export interface Department {
  id: string;
  name: string;
  head: string;
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  action: string;
  timestamp: string;
  details?: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalTeachers: number;
  totalClasses: number;
  presentToday: number;
  absentToday: number;
  leaveToday: number;
  lateToday: number;
  attendancePercentage: number;
  weeklyAttendance: { date: string; rate: number }[];
  statusDistribution: { status: AttendanceStatus; count: number }[];
  departmentAttendance: { name: string; rate: number }[];
}
