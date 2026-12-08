import React from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Image } from '@/components/ui/image';

const t = (language, en, es) => language === 'es' ? es : en;

function SceneDiagram({ figure, highlight }) {
  const pair = ['analogy', 'contrast'].includes(figure.kind) && figure.columns?.length === 2;
  const steps = figure.kind === 'levels' ? [...figure.steps].reverse() : figure.steps;
  const flow = ['chain', 'stages'].includes(figure.kind);
  if (pair) return <div className="explainer-comparison">
    {figure.columns.map((column, i) => <div key={i} className="explainer-diagram-column">
      <strong>{column}</strong>
      {steps.map((step, j) => <p key={j}>{i === 0 ? step.primary : step.secondary}</p>)}
    </div>)}
  </div>;
  return <div className="explainer-diagram" data-flow={flow} data-count={steps.length}>
    {steps.map((step, i) => <div className="explainer-diagram-unit" key={i}>
      <div className="explainer-node" data-highlight={i === highlight} data-dim={highlight != null && i !== highlight} style={{ '--beat': i }}>
        <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><strong>{step.primary}</strong>
      </div>
      {flow && i + 1 !== steps.length && <span className="explainer-arrow" aria-hidden="true">→</span>}
    </div>)}
  </div>;
}

function Motif({ variant }) {
  return <svg className="explainer-motif" data-variant={variant || 'ripple'} aria-hidden="true" viewBox="0 0 340 270" fill="none">
    <ellipse cx="170" cy="135" rx="130" ry="65" transform="rotate(-24 170 135)" />
    <ellipse cx="170" cy="135" rx="130" ry="65" transform="rotate(24 170 135)" />
    <circle cx="170" cy="135" r="100" />
    <circle cx="170" cy="135" r="71" />
    <circle cx="170" cy="135" r="43" />
    <circle cx="170" cy="135" r="9" className="explainer-core" />
    <circle cx="280" cy="89" r="4" className="explainer-core" />
    <circle cx="75" cy="193" r="5" className="explainer-core" />
  </svg>;
}

export default function LessonWatchScene({ scene, cue, title, index, total, language }) {
  const reduce = useReducedMotion();
  const fig = cue?.labels
    ? { kind: cue.flow ? 'chain' : 'group', steps: cue.labels.map(primary => ({ primary })) }
    : scene.figure;
  const kind = cue?.view || (scene.image?.url && fig ? 'both' : scene.image?.url ? 'art' : fig ? 'diagram' : 'idea');
  const showFigure = (kind === 'diagram' || kind === 'both') && fig?.steps?.length;
  const showArt = (kind === 'art' || kind === 'both') && scene.image?.url;
  const words = cue?.text || scene.heading || title;
  const transform = reduce ? {} : { y: 9, scale: .995 };
  return <div className="explainer-screen" lang={language}>
    <div className="explainer-screen-top">
      <span><Sparkles size={13} aria-hidden="true" /> {t(language, 'EMUNAH · VISUAL LESSON', 'EMUNAH · LECCIÓN VISUAL')}</span>
      <span>{String(index + 1).padStart(2, '0')} <span aria-hidden="true">/</span> {String(total).padStart(2, '0')}</span>
    </div>
    <AnimatePresence initial={false}>
      <motion.article key={index + ':' + (cue?.at ?? 0)} className="explainer-frame" data-view={showFigure && showArt ? 'both' : showFigure ? 'diagram' : showArt ? 'art' : 'idea'}
        initial={{ opacity: 0, ...transform }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : .48, ease: [.2,.7,.25,1] }}>
        <div className="explainer-title">
          {cue?.tag && <span className="explainer-kicker">{cue.tag}</span>}
          <h3>{words}</h3>
        </div>
        {showFigure && <SceneDiagram figure={fig} highlight={cue?.highlight} />}
        {showArt && <figure className="explainer-art"><Image src={scene.image.url} alt={scene.image.alt || scene.image.caption || ''} fittingType="fit" /></figure>}
        {!showFigure && !showArt && <Motif variant={cue?.variant} />}
        {cue?.note && <p className="explainer-note">{cue.note}</p>}
      </motion.article>
    </AnimatePresence>
  </div>;
}
