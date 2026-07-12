import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import Topbar from '@/components/Topbar';
import LanguageModeSwitcher from '@/components/lesson/LanguageModeSwitcher';
import LessonBody from '@/components/lesson/LessonBody';

const LESSON_LABELS = [
  "Emunah?", "Da'at", "Shema", "Who is God", "Unity", "Creation",
  "Free Will", "Am Yisrael", "Torah", "Tefila", "Hashgacha", "The Body",
  "Teshuva", "Simcha", "Ahava", "Under Fire", "Sacred Time",
  "Integration", "Inner Voices", "Bechira", "Inner Child", "Pain"
];

const LESSON_COLORS = [
  "#3b6fe0", "#7b4fa5", "#a54f4f", "#4fa57b", "#a5784f",
  "#4f8fa5", "#a54f7b", "#7ba54f", "#4a6fa5", "#a54f8f",
  "#5f4fa5", "#4fa5a5", "#a55f4f", "#5fa54f", "#4f5fa5",
  "#a54f5f", "#5fa5a5", "#a57b4f", "#7b4fa5", "#4fa57b",
  "#a55f7b", "#5fa57b"
];

export default function Lesson() {
  const { lessonKey } = useParams();
  const [lesson, setLesson] = useState(null);
  const [allLessons, setAllLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('en');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lessonResults, courseLessons] = await Promise.all([
          base44.entities.LessonContent.filter({ lesson_key: lessonKey }),
          base44.entities.LessonContent.list(),
        ]);
        if (lessonResults.length > 0) {
          setLesson(lessonResults[0]);
        }
        setAllLessons(courseLessons.sort((a, b) => (a.lesson_number || 0) - (b.lesson_number || 0)));
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };
    fetchData();
  }, [lessonKey]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "hsl(var(--bg))" }}>
        <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: "hsl(var(--border))", borderTopColor: "hsl(var(--gold))" }} />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: "hsl(var(--bg))", paddingTop: "52px" }}>
        <Topbar />
        <div className="text-center px-6 relative z-[1]">
          <h1 className="font-display" style={{ fontSize: "clamp(3rem, 10vw, 6rem)", fontWeight: 300, color: "hsl(var(--ink))", letterSpacing: "-0.02em" }}>
            Emunah
          </h1>
          <p className="mt-4 text-sm" style={{ color: "hsl(var(--ink-muted))" }}>This lesson is being prepared.</p>
          <Link to="/curriculum" className="mt-6 inline-block text-sm font-medium" style={{ color: "hsl(var(--gold))" }}>
            ← Back to Curriculum
          </Link>
        </div>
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

  const prevLesson = allLessons.find(l => l.lesson_number === n - 1);
  const nextLesson = allLessons.find(l => l.lesson_number === n + 1);
  const hasEs = !!(lesson.title_es || lesson.article_es);

  return (
    <div className="ig-page" style={{ "--ig-gold": accentColor }}>
      <Topbar />

      {/* Back bar + breadcrumb */}
      <div className="ig-header">
        <div className="ig-back-bar">
          <Link to="/curriculum" className="ig-back-btn">← Back to Curriculum</Link>
          <div className="ig-breadcrumb">
            <span className="ig-bc-course">Emunah Curriculum</span>
            <span className="ig-bc-sep">›</span>
            <span className="ig-bc-unit">{heroEyebrow || `Lesson ${n}`}</span>
          </div>
          {hasEs && (
            <div className="ml-auto">
              <LanguageModeSwitcher mode={mode} onChange={setMode} accentColor={accentColor} />
            </div>
          )}
        </div>

        {/* Hero */}
        <div className="ig-hero-wrap">
          <div className="ig-hero">
            <div className="ig-hero-l">
              <div className="ig-hero-top">
                <div className="ig-medallion" style={{ color: accentColor, borderColor: `${accentColor}55`, background: `${accentColor}1a` }}>
                  {n}
                </div>
                <div>
                  <div className="ig-hero-kicker" style={{ color: accentColor }}>Lesson {n} of {LESSON_LABELS.length}</div>
                  <div className="ig-hero-unit">{heroEyebrow || "Emunah Curriculum"}</div>
                </div>
              </div>
              <h1 className="ig-hero-title">{title}</h1>
              {mode === 'both' && titleEs && titleEs !== title && (
                <h2 className="ig-hero-sub" style={{ fontSize: "clamp(20px, 3.5vw, 28px)", color: "hsl(var(--ig-tx3))", marginBottom: "14px" }}>
                  {titleEs}
                </h2>
              )}
              {coreQuestion && (
                <div className="ig-hero-cq" style={{ borderColor: `${accentColor}55`, borderLeftColor: accentColor, background: `${accentColor}1a` }}>
                  <div className="lbl" style={{ color: accentColor }}>✦ Core Question</div>
                  <div className="txt">{coreQuestion}</div>
                  {mode === 'both' && coreQuestionEs && coreQuestionEs !== coreQuestion && (
                    <div className="txt" style={{ marginTop: "8px", color: "hsl(var(--ig-tx3))" }}>{coreQuestionEs}</div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Arc timeline */}
      <div className="ig-arc">
        {LESSON_LABELS.map((label, i) => {
          const num = i + 1;
          const state = num === n ? "current" : (num < n ? "past" : "future");
          const arcLesson = allLessons.find(l => l.lesson_number === num);
          const to = arcLesson ? `/lesson/${arcLesson.lesson_key}` : "#";
          return (
            <Link key={num} to={to} className="arc-step">
              <div className={`arc-dot ${state}`} style={state === "current" ? { background: accentColor, borderColor: accentColor } : state === "past" ? { background: `${accentColor}1a`, color: accentColor, borderColor: `${accentColor}55` } : {}}>
                {num}
              </div>
              <div className={`arc-lbl ${state === "current" ? "curr-lbl" : ""}`} style={state === "current" ? { color: accentColor } : {}}>
                {label}
              </div>
            </Link>
          );
        })}
      </div>

      {/* Content */}
      <div className="ig-content">
        {mode === 'both' ? (
          <div className="bilingual-grid">
            <div className="bilingual-col">
              <div className="bilingual-col-label">English</div>
              <LessonBody lesson={lesson} language="en" accentColor={accentColor} />
            </div>
            <div className="bilingual-rule" />
            <div className="bilingual-col">
              <div className="bilingual-col-label">Español</div>
              <LessonBody lesson={lesson} language="es" accentColor={accentColor} />
            </div>
          </div>
        ) : (
          <LessonBody lesson={lesson} language={mode} accentColor={accentColor} />
        )}

        {/* Audio */}
        {lesson.audio_url && (
          <div className="audio-row">
            <a className="audio-chip" href={lesson.audio_url} target="_blank" rel="noopener noreferrer">
              ▶ Listen to the source shiur
            </a>
          </div>
        )}

        {/* Pager */}
        <div className="ig-pager">
          {prevLesson ? (
            <Link to={`/lesson/${prevLesson.lesson_key}`} className="ig-nav-btn">
              ← Lesson {n - 1}
            </Link>
          ) : (
            <span />
          )}
          {nextLesson ? (
            <Link to={`/lesson/${nextLesson.lesson_key}`} className="ig-nav-btn">
              Lesson {n + 1} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </div>
    </div>
  );
}