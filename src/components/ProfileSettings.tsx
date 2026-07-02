import React, { useState } from 'react';
import { 
  Settings, User, Mail, ShieldCheck, Lock, Save, RefreshCw,
  Database, CloudLightning, CloudOff, Copy, Check, ArrowUp, ArrowDown
} from 'lucide-react';

interface ProfileSettingsProps {
  user: any;
  onUpdateSuccess: (updatedUser: any) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}

export function ProfileSettings({ user, onUpdateSuccess, onSuccess, onError }: ProfileSettingsProps) {
  // Profile state
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [department, setDepartment] = useState(user.department || 'Computer Science');
  const [className, setClassName] = useState(user.class || 'CS-2024');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Supabase Sync panel state
  const [supabaseStatus, setSupabaseStatus] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState<string | null>(null);

  React.useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/supabase/status');
      if (res.ok) {
        const data = await res.json();
        setSupabaseStatus(data);
      }
    } catch (e) {
      console.error('Failed to fetch Supabase status:', e);
    }
  };

  const handleSync = async (direction: 'pull' | 'push') => {
    setSyncing(direction);
    try {
      const res = await fetch('/api/supabase/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onSuccess(`Supabase database ${direction === 'pull' ? 'pulled successfully' : 'pushed and updated'}!`);
        fetchStatus();
      } else {
        onError(data.error || 'Sync failed');
      }
    } catch (e: any) {
      onError(e.message || 'Sync failed');
    } finally {
      setSyncing(null);
    }
  };

  const copySql = () => {
    if (!supabaseStatus?.sqlInstructions) return;
    navigator.clipboard.writeText(supabaseStatus.sqlInstructions);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const res = await fetch('/api/auth/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name,
          email,
          department,
          className: user.role === 'student' ? className : undefined
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onSuccess('Profile details saved successfully!');
      onUpdateSuccess({ ...user, ...data.user });
    } catch (err: any) {
      onError(err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      onError('New passwords do not match!');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          currentPassword,
          newPassword
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      onSuccess('Secure credentials updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      onError(err.message || 'Authentication override failed.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* Profile Modification Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-5 shadow-sm">
        <div className="border-b border-slate-50 pb-3">
          <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            General Profile Information
          </h3>
          <p className="text-xs text-slate-400">Manage names, contacts, and classes.</p>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">My Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Campus Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Assigned Department</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Business Administration">Business Administration</option>
              </select>
            </div>

            {user.role === 'student' && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Academic Class</label>
                <select
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
                >
                  <option value="CS-2024">CS-2024</option>
                  <option value="EE-2023">EE-2023</option>
                  <option value="ME-2025">ME-2025</option>
                  <option value="BA-2024">BA-2024</option>
                </select>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isUpdatingProfile}
            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow-md shadow-blue-500/10 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
          >
            {isUpdatingProfile ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4.5 h-4.5" />}
            Save Profile Details
          </button>
        </form>
      </div>

      {/* Password Change Card */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 space-y-5 shadow-sm">
        <div className="border-b border-slate-50 pb-3">
          <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
            <Lock className="w-5 h-5 text-teal-600" />
            Update Password Credentials
          </h3>
          <p className="text-xs text-slate-400">Regularly rotate passwords to protect logs.</p>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Current Password</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">New Password</label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Confirm New Password</label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-blue-500 focus:bg-white focus:outline-none rounded-xl text-xs font-semibold text-slate-700"
            />
          </div>

          <button
            type="submit"
            disabled={isUpdatingPassword}
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs shadow-md shadow-teal-500/10 cursor-pointer flex items-center justify-center gap-1.5 transition-all"
          >
            {isUpdatingPassword ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4.5 h-4.5" />}
            Deploy New Credentials
          </button>
        </form>
      </div>

      {/* Supabase Cloud Connection Panel */}
      <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 space-y-5 shadow-sm mt-6">
        <div className="border-b border-slate-50 pb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600" />
              Supabase Cloud Database Integration
            </h3>
            <p className="text-xs text-slate-400">Synchronize your SmartSchool administrative backend with enterprise Supabase hosting.</p>
          </div>
          {supabaseStatus?.connected ? (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[11px] font-bold border border-emerald-100 self-start sm:self-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Supabase Connected
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-[11px] font-bold border border-amber-100 self-start sm:self-auto">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              Local Database Cache Only
            </div>
          )}
        </div>

        {/* Status Indicators & Sync Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Supabase Host</span>
              <p className="text-xs font-semibold font-mono text-slate-600 break-all mt-1.5">
                {supabaseStatus?.supabaseUrl || 'https://fxovetztijptcaojetlx.supabase.co'}
              </p>
            </div>
            <div className="text-[10px] text-slate-400 mt-2 font-medium">Synced project ID: fxovetztijptcaojetlx</div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sync Status</span>
              {supabaseStatus?.usingSupabase ? (
                <div className="flex items-center gap-1.5 mt-2 text-emerald-600 font-bold text-xs">
                  <CloudLightning className="w-4 h-4" />
                  <span>Cloud Active</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 mt-2 text-amber-600 font-bold text-xs">
                  <CloudOff className="w-4 h-4" />
                  <span>Schema Sync Pending</span>
                </div>
              )}
            </div>
            <div className="text-[10px] text-slate-400 mt-2 font-medium">
              Last Synced: {supabaseStatus?.lastSync ? new Date(supabaseStatus.lastSync).toLocaleString() : 'Never'}
            </div>
          </div>

          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-center gap-2">
            <button
              onClick={() => handleSync('push')}
              disabled={syncing !== null}
              className="py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all shadow-sm"
            >
              {syncing === 'push' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ArrowUp className="w-3.5 h-3.5" />}
              Push Local to Supabase Cloud
            </button>
            <button
              onClick={() => handleSync('pull')}
              disabled={syncing !== null}
              className="py-2 bg-slate-200 hover:bg-slate-300 disabled:opacity-50 text-slate-700 font-bold rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all"
            >
              {syncing === 'pull' ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ArrowDown className="w-3.5 h-3.5" />}
              Pull Supabase Cloud to Local
            </button>
          </div>
        </div>

        {/* SQL instructions for setting up tables if schema isn't found */}
        <div className="space-y-2 bg-slate-900 text-slate-100 rounded-2xl p-4 border border-slate-800">
          <div className="flex justify-between items-center pb-2 border-b border-slate-800">
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Required Supabase DB Setup</span>
            <button
              onClick={copySql}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[10px] font-bold text-slate-300 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy Schema SQL'}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
            To enable complete cloud persistence, click <strong>SQL Editor</strong> in your Supabase dashboard, paste this schema query, and click <strong>Run</strong>:
          </p>
          <pre className="text-[10px] font-mono text-indigo-200 overflow-x-auto p-2 bg-black/40 rounded-xl leading-relaxed whitespace-pre max-h-[160px]">
            {supabaseStatus?.sqlInstructions || `-- Loading setup instructions...`}
          </pre>
        </div>
      </div>
    </div>
  );
}
