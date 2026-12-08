import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { CURRICULUM_UNITS } from '@/data/curriculum';
import Topbar from '@/components/Topbar';
import HomeHero from '@/components/home/HomeHero';
import HomeOverview from '@/components/home/HomeOverview';
import HomeSources from '@/components/home/HomeSources';

export default function Home() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [params, setParams] = useSearchParams();
  const view = params.get('view');
  const activeTab = view === 'sources' || view === 'lessons' ? view : 'overview';
  const setActiveTab = tab => setParams(tab === 'overview' ? {} : { view: tab });
  const [lessons, setLessons] = useState([]);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError('');
    Promise.all([base44.entities.Course.filter({ course_key: 'emunah-main' }), base44.entities.LessonContent.filter({ course_key: 'emunah-main', ...(isAdmin ? {} : { publication_status: 'published' }) }, 'lesson_number', 200)])
      .then(([courses, records]) => { if (!cancelled) { setCourse(courses[0]); setLessons(records.filter(l => l.lesson_number >= 1)); } })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [isAdmin]);
  const units = CURRICULUM_UNITS.filter(unit => unit.lessons.some(l => l.n <= (course?.lesson_count || 20)));
  return <div className="min-h-screen bg-background pt-[52px]">
    <Topbar />
    <HomeHero course={course} publishedCount={lessons.filter(l => l.publication_status === 'published').length} />
    <nav className="cur-nav" aria-label="Curriculum views">{[['overview', 'Units Overview'], ['lessons', 'All Lessons'], ['sources', 'Source Library']].map(([key, label]) => <button key={key} onClick={() => setActiveTab(key)} aria-pressed={activeTab === key} className={`cur-tab ${activeTab === key ? 'active' : ''}`}>{label}</button>)}</nav>
    <main className="cur-main">{activeTab === 'sources' ? <HomeSources isAdmin={isAdmin} /> : loading ? <p role="status" className="text-muted-foreground">Loading curriculum…</p> : error ? <p role="alert" className="text-destructive">{error}</p> : <HomeOverview units={units} lessons={lessons} overview={activeTab === 'overview'} />}</main>
    <footer className="px-6 md:px-12 py-8 border-t border-border"><div className="max-w-5xl mx-auto flex justify-between items-center"><span className="font-display text-lg">Emunah</span><span className="text-xs text-muted-foreground">© {new Date().getFullYear()} · Jerusalem</span></div></footer>
  </div>;
}