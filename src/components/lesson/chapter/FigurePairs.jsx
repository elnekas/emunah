import React from 'react';
import { BookOpen, HeartHandshake, House, Scale, Sparkles } from 'lucide-react';
import { stepClass } from '@/components/lesson/chapter/figureState';

const PILLAR_ICONS = [Sparkles, HeartHandshake, House, BookOpen, Scale];

function PillarMap({ figure, state, onPick }) {
  return <div className="figure-pillar-map">
    <div className="figure-pillar-map-head"><span>{figure.columns[0]}</span><span>{figure.columns[1]}</span></div>
    {figure.steps.map((step, i) => {
      const Icon = PILLAR_ICONS[i];
      return <button type="button" key={i} className={'figure-pillar-row ' + stepClass(state(i))} onClick={() => onPick(step.p)}>
        <span className="figure-pillar-axis"><Icon size={19} aria-hidden="true" /><strong>{step.primary}</strong></span>
        <span className="figure-pillar-pair">{step.secondary}</span>
      </button>;
    })}
  </div>;
}

// Analogy (image ≈ meaning) and contrast (left | right), read row by row.
export default function FigurePairs({ figure, state, onPick }) {
  const analogy = figure.kind === 'analogy';
  if (analogy && figure.steps.length === 5 && /^(five pillars|cinco pilares) of dignity|^cinco pilares de la dignidad/i.test(figure.title)) {
    return <PillarMap figure={figure} state={state} onPick={onPick} />;
  }
  return (
    <div className={`figure-pairs ${analogy ? '' : 'is-contrast'}`}>
      <div className="figure-pairs-head">
        <span>{figure.columns[0]}</span>
        <span aria-hidden="true" />
        <span>{figure.columns[1]}</span>
      </div>
      {figure.steps.map((step, i) => (
        <button key={i} type="button" onClick={() => onPick(step.p)} className={`figure-pair ${stepClass(state(i))}`}>
          <span className={`figure-cell ${analogy ? 'is-image' : ''}`}><b className="figure-cell-label">{figure.columns[0]}</b>{step.primary}</span>
          <span className="figure-glyph" aria-hidden="true">{analogy ? '≈' : ''}</span>
          <span className="figure-cell"><b className="figure-cell-label">{figure.columns[1]}</b>{step.secondary}</span>
        </button>
      ))}
    </div>
  );
}