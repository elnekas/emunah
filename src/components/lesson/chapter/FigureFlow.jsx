import React from 'react';
import { ArrowDown } from 'lucide-react';
import { stepClass } from '@/components/lesson/chapter/figureState';

// Chain (claims linked by the text's own connectors) and stages (an ordered process).
export default function FigureFlow({ figure, state, onPick }) {
  const last = figure.steps.length - 1;
  const chain = figure.kind === 'chain';
  return (
    <div className="figure-flow">
      {figure.steps.map((step, i) => (
        <React.Fragment key={i}>
          <button type="button" onClick={() => onPick(step.p)} className={`figure-node ${stepClass(state(i))} ${chain && i === last ? 'is-conclusion' : ''}`}>
            <b className="figure-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
            <span className="min-w-0">
              <span className="figure-node-main">{step.primary}</span>
              {step.secondary && <span className="figure-node-sub">{step.secondary}</span>}
            </span>
          </button>
          {i < last && (
            <div className={`figure-link ${state(i + 1).shown ? '' : 'is-ghost'}`}>
              {chain && step.connector ? <span>{step.connector}</span> : <ArrowDown className="h-3 w-3" aria-hidden="true" />}
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
}