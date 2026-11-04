import React from 'react';

export default function LessonGlossary({ entries = [], language = 'en' }) {
  if (!entries.length) return null;
  return (
    <section className="lesson-sec">
      <header className="lesson-sec-head">
        <span className="lesson-sec-num" aria-hidden="true">✦</span>
        <h2 className="lesson-sec-title">{language === 'es' ? 'Glosario' : 'Glossary'}</h2>
      </header>
      <div className="lesson-glossary">
        {entries.map((entry) => (
          <div key={entry.term} className="lesson-gloss-card">
            <p className="font-heading text-lg font-semibold leading-tight text-ig-tx">{entry.term}</p>
            <p className="mt-1.5 text-sm leading-6 text-ig-tx2">{entry.definition}</p>
          </div>
        ))}
      </div>
    </section>
  );
}