import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import ArticleSection from '@/components/lesson/ArticleSection';
import LessonGlossary from '@/components/lesson/LessonGlossary';
import { linkGlossaryTerms, scrollToSection } from '@/lib/article-parts';

export default function LessonArticle({ parts, language, idPrefix, visuals = [], images = [] }) {
  const total = parts.sections.length;
  const bodies = useMemo(() => linkGlossaryTerms(parts.sections, parts.glossary), [parts]);
  const es = language === 'es';

  return (
    <div className="min-w-0">
      {parts.intro && (
        <div className="lesson-sec"><div className="lesson-sec-body prose-emunah"><ReactMarkdown>{parts.intro}</ReactMarkdown></div></div>
      )}
      {parts.sections.map((section, index) => (
        <ArticleSection
          key={`${idPrefix}-${index}`}
          id={`${idPrefix}-s${index + 1}`}
          index={index}
          total={total}
          heading={section.heading}
          body={bodies[index]}
          glossary={parts.glossary}
          visual={visuals[index]}
          image={images.length ? images[Math.floor((index * images.length) / total)] : undefined}
          language={language}
          onJump={(k) => scrollToSection(`${idPrefix}-s${k + 1}`)}
        />
      ))}
      {parts.reflection && (
        <div className="takehome">
          <div className="th-label">{es ? 'Reflexión' : 'Reflection'}</div>
          <div className="prose-emunah lesson-reflection"><ReactMarkdown>{parts.reflection}</ReactMarkdown></div>
        </div>
      )}
      <LessonGlossary entries={parts.glossary} language={language} />
    </div>
  );
}