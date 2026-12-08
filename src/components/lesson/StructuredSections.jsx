import React from 'react';
import ReactMarkdown from 'react-markdown';
import Diagram from '@/components/lesson/Diagram';
import { Image } from '@/components/ui/image';
import { getStructuredSections, getStructuredHeading } from '@/lib/lesson-content';
import SectionAudio from '@/components/lesson/SectionAudio';
import OriginalExcerptLink from '@/components/lesson/OriginalExcerptLink';

export default function StructuredSections({ value, language, sectionClips }) {
  const sections = getStructuredSections(value);

  return sections.map((section, index) => {
    const heading = getStructuredHeading(section, language);
    const clip = sectionClips[index];
    const markdown = language === 'es'
      ? section.body_markdown_es || section.body_es || section.body_markdown || section.body
      : section.body_markdown_en || section.body_en || section.body_markdown || section.body;

    return (
      <section key={section.id || index} className="section">
        <div className="section-header">
          <div className="section-num">{index + 1}</div>
          <h2 className="section-title">{heading}</h2>
        </div>
        {clip && <><SectionAudio key={clip.clip_url} clip={clip} /><OriginalExcerptLink clip={clip} heading={heading} language={language} /></>}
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