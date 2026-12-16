import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Compass, House, LibraryBig, Pencil } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import useStudyLink from '@/hooks/useStudyLink';
import { activeStudyArea, studyLanguage } from '@/lib/study-navigation';
import './site-navigation.css';

export default function Topbar({forcedLanguage} = {}) {
  const { pathname, search, hash } = useLocation();
  const { user } = useAuth();
  const link = useStudyLink();
  const es = (forcedLanguage || studyLanguage(search, hash)) === 'es';
  const active = activeStudyArea(pathname, search);
  const items = [
    { key: 'home', to: '/', title: es ? 'Inicio' : 'Home', icon: House },
    { key: 'curriculum', to: '/curriculum', title: es ? 'Lecciones' : 'Lessons', icon: BookOpen },
    { key: 'courses', to: '/courses', title: es ? 'Cursos' : 'Courses', icon: Compass },
    { key: 'sources', to: '/?view=sources', title: es ? 'Biblioteca' : 'Source Library', icon: LibraryBig },
  ];
  const skipToContent = event => {
    const target = document.querySelector('#study-main,main,[role="main"]');
    if (!target) return;
    event.preventDefault();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  };

  return <header className="site-navigation" lang={es ? 'es' : 'en'}>
    <a className="site-navigation-skip" href="#study-main" onClick={skipToContent}>{es ? 'Saltar al contenido' : 'Skip to content'}</a>
    <div className="site-navigation-inner">
      <Link to={link('/')} className="site-navigation-brand"><span className="site-navigation-mark" aria-hidden="true" />Emunah</Link>
      <nav className="site-navigation-links" aria-label={es ? 'Navegación principal' : 'Main navigation'}>
        {items.map(({ key, to, title, icon: Icon }) => {
          const current = active === key ? 'page' : key === 'curriculum' && active === 'lesson' ? 'location' : undefined;
          return <Link key={key} to={link(to)} className="site-navigation-link" aria-current={current} data-active={!!current}>
            <Icon size={14} aria-hidden="true" /><span>{title}</span>
          </Link>;
        })}
      </nav>
      {user?.role === 'admin' && <Link to={link('/editor')} className="site-navigation-admin" aria-current={active === 'editor' ? 'page' : undefined} data-active={active === 'editor'}>
        <Pencil size={14} aria-hidden="true" /><span>Editor</span>
      </Link>}
    </div>
  </header>;
}