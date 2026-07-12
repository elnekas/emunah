import React from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { LayoutDashboard, BookOpen, AlertCircle, GitCompare, Upload, ArrowLeft } from 'lucide-react';

const navItems = [
  { to: '/editor', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/editor/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/editor/review', label: 'Review Queue', icon: AlertCircle },
  { to: '/editor/versions', label: 'Versions', icon: GitCompare },
  { to: '/editor/import', label: 'Import', icon: Upload },
];

export default function EditorLayout() {
  const { user, isLoadingAuth } = useAuth();
  const location = useLocation();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center" style={{ background: 'hsl(40 33% 96.5%)' }}>
        <div className="w-8 h-8 border-4 border-stone-200 border-t-stone-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'hsl(40 33% 96.5%)' }}>
      <aside className="w-64 border-r flex flex-col shrink-0" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
        <div className="p-6">
          <h2 className="font-display text-2xl font-light" style={{ color: 'hsl(0 0% 10%)' }}>Emunah</h2>
          <p className="text-xs tracking-[0.2em] uppercase mt-1" style={{ color: 'hsl(30 12% 48%)' }}>Editorial</p>
        </div>
        <nav className="px-3 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to || (item.to !== '/editor' && location.pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-3 rounded-sm text-sm transition-colors ${isActive ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
                style={{ minHeight: '44px' }}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t" style={{ borderColor: 'hsl(30 12% 48% / 0.15)' }}>
          <Link to="/" className="flex items-center gap-3 px-3 py-3 text-sm text-muted-foreground hover:bg-secondary/50 rounded-sm" style={{ minHeight: '44px' }}>
            <ArrowLeft className="w-4 h-4" />
            Back to Site
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}