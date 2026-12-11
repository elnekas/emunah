import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import ArticleSection from '@/components/lesson/ArticleSection';
import LedgerAdditions from '@/components/lesson/LedgerAdditions';
import LessonGlossary from '@/components/lesson/LessonGlossary';
import { linkGlossaryTerms } from '@/lib/article-parts';

import { lessonExplanatoryVisual } from '@/data/explanatory-visuals';
import { importedLessonArt } from '@/data/imported-lesson-assets';

const key = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

export default function LessonArticle({ parts, language, idPrefix, chapters = [], lessonNumber, lessonKey, sectionClips }) {
  const bodies = useMemo(() => linkGlossaryTerms(parts.sections, parts.glossary), [parts]);
  const es = language === 'es';
  const figureLabel = (i) => `${es ? 'Figura' : 'Figure'} ${lessonNumber ? `${lessonNumber}.` : ''}${i + 1}`;

  return (
    <div className="min-w-0">
      {parts.intro && (
        <div className="lesson-sec"><div className="lesson-sec-body prose-emunah"><ReactMarkdown>{parts.intro}</ReactMarkdown></div></div>
      )}
      {parts.sections.map((section, index) => {
        const explanatory = lessonExplanatoryVisual(lessonKey,index+1,language,section.heading);
        return (
        <React.Fragment key={idPrefix+'-'+index}>
        <ArticleSection
          id={`${idPrefix}-s${index + 1}`}
          index={index}
          heading={section.heading}
          body={bodies[index]}
          glossary={parts.glossary}
          chapter={key(chapters[index]?.heading) === key(section.heading) ? chapters[index] : null}
          figureLabel={figureLabel(index)}
          explanatory={explanatory}
          importedArt={importedLessonArt(lessonKey,index+1,language,section.heading)}
          language={language}
          clip={sectionClips[index]}
        />
        <LedgerAdditions lessonKey={lessonKey} ordinal={index+1} language={language} shownExplanation={explanatory} />
        </React.Fragment>
        );
      })}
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
