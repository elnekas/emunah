import React, { useState } from 'react';
import { ArrowDown, BookOpen, ChevronLeft, ChevronRight, Fingerprint, Heart, House, Layers3, Scale, Sparkles } from 'lucide-react';
import { diagramCameraPlan } from '@/lib/lesson-camera';
import LessonDiagramCamera from '@/components/lesson/LessonDiagramCamera';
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

const stateAt = (position, stage) => position > stage ? 'future' : position === stage ? 'active' : 'quiet';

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
        return <li key={index} aria-hidden={index > active || undefined} data-state={stateAt(index, active)}>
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
    <ul>{steps.map((step, i) => <li key={i} aria-hidden={i > active || undefined} data-state={stateAt(i, active)}>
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
    <ol>{shown.map(({step, original}, i) => <li key={original} aria-hidden={i > active || undefined} data-state={stateAt(i, active)}>
      <div className="leed-node" style={{ '--inset': levels ? Math.max(0, (shown.length - i - 1) * 4) + '%' : '0%' }}>
        <span className="leed-glyph" aria-hidden="true">{levels ? <Layers3 size={17} /> : flow ? String(i + 1).padStart(2, '0') : <Sparkles size={16} />}</span>
        <span><strong>{step.primary}</strong>{step.secondary && (steps.length <= 3 || i === active) && <small>{step.secondary}</small>}</span>
      </div>
      {flow && i + 1 < shown.length && <div className="leed-arrow" data-pending={i + 1 > active} aria-hidden={i + 1 > active || undefined}><ArrowDown size={16} aria-hidden="true" />{step.connector && <span>{step.connector}</span>}</div>}
    </li>)}</ol>
  </div>;
}

export default function LessonExplainerDiagram({ figure, highlight, progress, language }) {
  const [manualStep, setManualStep] = useState(0);
  const steps = (Array.isArray(figure?.steps) ? figure.steps : []).filter(step => plain(step?.primary));
  if (!steps.length) return null;
  const explicit = activeIndex(highlight, steps);
  const manual = explicit < 0 && !Number.isFinite(progress);
  const active = explicit >= 0
    ? (figure.kind === 'levels' ? steps.length - 1 - explicit : explicit)
    : Math.min(steps.length - 1, manual ? manualStep : Math.max(0, Math.floor(progress * steps.length)));
  const es = language === 'es';
  const pair = ['analogy', 'contrast'].includes(figure.kind) && steps.every(step => plain(step.secondary));
  const pillars = isPillars({ ...figure, steps });
  const subject = figure.kind === 'levels' ? steps.at(-1-active) : steps[active];
  const camera = diagramCameraPlan({ kind: pillars ? 'pillars' : figure.kind, arrangement: figure.arrangement,
    stage: active, total: steps.length, progress, manual, hasDetail: Boolean(subject?.secondary) });
  return <figure className="leed-diagram" data-shown={active+1} data-grammar={pillars ? 'pillars' : pair ? 'relation' : 'nodes'}>
    {figure.title && <figcaption className="leed-title">{figure.title}</figcaption>}
    <LessonDiagramCamera plan={camera} active={active}>
      {pillars ? <Pillars figure={figure} steps={steps} active={active} /> :
        pair ? <Relation figure={figure} steps={steps} active={active} /> : <Nodes figure={figure} steps={steps} active={active} />}
    </LessonDiagramCamera>
    {manual && steps.length > 1 && <div className="leed-step-controls" role="group" aria-label={es ? 'Pasos del diagrama' : 'Diagram steps'}>
      <button type="button" disabled={active === 0} aria-label={es ? 'Paso anterior' : 'Previous diagram step'}
        onClick={() => setManualStep(active - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
      <output aria-live="polite">{es ? 'Paso' : 'Step'} {active+1} / {steps.length}</output>
      <button type="button" disabled={active === steps.length - 1} aria-label={es ? 'Paso siguiente' : 'Next diagram step'}
        onClick={() => setManualStep(active + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
    </div>}
  </figure>;
}
