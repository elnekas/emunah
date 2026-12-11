import React, { useState } from 'react';
import './imported-lesson-diagram.css';

export default function ImportedLessonDiagram({visual, language, highlight}) {
  const [picked,setPicked]=useState(null);
  const lang=language==='es'?'es':'en';
  const copy=visual[lang];
  const selected=picked || (highlight==null ? null : visual.labels[highlight]?.id);
  const label=(id)=>visual.labels.find(item=>item.id===id);
  const focus=label(selected);
  return <figure className="imported-lesson-diagram" data-asset={visual.id} aria-label={copy.title}>
    <div className="imported-diagram-canvas">
      <img src={visual.url} alt={copy.alt} width="1600" height="1000" decoding="async" />
      {visual.order.map((id,i)=>{
        const point=label(id);
        return <span key={id} className="imported-diagram-pin" data-active={selected===id}
          style={{left:point.x_pct+'%',top:point.y_pct+'%'}} aria-hidden="true">{i+1}</span>;
      })}
    </div>
    <ol className="imported-diagram-legend" aria-label={lang==='es'?'Partes del diagrama':'Parts of the diagram'}>
      {visual.order.map((id,i)=><li key={id}><button type="button" aria-pressed={selected===id}
        onClick={()=>setPicked(current=>current===id?null:id)}><b aria-hidden="true">{i+1}</b>{label(id)[lang]}</button></li>)}
    </ol>
    {(focus?.detail?.[lang] || copy.note) && <figcaption>{focus?.detail?.[lang] || copy.note}</figcaption>}
  </figure>;
}
