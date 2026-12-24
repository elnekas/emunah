import React, { useState, useLayoutEffect, useRef } from 'react';
import './imported-lesson-diagram.css';
import {badgeLayout,nextArtistStep} from '../../lib/imported-diagram-layout.js';

export default function ImportedLessonDiagram({visual, language, highlight}) {
  const [manual,setManual]=useState(null);
  const [canvasWidth,setCanvasWidth]=useState(0);
  const canvas=useRef(null), stepRoot=useRef(null), pendingFocus=useRef(null);
  // Keep keyboard focus in the same control group when its contents or disabled state changes.
  useLayoutEffect(()=>{const action=pendingFocus.current;if(!action)return;pendingFocus.current=null;
    stepRoot.current?.querySelector('[data-step-action="'+action+'"]:not(:disabled)')?.focus({preventScroll:true});
  },[manual]);
  const isGemini=visual.url?.startsWith('/visuals/gemini/');
  const picked=manual?.visualId===visual.id ? manual.labelId : null;
  const pick=(id)=>setManual(id==null ? null : {visualId:visual.id,labelId:id});
  useLayoutEffect(()=>{if(!isGemini||!canvas.current)return;const el=canvas.current;
    const measure=()=>setCanvasWidth(el.clientWidth);measure();
    if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(measure);ro.observe(el);return ()=>ro.disconnect();}
    window.addEventListener('resize',measure);return ()=>window.removeEventListener('resize',measure);
  },[isGemini]);
  const layout=isGemini ? badgeLayout(visual.order, visual.labels,canvasWidth) : null;
  const lang=language==='es'?'es':'en';
  const copy=visual[lang];
  const selected=picked || (highlight==null ? null : visual.labels[highlight]?.id);
  const label=(id)=>visual.labels.find(item=>item.id===id);
  const focus=label(selected);
  const stepAction=(e,id,action)=>{if(e.detail===0) pendingFocus.current=action;pick(id);};
  const move=(e,direction)=>{const id=nextArtistStep(visual.order,selected,direction),i=visual.order.indexOf(id);
    stepAction(e,id,i===0?'next':i===visual.order.length-1?'prev':direction<0?'prev':'next');};
  const step=visual.order.indexOf(selected);
  return <figure className="imported-lesson-diagram" data-asset={visual.id} data-gemini={isGemini || undefined} aria-label={copy.title}>
    <div className="imported-diagram-canvas" ref={canvas}>
      <img src={visual.url} alt={copy.alt} width="1600" height="1000" decoding="async" />
      {layout?.dots.some(d=>d.leader) && <svg className="diagram-badge-leaders" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">{layout.dots.filter(d=>d.leader).map(d=><line key={d.id} x1={d.ax} y1={d.ay} x2={d.x} y2={d.y} vectorEffect="non-scaling-stroke"/>)}</svg>}
      {visual.order.map((id,i)=>{
        const point=label(id); const dot=layout?.dots[i];
        return <span key={id} className="imported-diagram-pin" data-active={selected===id}
          style={{left:(dot?.x??point.x_pct)+'%',top:(dot?.y??point.y_pct)+'%',...(dot?{width:layout.size}: {})}} aria-hidden="true">{i+1}</span>;
      })}
    </div>
    <ol className="imported-diagram-legend" aria-label={lang==='es'?'Partes del diagrama':'Parts of the diagram'}>
      {visual.order.map((id,i)=><li key={id}><button type="button" aria-pressed={selected===id}
        onClick={()=>pick(picked===id?null:id)}><b aria-hidden="true">{i+1}</b>{label(id)[lang]}</button></li>)}
    </ol>
    {isGemini && visual.order.length>1 && <div ref={stepRoot} className="diagram-step-controls" role="group" aria-label={lang==='es'?'Explorar el diagrama':'Explore diagram'}>
      {picked ? <><button type="button" data-step-action="prev" disabled={step<=0} onClick={e=>move(e,-1)} aria-label={lang==='es'?'Paso anterior':'Previous step'}>‹</button>
        <span aria-live="polite">{step+1}/{visual.order.length} · {label(picked)?.[lang]}</span>
        <button type="button" data-step-action="next" disabled={step>=visual.order.length-1} onClick={e=>move(e,1)} aria-label={lang==='es'?'Paso siguiente':'Next step'}>›</button>
        <button type="button" data-step-action="close" onClick={e=>stepAction(e,null,"start")}>{lang==='es'?'Ver todo':'Show all'}</button></> :
        <button type="button" data-step-action="start" onClick={e=>stepAction(e,visual.order[0],"next")}>{lang==='es'?'Ver paso a paso':'Explore step by step'}</button>}
    </div>}
    {(focus?.detail?.[lang] || copy.note) && <figcaption>{focus?.detail?.[lang] || copy.note}</figcaption>}
  </figure>;
}
