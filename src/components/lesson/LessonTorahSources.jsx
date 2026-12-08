import React from 'react';
import { BookOpen, Headphones } from 'lucide-react';
import { Link } from 'react-router-dom';
import TorahCitationQuote from '@/components/lesson/TorahCitationQuote';
import { citationsForLesson, torahTime } from '@/lib/torah-citations';
import { sourceTitle } from '@/data/source-titles';
import { libraryPath } from '@/data/source-library';
import useStudyLink from '@/hooks/useStudyLink';
import './torah-citations.css';

export default function LessonTorahSources({ lessonKey, language }) {
  const nav = useStudyLink();
  const citations = citationsForLesson(lessonKey);
  const es = language === 'es';
  if (!citations.length) return null;
  return <details className="torah-sources" lang={es ? 'es' : 'en'}>
    <summary><BookOpen size={17} aria-hidden="true" /><span>{es ? 'Fuentes de Torá' : 'Torah sources'}</span><small>{citations.length}</small></summary>
    <div className="torah-sources-body">
      <p className="torah-sources-note">{es ? 'Textos primarios relacionados con esta lección. Las marcas de tiempo abren la discusión grabada.' : 'Primary texts for this lesson. Where available, the timestamps open the recorded discussion.'}</p>
      {citations.map(citation => <TorahCitationQuote key={citation.id} citation={citation} language={language} notes={citation.mentions.find(m => m.notes)?.notes}>
        {citation.mentions.length > 0 && <ul className="torah-citation-links">{citation.mentions.map(({sourceKey, at}, index) => <li key={sourceKey + ':' + at + ':' + index}>
          <Link to={nav(libraryPath({ source: sourceKey, time: at }))}>
            <Headphones size={14} aria-hidden="true" /><time>{torahTime(at)}</time><span>{sourceTitle(sourceKey, es ? 'es' : 'en')}</span>
          </Link>
        </li>)}</ul>}
      </TorahCitationQuote>)}
    </div>
  </details>;
}
