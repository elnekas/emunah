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
            <span className="figure-branch-if"><b className="figure-num">{i + 1}</b>{step.primary}</span>
            <ArrowDown className="mx-auto my-1.5 h-3 w-3 text-ig-tx3" aria-hidden="true" />
            <span className="figure-branch-then">{step.secondary}</span>
          </button>
        ))}
      </div>
    </div>
  );
}