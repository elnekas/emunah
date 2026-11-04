import React from 'react';
import VisualSequence from '@/components/lesson/immersive/VisualSequence';
import VisualLayers from '@/components/lesson/immersive/VisualLayers';
import VisualContrast from '@/components/lesson/immersive/VisualContrast';
import VisualCycle from '@/components/lesson/immersive/VisualCycle';
import VisualFoundation from '@/components/lesson/immersive/VisualFoundation';

const DIAGRAMS = { sequence: VisualSequence, layers: VisualLayers, contrast: VisualContrast, cycle: VisualCycle, foundation: VisualFoundation };

export default function VisualDiagram({ visual, step, onStep }) {
  const Diagram = DIAGRAMS[visual.type] || VisualSequence;
  return (
    <div className="visual-stage">
      <Diagram v={visual} step={step} onStep={onStep} />
    </div>
  );
}