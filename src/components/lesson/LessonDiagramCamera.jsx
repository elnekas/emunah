import React, { useLayoutEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { frameDiagramCamera, restingCamera } from '@/lib/lesson-camera';

export default function LessonDiagramCamera({ plan, active, children }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [view, setView] = useState(restingCamera);
  const { intent, scale, horizontal, vertical } = plan;
  useLayoutEffect(() => {
    const plane = ref.current;
    if (!plane) return;
    const screen = plane.closest('.explainer-screen');
    const draw = () => {
      const slot = plane.querySelector('li[data-state="active"]');
      const node = slot?.querySelector('.leed-shaft,.leed-node') ?? slot;
      const bounds = plane.getBoundingClientRect();
      const anchor = node?.getBoundingClientRect();
      const w = plane.offsetWidth, h = plane.offsetHeight;
      const dx = bounds.width / Math.max(1, w) || 1;
      const dy = bounds.height / Math.max(1, h) || 1;
      const box = anchor && { x: (anchor.left - bounds.left) / dx, y: (anchor.top - bounds.top) / dy,
        width: anchor.width / dx, height: anchor.height / dy };
      const framed = reduce ? restingCamera : frameDiagramCamera({intent, scale, horizontal, vertical}, box, w, h);
      setView(old => Math.abs(old.x-framed.x)<.35 && Math.abs(old.y-framed.y)<.35 && Math.abs(old.scale-framed.scale)<.006 ? old : framed);
      // The illustration drifts the other way, farther from the virtual lens.
      screen?.style.setProperty('--reel-drift-x', (-.27 * framed.x).toFixed(1)+'px');
      screen?.style.setProperty('--reel-drift-y', (-.29 * framed.y).toFixed(1)+'px');
      screen?.style.setProperty('--reel-drift-scale', (1.075 + (framed.scale-1)*.32).toFixed(3));
    };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(plane);
    return () => resize.disconnect();
  }, [intent, scale, horizontal, vertical, reduce, active]);
  return <div className="leed-camera-stage" data-camera={reduce ? 'still' : intent}>
    <div className="leed-camera-world" ref={ref} style={{ transform: 'translate3d('+view.x.toFixed(2)+'px,'+view.y.toFixed(2)+'px,0) scale('+view.scale.toFixed(3)+')' }}>
      {children}
    </div>
  </div>;
}
