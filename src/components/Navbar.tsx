import React, { useState } from 'react';
import { Bell, LogOut, Settings, User, Compass, Calendar, Sun, Moon } from 'lucide-react';
import { UserRole } from '../types';

interface NavbarProps {
  user: {
    name: string;
    email: string;
    role: UserRole;
    avatar?: string;
    department?: string;
  };
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onLogout: () => void;
  onOpenProfile: () => void;
}

export function Navbar({ user, darkMode, onToggleDarkMode, onLogout, onOpenProfile }: NavbarProps) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const mockAlerts = [
    { id: 1, text: "CS-2024 Attendance was submitted by Dr. Sarah", time: "5m ago", unread: true },
    { id: 2, text: "System database backup complete", time: "1h ago", unread: false },
    { id: 3, text: "Noah Miller applied for a leave of absence", time: "3h ago", unread: true }
  ];

  return (
    <nav className="h-16 border-b border-slate-100 bg-white/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Search / Context info */}
      <div className="flex items-center gap-2">
        <Calendar className="w-4.5 h-4.5 text-blue-600" />
        <span className="text-xs font-bold text-slate-700 uppercase tracking-wider hidden sm:inline">
          {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      {/* Action triggers */}
      <div className="flex items-center gap-4">
        {/* Theme toggle */}
        <button
          onClick={onToggleDarkMode}
          className="p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
          title="Toggle Visual Mode"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-600" />}
        </button>

        {/* Notifications Icon & Panel */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowDropdown(false);
            }}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-all cursor-pointer relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 border-2 border-white rounded-full" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-50">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-700">Recent Notifications</span>
                <span className="text-[10px] font-semibold text-blue-600 px-2 py-0.5 bg-blue-50 rounded-full">3 Alerts</span>
              </div>
              <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                {mockAlerts.map(alert => (
                  <div key={alert.id} className={`p-3.5 text-xs hover:bg-slate-50/50 transition-all flex flex-col space-y-1 ${alert.unread ? 'bg-blue-50/20' : ''}`}>
                    <p className="font-medium text-slate-700">{alert.text}</p>
                    <span className="text-[10px] text-slate-400 font-medium">{alert.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Info Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowDropdown(!showDropdown);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 p-1.5 hover:bg-slate-50 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-100"
          >
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
              alt="User avatar"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover shadow-sm bg-blue-100"
            />
            <div className="text-left hidden md:block">
              <div className="text-xs font-bold text-slate-800 leading-tight">{user.name}</div>
              <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">{user.role}</div>
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden z-50">
              <div className="p-4 border-b border-slate-100 text-left bg-slate-50">
                <p className="text-xs font-bold text-slate-700">{user.name}</p>
                <p className="text-[10px] text-slate-400 truncate font-medium mt-0.5">{user.email}</p>
                <span className="inline-block text-[9px] font-extrabold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full uppercase tracking-wider mt-2">
                  {user.role} Dashboard
                </span>
              </div>

              <div className="p-1.5 divide-y divide-slate-100">
                <div className="space-y-0.5 py-1">
                  <button
                    onClick={() => {
                      onOpenProfile();
                      setShowDropdown(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Profile Settings
                  </button>
                </div>

                <div className="pt-1.5">
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50/50 rounded-xl transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 text-rose-400" />
                    Sign Out Securely
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
