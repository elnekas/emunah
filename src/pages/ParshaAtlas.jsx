import React,{useState} from 'react';
import {Compass,Route,Search} from 'lucide-react';
import atlas from '../../data/courses/inner-parsha/atlas.json';

const stages={
bereishit:'Formación del yo',shemot:'Liberación y santuario',vayikra:'Refinamiento y límites',bamidbar:'Los viajes y sus pruebas',devarim:'Integración y elección'
};
const tiers={moach:'Moach · mente',lev:'Lev · corazón',kaved:'Kaved · instinto',integrated:'Integración'};
const lenses={narrative:'Torá · relato',world:'Olam · mundo',self:'Adam · vida interior',all:'Las tres miradas'};
const byId=new Map(atlas.parshiyot.map(p=>[p.id,p]));
export default function ParshaAtlas(){
  const [book,setBook]=useState('all'),[tier,setTier]=useState('all'),[query,setQuery]=useState('');
  const [lens,setLens]=useState('all'),[selected,setSelected]=useState(1),[mode,setMode]=useState('map'),[arc,setArc]=useState(atlas.trajectories[0].id);
  const [station,setStation]=useState(null);
  const visible=atlas.parshiyot.filter(p=>(book==='all'||book===p.book)&&(tier==='all'||tier===p.tier)
    &&(!query.trim()||[p.name,p.hebrew,p.subtitle,...p.characters].join(' ').toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())));
  const active=visible.find(p=>p.id===selected)||visible[0];
  const story=atlas.trajectories.find(x=>x.id===arc)||atlas.trajectories[0];
  const point=story.waypoints.find(x=>x.parshaId===station)||story.waypoints[0];
  const coords=story.waypoints.map(w=>[32+(w.parshaId-1)*656/53,132-w.altitude*1.05]);
  return <>
    <h2><Compass size={24} aria-hidden="true"/> El atlas microcósmico</h2>
    <p>54 parashiyot, cinco libros y tres maneras de leer. El atlas es un material de estudio en desarrollo, no un listado de clases grabadas. La navegación está en español; las fichas conservan el texto inglés del mapa original.</p>
    <div className="course-pills atlas-tabs" role="group" aria-label="Vista del atlas">
      <button type="button" aria-pressed={mode==='map'} onClick={()=>setMode('map')}><Compass size={16}/> Mapa de parashiyot</button>
      <button type="button" aria-pressed={mode==='arc'} onClick={()=>setMode('arc')}><Route size={16}/> Trayectorias</button>
    </div>
    {mode==='map'?<>
      <div className="atlas-filters">
        <label>Libro<select value={book} onChange={e=>setBook(e.target.value)}><option value="all">Todos los libros</option>{Object.entries(atlas.books).map(([id,b])=><option key={id} value={id}>{b.name}</option>)}</select></label>
        <label>Dimensión<select value={tier} onChange={e=>setTier(e.target.value)}><option value="all">Todas las dimensiones</option>{Object.entries(tiers).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
        <label><span><Search size={14}/> Buscar</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Parashá o personaje"/></label>
      </div>
      <div className="atlas-grid">
        <div className="atlas-map" aria-label="Parashiyot">
          {!visible.length&&<p role="status">No hay resultados para estos filtros.</p>}
          {Object.entries(atlas.books).filter(([key])=>visible.some(p=>p.book===key)).map(([key,b],i)=><section className="atlas-book" key={key} data-book={key}>
            <header><h3>{b.name}</h3><p>{stages[key]}</p></header>
            <ol>{visible.filter(p=>p.book===key).map(p=><li key={p.id}>
              <button type="button" aria-pressed={active?.id===p.id} onClick={()=>setSelected(p.id)}><i>{p.id}</i><span>{p.name}</span></button>
            </li>)}</ol></section>)}
        </div>
        {active&&<article className="course-tile atlas-detail" aria-live="polite">
          <span>{atlas.books[active.book].name} · {tiers[active.tier]} · {active.status==='Classical Anchor'?'Anclaje clásico indicado':'Aplicación del marco'}</span>
          <h3>{active.name} <small lang="he" dir="rtl">{active.hebrew}</small></h3><p lang="en">{active.subtitle}</p>
          <div className="course-pills" role="group" aria-label="Perspectiva">{Object.entries(lenses).map(([id,label])=><button key={id} aria-pressed={lens===id} onClick={()=>setLens(id)}>{label}</button>)}</div>
          {['narrative','world','self'].filter(id=>lens==='all'||lens===id).map(id=><section key={id}><h4>{lenses[id]}</h4><p lang="en">{active.lenses[id]}</p></section>)}
          <details><summary>Pregunta para explorar y práctica</summary><p lang="en">{active.inquiry}</p><p lang="en">{active.practice}</p></details>
          {active.sourceIds?.length>0&&<details><summary>Referencias del atlas</summary><p className="course-note">Referencias del mapa original, pendientes de cotejo editorial.</p>
            <ul>{active.sourceIds.map(id=>atlas.sources.find(s=>s.id===id)).filter(Boolean).map(s=><li key={s.id} lang="en">{s.title}</li>)}</ul></details>}
        </article>}
      </div>
    </>:<div className="course-tile atlas-arc">
      <label>Trayectoria<select value={story.id} onChange={e=>{setArc(e.target.value);setStation(null)}}>{atlas.trajectories.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <p lang="en">{story.summary}</p>
      <svg viewBox="0 0 720 155" role="img" aria-label="Estaciones de la trayectoria dentro de las 54 parashiyot">
        <path d="M32 132H688" stroke="#b4a6bb" strokeWidth="2"/>
        <polyline points={coords.map(c=>c.join(',')).join(' ')} stroke="#6152aa" strokeWidth="4" fill="none"/>
        {coords.map(([x,y],i)=><circle key={i} cx={x} cy={y} r={story.waypoints[i].parshaId===point?.parshaId?9:6} fill={story.waypoints[i].parshaId===point?.parshaId?'#ae6939':'#6152aa'}/>)}
      </svg>
      <p className="course-note">La altura es una escala interpretativa del atlas, no una medición.</p>
      <div className="course-pills" role="group" aria-label="Estaciones">{story.waypoints.map(w=><button key={w.parshaId} aria-pressed={point?.parshaId===w.parshaId} onClick={()=>setStation(w.parshaId)}>{byId.get(w.parshaId)?.name||w.parshaId}</button>)}</div>
      {point&&<section lang="en" aria-live="polite"><h3>{point.stage}</h3><p>{point.shift}</p></section>}
    </div>}
  </>;
}
