import React from 'react';
import { 
  BarChart3, Users, GraduationCap, ClipboardCheck, FileText, Activity, ShieldAlert,
  Menu, X, CalendarCheck, Home, Settings
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  role: UserRole;
  user: any;
  activeTab: string;
  onTabChange: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ role, user, activeTab, onTabChange, collapsed, onToggleCollapse }: SidebarProps) {
  // Navigation menus based on user role
  const getNavItems = () => {
    switch (role) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'Analytics Dashboard', icon: BarChart3 },
          { id: 'users', label: 'Manage Users', icon: Users },
          { id: 'teachers', label: 'Manage Teachers', icon: GraduationCap },
          { id: 'students', label: 'Manage Students', icon: Users },
          { id: 'attendance', label: 'Manage Attendance', icon: ClipboardCheck },
          { id: 'reports', label: 'Generate Reports', icon: FileText },
          { id: 'logs', label: 'Activity Logs', icon: Activity },
          { id: 'profile', label: 'Profile Settings', icon: Settings }
        ];
      case 'teacher':
        return [
          { id: 'dashboard', label: 'Overview Dashboard', icon: BarChart3 },
          { id: 'mark-attendance', label: 'Mark Attendance', icon: CalendarCheck },
          { id: 'students', label: 'View Student List', icon: Users },
          { id: 'reports', label: 'Attendance Reports', icon: FileText }
        ];
      case 'student':
        return [
          { id: 'dashboard', label: 'My Performance', icon: BarChart3 },
          { id: 'attendance', label: 'View Attendance', icon: ClipboardCheck },
          { id: 'reports', label: 'Download Reports', icon: FileText }
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <aside 
      className={`bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 min-h-screen transition-all duration-300 flex flex-col justify-between ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Branding Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/10">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white uppercase font-sans">
                SmartAttend
              </span>
            </div>
          )}
          <button 
            onClick={onToggleCollapse}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all mx-auto cursor-pointer"
          >
            {collapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
          </button>
        </div>

        {/* User Role Banner */}
        {!collapsed && (
          <div className="m-4 p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-xl flex items-center gap-2.5">
            <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
            <div className="text-left">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Logged in as</span>
              <span className="text-xs font-bold text-slate-700 dark:text-white capitalize">{role} Account</span>
            </div>
          </div>
        )}

        {/* Navigation items */}
        <nav className="p-3 space-y-1">
          {navItems.map(item => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-xs text-left cursor-pointer group ${
                  isActive 
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold border border-blue-100/30' 
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <IconComponent className={`w-5 h-5 transition-transform group-hover:scale-105 ${
                  isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                }`} />
                {!collapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer with system parameters */}
      {!collapsed && user && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl p-4 flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-sm">
              {user.name ? user.name.slice(0, 2).toUpperCase() : 'AD'}
            </div>
            <div className="text-left min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name || 'User'}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize truncate">{user.role || 'Admin'} Role</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
