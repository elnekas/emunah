import React, { forwardRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import GlossaryTerm from '@/components/lesson/GlossaryTerm';

// Chapter prose split into the same paragraphs the figure is anchored to; numbered markers tie them together.
const ChapterText = forwardRef(function ChapterText({ blocks, glossary = [], figure, after }, ref) {
  const components = useMemo(() => ({
    a: ({ href, children }) => {
      const match = /^#g-(\d+)$/.exec(href || '');
      if (match && glossary[match[1]]) return <GlossaryTerm entry={glossary[match[1]]}>{children}</GlossaryTerm>;
      return <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
    },
  }), [glossary]);
  const marks = {};
  (figure?.steps || []).forEach((step, i) => { (marks[step.p] = marks[step.p] || []).push(i + 1); });

  return (
    <div ref={ref} className="chapter-text lesson-sec-body prose-emunah">
      {blocks.map((block, i) => (
        <React.Fragment key={i}>
          <div data-beat="" className="chapter-block">
            {marks[i] && <span className="beat-marker" aria-hidden="true">{marks[i].join('·')}</span>}
            <ReactMarkdown components={components}>{block}</ReactMarkdown>
          </div>
          {i === 0 && after && <div className="my-8">{after}</div>}
        </React.Fragment>
      ))}
    </div>
  );
});

export default ChapterText;