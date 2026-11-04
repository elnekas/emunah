import React from 'react';
import ReactMarkdown from 'react-markdown';
import GlossaryTerm from '@/components/lesson/GlossaryTerm';

export default function ArticleSection({ id, index, heading, body, glossary = [] }) {
  const components = {
    a: ({ href, children }) => {
      const match = /^#g-(\d+)$/.exec(href || '');
      if (match && glossary[match[1]]) return <GlossaryTerm entry={glossary[match[1]]}>{children}</GlossaryTerm>;
      return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
    },
  };

  return (
    <section id={id} className="lesson-sec">
      <header className="lesson-sec-head">
        <span className="lesson-sec-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h2 className="lesson-sec-title">{heading}</h2>
      </header>
      <div className="lesson-sec-body prose-emunah">
        <ReactMarkdown components={components}>{body}</ReactMarkdown>
      </div>
    </section>
  );
}