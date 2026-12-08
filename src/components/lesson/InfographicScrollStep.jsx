import React from 'react';
import { sceneRole } from '@/lib/infographic-scene-copy';

export default function InfographicScrollStep({ block, index, active, onActivate, language = 'en' }) {
  return (
    <button type="button" onClick={() => onActivate(index)} aria-current={active ? 'step' : undefined} className="lesson-atlas-rail-step">
      <span className="lesson-atlas-rail-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
      <span>
        <span className="lesson-atlas-rail-role">{sceneRole(block.role, language)}</span>
        <strong>{block.heading}</strong>
      </span>
    </button>
  );
}
