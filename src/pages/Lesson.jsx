import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Volume2 } from 'lucide-react';
import TerraFrame from '@/components/TerraFrame';

export default function Lesson() {
  const { lessonKey } = useParams();
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const results = await base44.entities.LessonContent.filter({ lesson_key: lessonKey });
        if (results.length > 0 && results[0].publication_status === 'published') {
          setLesson(results[0]);
        }
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };
    fetchLesson();
  }, [lessonKey]);

  if (loading) {
    return (
      <div className="emunah-shell flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-secondary border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="emunah-shell flex flex-col items-center justify-center">
        <TerraFrame />
        <div className="relative z-[1] text-center px-6">
          <h1 className="emunah-display-xl" style={{ fontSize: 'clamp(4rem, 12vw, 8rem)' }}>
            EMUNAH
          </h1>
          <p className="emunah-eyebrow mt-6">Content Being Prepared</p>
          <Link to="/" className="mt-8 inline-block text-sm underline text-muted-foreground hover:text-foreground transition-colors">
            Return Home
          </Link>
        </div>
      </div>
    );
  }

  const t = (en, es) => (language === 'es' ? (es || en) : (en || es));
  const article = language === 'es' ? lesson.article_es : lesson.article_en;
  const glossary = language === 'es' ? lesson.glossary_es : lesson.glossary_en;
  const prerequisites = language === 'es' ? lesson.prerequisites_student_es : lesson.prerequisites_student_en;
  const pullQuote = language === 'es' ? lesson.pull_quote_es : lesson.pull_quote_en;
  const takeHome = language === 'es' ? lesson.take_home_es : lesson.take_home_en;
  const tieIn = language === 'es' ? lesson.tie_in_es : lesson.tie_in_en;

  return (
    <div className="emunah-shell">
      <TerraFrame />

      <article className="relative z-[1] max-w-reading mx-auto px-6 md:px-0 py-16 md:py-24">
        {/* Back link */}
        <Link to="/curriculum" className="flex items-center gap-2 text-sm mb-12 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Curriculum
        </Link>

        {/* Language toggle — preserves lesson and scroll position */}
        {lesson.title_es && (
          <div className="flex gap-1 mb-12">
            {['en', 'es'].map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-3 py-1 text-xs tracking-wide uppercase rounded-sm transition-colors min-h-[44px] min-w-[44px] ${
                  language === lang
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-secondary'
                }`}
              >
                {lang === 'en' ? 'English' : 'Español'}
              </button>
            ))}
          </div>
        )}

        {/* Hero */}
        <header className="mb-16">
          {lesson.hero_eyebrow_en && (
            <p className="emunah-eyebrow mb-4">
              {t(lesson.hero_eyebrow_en, lesson.hero_eyebrow_es)}
            </p>
          )}
          <h1 className="emunah-display-md mb-6">
            {t(lesson.title_en, lesson.title_es)}
          </h1>
          {lesson.core_question_en && (
            <p className="font-display text-xl italic font-light text-muted-foreground">
              {t(lesson.core_question_en, lesson.core_question_es)}
            </p>
          )}
          {lesson.audio_url && (
            <div className="mt-8 flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-muted-foreground" />
              <audio controls src={lesson.audio_url} className="h-8" />
            </div>
          )}
        </header>

        {/* Prerequisites — brief, distinct, integrated */}
        {prerequisites && (
          <div className="mb-12 border-l-2 pl-6" style={{ borderColor: 'hsl(var(--accent) / 0.2)' }}>
            <p className="emunah-eyebrow-tight mb-2">Before You Begin</p>
            <p className="text-sm text-muted-foreground">{prerequisites}</p>
          </div>
        )}

        {/* Article body — ordered teaching movement */}
        {article && (
          <div className="mb-16">
            <ReactMarkdown className="prose-emunah max-w-none">
              {article}
            </ReactMarkdown>
          </div>
        )}

        {/* Pull quote */}
        {pullQuote && (
          <blockquote className="my-16 border-l-2 pl-6" style={{ borderColor: 'hsl(var(--accent) / 0.3)' }}>
            <p className="font-display text-2xl font-light italic text-foreground">{pullQuote}</p>
          </blockquote>
        )}

        {/* Paradigm shift */}
        {lesson.paradigm_shift_en && (
          <div className="my-16 emunah-surface p-8">
            <p className="emunah-eyebrow-tight mb-3">The Paradigm Shift</p>
            <p className="text-base text-foreground">{t(lesson.paradigm_shift_en, lesson.paradigm_shift_es)}</p>
          </div>
        )}

        {/* Take home — memorable phrase, not a marketing banner */}
        {takeHome && (
          <div className="my-16 pt-8 border-t" style={{ borderColor: 'hsl(var(--accent) / 0.15)' }}>
            <p className="emunah-eyebrow-tight mb-3">Take Home</p>
            <p className="font-display text-xl italic font-light text-foreground">{takeHome}</p>
          </div>
        )}

        {/* Tie-in — recap / looking forward */}
        {tieIn && (
          <div className="my-16">
            <p className="emunah-eyebrow-tight mb-3">Looking Forward</p>
            <p className="text-base text-foreground">{tieIn}</p>
          </div>
        )}

        {/* Glossary */}
        {glossary && Object.keys(glossary).length > 0 && (
          <div className="my-16 border-t pt-8" style={{ borderColor: 'hsl(var(--accent) / 0.15)' }}>
            <p className="emunah-eyebrow-tight mb-4">Glossary</p>
            <dl className="space-y-3">
              {Object.entries(glossary).map(([term, def]) => (
                <div key={term}>
                  <dt className="font-display text-base font-medium text-foreground">{term}</dt>
                  <dd className="text-sm text-muted-foreground">{def}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 pt-8 border-t" style={{ borderColor: 'hsl(var(--accent) / 0.15)' }}>
          <Link to="/curriculum" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Curriculum
          </Link>
        </div>
      </article>
    </div>
  );
}