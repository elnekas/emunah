import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import { studyLanguage, withStudyLanguage } from '@/lib/study-navigation';
import useStudyLink from '@/hooks/useStudyLink';
import { base44 } from '@/api/base44Client';
import Topbar from '@/components/Topbar';
import LanguageModeSwitcher from '@/components/lesson/LanguageModeSwitcher';
import LessonBody from '@/components/lesson/LessonBody';
import ReadingProgress from '@/components/lesson/ReadingProgress';
import LessonWatch from '@/components/lesson/LessonWatch';
import LessonSourceLinks from '@/components/lesson/LessonSourceLinks';
import LessonTorahSources from '@/components/lesson/LessonTorahSources';
import { hydrateLessonArticles } from '@/lib/lesson-content';
import useSectionClipLookup from '@/hooks/useSectionClipLookup';

const LESSON_COLORS = [
  "#3b6fe0", "#7b4fa5", "#a54f4f", "#4fa57b", "#a5784f",
  "#4f8fa5", "#a54f7b", "#7ba54f", "#4a6fa5", "#a54f8f",
  "#5f4fa5", "#4fa5a5", "#a55f4f", "#5fa54f", "#4f5fa5",
  "#a54f5f", "#5fa5a5", "#a57b4f", "#7b4fa5", "#4fa57b",
  "#a55f7b", "#5fa57b"
];

export default function Lesson() {
  const { lessonKey } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const studyLink = useStudyLink();
  const [lesson, setLesson] = useState(null);
  const [allLessons, setAllLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const mode = studyLanguage(location.search, location.hash);
  const readingProgress = useRef(null);
  const clipsByKey = useSectionClipLookup(lessonKey, lesson?.audio_url);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setError('');
      setLoading(true);
      setLesson(null);
      try {
        const lessonResults = await base44.entities.LessonContent.filter({ lesson_key: lessonKey });
        if (cancelled) return;
        const currentLesson = lessonResults[0];
        if (!currentLesson) {
          setLoading(false);
          return;
        }

        let isAdmin = false;
        try {
          const user = await base44.auth.me();
          isAdmin = user?.role === 'admin';
        } catch {
          isAdmin = false;
        }

        if (cancelled) return;
        if (currentLesson.publication_status !== 'published' && !isAdmin) {
          setLoading(false);
          return;
        }

        const [hydratedLesson, courseLessons] = await Promise.all([
          hydrateLessonArticles(currentLesson),
          base44.entities.LessonContent.filter({ course_key: currentLesson.course_key }),
        ]);
        if (cancelled) return;
        const numberedLessons = courseLessons
          .filter((item) => item.lesson_number >= 1)
          .filter((item) => isAdmin || item.publication_status === 'published')
          .sort((a, b) => a.lesson_number - b.lesson_number);
        setLesson(hydratedLesson);
        setAllLessons(numberedLessons);
        setLoading(false);
      } catch (err) {
        if (!cancelled) { setError(err.message || 'Unable to load this lesson.'); setLoading(false); }
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [lessonKey]);

  const handleModeChange = (nextMode) => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    readingProgress.current = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (nextMode === mode) { readingProgress.current = null; return; }
    const hash = nextMode !== 'both' ? location.hash.replace(/^#(?:en|es)-(?=s\d)/, '#' + nextMode + '-') : location.hash;
    navigate(withStudyLanguage(location.pathname + location.search + hash, nextMode), { replace: true, preventScrollReset: true });
  };

  useLayoutEffect(() => {
    if (readingProgress.current === null) return;
    const progress = readingProgress.current;
    readingProgress.current = null;
    requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: scrollable * progress, behavior: 'auto' });
    });
  }, [mode]);

  useEffect(() => {
    if (loading || !lesson || !location.hash) return;
    const timer = window.setTimeout(() => {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [loading, lesson, location.hash]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "hsl(var(--bg))" }}>
        <Topbar />
        <div id="study-main" role="status" aria-label={mode === 'es' ? 'Cargando lección' : 'Loading lesson'} className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "hsl(var(--border))", borderTopColor: "hsl(var(--gold))" }} />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "hsl(var(--bg))", paddingTop: "52px" }}>
        <Topbar />
        <main id="study-main" tabIndex={-1} className="text-center px-6 relative z-[1]">
          <h1 className="font-display" style={{ fontSize: "clamp(3rem, 10vw, 6rem)", fontWeight: 300, color: "hsl(var(--ink))", letterSpacing: "-0.02em" }}>
            Emunah
          </h1>
          <p className="mt-4 text-sm" style={{ color: "hsl(var(--ink-muted))" }}>{error || 'This lesson is not available yet.'}</p>
          <Link to={studyLink('/curriculum')} className="mt-6 inline-block text-sm font-medium" style={{ color: "hsl(var(--gold))" }}>
            {mode === 'es' ? '← Volver a las lecciones' : '← Back to Lessons'}
          </Link>
        </main>
      </div>
    );
  }

  const n = lesson.lesson_number || 1;
  const accentColor = LESSON_COLORS[(n - 1) % LESSON_COLORS.length] || "#4f46e5";

  const heroLang = mode === 'es' ? 'es' : 'en';
  const t = (en, es) => (heroLang === 'es' ? (es || en) : (en || es));
  const title = t(lesson.title_en, lesson.title_es);
  const titleEs = lesson.title_es;
  const coreQuestion = t(lesson.core_question_en, lesson.core_question_es);
  const coreQuestionEs = lesson.core_question_es;
  const heroEyebrow = t(lesson.hero_eyebrow_en, lesson.hero_eyebrow_es);

  const currentIndex = allLessons.findIndex(l => l.lesson_key === lesson.lesson_key);
  const prevLesson = allLessons[currentIndex - 1];
  const nextLesson = currentIndex >= 0 ? allLessons[currentIndex + 1] : null;
  const hasEs = !!(lesson.title_es || lesson.article_es);

  return (
    <div className="ig-page">
      <Topbar />
      <ReadingProgress />

      {/* Back bar + breadcrumb */}
      <div className="ig-header">
        <div className="ig-back-bar">
          <Link to={studyLink('/curriculum')} className="ig-back-btn">{t('← Back to Lessons', '← Volver a las lecciones')}</Link>
          <div className="ig-breadcrumb">
            <span className="ig-bc-course">Emunah Curriculum</span>
            <span className="ig-bc-sep">›</span>
            <span className="ig-bc-unit">{heroEyebrow || `Lesson ${n}`}</span>
          </div>
          {hasEs && (
            <div className="ml-auto">
              <LanguageModeSwitcher mode={mode} onChange={handleModeChange} accentColor={accentColor} />
            </div>
          )}
        </div>

        {/* Hero */}
        <div className="ig-hero-wrap">
          <div className="ig-hero">
            <div className="ig-hero-l">
              <div className="ig-hero-top">
                <div className="ig-medallion">
                  {n}
                </div>
                <div>
                  <div className="ig-hero-kicker">{heroLang === 'es' ? 'Lección' : 'Lesson'} {n}</div>
                  <div className="ig-hero-unit">{heroEyebrow || "Emunah Curriculum"}</div>
                </div>
              </div>
              <h1 id="study-main" tabIndex={-1} className="ig-hero-title">{title}</h1>
              {mode === 'both' && titleEs && titleEs !== title && (
                <h2 className="ig-hero-sub">
                  {titleEs}
                </h2>
              )}
              {coreQuestion && (
                <div className="ig-hero-cq">
                  <div className="lbl">✦ Core Question</div>
                  <div className="txt">{coreQuestion}</div>
                  {mode === 'both' && coreQuestionEs && coreQuestionEs !== coreQuestion && (
                    <div className="txt" style={{ marginTop: "8px", opacity: 0.8 }}>{coreQuestionEs}</div>
                  )}
                </div>
              )}
            </div>
          </div>
          <LessonWatch key={lesson.lesson_key} lesson={lesson} language={heroLang} clipsByKey={clipsByKey} />
        </div>
      </div>

      {/* Arc timeline */}
      <div className="ig-arc">
        {allLessons.map((arcLesson) => {
          const num = arcLesson.lesson_number;
          const state = num === n ? "current" : (num < n ? "past" : "future");
          return (
            <Link key={arcLesson.lesson_key} to={studyLink('/lesson/' + arcLesson.lesson_key)} className="arc-step">
              <div className={`arc-dot ${state}`} style={state === "current" ? { background: accentColor, borderColor: accentColor } : state === "past" ? { background: `${accentColor}1a`, color: accentColor, borderColor: `${accentColor}55` } : {}}>
                {num}
              </div>
              <div className={`arc-lbl ${state === "current" ? "curr-lbl" : ""}`} style={state === "current" ? { color: accentColor } : {}}>
                {arcLesson.title_en || arcLesson.title_es}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Content */}
      <div id="lesson-reading" className="ig-content">
        {mode === 'both' ? (
          <div className="bilingual-grid">
            <div className="bilingual-col">
              <div className="bilingual-col-label">English</div>
              <LessonBody lesson={lesson} clipsByKey={clipsByKey} language="en" accentColor={accentColor} />
            </div>
            <div className="bilingual-rule" />
            <div className="bilingual-col">
              <div className="bilingual-col-label">Español</div>
              <LessonBody lesson={lesson} clipsByKey={clipsByKey} language="es" accentColor={accentColor} />
            </div>
          </div>
        ) : (
          <LessonBody lesson={lesson} clipsByKey={clipsByKey} language={mode} accentColor={accentColor} showToc />
        )}

        {/* Audio */}
        {lesson.audio_url && (
          <div className="audio-row">
            <a className="audio-chip" href={lesson.audio_url} target="_blank" rel="noopener noreferrer">
              ▶ Listen to the source shiur
            </a>
          </div>
        )}

        <LessonTorahSources lessonKey={lesson.lesson_key} language={mode} />
        <LessonSourceLinks lessonKey={lesson.lesson_key} language={heroLang} />

        {/* Pager */}
        <div className="ig-pager">
          {prevLesson ? (
            <Link to={studyLink('/lesson/' + prevLesson.lesson_key)} className="ig-nav-btn">
              ← Lesson {prevLesson.lesson_number}
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link to={studyLink('/lesson/' + nextLesson.lesson_key)} className="ig-nav-btn">
              Lesson {nextLesson.lesson_number} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
}