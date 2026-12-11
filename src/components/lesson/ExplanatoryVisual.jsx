import React, { useId } from 'react';
import './explanatory-visual.css';
import StoryChoiceVisual from './StoryChoiceVisual';
import ImportedLessonDiagram from './ImportedLessonDiagram';

function Person({x=0,y=0,small=false}) {
  return <g transform={`translate(${x} ${y}) scale(${small ? .7 : 1})`}>
    <circle cy="-16" r="9" fill="currentColor"/>
    <path d="M-16 16v-4a16 16 0 0 1 32 0v4" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
  </g>;
}
function Glyph({variant,index}) {
  if(variant==='projection') {
    if(index===0) return <><ellipse rx="27" ry="39" fill="#e3deff" stroke="currentColor" strokeWidth="2"/><Person y={8} small/><path d="M-13-28l6-4" stroke="white" strokeWidth="3" strokeLinecap="round"/></>;
    if(index===1) return <><path d="M-30 0Q0-31 30 0 0 31-30 0Z" fill="#e3deff" stroke="currentColor" strokeWidth="2"/><circle r="11" fill="currentColor"/><path d="M-2-2l4 4m-4 0 4-4" stroke="white" strokeWidth="2"/><path d="M-9-25l-4-8m15 7 4-8m6 13 7-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>;
    return <><path d="M-30 23h60" stroke="currentColor" strokeWidth="2" opacity=".35"/><g transform="rotate(-18 -11 8)"><Person x={-11} y={6} small/></g><Person x={18} y={-1} small/><path d="M2-30h-19l5-5m-5 5 5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></>;
  }
  if(index===0) return <><path d="M0 28s-28-16-28-34c0-18 22-23 28-7 7-16 28-11 28 7C28 12 0 28 0 28Z" fill="#e3deff" stroke="currentColor" strokeWidth="2"/><path d="m3-10-8 12 9 6-7 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></>;
  if(index===1) return <><path d="M0-36 25-25v20C25 12 13 25 0 33-13 25-25 12-25-5v-20Z" fill="#e3deff" stroke="currentColor" strokeWidth="2"/><Person y={1} small/></>;
  return <><Person x={-21} y={4} small/><Person x={21} y={4} small/><path d="M-10-18h20m-5-5 5 5-5 5m5 41h-20m5-5-5 5 5 5" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M0-7v21" stroke="#a04b46" strokeWidth="2" strokeDasharray="2 4"/></>;
}
function Capacity({highlight}) {
  const id=useId();
  return <svg className="reason-visual-image" viewBox="0 0 360 164" aria-hidden="true">
    <defs>
      <pattern id={id} width="36" height="14" patternUnits="userSpaceOnUse">
        <rect width="36" height="14" fill="#a9cde7"/>
        <path d="M-2 6Q7 0 16 6t20 0" fill="none" stroke="#4e83ad" strokeWidth="1.5" opacity=".8"/>
      </pattern>
    </defs>
    <g className="reason-node" data-dim={highlight!=null&&highlight!==0}>
      <path d="M27 54h67l-10 68H39Z" fill={`url(#${id})`} stroke="#514285" strokeWidth={highlight===0?3:2}/>
      <path d="M12 54h96" stroke="#514285" strokeWidth="1.5" strokeDasharray="3 3"/>
      <path d="M35 126h54" stroke="#b8abd6" strokeWidth="2" strokeLinecap="round"/>
    </g>
    <g className="reason-node" data-dim={highlight!=null&&highlight!==1}>
      <path d="M123 71l18-5 15 4 17-4 21 4 18-6 24 6-15 14-6 16-16 22-19 8-20-10-16-19-5-17Z" fill={`url(#${id})`} stroke="#514285" strokeWidth={highlight===1?3:2}/>
      <path d="M120 69l23-12 13 8 17-11 21 10 20-12 24 17" fill="none" stroke="#b8abd6" strokeWidth="1.7"/>
    </g>
    <path d="M248 45v90" stroke="#9586bd" strokeDasharray="2 5" strokeWidth="1.5"/>
    <g className="reason-node" data-dim={highlight!=null&&highlight!==2}>
      <rect x="262" y="55" width="88" height="71" rx="13" fill="#eee7f9" stroke="#9586bd" strokeWidth={highlight===2?2.5:1.5}/>
      <text x="306" y="95" textAnchor="middle" fontSize="16" fontWeight="600" fill="#392763">Shalem</text>
    </g>
  </svg>;
}

function ConceptSchematic({paths}) {
  const colors=['#46387c','#396d95','#984e48'];
  return <svg className="reason-visual-image" viewBox="0 0 360 148" aria-hidden="true">
    {paths.map(([tone,path,style],i)=><path key={i} d={path} stroke={colors[tone]}
      fill={style==='p'?'#ded7f7':style==='s'?'#f0ebff':'none'}
      strokeWidth={tone===2?2.7:2.15} strokeDasharray={style==='d'?'5 5':undefined}
      strokeLinecap="round" strokeLinejoin="round"/>)}
  </svg>;
}

export default function ExplanatoryVisual({visual, language, highlight}) {
  const id=useId();
  if(visual.variant==='imported')return <ImportedLessonDiagram visual={visual} language={language} highlight={highlight} />;
  if(visual.variant==='story-choice')return <StoryChoiceVisual language={language} />;
  const {title,labels,note}=visual[language] || visual.en;
  const dim=i=>highlight!=null && i!==highlight;
  const loop=visual.variant==='projection';
  return <figure className="reason-visual" aria-label={title}>
    {visual.variant==='schematic' ? <ConceptSchematic paths={visual.paths} /> : visual.variant==='capacity' ? <Capacity highlight={highlight} /> : <svg className="reason-visual-image" viewBox="0 0 360 148" aria-hidden="true">
      <defs><marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10 2 5Z" fill="currentColor"/></marker></defs>
      <g className="reason-connectors" fill="none" stroke="currentColor" strokeWidth="2.5" markerEnd={`url(#${id})`}>
        <path d="M102 74h33"/><path d="M222 74h33"/>
        {loop && <path d="M300 118c0 33-240 33-240 1" strokeDasharray="4 4"/>}
      </g>
      {[60,180,300].map((x,i)=><g key={i} transform={`translate(${x} ${loop?70:74})`} className="reason-node" data-dim={dim(i)} data-focus={highlight===i}>
        <circle r="40" fill="#f0ebff" stroke="#b2a8da" strokeWidth="1.5"/>
        <Glyph index={i} variant={visual.variant}/>
      </g>)}
    </svg>}
    <ol className="reason-labels">{labels.map((label,i)=><li key={i} data-focus={highlight===i}>{label}</li>)}</ol>
    <figcaption>{note}</figcaption>
  </figure>;
}
