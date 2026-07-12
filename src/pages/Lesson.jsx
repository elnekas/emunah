import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';
import Topbar from '@/components/Topbar';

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
  const [language, setLanguage] = useState('en');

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

  const t = (en, es) => (language === 'es' ? (es || en) : (en || es));
  const n = lesson.lesson_number || 1;
  const accentColor = LESSON_COLORS[(n - 1) % LESSON_COLORS.length] || "#4f46e5";

  const title = t(lesson.title_en, lesson.title_es);
  const coreQuestion = t(lesson.core_question_en, lesson.core_question_es);
  const paradigmShift = t(lesson.paradigm_shift_en, lesson.paradigm_shift_es);
  const article = language === 'es' ? lesson.article_es : lesson.article_en;
  const orderedSections = language === 'es' ? lesson.ordered_sections_es : lesson.ordered_sections_en;
  const pullQuote = t(lesson.pull_quote_en, lesson.pull_quote_es);
  const takeHome = t(lesson.take_home_en, lesson.take_home_es);
  const tieIn = t(lesson.tie_in_en, lesson.tie_in_es);
  const glossary = language === 'es' ? lesson.glossary_es : lesson.glossary_en;
  const heroEyebrow = t(lesson.hero_eyebrow_en, lesson.hero_eyebrow_es);

  // Check if orderedSections is an array of section objects
  const sections = Array.isArray(orderedSections) ? orderedSections : null;

  // Find prev/next lessons
  const prevLesson = allLessons.find(l => l.lesson_number === n - 1);
  const nextLesson = allLessons.find(l => l.lesson_number === n + 1);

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
          {lesson.title_es && (
            <div className="ml-auto flex gap-1">
              {['en', 'es'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className="px-3 py-1 text-xs font-medium rounded transition-all"
                  style={{
                    background: language === lang ? accentColor : "transparent",
                    color: language === lang ? "#fff" : "hsl(var(--ig-tx3))",
                    border: `1px solid ${language === lang ? accentColor : "hsl(var(--ig-bdr))"}`,
                    minHeight: "32px",
                    minWidth: "40px",
                  }}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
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
              {coreQuestion && (
                <div className="ig-hero-cq" style={{ borderColor: `${accentColor}55`, borderLeftColor: accentColor, background: `${accentColor}1a` }}>
                  <div className="lbl" style={{ color: accentColor }}>✦ Core Question</div>
                  <div className="txt">{coreQuestion}</div>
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
        {/* Paradigm shift */}
        {paradigmShift && (
          <div className="breakthrough" style={{ borderColor: `${accentColor}55`, background: `linear-gradient(135deg, ${accentColor}12, ${accentColor}05)` }}>
            <div className="bt-label" style={{ color: accentColor }}>✦ Paradigm Shift</div>
            <div className="bt-text">{paradigmShift}</div>
          </div>
        )}

        {/* Sections (structured) or Article (markdown fallback) */}
        {sections && sections.length > 0 ? (
          sections.map((sec, idx) => (
            <div key={idx} className="section">
              <div className="section-header">
                <div className="section-num" style={{ color: accentColor, borderColor: `${accentColor}55`, background: `${accentColor}1a` }}>
                  {idx + 1}
                </div>
                <div className="section-title">{sec.heading || sec.title_en}</div>
              </div>
              <div className="section-body">
                {sec.illustration_url && (
                  <div className="sec-fig">
                    <img src={sec.illustration_url} alt="" loading="lazy" />
                  </div>
                )}
                {sec.body_html ? (
                  <div dangerouslySetInnerHTML={{ __html: sec.body_html }} />
                ) : sec.body || sec.body_en ? (
                  <p>{sec.body || sec.body_en}</p>
                ) : null}
                {sec.diagram_url && (
                  <figure className="diag">
                    <div className="diag-frame">
                      <img src={sec.diagram_url} alt="" loading="lazy" />
                    </div>
                    {sec.diagram_caption && <figcaption className="diag-cap">{sec.diagram_caption}</figcaption>}
                  </figure>
                )}
                {sec.pull_quote && (
                  <div className="th-quote">{sec.pull_quote}</div>
                )}
                {sec.glossary && Array.isArray(sec.glossary) && sec.glossary.length > 0 && (
                  <div className="mt-3">
                    {sec.glossary.map((g, gi) => (
                      <div key={gi} className="gloss-item">
                        <span className="gloss-term">{g.term}</span>
                        <span className="gloss-def">{g.definition}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        ) : article ? (
          <div className="section">
            <div className="section-body">
              <ReactMarkdown className="prose-emunah">{article}</ReactMarkdown>
            </div>
          </div>
        ) : (
          <div className="section">
            <div className="section-body">
              <p style={{ color: "hsl(var(--ig-tx3))", fontStyle: "italic" }}>
                This lesson's content is being prepared from the source transcripts. Check back soon.
              </p>
            </div>
          </div>
        )}

        {/* Pull quote (lesson-level) */}
        {pullQuote && !sections && (
          <div className="th-quote">{pullQuote}</div>
        )}

        {/* Take home */}
        {takeHome && (
          <div className="takehome" style={{ borderColor: `${accentColor}55`, background: `${accentColor}1a` }}>
            <div className="th-label" style={{ color: accentColor }}>✦ Take Home</div>
            <div dangerouslySetInnerHTML={{ __html: takeHome }} />
          </div>
        )}

        {/* Course tie-in */}
        {tieIn && (
          <div className="course-tie">
            <div className="th-label" style={{ color: accentColor }}>→ How this moves the course along</div>
            <div dangerouslySetInnerHTML={{ __html: tieIn }} />
          </div>
        )}

        {/* Glossary (lesson-level) */}
        {glossary && typeof glossary === "object" && !Array.isArray(glossary) && Object.keys(glossary).length > 0 && (
          <div className="section mt-5">
            <div className="section-header">
              <div className="section-title">Glossary</div>
            </div>
            <div className="section-body">
              {Object.entries(glossary).map(([term, def]) => (
                <div key={term} className="gloss-item">
                  <span className="gloss-term">{term}</span>
                  <span className="gloss-def">{def}</span>
                </div>
              ))}
            </div>
          </div>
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