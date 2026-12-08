// Make the camera describe the idea's structure, not the pace of a slideshow.
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const wide = { intent: 'wide', scale: 1, horizontal: 0, vertical: 0 };

export function diagramCameraPlan({ kind, arrangement, stage, total, progress, manual, hasDetail }) {
  const at = Number.isFinite(progress) ? progress : 0;
  if (!total) return wide;
  if (!manual && stage === 0 && at < .10) return wide;
  if (stage === total - 1 && (manual ? total > 1 : at >= .76)) return wide;
  if (kind === 'levels' && arrangement === 'nest') {
    return { intent: 'deeper', scale: 1.12 + .095 * (stage / Math.max(1, total - 1)), horizontal: .22, vertical: .53 };
  }
  if (['chain','stages','process','levels'].includes(kind)) {
    return { intent: 'follow', scale: hasDetail ? 1.15 : 1.085, horizontal: .16, vertical: .64 };
  }
  if (['pillars','facets','branches','group'].includes(kind)) {
    return { intent: 'across', scale: 1.10, horizontal: .55, vertical: .20 };
  }
  if (['analogy','contrast'].includes(kind) && total > 1) {
    return { intent: 'compare', scale: 1.055, horizontal: .10, vertical: .53 };
  }
  return { intent: 'detail', scale: hasDetail ? 1.17 : 1.09, horizontal: .39, vertical: .37 };
}

export const restingCamera = { x: 0, y: 0, scale: 1 };

export function frameDiagramCamera(plan, target, width, height) {
  if (!target || !width || !height || plan.intent === 'wide') return restingCamera;
  // Let context move partially out of frame, but keep the active labels in a safe area.
  const mx = Math.min(14, width * .045);
  const my = Math.min(20, height * .095);
  const scale = Math.min(plan.scale, target.width ? (width + 2 * mx) / target.width : plan.scale,
    target.height ? (height + 2 * my) / target.height : plan.scale);
  const sceneCenterX = width / 2, sceneCenterY = height / 2;
  const left = sceneCenterX + (target.x - sceneCenterX) * scale;
  const right = left + target.width * scale;
  const top = sceneCenterY + (target.y - sceneCenterY) * scale;
  const bottom = top + target.height * scale;
  const x = clamp((sceneCenterX - target.x - target.width / 2) * plan.horizontal,
    Math.max(-width * .15, -mx - left), Math.min(width * .15, width + mx - right));
  const y = clamp((sceneCenterY - target.y - target.height / 2) * plan.vertical,
    Math.max(-height * .13, -my - top), Math.min(height * .13, height + my - bottom));
  return { x, y, scale };
}
