import React, {useState} from 'react';
import {COPY, readingRows, readingGroup, discussId, displayLocator} from './reviewed-reading-model.mjs';
import './reviewed-reading-shelf.css';

// Lives inside the original .okd-grounding-drawer. No chat is created, fetched,
// selected, or sent on mount, expand, change of passage, or link click.
function ReadingList({rows,lang,activeStudyId,busy,onStudy}) {
  const [selected,setSelected] = useState('');
  const c = COPY[lang];
  const row = rows.find(s=>s.id===selected);
  const readings=readingGroup(rows,row);
  const locator = s => displayLocator(s,lang)+(s.excerptParts>1?' · '+c.part+' '+s.excerptPart+'/'+s.excerptParts:'');
  return <section className="okd-reading" lang={lang} dir={lang==='he'?'rtl':'ltr'} aria-label={c.title}>
    <div className="okd-reading-head"><strong>{c.title}</strong><span aria-hidden="true">{rows.length}</span></div>
    <p className="okd-reading-guide">{c.guide}</p>
    <label className="okd-reading-pick">{c.pick}
      <select value={row?.id || ''} onChange={e=>setSelected(e.currentTarget.value)}>
        <option value="">{c.placeholder}</option>
        {rows.map(s=><option key={s.id} value={s.id}>{locator(s)}</option>)}
      </select>
    </label>
    {readings.length>1 && <p className="okd-reading-guide"><strong>{c[row.personaIds[0]==='leah'?'leahPair':'miriamPair']}</strong></p>}
    {readings.map(row=><article key={row.id} className="okd-grounding-excerpt okd-reading-entry" aria-label={locator(row)}>
      <div className="okd-reading-kind">{row.kind==='related-reading'?c.hillelReading:c.text}</div>
      <strong dir="auto">{locator(row)}</strong>
      <blockquote lang="he" dir="rtl">{row.hebrew}</blockquote>
      <p className="okd-reading-edition">{c.edition}: <bdi>{row.version}</bdi> · {c.rights}: <bdi>{row.license==='CC0'?'CC0':c.pd}</bdi></p>
      <div className="okd-reading-actions">
        <a href={row.url} target="_blank" rel="noopener noreferrer">{c.open} <span aria-hidden="true">↗</span></a>
        {row.id===activeStudyId?<small>{c.active}</small>:
          row.usePolicy==='source-panel-only'?<small>{c.browse}</small>:
          typeof onStudy==='function' && <button type="button" className="okd-btn-chip" disabled={busy} onClick={()=>{
            const id=discussId(rows,selected,busy,activeStudyId); if(id) onStudy(id);
          }}>{c.study}</button>}
      </div>
    </article>)}
  </section>;
}
export default function ReviewedReadingShelf({rows,lang='en',personaId,explicitIndividual=false,onStudy,busy=false,activeStudyId=null}) {
  const scoped=readingRows(rows,personaId,explicitIndividual);
  if(!scoped.length) return null;
  const locale=Object.hasOwn(COPY,lang)?lang:'en';
  return <ReadingList key={personaId+':'+locale} rows={scoped} lang={locale} onStudy={onStudy} busy={busy} activeStudyId={activeStudyId}/>;
}
