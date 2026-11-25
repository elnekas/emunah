import React, { useMemo } from 'react';
import StructuredSections from '@/components/lesson/StructuredSections';
import LessonSupplementary from '@/components/lesson/LessonSupplementary';
import LessonInfographic from '@/components/lesson/LessonInfographic';
import LessonOverview from '@/components/lesson/LessonOverview';
import LessonArticle from '@/components/lesson/LessonArticle';
import LessonToc from '@/components/lesson/LessonToc';
import { getStructuredSections } from '@/lib/lesson-content';
import { splitArticle } from '@/lib/article-parts';
import useSectionClipLookup from '@/hooks/useSectionClipLookup';

export default function LessonBody({ lesson, language, showToc = false }) {
  const t = (en, es) => (language === 'es' ? (es || en) : (en || es));
  const paradigmShift = t(lesson.paradigm_shift_en, lesson.paradigm_shift_es);
  const article = language === 'es' ? lesson.article_markdown_es : lesson.article_markdown_en;
  const orderedSections = language === 'es' ? lesson.ordered_sections_es : lesson.ordered_sections_en;
  const sections = getStructuredSections(orderedSections);
  const pullQuote = t(lesson.pull_quote_en, lesson.pull_quote_es);
  const takeHome = t(lesson.take_home_en, lesson.take_home_es);
  const tieIn = t(lesson.tie_in_en, lesson.tie_in_es);
  const glossary = language === 'es' ? lesson.glossary_es : lesson.glossary_en;
  const overview = t(lesson.overview_en, lesson.overview_es);
  const parts = useMemo(() => splitArticle(article), [article]);
  const clipFor = useSectionClipLookup(lesson.lesson_key, language, lesson.audio_url);
  const visuals = lesson[`section_visuals_${language}`];
  const chapters = visuals?.version === 2 ? visuals.sections || [] : [];
  const withToc = showToc && parts.sections.length > 2 && !chapters.length;

  return (
    <>
      {paradigmShift && (
        <div className="breakthrough">
          <div className="bt-label">{language === 'es' ? 'Cambio de perspectiva' : 'Paradigm Shift'}</div>
          <div className="bt-text">{paradigmShift}</div>
        </div>
      )}
      {lesson[`article_error_${language}`] && <p role="alert" className="mb-4 text-sm text-destructive">{language === 'es' ? 'No se pudo cargar el artículo completo. Recarga la página para intentarlo de nuevo.' : 'The full article could not be loaded. Reload the page to try again.'}</p>}
      <LessonOverview items={overview} sections={parts.sections} words={parts.words} idPrefix={language} language={language} />
      <LessonInfographic key={`${lesson.lesson_key}-${language}`} value={lesson.diagram?.[language] || lesson.diagram} language={language} />
      {article ? (
        <div className={withToc ? 'lesson-layout' : ''}>
          <LessonArticle parts={parts} language={language} idPrefix={language} chapters={chapters} lessonNumber={lesson.lesson_number} clipFor={clipFor} />
          {withToc && <LessonToc sections={parts.sections} idPrefix={language} language={language} />}
        </div>
      ) : sections.length > 0 ? (
        <StructuredSections value={orderedSections} language={language} clipFor={clipFor} />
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
        language={language}
        showPullQuote={!article && sections.length === 0}
      />
    </>
  );
}