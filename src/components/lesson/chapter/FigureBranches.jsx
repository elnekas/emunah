import React from 'react';
import { ArrowDown } from 'lucide-react';
import { stepClass } from '@/components/lesson/chapter/figureState';

// One fixed situation, two or three pathways, each with the outcome the text attaches to it.
export default function FigureBranches({ figure, state, onPick }) {
  return (
    <div>
      <div className="figure-center">{figure.center}</div>
      <div className="figure-fork" style={{ '--n': figure.steps.length }}>
        {figure.steps.map((step, i) => (
          <button key={i} type="button" onClick={() => onPick(step.p)} className={`figure-branch ${stepClass(state(i))}`}>
            <span className="figure-branch-if">{step.primary}</span>
            {step.secondary && <ArrowDown className="figure-branch-arrow h-4 w-4" aria-hidden="true" />}
            <span className="figure-branch-then">{step.secondary}</span>
          </button>
        ))}
      </div>
    </div>
  );
}