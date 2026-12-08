import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Image } from '@/components/ui/image';
import Diagram from '@/components/lesson/Diagram';

export default function LessonWatchScene({ scene, index, total, language }) {
  const es = language === 'es';
  const fig = scene.figure;
  const paired = (fig?.kind === 'analogy' || fig?.kind === 'contrast') && fig?.columns?.length === 2;
  const steps = fig?.kind === 'levels' ? [...fig.steps].reverse() : fig?.steps;
  return (
    <article className="lesson-watch-scene" key={index} lang={language}>
      <header className="lesson-watch-scenehead">
        <p className="lesson-watch-eyebrow">{es ? 'Sección' : 'Section'} {String(index + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {String(total).padStart(2, '0')}</p>
        <h3>{scene.heading}</h3>
      </header>
      {scene.image?.url && <figure className="lesson-watch-art">
        <Image className="lesson-watch-image" src={scene.image.url} alt={scene.image.alt || scene.image.caption || ''} fittingType="fit" />
        {scene.image.caption && <figcaption>{scene.image.caption}</figcaption>}
      </figure>}
      {fig && <figure className="lesson-watch-diagram">
        <figcaption><strong>{fig.title}</strong>{fig.caption && <span>{fig.caption}</span>}</figcaption>
        {fig.center && <p className="lesson-watch-diagramcenter">{fig.center}</p>}
        {paired ? <table className="lesson-watch-table">
          <thead><tr>{fig.columns.map((label, i) => <th key={i} scope="col">{label}</th>)}</tr></thead>
          <tbody>{steps.map((step, i) => <tr key={i}><td>{step.primary}</td><td>{step.secondary}</td></tr>)}</tbody>
        </table> : <ol data-kind={fig.kind} data-arrangement={fig.arrangement}>{steps.map((step, i) => <li key={i}>
          <span className="lesson-watch-stepno" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
          <div><b>{step.primary}</b>{step.secondary && <span>{step.secondary}</span>}
            {i < steps.length - 1 && (fig.kind === 'chain' || fig.kind === 'stages') && <small className="lesson-watch-connector">{step.connector || '↓'}</small>}</div>
        </li>)}</ol>}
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
