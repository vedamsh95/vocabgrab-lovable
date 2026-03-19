import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/auth';
import { Users, ShieldAlert, LayoutDashboard, LogOut, Activity, Settings } from 'lucide-react';
import { clsx } from 'clsx';
import AdminShell from '../Layout/AdminShell';

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      navigate('/auth');
      return;
    }

    // DB-based check
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();

    if (profile?.is_admin) {
      setIsAdmin(true);
    } else {
      // Redirect non-admins
      navigate('/dashboard');
    }
    setIsLoading(false);
  };

  if (isLoading)
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900 text-white">
        Loading Admin...
      </div>
    );
  if (!isAdmin) return null;

  return (
    <AdminShell
      header={
        <div className="p-4 md:p-6 border-b border-slate-800 bg-slate-950 text-slate-200">
          <h1 className="text-xl font-bold bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
            <ShieldAlert className="text-red-500" />
            Admin Panel
          </h1>
        </div>
      }
      sidebar={
        <aside className="w-64 border-r border-slate-800 flex flex-col bg-slate-950 text-slate-200">
          <nav className="flex-1 p-4 space-y-1">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  isActive
                    ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                    : 'hover:bg-slate-900',
                )
              }
            >
              <LayoutDashboard size={20} />
              Overview
            </NavLink>
            <NavLink
              to="/admin/users"
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  isActive
                    ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                    : 'hover:bg-slate-900',
                )
              }
            >
              <Users size={20} />
              Users Management
            </NavLink>
            <NavLink
              to="/admin/activity"
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  isActive
                    ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                    : 'hover:bg-slate-900',
                )
              }
            >
              <Activity size={20} />
              Activity Feed
            </NavLink>
            <NavLink
              to="/admin/settings"
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all',
                  isActive
                    ? 'bg-red-500/10 text-red-500 border border-red-500/20'
                    : 'hover:bg-slate-900',
                )
              }
            >
              <Settings size={20} />
              Settings
            </NavLink>
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-900 w-full text-slate-400 hover:text-white transition-all"
            >
              <LogOut size={20} />
              Exit to App
            </button>
          </div>
        </aside>
      }
      className="bg-slate-950 text-slate-200 font-sans"
      contentClassName="bg-slate-950"
    >
      <div className="p-8 max-w-7xl mx-auto">
        <Outlet />
      </div>
    </AdminShell>
  );
};
