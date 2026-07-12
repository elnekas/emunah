import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';
import { ArrowLeft, Volume2 } from 'lucide-react';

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

  // Until content is approved/published, display the Emunah shell without exposing source material
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'hsl(40 33% 96.5%)' }}>
        <div className="w-8 h-8 border-4 border-stone-200 border-t-stone-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: 'hsl(40 33% 96.5%)' }}>
        <div className="fixed inset-3 md:inset-6 border pointer-events-none z-10" style={{ borderColor: 'hsl(30 12% 48% / 0.1)' }} aria-hidden="true" />
        <div className="relative z-[1] text-center px-6">
          <h1 className="font-display font-light" style={{ fontSize: 'clamp(4rem, 12vw, 8rem)', color: 'hsl(0 0% 10%)', letterSpacing: '-0.03em' }}>
            EMUNAH
          </h1>
          <p className="mt-6 text-sm tracking-[0.2em] uppercase" style={{ color: 'hsl(30 12% 48%)' }}>Content Being Prepared</p>
          <Link to="/" className="mt-8 inline-block text-sm underline" style={{ color: 'hsl(30 12% 48%)' }}>Return Home</Link>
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
    <div className="min-h-screen" style={{ background: 'hsl(40 33% 96.5%)' }}>
      {/* Vertical rules */}
      <div className="fixed inset-0 pointer-events-none z-0" aria-hidden="true">
        <div className="absolute left-8 md:left-16 top-0 bottom-0 w-px" style={{ background: 'hsl(30 12% 48% / 0.08)' }} />
        <div className="absolute right-8 md:right-16 top-0 bottom-0 w-px" style={{ background: 'hsl(30 12% 48% / 0.08)' }} />
      </div>

      {/* Inset frame */}
      <div className="fixed inset-3 md:inset-6 border pointer-events-none z-10" style={{ borderColor: 'hsl(30 12% 48% / 0.1)' }} aria-hidden="true" />

      <article className="relative z-[1] max-w-[720px] mx-auto px-6 md:px-0 py-16 md:py-24">
        {/* Back link */}
        <Link to="/curriculum" className="flex items-center gap-2 text-sm mb-12 hover:underline" style={{ color: 'hsl(30 12% 48%)' }}>
          <ArrowLeft className="w-4 h-4" /> Curriculum
        </Link>

        {/* Language toggle */}
        {lesson.title_es && (
          <div className="flex gap-1 mb-12">
            {['en', 'es'].map((lang) => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`px-3 py-1 text-xs tracking-wide uppercase rounded-sm transition-colors ${language === lang ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-secondary'}`}
                style={{ minHeight: '44px', minWidth: '44px' }}
              >
                {lang}
              </button>
            ))}
          </div>
        )}

        {/* Hero */}
        <header className="mb-16">
          {lesson.hero_eyebrow_en && (
            <p className="text-xs tracking-[0.3em] uppercase mb-4" style={{ color: 'hsl(30 12% 48%)' }}>
              {t(lesson.hero_eyebrow_en, lesson.hero_eyebrow_es)}
            </p>
          )}
          <h1 className="font-display font-light leading-tight mb-6" style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: 'hsl(0 0% 10%)', letterSpacing: '-0.02em' }}>
            {t(lesson.title_en, lesson.title_es)}
          </h1>
          {lesson.core_question_en && (
            <p className="font-display text-xl italic font-light" style={{ color: 'hsl(30 12% 48%)' }}>
              {t(lesson.core_question_en, lesson.core_question_es)}
            </p>
          )}
          {lesson.audio_url && (
            <div className="mt-8 flex items-center gap-3">
              <Volume2 className="w-5 h-5" style={{ color: 'hsl(30 12% 48%)' }} />
              <audio controls src={lesson.audio_url} className="h-8" />
            </div>
          )}
        </header>

        {/* Prerequisites */}
        {prerequisites && (
          <div className="mb-12 border-l-2 pl-6" style={{ borderColor: 'hsl(30 12% 48% / 0.2)' }}>
            <p className="text-xs tracking-[0.2em] uppercase mb-2" style={{ color: 'hsl(30 12% 48%)' }}>Before You Begin</p>
            <p className="text-sm" style={{ color: 'hsl(0 0% 15%)' }}>{prerequisites}</p>
          </div>
        )}

        {/* Article body */}
        {article && (
          <div className="mb-16">
            <ReactMarkdown className="prose prose-stone max-w-none" style={{ fontSize: '1.125rem', lineHeight: '1.6' }}>
              {article}
            </ReactMarkdown>
          </div>
        )}

        {/* Pull quote */}
        {pullQuote && (
          <blockquote className="my-16 border-l-2 pl-6" style={{ borderColor: 'hsl(30 12% 48% / 0.3)' }}>
            <p className="font-display text-2xl font-light italic" style={{ color: 'hsl(0 0% 10%)' }}>{pullQuote}</p>
          </blockquote>
        )}

        {/* Paradigm shift */}
        {lesson.paradigm_shift_en && (
          <div className="my-16 p-8 border rounded-sm" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
            <p className="text-xs tracking-[0.2em] uppercase mb-3" style={{ color: 'hsl(30 12% 48%)' }}>The Paradigm Shift</p>
            <p className="text-base" style={{ color: 'hsl(0 0% 10%)' }}>{t(lesson.paradigm_shift_en, lesson.paradigm_shift_es)}</p>
          </div>
        )}

        {/* Take home */}
        {takeHome && (
          <div className="my-16">
            <p className="text-xs tracking-[0.2em] uppercase mb-3" style={{ color: 'hsl(30 12% 48%)' }}>Take Home</p>
            <p className="text-base" style={{ color: 'hsl(0 0% 10%)' }}>{takeHome}</p>
          </div>
        )}

        {/* Tie-in */}
        {tieIn && (
          <div className="my-16">
            <p className="text-xs tracking-[0.2em] uppercase mb-3" style={{ color: 'hsl(30 12% 48%)' }}>Looking Forward</p>
            <p className="text-base" style={{ color: 'hsl(0 0% 10%)' }}>{tieIn}</p>
          </div>
        )}

        {/* Glossary */}
        {glossary && Object.keys(glossary).length > 0 && (
          <div className="my-16 border-t pt-8" style={{ borderColor: 'hsl(30 12% 48% / 0.15)' }}>
            <p className="text-xs tracking-[0.2em] uppercase mb-4" style={{ color: 'hsl(30 12% 48%)' }}>Glossary</p>
            <dl className="space-y-3">
              {Object.entries(glossary).map(([term, def]) => (
                <div key={term}>
                  <dt className="font-display text-base font-medium" style={{ color: 'hsl(0 0% 10%)' }}>{term}</dt>
                  <dd className="text-sm" style={{ color: 'hsl(30 12% 40%)' }}>{def}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 pt-8 border-t" style={{ borderColor: 'hsl(30 12% 48% / 0.15)' }}>
          <Link to="/curriculum" className="flex items-center gap-2 text-sm hover:underline" style={{ color: 'hsl(30 12% 48%)' }}>
            <ArrowLeft className="w-4 h-4" /> Back to Curriculum
          </Link>
        </div>
      </article>
    </div>
  );
}