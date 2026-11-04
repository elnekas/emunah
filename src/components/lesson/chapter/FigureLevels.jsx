import React from 'react';
import { stepClass } from '@/components/lesson/chapter/figureState';

// Layers that sit within one another (nest, innermost first) or rest upon one another (stack, base first).
export default function FigureLevels({ figure, state, onPick }) {
  const items = figure.steps.map((step, i) => ({ step, i }));
  const label = ({ step, i }) => (
    <span className="flex gap-2">
      <b className="figure-num">{i + 1}</b>
      <span className="min-w-0">
        <span className="figure-node-main">{step.primary}</span>
        {step.secondary && <span className="figure-node-sub">{step.secondary}</span>}
      </span>
    </span>
  );
  const pick = (p) => (e) => { e.stopPropagation(); onPick(p); };
  const nest = (list) => {
    if (!list.length) return null;
    const [outer, ...inner] = list;
    return (
      <div role="button" tabIndex={0} onClick={pick(outer.step.p)} onKeyDown={(e) => e.key === 'Enter' && pick(outer.step.p)(e)} className={`figure-level ${stepClass(state(outer.i))}`}>
        {label(outer)}
        {nest(inner)}
      </div>
    );
  };
  return (
    <div>
      {figure.center && <div className="figure-center">{figure.center}</div>}
      {figure.arrangement === 'nest' ? nest([...items].reverse()) : (
        <div className="flex flex-col gap-1.5">
          {[...items].reverse().map((item) => (
            <button key={item.i} type="button" onClick={() => onPick(item.step.p)} style={{ marginInline: `${item.i * 4}%` }} className={`figure-node ${stepClass(state(item.i))}`}>
              {label(item)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}