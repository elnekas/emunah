import React,{useEffect,useRef} from 'react';
import {Link,useSearchParams,useNavigate} from 'react-router-dom';
import {entries,readerIds,supported,readerTerms as words} from '@/data/parsha-atlas-reader';
import './atlas-course-reader.css';
const path='/courses/inner-parsha/atlas-reader';
export const readerHref=(lang,id='avraham')=>path+'?'+new URLSearchParams({lang,entry:id});
const alph={en:'English',es:'Español',he:'עברית'};
function Scene({id,lang}){
 if(id==='eden')return <div className="atlas-reader-art scene-eden" aria-hidden="true"><img className="atlas-reader-avraham" src="/visuals/atlas-reader/etz_hadaat.webp" alt=""/><img className="atlas-reader-tent" src="/visuals/atlas-reader/etz_hachaim.webp" alt=""/></div>;
 if(id==='kayin')return <svg viewBox="0 0 280 130" className="atlas-reader-head" aria-hidden="true"><path d="M0 102Q70 84 142 103t138-4M0 113q69-18 134 0t146-3" stroke="#b7a187" strokeWidth="3" fill="none"/><g stroke="#e2bd77" strokeWidth="3" fill="#c99c64">{[70,91,111].map((x,i)=><g key={x} transform={`translate(${x} ${15-i*3})`}><path d="M0 80V30m0 29L-9 47m9 3L9 38m-9 1L-8 27m8 5 6-11"/><ellipse cy="22" ry="9" rx="3"/></g>)}</g></svg>;
 if(entries[id].image)return <div aria-hidden="true" className="atlas-reader-art reader-alone"><img alt="" src={'/visuals/atlas-reader/'+entries[id].image+'.webp'}/></div>;
 if(id==='moach')return <svg className="atlas-reader-head" viewBox="0 0 450 150" aria-hidden="true">
 <path d="M113 131c14-14 17-27 18-36-9-8-14-20-14-32 0-29 21-46 45-46s44 21 44 43c0 8 5 12 10 17q3 4-2 5l-9 2-2 16q-1 8-11 8h-10l1 25" fill="none" stroke="#edc98b" strokeWidth="3"/>
 <path d="M132 60q-3-13 7-18-1-9 10-10 8-9 18-3 14-2 18 10 12 1 14 14-4 12-16 8-10 7-21 0-12 9-19 2-11 0-11-3z" fill="#dec38d"/>
 <path d="M204 61Q243 61 260 39t47-16m-103 42q39 6 56 33t48 21" fill="none" stroke="#bfa577" strokeWidth="2.5"/><circle cx="309" cy="24" r="7" fill="#f0dfb0"/><circle cx="309" cy="119" r="7" fill="#db9a83"/></svg>;
 return <div aria-hidden="true" className={'atlas-reader-art art-'+id}><img alt="" className="atlas-reader-tent" src="/visuals/atlas-reader/tent.webp"/><img alt="" className="atlas-reader-avraham" src="/visuals/atlas-reader/avraham.webp"/></div>;
}
export default function AtlasCourseReader(){
 const navigate=useNavigate(),[q]=useSearchParams(),rawLang=q.get('lang'),lang=supported.includes(rawLang)?rawLang:'es';
 const id=readerIds.includes(q.get('entry'))?q.get('entry'):'bereshit',e=entries[id],t=k=>words[k][lang],head=useRef(null);
 useEffect(()=>{const before=document.title;document.title=e.title[lang]+' · '+t('header');return()=>{document.title=before}},[id,lang]);
 useEffect(()=>{head.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})},[id]);
 const back='/courses/inner-parsha?lang='+lang+'#map';
 return <article className="atlas-course-reader" dir={lang==='he'?'rtl':'ltr'} lang={lang}>
 <nav className="reader-tools"><Link to={back}>{t('course')}</Link><div aria-label={t('language')} className="reader-langs">{supported.map(l=><Link key={l} to={readerHref(l,id)} lang={l} aria-current={lang===l?'true':undefined}>{alph[l]}</Link>)}</div></nav>
 <div className="atlas-reader-hero"><div><span>{t('header')} · {e.kind[lang]}</span><h1 ref={head} tabIndex={-1}>{e.title[lang]}</h1><p>{e.tag[lang]}</p></div><Scene id={id} lang={lang}/></div>
 <label className="reader-select">{t('browse')} · {t('scope')}<select value={id} onChange={ev=>navigate(readerHref(lang,ev.target.value))}>{readerIds.map(k=><option key={k} value={k}>{entries[k].title[lang]}</option>)}</select></label>
 <div className="reader-body">
 {['story','world','inner'].map((k,i)=><section className="reader-chapter" key={k}><span aria-hidden="true">0{i+1}</span><div><h2>{t(k)}</h2><p>{e[k][lang]}</p>{k==='inner'&&<small>{t('note')}</small>}</div></section>)}
 {e.steps.length>0&&<section className="reader-steps"><h2>{['lech-lecha','bereshit'].includes(id)?t('ali'):t('timeline')}</h2><ol>{e.steps.map((s,i)=><li key={i}><span aria-hidden="true">{i+1}</span><div><h3>{s.title[lang]}</h3><p>{s.body[lang]}</p><a href={s.url} rel="noopener noreferrer">{t('reference')}{s.verse&&<> <bdi>{s.verse}</bdi></>} ↗</a></div></li>)}</ol></section>}
 <section className="reader-reflect"><h2>{t('reflect')}</h2><p>{e.reflect[lang]}</p></section>
 <section className="reader-sources"><h2>{t('sources')}</h2>{e.refs.map(r=><a href={r.path} rel="noopener noreferrer" key={r.path}>{r.title[lang]} ↗</a>)}</section>
 <nav className="reader-list" aria-label={t('connected')}><span>{t('connected')}</span>{e.connections.map(k=><Link key={k} to={readerHref(lang,k)}>{entries[k].title[lang]}</Link>)}</nav>
 </div></article>
}
