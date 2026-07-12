import React from 'react';

function esc(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function Diagram({ diagramJson, diagramUrl, caption }) {
  let svg = null;

  if (diagramJson) {
    try {
      const d = typeof diagramJson === 'string' ? JSON.parse(diagramJson) : diagramJson;
      const w = d.w || 720;
      const h = d.h || 420;
      const shapes = (d.shapes || []).map((s, i) => {
        if (s.type === 'rect') {
          return <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx={s.rx || 10}
            fill={s.fill || 'rgba(212,160,60,.10)'} stroke={s.stroke || '#c9a13b'}
            strokeWidth={s.sw || 2} />;
        }
        if (s.type === 'circle') {
          const cx = s.x + (s.w || 80) / 2;
          const cy = s.y + (s.h || 80) / 2;
          const rx = (s.w || 80) / 2;
          const ry = (s.h || 80) / 2;
          return <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry}
            fill={s.fill || 'rgba(20,120,120,.10)'} stroke={s.stroke || '#178a8a'}
            strokeWidth={s.sw || 2} />;
        }
        if (s.type === 'line') {
          return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke={s.stroke || '#6b6357'} strokeWidth={s.sw || 2} />;
        }
        if (s.type === 'arrow') {
          return <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke={s.stroke || '#6b6357'} strokeWidth={s.sw || 2}
            markerEnd="url(#arrowhead)" />;
        }
        if (s.type === 'text') {
          return <text key={i} x={s.x} y={s.y} fontSize={s.fs || 15}
            fontFamily="Georgia, serif" fill={s.fill || '#2b2b34'}
            fontWeight={s.fw || 600}>{s.text || ''}</text>;
        }
        return null;
      });
      svg = (
        <svg viewBox={`0 0 ${w} ${h}`} width="100%"
          style={{ maxWidth: `${w}px`, display: 'block', margin: '0 auto' }}>
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7"
              refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#6b6357" />
            </marker>
          </defs>
          {shapes}
        </svg>
      );
    } catch (_e) {
      svg = null;
    }
  }

  if (!svg && !diagramUrl) return null;

  return (
    <figure className="diag">
      <div className="diag-frame">
        {svg || <img src={diagramUrl} alt="" loading="lazy" />}
      </div>
      {caption && <figcaption className="diag-cap">{caption}</figcaption>}
    </figure>
  );
}