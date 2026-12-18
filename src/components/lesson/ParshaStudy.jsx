import React,{useEffect,useState} from 'react';
import {Link,useLocation,useNavigate,useSearchParams} from 'react-router-dom';
import {ArrowDown,ArrowLeft,ArrowRight,BookOpen} from 'lucide-react';
import ReadingProgress from '@/components/lesson/ReadingProgress';
import index from '@/data/parsha-study-index.json';
import '@/styles/parsha-study.css';

const base='/courses/inner-parsha';
export const parshaStudyEntry=id=>index.entries.find(p=>p.id===id);
const link = (id, original) => `${base}/${id}${original?'?texto=original':''}`;
const num=x=>String(x).padStart(2,'0');
const bookOf=p=>index.books.find(x=>x.id===p.book);
const colors={bereishit:'#326e8c',shemot:'#624681',vayikra:'#904753',bamidbar:'#3a6a56',devarim:'#805629'};
const noteTitle=['','Las vestiduras de Gan Edén después de Ayeka','La iniciativa de Tamar, la vestidura de Yosef y la prisión','Reuven, Yehudá y la decisión de Yaakov sobre Binyamín','Las sandalias ante la zarza y la misión de Moshe','El canto del mar y el pandero de Miriam','Las aguas amargas de Mará y el madero','Acampar y viajar al pi Hashem','Miriam: la palabra, la espera, el pozo y su muerte','Yehoshúa junto a Moshe y la sucesión','La revisión de Moshe en Devarim y Binyan HaAdam'];

export function ParshaStudyIndex(){
  return <div className="parsha-index" lang="es">
    <p>Un itinerario de lectura en <strong>54 lecciones</strong>. Cada una reúne las siete aliyot, el relato de la Torá y su lectura interior. Estas lecciones escritas no son un registro de clases grabadas.</p>
    <nav className="parsha-book-links" aria-label="Libros de la Torá">{index.books.map(b=><a key={b.id} href={'#libro-'+b.id}>{b.name}</a>)}</nav>
    {index.books.map(b=><section className="parsha-book" key={b.id} id={'libro-'+b.id} aria-labelledby={'titulo-'+b.id}>
      <h3 id={'titulo-'+b.id}><BookOpen aria-hidden="true" size={22}/><span>{b.name} <small>{b.spanish}</small></span></h3>
      <ol start={b.start}>{index.entries.filter(e=>e.book===b.id).map(p=><li key={p.id}>
        <Link to={link(p.id)}><span className="parsha-card-num" aria-hidden="true">{num(p.n)}</span><span><strong>{p.name}</strong><small>{b.spanish} {p.range}</small></span><ArrowRight size={16} aria-hidden="true"/></Link>
      </li>)}</ol>
    </section>)}
  </div>;
}

function References({items,refs,inline=false}){
  const values=[...new Set(refs||[])].map(id=>items[String(id)]).filter(Boolean);
  if(!values.length)return null;
  return <details className={'parsha-source-list'+(inline?' parsha-source-inline':'')}>
    <summary>Referencias de estudio <small>({values.length})</small></summary>
    <ul>{values.map((src,i)=><li key={i}>{src.href?<a href={src.href} target="_blank" rel="noopener noreferrer">{src.title}</a>:src.title}</li>)}</ul>
  </details>;
}
const prose=(row,original)=>original||!row.es?row.en.replace(/\(See Thresholds? [^)]*\)\s*/gi,'').replace(/Hashem ((?:your|our|is) )Hashem/g,'Hashem $1Elokim'):row.es;
function StudyText({row,original,stripPrefix=false}){
  const content=prose(row,original);
  return <p lang={original||!row.es?'en':undefined}>{stripPrefix?content.replace(/^(?:Pshat Precision|Verified Primary Sources|Olam Katan Application|El relato|Las fuentes|El mundo interior|Aplicación interior|Lectura interior):\s*/i,''):content}</p>;
}
export function ParshaStudyLesson({entry}){
  const book=bookOf(entry), loc=useLocation(), nav=useNavigate(), [params]=useSearchParams();
  const original=params.get('texto')==='original', [packet,setPacket]=useState(null), [error,setError]=useState(false);
  const lesson=packet?.lessons.find(x=>x.id===entry.id);
  useEffect(()=>{
    const controller=new AbortController();
    setPacket(null);setError(false);
    fetch(`/parsha-study/${book.id}.json`,{signal:controller.signal}).then(r=>{
      if(!r.ok)throw Error('No se pudo abrir la lección');
      return r.json();
    }).then(loaded=>{if(!controller.signal.aborted)setPacket(loaded);}).catch(e=>{if(e.name!=='AbortError')setError(true)});
    return ()=>controller.abort();
  },[book.id]);
  useEffect(()=>{
    if(!loc.hash){window.scrollTo(0,0);return;}
    if(!lesson)return;
    let id;
    try{id=decodeURIComponent(loc.hash.slice(1))}catch{return;}
    const t=requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));
    return ()=>cancelAnimationFrame(t);
  },[entry.id,lesson,loc.hash]);
  const previous=index.entries[entry.n-2],next=index.entries[entry.n];
  const setOriginal=flag=>{
    const p=new URLSearchParams(params);
    if(flag)p.set('texto','original');else p.delete('texto');
    nav({pathname:loc.pathname,search:p.toString(),hash:loc.hash},{replace:true,preventScrollReset:true});
  };
  return <div className="parsha-study" lang="es" style={{'--ig-accent-grad':`linear-gradient(127deg,${colors[book.id]},#252951)`}}>
    <ReadingProgress/>
    <nav className="parsha-back" aria-label="Ruta de navegación"><Link className="course-crumb" to={base+'#libro-'+book.id}><ArrowLeft size={16} aria-hidden="true"/> Volver a las lecciones</Link><span>{book.name} · {book.spanish}</span></nav>
    <div className="ig-hero-wrap"><header className="ig-hero"><div className="ig-hero-l">
      <div className="ig-hero-top"><div className="ig-medallion" aria-hidden="true">{entry.n}</div><div><div className="ig-hero-kicker">Lección {entry.n} de 54</div><div className="ig-hero-unit">La Torá microcósmica</div></div></div>
      <h1 className="ig-hero-title">{entry.name} <bdi lang="he" dir="rtl">{entry.he}</bdi></h1>
      <p className="ig-hero-sub">{book.spanish} {entry.range} · {entry.verses} versículos · 7 aliyot{lesson?.extraEs?' · '+lesson.extraEs:''}</p>
      {lesson&&<div className="ig-hero-cq"><div className="lbl">Pregunta para la vida interior</div><div className="txt" lang={original||!lesson.inquiry.es?'en':undefined}>{prose(lesson.inquiry,original)}</div></div>}
    </div></header></div>
    {!lesson?(error?<p className="parsha-state" role="alert">No se pudo cargar la lección. Recarga la página para intentarlo de nuevo.</p>:<p className="parsha-state" role="status">Cargando la lección…</p>):<>
      <div className="ig-content">
        <div className="parsha-view-switch" aria-label="Idioma del texto">
          <span>Texto de estudio</span>
          <button type="button" aria-pressed={!original} onClick={()=>setOriginal(false)}>Español</button>
          <button type="button" aria-pressed={original} onClick={()=>setOriginal(true)}>Inglés de referencia</button>
        </div>
        <section className="parsha-context section" aria-labelledby="enfoque">
          <div className="section-header"><h2 className="section-title" id="enfoque">Antes de leer</h2></div>
          <div className="parsha-context-grid">
            <div><h3>Etapa del desarrollo interior</h3><StudyText row={lesson.stage} original={original}/></div>
            <div><h3>Fuerzas y personajes interiores</h3><StudyText row={lesson.cast} original={original}/></div>
          </div>
          <References items={packet.references} refs={[...lesson.stage.refs,...lesson.cast.refs,...lesson.inquiry.refs]}/>
          <details className="parsha-book-note"><summary>La parashá en el recorrido de {book.name}</summary><StudyText row={packet.intro} original={original}/></details>
        </section>
        <div className="parsha-reading-layout">
          <nav className="parsha-toc" aria-label="Aliyot de esta lección"><h2>Las siete aliyot</h2><ol>{lesson.aliyot.map(row=><li key={row.n}><a href={'#aliya-'+row.n}><span>{row.n}</span><strong>{row.title}</strong></a></li>)}</ol>{lesson.related.length>0&&<a href="#profundiza">Para profundizar <ArrowDown size={13} aria-hidden="true"/></a>}</nav>
          <div className="parsha-chapters">
            {lesson.aliyot.map(row=><article className="section parsha-aliyah" key={row.n} id={'aliya-'+row.n} aria-labelledby={'tema-'+row.n}>
              <div className="section-header"><span className="section-num" aria-hidden="true">{row.n}</span><div><div className="parsha-step">Aliyá {row.n} · {book.spanish} {row.range}</div><h2 className="section-title" id={'tema-'+row.n}>{row.title}</h2></div></div>
              {row.rangeNote&&<p className="parsha-range-note" lang={original||!row.rangeNoteEs?'en':undefined}>{original?row.rangeNote:row.rangeNoteEs||row.rangeNote}</p>}
              <div className="parsha-layers">
                <div><h3><span aria-hidden="true"/>Pshat <small>Relato de la Torá</small></h3><StudyText row={row.pshat} original={original}/></div>
                <div><h3><span aria-hidden="true"/>Lectura interior <small>Una interpretación, no el sentido literal</small></h3><StudyText row={row.inner} original={original}/></div>
              </div>
              {row.related?.length>0&&<nav className="parsha-note-jumps" aria-label="Estudios relacionados">{row.related.map(n=><a key={n} href={'#estudio-'+n}>Profundizar: {noteTitle[n]}</a>)}</nav>}
              <References items={packet.references} refs={[...row.rangeRefs,...row.pshat.refs,...row.inner.refs]}/>
            </article>)}
            {lesson.related.length>0&&<section className="section parsha-deep" id="profundiza" aria-labelledby="profundiza-title"><h2 className="section-title" id="profundiza-title">Para profundizar</h2>
              {lesson.related.map(n=>{const note=packet.notes[String(n)];return <details key={n} id={'estudio-'+n} open={loc.hash==='#estudio-'+n}><summary lang={original?'en':undefined}>{original?note.titleEn:note.titleEs}</summary>
                {note.blocks.map((b,i)=><div key={i}><h3>{['El relato','Las fuentes citadas','Aplicación a la vida interior'][i]}</h3><StudyText row={b} original={original} stripPrefix/></div>)}
                <References items={packet.references} refs={note.blocks.flatMap(b=>b.refs)}/>
              </details>})}
            </section>}
          </div>
        </div>
        <p className="parsha-editorial">La edición en español acompaña el texto de referencia en inglés. Las referencias de estudio se distinguen de la aplicación interior del curso.</p>
        <nav className="ig-pager parsha-pager" aria-label="Lecciones vecinas">
          {previous?<Link className="ig-nav-btn" to={link(previous.id,original)}><ArrowLeft size={16} aria-hidden="true"/> {previous.name}</Link>:<span/>}
          <Link className="ig-nav-btn" to={base+'#lessons'}>Todas las lecciones</Link>
          {next?<Link className="ig-nav-btn" to={link(next.id,original)}>{next.name} <ArrowRight size={16} aria-hidden="true"/></Link>:<span/>}
        </nav>
      </div>
    </>}
  </div>;
}
