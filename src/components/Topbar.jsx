import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

export default function Topbar() {
  const location = useLocation();
  const { user } = useAuth();
  const isLesson = location.pathname.startsWith('/lesson/');

  return (
    <nav className="topbar">
      <Link to="/" className="topbar-logo">Emunah</Link>
      <div className="topbar-nav">
        <Link to="/" className={`topbar-link ${location.pathname === '/' ? 'text-foreground' : ''}`}>Home</Link>
        <Link to="/curriculum" className={`topbar-link ${location.pathname === '/curriculum' ? 'text-foreground' : ''}`}>Curriculum</Link>
      </div>
      <div className="topbar-spacer" />
      {user?.role === 'admin' && <Link to="/editor" className="text-xs text-muted-foreground hover:text-foreground">Editor</Link>}
    </nav>
  );
}