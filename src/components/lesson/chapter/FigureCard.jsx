import React, { useId } from 'react';
import { ArrowDown, CircleDot, GitFork, Layers3, MoveHorizontal, Repeat2, Route } from 'lucide-react';
import '@/styles/lesson-figure-review.css';
import FigureRelationshipGlyph from '@/components/lesson/chapter/FigureRelationshipGlyph';
import FigurePairs from '@/components/lesson/chapter/FigurePairs';
import FigureFlow from '@/components/lesson/chapter/FigureFlow';
import FigureBranches from '@/components/lesson/chapter/FigureBranches';
import FigureFacets from '@/components/lesson/chapter/FigureFacets';
import FigureLevels from '@/components/lesson/chapter/FigureLevels';

const STYLES = { analogy: ['Analogy', 'Analogía'], contrast: ['Comparison', 'Comparación'], chain: ['Reasoning', 'Razonamiento'], stages: ['Sequence', 'Secuencia'], branches: ['Paths', 'Caminos'], facets: ['Perspectives', 'Perspectivas'], levels: ['Layers', 'Capas'] };
const SYMBOL = { analogy: Repeat2, contrast: MoveHorizontal, chain: Route, stages: ArrowDown, branches: GitFork, facets: CircleDot, levels: Layers3 };
const BODIES = { analogy: FigurePairs, contrast: FigurePairs, chain: FigureFlow, stages: FigureFlow, branches: FigureBranches, facets: FigureFacets, levels: FigureLevels };

// A source-anchored figure: with `reveal`, each part appears once the reader reaches its paragraph.
export default function FigureCard({ figure, label, reveal, active, onPick, language }) {
  const titleId = useId();
  const Body = BODIES[figure.kind];
  const Icon = SYMBOL[figure.kind];
  if (!Body) return null;
  const shown = figure.steps.map((step) => !reveal || step.p <= active);
  const eligible = reveal ? figure.steps.filter((_, i) => shown[i]) : [];
  const currentBeat = eligible.length ? Math.max(...eligible.map(step => step.p)) : -1;
  const state = (i) => ({ shown: shown[i], current: reveal && currentBeat >= 0 && figure.steps[i].p === currentBeat });
  const es = language === 'es';
  return (
    <figure className="figure-card figure-card--reviewed" data-kind={figure.kind} aria-labelledby={titleId} lang={language}>
      <p className="figure-kicker">{label}<span className="figure-kind"><Icon size={13} aria-hidden="true" />{STYLES[figure.kind][es ? 1 : 0]}</span></p>
      <div className="figure-editorial-heading"><h3 id={titleId} className="figure-title">{figure.title}</h3><FigureRelationshipGlyph kind={figure.kind} /></div>
      {figure.caption && <p className="figure-caption">{figure.caption}</p>}
      <div className="figure-canvas"><Body figure={figure} state={state} onPick={onPick} language={language} /></div>
      {figure.takeaway && <p className={`figure-takeaway ${shown.every(Boolean) ? '' : 'is-ghost'}`}><span className="figure-takeaway-label">{es ? 'Idea clave' : 'Takeaway'}</span>{figure.takeaway}</p>}
      <p className="figure-hint">
        {reveal
          ? (es ? 'Las ideas se destacan mientras lees. Selecciona una para encontrarla en el texto.' : 'Ideas are highlighted as you read. Select one to find it in the text.')
          : (es ? 'Toca una parte para encontrarla en el texto.' : 'Select a part to find it in the text.')}
      </p>
    </figure>
  );
}