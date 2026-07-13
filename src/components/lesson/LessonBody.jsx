import React from 'react';
import ReactMarkdown from 'react-markdown';
import StructuredSections from '@/components/lesson/StructuredSections';
import LessonSupplementary from '@/components/lesson/LessonSupplementary';
import LessonInfographic from '@/components/lesson/LessonInfographic';
import { getStructuredSections } from '@/lib/lesson-content';

export default function LessonBody({ lesson, language }) {
  const t = (en, es) => (language === 'es' ? (es || en) : (en || es));
  const paradigmShift = t(lesson.paradigm_shift_en, lesson.paradigm_shift_es);
  const article = language === 'es' ? lesson.article_markdown_es : lesson.article_markdown_en;
  const orderedSections = language === 'es' ? lesson.ordered_sections_es : lesson.ordered_sections_en;
  const sections = getStructuredSections(orderedSections);
  const pullQuote = t(lesson.pull_quote_en, lesson.pull_quote_es);
  const takeHome = t(lesson.take_home_en, lesson.take_home_es);
  const tieIn = t(lesson.tie_in_en, lesson.tie_in_es);
  const glossary = language === 'es' ? lesson.glossary_es : lesson.glossary_en;

  return (
    <>
      {paradigmShift && (
        <div className="breakthrough">
          <div className="bt-label">✦ Paradigm Shift</div>
          <div className="bt-text">{paradigmShift}</div>
        </div>
      )}
      <LessonInfographic value={lesson.diagram} />
      {article ? (
        <article className="section">
          <div className="section-body prose-emunah"><ReactMarkdown>{article}</ReactMarkdown></div>
        </article>
      ) : sections.length > 0 ? (
        <StructuredSections value={orderedSections} language={language} />
      ) : (
        <div className="section"><div className="section-body italic text-ig-tx3">
          {language === 'es' ? 'Esta lección se está preparando.' : 'This lesson is being prepared.'}
        </div></div>
      )}
      <LessonSupplementary
        pullQuote={pullQuote}
        takeHome={takeHome}
        tieIn={tieIn}
        glossary={glossary}
        showPullQuote={!article && sections.length === 0}
      />
    </>
  );
}