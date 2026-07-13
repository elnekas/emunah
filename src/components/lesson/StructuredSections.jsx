import React from 'react';
import ReactMarkdown from 'react-markdown';
import Diagram from '@/components/lesson/Diagram';
import { getStructuredSections } from '@/lib/lesson-content';

export default function StructuredSections({ value, language }) {
  const sections = getStructuredSections(value);

  return sections.map((section, index) => {
    const heading = language === 'es'
      ? section.heading_es || section.heading || section.title_es
      : section.heading || section.title_en;
    const markdown = section.body_markdown || section.body || section.body_en;

    return (
      <section key={section.id || index} className="section">
        <div className="section-header">
          <div className="section-num">{index + 1}</div>
          <h2 className="section-title">{heading}</h2>
        </div>
        <div className="section-body prose-emunah">
          {section.illustration_url && <img className="mb-4 w-full rounded-lg" src={section.illustration_url} alt="" loading="lazy" />}
          {markdown ? <ReactMarkdown>{markdown}</ReactMarkdown> : null}
          {(section.diagram_json || section.diagram_url) && (
            <Diagram diagramJson={section.diagram_json} diagramUrl={section.diagram_url} caption={section.diagram_caption} />
          )}
          {section.pull_quote && <div className="th-quote">{section.pull_quote}</div>}
        </div>
      </section>
    );
  });
}