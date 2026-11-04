import React from 'react';
import ReactMarkdown from 'react-markdown';
import { scrollToSection } from '@/lib/article-parts';

const inline = { p: ({ children }) => <>{children}</> };

export default function LessonOverview({ items, sections = [], words = 0, idPrefix, language }) {
  const es = language === 'es';
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (!list.length && !sections.length) return null;
  const minutes = Math.max(1, Math.round(words / 220));

  return (
    <section className="lesson-overview" aria-label={es ? 'Resumen' : 'Overview'}>
      <div className="lesson-overview-head">
        <p className="lesson-kicker">{es ? 'De un vistazo' : 'At a glance'}</p>
        <p className="lesson-overview-meta">{minutes} min · {sections.length} {es ? 'secciones' : 'sections'}</p>
      </div>
      {list.length > 0 && (
        <ul className="lesson-overview-list">
          {list.map((item, index) => (
            <li key={index}>
              <span className="lesson-overview-dot">{index + 1}</span>
              <span><ReactMarkdown components={inline}>{item}</ReactMarkdown></span>
            </li>
          ))}
        </ul>
      )}
      {sections.length > 0 && (
        <div className="lesson-overview-jumps">
          <p className="lesson-kicker w-full">{es ? 'En esta lección' : 'In this lesson'}</p>
          {sections.map((section, index) => (
            <button key={index} type="button" className="lesson-jump" onClick={() => scrollToSection(`${idPrefix}-s${index + 1}`)}>
              <span>{String(index + 1).padStart(2, '0')}</span>{section.heading}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}