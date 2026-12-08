import React from 'react';
import { stepClass } from '@/components/lesson/chapter/figureState';

// Analogy (image ≈ meaning) and contrast (left | right), read row by row.
export default function FigurePairs({ figure, state, onPick }) {
  const analogy = figure.kind === 'analogy';
  return (
    <div className={`figure-pairs ${analogy ? '' : 'is-contrast'}`}>
      <div className="figure-pairs-head">
        <span>{figure.columns[0]}</span>
        <span aria-hidden="true" />
        <span>{figure.columns[1]}</span>
      </div>
      {figure.steps.map((step, i) => (
        <button key={i} type="button" onClick={() => onPick(step.p)} className={`figure-pair ${stepClass(state(i))}`}>
          <span className={`figure-cell ${analogy ? 'is-image' : ''}`}><b className="figure-cell-label">{figure.columns[0]}</b><b className="figure-num" aria-hidden="true">{i + 1}</b>{step.primary}</span>
          <span className="figure-glyph" aria-hidden="true">{analogy ? '≈' : ''}</span>
          <span className="figure-cell"><b className="figure-cell-label">{figure.columns[1]}</b>{step.secondary}</span>
        </button>
      ))}
    </div>
  );
}