import React from 'react';
import { stepClass } from '@/components/lesson/chapter/figureState';

// Layers that sit within one another (nest, innermost first) or rest upon one another (stack, base first).
export default function FigureLevels({ figure, state, onPick }) {
  const items = figure.steps.map((step, i) => ({ step, i }));
  const label = ({ step, i }) => (
    <span className="figure-level-inner">
      <b className="figure-num" aria-hidden="true">{i + 1}</b>
      <span className="min-w-0">
        <span className="figure-node-main">{step.primary}</span>
        {step.secondary && <span className="figure-node-sub">{step.secondary}</span>}
      </span>
    </span>
  );
  const nest = (list) => {
    if (!list.length) return null;
    const [outer, ...inner] = list;
    return (
      <div className="figure-nest">
        <button type="button" onClick={() => onPick(outer.step.p)} className={`figure-node ${stepClass(state(outer.i))}`}>{label(outer)}</button>
        {nest(inner)}
      </div>
    );
  };
  return (
    <div>
      {figure.center && <div className="figure-center">{figure.center}</div>}
      {figure.arrangement === 'nest' ? nest([...items].reverse()) : (
        <div className="figure-level-stack">
          {[...items].reverse().map((item) => (
            <button key={item.i} type="button" style={{ '--terrace': item.i }} onClick={() => onPick(item.step.p)} className={`figure-node ${stepClass(state(item.i))}`}>
              {label(item)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}