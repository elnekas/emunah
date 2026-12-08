import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { CURRICULUM_UNITS } from '@/data/curriculum';
import Topbar from '@/components/Topbar';
import HomeHero from '@/components/home/HomeHero';
import HomeOverview from '@/components/home/HomeOverview';
import HomeSources from '@/components/home/HomeSources';
import '@/styles/study-home.css';

export default function Home() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [params, setParams] = useSearchParams();
  const view = params.get('view');
  const activeTab = view === 'sources' || view === 'lessons' ? view : 'overview';
  const setActiveTab = tab => {
    const lang = params.get('lang');
    setParams({ ...(lang === 'es' || lang === 'both' ? { lang } : {}), ...(tab === 'overview' ? {} : { view: tab }) });
  };
  const [lessons, setLessons] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    Promise.all([base44.entities.Course.filter({ course_key: 'emunah-main' }), base44.entities.LessonContent.filter({ course_key: 'emunah-main', ...(isAdmin ? {} : { publication_status: 'published' }) }, 'lesson_number', 200)])
      .then(([courses, records]) => { if (!cancelled) { setCourse(courses[0]); setLessons(records.filter(l => l.lesson_number >= 1 || /^S\d{2}$/.test(l.lesson_key || ''))); } })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [isAdmin]);
  const units = CURRICULUM_UNITS.filter(unit => unit.lessons.some(l => l.n <= (course?.lesson_count || 20)));
  const language=params.get('lang')==='es'?'es':'en';
  const t=(en,es)=>language==='es'?es:en;
  return <div className="study-shell" lang={language} data-view={activeTab}>
    <Topbar />
    <HomeHero activeView={activeTab} language={language} publishedCount={lessons.filter(l => l.publication_status === 'published').length} />
    <nav className="study-views" aria-label={t('Course views','Vistas del curso')}>{[
      ['overview',t('Overview','Visión general')], ['lessons',t('All lessons','Todas las lecciones')], ['sources',t('Source Library','Biblioteca de fuentes')],
    ].map(([key,label])=><button type="button" key={key} onClick={()=>setActiveTab(key)} aria-pressed={activeTab===key}>{label}</button>)}</nav>
    <main className="study-main" id="study-main" tabIndex={-1}>
      {activeTab==='sources'?<HomeSources isAdmin={isAdmin}/>:loading?<p role="status" className="study-empty">{t('Loading curriculum…','Cargando el programa…')}</p>:error?<p role="alert" className="text-destructive">{error}</p>:<HomeOverview units={units} lessons={lessons} overview={activeTab==='overview'} language={language}/>}
    </main>
    <footer className="study-footer"><span>Emunah</span><span>© {new Date().getFullYear()} · {t('Jerusalem','Jerusalén')}</span></footer>
  </div>;
}
