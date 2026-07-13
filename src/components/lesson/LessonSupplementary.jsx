import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function LessonSupplementary({ pullQuote, takeHome, tieIn, glossary, showPullQuote }) {
  return (
    <>
      {pullQuote && showPullQuote && <div className="th-quote">{pullQuote}</div>}
      {takeHome && (
        <div className="takehome">
          <div className="th-label">✦ Take Home</div>
          <ReactMarkdown className="prose-emunah">{takeHome}</ReactMarkdown>
        </div>
      )}
      {tieIn && (
        <div className="course-tie">
          <div className="th-label">→ How this moves the course along</div>
          <ReactMarkdown className="prose-emunah">{tieIn}</ReactMarkdown>
        </div>
      )}
      {glossary && !Array.isArray(glossary) && Object.keys(glossary).length > 0 && (
        <section className="section mt-5">
          <div className="section-header"><h2 className="section-title">Glossary</h2></div>
          <div className="section-body">
            {Object.entries(glossary).map(([term, definition]) => (
              <div key={term} className="gloss-item">
                <span className="gloss-term">{term}</span>
                <span className="gloss-def">{definition}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}