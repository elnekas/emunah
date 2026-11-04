import React from 'react';
import FigurePairs from '@/components/lesson/chapter/FigurePairs';
import FigureFlow from '@/components/lesson/chapter/FigureFlow';
import FigureBranches from '@/components/lesson/chapter/FigureBranches';
import FigureFacets from '@/components/lesson/chapter/FigureFacets';
import FigureLevels from '@/components/lesson/chapter/FigureLevels';

const BODIES = { analogy: FigurePairs, contrast: FigurePairs, chain: FigureFlow, stages: FigureFlow, branches: FigureBranches, facets: FigureFacets, levels: FigureLevels };

// A source-anchored figure: with `reveal`, each part appears once the reader reaches its paragraph.
export default function FigureCard({ figure, label, reveal, active, onPick, language }) {
  const Body = BODIES[figure.kind];
  if (!Body) return null;
  const shown = figure.steps.map((step) => !reveal || step.p <= active);
  const current = reveal ? shown.lastIndexOf(true) : -1;
  const state = (i) => ({ shown: shown[i], current: i === current });
  const es = language === 'es';
  return (
    <figure className="figure-card">
      <p className="figure-kicker">{label}</p>
      <h3 className="figure-title">{figure.title}</h3>
      {figure.caption && <p className="figure-caption">{figure.caption}</p>}
      <div className="mt-5"><Body figure={figure} state={state} onPick={onPick} /></div>
      {figure.takeaway && <p className={`figure-takeaway ${shown.every(Boolean) ? '' : 'is-ghost'}`}>{figure.takeaway}</p>}
      <p className="figure-hint">
        {reveal
          ? (es ? 'Cada parte aparece mientras lees. Toca una para encontrarla en el texto.' : 'Each part appears as you read. Select one to find it in the text.')
          : (es ? 'Toca una parte para encontrarla en el texto.' : 'Select a part to find it in the text.')}
      </p>
    </figure>
  );
}