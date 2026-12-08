import React from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import useStudyLink from '@/hooks/useStudyLink';
import { LayoutDashboard, BookOpen, AlertCircle, GitCompare, Upload, Bot, ArrowLeft } from 'lucide-react';

const navItems = [
  { to: '/editor', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/editor/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/editor/review', label: 'Review Queue', icon: AlertCircle },
  { to: '/editor/versions', label: 'Versions', icon: GitCompare },
  { to: '/editor/import', label: 'Import', icon: Upload },
  { to: '/editor/agent', label: 'AI Agent', icon: Bot },
];

export default function EditorLayout() {
  const { user, isLoadingAuth } = useAuth();
  const location = useLocation();
  const studyLink = useStudyLink();
  const isChat = location.pathname.startsWith('/editor/agent');

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-secondary border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return <Navigate to={studyLink('/')} replace />;
  }

  return (
    <div className={`emunah-editor flex flex-col md:flex-row bg-background ${isChat ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'}`}>
      <aside className="w-full md:w-56 border-r flex flex-col shrink-0 border-border bg-card">
        <div className={isChat ? 'hidden md:block p-6' : 'p-4 md:p-6'}>
          <h2 className="font-display text-xl font-light text-foreground">Emunah</h2>
          <p className="emunah-eyebrow-tight mt-1">Editorial</p>
        </div>
        <nav className="px-3 flex md:block overflow-x-auto md:overflow-visible flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.to || (item.to !== '/editor' && location.pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={studyLink(item.to)}
                className={`flex shrink-0 whitespace-nowrap items-center gap-3 px-3 py-2.5 rounded-sm text-sm transition-colors min-h-[44px] ${
                  isActive
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-secondary/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className={isChat ? 'hidden md:block p-3 border-t border-border' : 'p-2 md:p-3 border-t border-border'}>
          <Link to={studyLink('/')} className="flex items-center gap-3 px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary/50 rounded-sm min-h-[44px]">
            <ArrowLeft className="w-4 h-4" />
            Back to Site
          </Link>
        </div>
      </aside>
      <main className="min-h-0 min-w-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
}