import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Image } from '@/components/ui/image';
import Diagram from '@/components/lesson/Diagram';

export default function LessonWatchScene({ scene, index, language }) {
  const es = language === 'es';
  const fig = scene.figure;
  return (
    <article className="lesson-watch-scene" key={index} lang={language}>
      <h3>{scene.heading}</h3>
      {scene.image?.url && <figure className="lesson-watch-art">
        <Image className="lesson-watch-image" src={scene.image.url} alt={scene.image.alt || scene.image.caption || ''} fittingType="fit" />
        {scene.image.caption && <figcaption>{scene.image.caption}</figcaption>}
      </figure>}
      {fig && <figure className="lesson-watch-diagram">
        <figcaption><strong>{fig.title}</strong>{fig.caption && <span>{fig.caption}</span>}</figcaption>
        {Array.isArray(fig.columns) && <div className="lesson-watch-pairhead">{fig.columns.map((label, i) => <b key={i}>{label}</b>)}</div>}
        {fig.center && <p className="lesson-watch-diagramcenter">{fig.center}</p>}
        <ol data-kind={fig.kind}>{fig.steps.map((step, i) => <li key={i}>
          <span className="lesson-watch-stepno" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <div><b>{step.primary}</b>{step.secondary && <span>{step.secondary}</span>}</div>
        </li>)}</ol>
        {fig.takeaway && <p className="lesson-watch-takeaway">{fig.takeaway}</p>}
      </figure>}
      {scene.diagram && !fig && <Diagram diagramJson={scene.diagram.diagram_json} diagramUrl={scene.diagram.diagram_url} caption={scene.diagram.diagram_caption} />}
      {scene.body && <details className="lesson-watch-reading" open={!scene.clip ? true : undefined}>
        <summary>{es ? 'Leer el texto de la sección' : 'Read section text'}</summary>
        <p className="lesson-watch-textnote">{es ? 'Texto de la lección, no subtítulos sincronizados.' : 'Lesson text, not synchronized captions.'}</p>
        <div className="prose-emunah"><ReactMarkdown>{scene.body}</ReactMarkdown></div>
      </details>}
    </article>
  );
}
