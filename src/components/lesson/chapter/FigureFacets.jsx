import React from 'react';
import { stepClass } from '@/components/lesson/chapter/figureState';

// One reality, seen from several angles that are not separate parts.
export default function FigureFacets({ figure, state, onPick }) {
  return (
    <div>
      <div className="figure-center">{figure.center}</div>
      <div className="figure-facets">
        {figure.steps.map((step, i) => (
          <button key={i} type="button" onClick={() => onPick(step.p)} className={`figure-facet ${stepClass(state(i))}`}>
            <span className="figure-geometry-dot" aria-hidden="true" />
            <span className="min-w-0">
              <span className="figure-node-main">{step.primary}</span>
              {step.secondary && <span className="figure-node-sub">{step.secondary}</span>}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}