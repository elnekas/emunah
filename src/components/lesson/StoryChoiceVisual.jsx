import React, { useId, useState } from 'react';
import './story-choice-visual.css';

const routes = [
  {key:'A', y:63, path:'M154 121C204 121 218 63 288 63H361'},
  {key:'B', y:121, path:'M154 121H361'},
  {key:'C', y:179, path:'M154 121C204 121 218 179 288 179H361'},
];
const copy={
 en:{title:'One map. A route you choose.',kicker:'THE STORY ANALOGY',start:'Start',junction:'Your choice',ending:'Ending',map:'The author wrote all three routes.',route:'Choose an ending to trace the reader’s route.',takeaway:'Having written every route isn’t the same as choosing one for the reader.'},
 es:{title:'Un mapa. Tú eliges la ruta.',kicker:'LA ANALOGÍA DEL RELATO',start:'Inicio',junction:'Tu elección',ending:'Final',map:'El autor escribió los tres caminos.',route:'Elige un final para seguir la ruta del lector.',takeaway:'Haber escrito todos los caminos no equivale a elegir uno por el lector.'},
};

export default function StoryChoiceVisual({language}) {
 const t=copy[language]||copy.en;
 const [selected,setSelected]=useState('B');
 const id=useId();
 const route=routes.find(x=>x.key===selected);
 return <figure className="reason-visual story-choice" aria-label={t.title}>
  <header><span>{t.kicker}</span><strong>{t.map}</strong></header>
  <svg className="story-choice-map" viewBox="0 0 438 224" role="img" aria-labelledby={id+'-title '+id+'-desc'}>
   <title id={id+'-title'}>{t.title}</title>
   <desc id={id+'-desc'}>{t.map} {t.ending} {selected}. {t.takeaway}</desc>
   <defs>
    <linearGradient id={id+'-paper'} x2="0" y2="1"><stop stopColor="#fff9ec"/><stop offset="1" stopColor="#f2e6cf"/></linearGradient>
    <pattern id={id+'-rule'} width="12" height="15" patternUnits="userSpaceOnUse"><path d="M0 15H12" stroke="#baa271" opacity=".18" strokeWidth="1"/></pattern>
   </defs>
   <path d="M15 41Q116 13 222 22Q324 7 429 39V201Q326 187 222 206Q118 198 15 215Z" fill="#211e3b" opacity=".3"/>
   <path d="M10 34Q116 6 218 17Q326 2 428 32V195Q324 181 218 200Q113 192 10 209Z" fill={`url(#${id}-paper)`} stroke="#d8b975" strokeWidth="1.5"/>
   <path d="M10 34Q116 6 218 17Q326 2 428 32V195Q324 181 218 200Q113 192 10 209Z" fill={`url(#${id}-rule)`}/>
   <path d="M218 20v176" stroke="#a98b58" strokeWidth="1" opacity=".25"/>
   <path d="M62 121H154" fill="none" stroke="#8b581f" strokeWidth="4" strokeLinecap="round"/>
   {routes.map(({key,path})=><path key={key} d={path} fill="none" stroke="#837894" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round"/>)}
   <path key={selected} d={route.path} pathLength="1" className="story-choice-trace" fill="none" stroke="#8b581f" strokeWidth="4" strokeLinecap="round"/>
   <g fill="#fff9ec" stroke="#65482e" strokeWidth="2"><circle cx="62" cy="121" r="6"/><path d="M154 111l10 10-10 10-10-10z"/></g>
   <g className="story-choice-ink"><text x="62" y="151" textAnchor="middle">{t.start}</text><text x="154" y="95" textAnchor="middle">{t.junction}</text></g>
   {routes.map(({key,y})=><g key={key}>
    <rect x="361" y={y-15} width="57" height="30" rx="12" fill={key===selected?'#f4db9f':'#f7eddb'} stroke={key===selected?'#8b581f':'#9b8aa4'} strokeWidth={key===selected?2:1}/>
    <text x="389.5" y={y+5} className="story-choice-ink" textAnchor="middle">{t.ending} {key}</text>
   </g>)}
  </svg>
  <div className="story-choice-interaction">
    <span>{t.route}</span>
    <div role="group" aria-label={t.route}>{routes.map(({key})=><button key={key} type="button"
      aria-label={t.ending+' '+key} aria-pressed={selected===key} onClick={()=>setSelected(key)}>{key}</button>)}</div>
  </div>
  <figcaption>{t.takeaway}</figcaption>
 </figure>;
}
