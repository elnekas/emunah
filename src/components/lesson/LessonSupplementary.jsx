import React from 'react';
import ReactMarkdown from 'react-markdown';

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
      {glossaryEntries.length > 0 && (
        <section className="section mt-5">
          <div className="section-header"><h2 className="section-title">{language === 'es' ? 'Glosario' : 'Glossary'}</h2></div>
          <div className="section-body">
            {glossaryEntries.map((entry) => (
              <div key={entry.term} className="gloss-item">
                <span className="gloss-term">{entry.term}</span>
                <span className="gloss-def">{entry.definition}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}