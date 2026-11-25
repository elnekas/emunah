import React from 'react';
import ReactMarkdown from 'react-markdown';
import Diagram from '@/components/lesson/Diagram';
import { Image } from '@/components/ui/image';
import { getStructuredSections } from '@/lib/lesson-content';
import SectionAudio from '@/components/lesson/SectionAudio';

export default function StructuredSections({ value, language, clipFor }) {
  const sections = getStructuredSections(value);

  return sections.map((section, index) => {
    const heading = language === 'es'
      ? section.heading_es || section.heading || section.title_es
      : section.heading_en || section.heading || section.title_en;
    const clip = clipFor(index + 1, heading);
    const markdown = language === 'es'
      ? section.body_markdown_es || section.body_es || section.body_markdown || section.body
      : section.body_markdown_en || section.body_en || section.body_markdown || section.body;

    return (
      <section key={section.id || index} className="section">
        <div className="section-header">
          <div className="section-num">{index + 1}</div>
          <h2 className="section-title">{heading}</h2>
        </div>
        {clip && <SectionAudio key={clip.clip_url} clip={clip} />}
        <div className="section-body prose-emunah">
          {section.illustration_url && <Image className="mb-4 aspect-[4/3] w-full rounded-lg overflow-hidden" src={section.illustration_url} alt="" loading="lazy" />}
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