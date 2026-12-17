import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Link } from 'react-router-dom';
import useStudyLink from '@/hooks/useStudyLink';
import { readingExampleForSection } from '@/data/lesson-reading-examples';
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
  const studyLink = useStudyLink();
  const figureLabel = (i) => `${es ? 'Figura' : 'Figure'} ${lessonNumber ? `${lessonNumber}.` : ''}${i + 1}`;

  return (
    <div className="min-w-0">
      {parts.intro && (
        <div className="lesson-sec"><div className="lesson-sec-body prose-emunah"><ReactMarkdown>{parts.intro}</ReactMarkdown></div></div>
      )}
      {parts.sections.map((section, index) => {
        const explanatory = lessonExplanatoryVisual(lessonKey,index+1,language,section.heading);
        const example = readingExampleForSection(lessonKey,index+1,language,section.heading);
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
        {example && (
          <details className="mx-auto my-5 max-w-3xl rounded-xl border border-border px-4 py-3 text-sm sm:px-5">
            <summary className="w-fit cursor-pointer rounded-sm font-medium focus-visible:outline focus-visible:outline-offset-4">{example.title}</summary>
            <p className="mt-3 text-xs text-muted-foreground">{example.note}</p>
            <p className="mt-2 leading-relaxed">{example.text}</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              {example.links.map(link => (
                <li key={link.beat}><Link className="underline underline-offset-4" to={studyLink(link.href)}>{link.title}</Link></li>
              ))}
            </ul>
          </details>
        )}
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
