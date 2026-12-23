import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, BookMarked, Compass, House, LibraryBig, Pencil } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import useStudyLink from '@/hooks/useStudyLink';
import { activeStudyArea, studyLanguage } from '@/lib/study-navigation';
import './site-navigation.css';

export default function Topbar({forcedLanguage} = {}) {
  const { pathname, search, hash } = useLocation();
  const { user } = useAuth();
  const link = useStudyLink();
  const language=forcedLanguage||studyLanguage(search,hash), es=language==='es', he=language==='he';
  const active = activeStudyArea(pathname, search);
  const items = [
    { key: 'home', to: '/', title: he ? 'בית' : es ? 'Inicio' : 'Home', icon: House },
    { key: 'curriculum', to: '/emunah?view=lessons', title: he ? 'אמונה' : es ? 'Emuná' : 'Emunah', icon: BookOpen },
    { key: 'courses', to: '/courses', title: he ? 'קורסים' : es ? 'Cursos' : 'Courses', icon: Compass },
    { key: 'sources', to: '/?view=sources', title: he ? 'ספריית המקורות' : es ? 'Biblioteca' : 'Library', icon: LibraryBig },
    { key: 'lexicon', to: '/lexicon', title: he ? 'מילון' : es ? 'Léxico' : 'Lexicon', icon: BookMarked },
  ];
  const skipToContent = event => {
    const target = document.querySelector('#study-main,main,[role="main"]');
    if (!target) return;
    event.preventDefault();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  };

  return <header className="site-navigation" lang={he?'he':es?'es':'en'} dir={he?'rtl':undefined}>
    <a className="site-navigation-skip" href="#study-main" onClick={skipToContent}>{he?'דילוג לתוכן':es ? 'Saltar al contenido' : 'Skip to content'}</a>
    <div className="site-navigation-inner">
      <Link to={link('/')} className="site-navigation-brand"><span className="site-navigation-mark" aria-hidden="true" />{he?'אמונה':'Emunah'}</Link>
      <nav className="site-navigation-links" aria-label={he?'ניווט ראשי':es ? 'Navegación principal' : 'Main navigation'}>
        {items.map(({ key, to, title, icon: Icon }) => {
          const current = active === key ? 'page' : key === 'curriculum' && active === 'lesson' ? 'location' : undefined;
          return <Link key={key} to={link(to)} className="site-navigation-link" aria-current={current} data-active={!!current}>
            <Icon size={14} aria-hidden="true" /><span>{title}</span>
          </Link>;
        })}
      </nav>
      {user?.role === 'admin' && <Link to={link('/editor')} className="site-navigation-admin" aria-current={active === 'editor' ? 'page' : undefined} data-active={active === 'editor'}>
        <Pencil size={14} aria-hidden="true" /><span>{he?'עריכה':'Editor'}</span>
      </Link>}
    </div>
  </header>;
}