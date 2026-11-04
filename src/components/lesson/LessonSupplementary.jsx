import React from 'react';
import ReactMarkdown from 'react-markdown';
import LessonGlossary from '@/components/lesson/LessonGlossary';

export default function LessonSupplementary({ pullQuote, takeHome, tieIn, glossary, showPullQuote, language = 'en' }) {
  const entries = Array.isArray(glossary) ? glossary : Array.isArray(glossary?.entries) ? glossary.entries : Object.entries(glossary || {}).map(([term, definition]) => typeof definition === 'object' ? { term, ...definition } : { term, definition });
  const glossaryEntries = entries.filter(entry => entry && typeof entry.term === 'string' && typeof entry.definition === 'string');

  return (
    <>
      {pullQuote && showPullQuote && <div className="th-quote">{pullQuote}</div>}
      {takeHome && (
        <div className="takehome">
          <div className="th-label">{language === 'es' ? 'Para recordar' : 'Take Home'}</div>
          <ReactMarkdown className="prose-emunah">{takeHome}</ReactMarkdown>
        </div>
      )}
      {tieIn && (
        <div className="course-tie">
          <div className="th-label">{language === 'es' ? 'Conexión con el curso' : 'How this moves the course along'}</div>
          <ReactMarkdown className="prose-emunah">{tieIn}</ReactMarkdown>
        </div>
      )}
      <LessonGlossary entries={glossaryEntries} language={language} />
    </>
  );
}