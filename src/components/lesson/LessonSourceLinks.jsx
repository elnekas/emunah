import React from 'react';
import { Link } from 'react-router-dom';
import useStudyLink from '@/hooks/useStudyLink';
import { classMeta, libraryPath, sourcesForLesson } from '@/data/source-library';
import { sourceTitle } from '@/data/source-titles';

export default function LessonSourceLinks({ lessonKey, language }) {
  const keys = sourcesForLesson(lessonKey);
  if (!keys.length) return null;
  const es = language === 'es';
  const studyLink = useStudyLink();
  return (
    <details className="mt-6 border-t border-border pt-3 pb-2 text-sm text-muted-foreground">
      <summary className="w-fit cursor-pointer rounded-sm font-medium focus-visible:outline focus-visible:outline-offset-4">
        {es ? 'Clases relacionadas' : 'Related class recordings'} ({keys.length})
      </summary>
      <ul className="mt-3 space-y-2 pl-4">
        {keys.slice(0, 3).map(key => {
          const source = classMeta(key);
          return (
            <li key={key}>
              <Link className="underline underline-offset-2" to={studyLink(libraryPath({ lesson: lessonKey, source: key }))}>
                {sourceTitle(key, language)}
              </Link>
              {source && <span className="ml-2 text-xs">{source.lang === 'es' ? 'Español' : 'English'}</span>}
            </li>
          );
        })}
      </ul>
      <Link className="ml-4 mt-3 inline-block text-xs underline underline-offset-2" to={studyLink(libraryPath({ lesson: lessonKey }))}>
        {es ? 'Ver en la biblioteca de fuentes' : 'View in the Source Library'}
      </Link>
    </details>
  );
}
