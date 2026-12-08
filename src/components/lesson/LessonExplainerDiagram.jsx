import React from 'react';
import { ArrowDown, BookOpen, Fingerprint, Heart, House, Layers3, Scale, Sparkles } from 'lucide-react';
import './lesson-explainer-diagram.css';

const pillarIcons = [Sparkles, Heart, House, BookOpen, Scale];
const plain = value => typeof value === 'string' ? value.trim() : '';
const isPillars = figure => figure.steps?.length === 5 && (
  /pillar|pilar/i.test(figure.title || '') ||
  (figure.steps.some(step => /existence|existencia/i.test(plain(step.primary))) &&
    figure.steps.some(step => /dignity|dignidad|relationship|relaciones/i.test(plain(step.primary))))
);
function activeIndex(highlight, steps) {
  if (typeof highlight === 'string' && highlight.trim()) {
    if (/^\d+$/.test(highlight.trim())) highlight = Number(highlight);
    else return steps.findIndex(step => plain(step.primary).toLowerCase() === highlight.toLowerCase().trim());
  }
  return Number.isInteger(highlight) && highlight >= 0 && highlight < steps.length ? highlight : -1;
}

function Pillars({ figure, steps, active }) {
  const current = steps[active];
  const labels = steps.some(step => /existencia/i.test(plain(step.primary)))
    ? ['Existir', 'Vínculos', 'Lugar', 'Verdad', 'Mérito']
    : ['Being', 'Bonds', 'Place', 'Truth', 'Merit'];
  return <div className="leed-pillars">
    <div className="leed-pediment" aria-hidden="true"><svg viewBox="0 0 336 56" preserveAspectRatio="none">
      <path d="M4 53 L168 5 L332 53 Z M25 46 L168 12 L311 46" fill="none" vectorEffect="non-scaling-stroke" />
      <circle cx="168" cy="27" r="3" />
    </svg></div>
    <ol className="leed-portico">
      {steps.map((step, index) => {
        const Icon = pillarIcons[index];
        return <li key={index} data-state={active === index ? 'active' : active >= 0 ? 'quiet' : 'rest'}>
          <div className="leed-shaft"><Icon size={23} strokeWidth={1.6} aria-hidden="true" /></div>
          <strong aria-hidden="true">{labels[index]}</strong>
          <span className="sr-only">{step.primary}{step.secondary ? ': ' + step.secondary : ''}</span>
        </li>;
      })}
    </ol>
    {current?.secondary && <div className="leed-inscription" key={active}><strong>{current.primary}</strong><span>{current.secondary}</span></div>}
    {!current && figure.caption && <div className="leed-inscription">{figure.caption}</div>}
  </div>;
}

function Relation({ figure, steps, active }) {
  return <div className="leed-relation">
    {(figure.columns?.length === 2) && <div className="leed-relation-head" aria-hidden="true"><span>{figure.columns[0]}</span><span>{figure.columns[1]}</span></div>}
    <ul>{steps.map((step, i) => <li key={i} data-state={active === i ? 'active' : active >= 0 ? 'quiet' : 'rest'}>
      <strong><span className="sr-only">{figure.columns?.[0]}: </span>{step.primary}</strong>
      <span className="leed-relation-mark" aria-hidden="true">{figure.kind === 'contrast' ? '↔' : '≈'}</span>
      <strong><span className="sr-only">{figure.columns?.[1]}: </span>{step.secondary}</strong>
    </li>)}</ul>
  </div>;
}

function Nodes({ figure, steps, active }) {
  const flow = ['chain','stages','process'].includes(figure.kind);
  const levels = figure.kind === 'levels';
  const topic = figure.center || '';
  const shown = steps.map((step, original) => ({step, original}));
  if (levels) shown.reverse();
  return <div className="leed-nodes" data-grammar={flow ? 'flow' : levels ? 'levels' : topic ? 'facets' : 'collection'}>
    {topic && !flow && <div className="leed-hub"><Fingerprint aria-hidden="true" size={19} />{topic}</div>}
    <ol>{shown.map(({step, original}, i) => <li key={original} data-state={active === original ? 'active' : active >= 0 ? 'quiet' : 'rest'}>
      <div className="leed-node" style={{ '--inset': levels ? Math.max(0, (shown.length - i - 1) * 4) + '%' : '0%' }}>
        <span className="leed-glyph" aria-hidden="true">{levels ? <Layers3 size={17} /> : flow ? String(i + 1).padStart(2, '0') : <Sparkles size={16} />}</span>
        <span><strong>{step.primary}</strong>{step.secondary && (steps.length <= 3 || active === original) && <small>{step.secondary}</small>}</span>
      </div>
      {flow && i + 1 < shown.length && <div className="leed-arrow"><ArrowDown size={16} aria-hidden="true" />{step.connector && <span>{step.connector}</span>}</div>}
    </li>)}</ol>
  </div>;
}

export default function LessonExplainerDiagram({ figure, highlight }) {
  const steps = (Array.isArray(figure?.steps) ? figure.steps : []).filter(step => plain(step?.primary));
  if (!steps.length) return null;
  const active = activeIndex(highlight, steps);
  const pair = ['analogy', 'contrast'].includes(figure.kind) && steps.every(step => plain(step.secondary));
  const pillars = isPillars({ ...figure, steps });
  return <figure className="leed-diagram" data-grammar={pillars ? 'pillars' : pair ? 'relation' : 'nodes'}>
    {figure.title && <figcaption className="leed-title">{figure.title}</figcaption>}
    {pillars ? <Pillars figure={figure} steps={steps} active={active} /> :
      pair ? <Relation figure={figure} steps={steps} active={active} /> : <Nodes figure={figure} steps={steps} active={active} />}
  </figure>;
}
