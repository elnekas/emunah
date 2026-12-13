import React from 'react';
import { Link } from 'react-router-dom';
import { lessonLedgerAdditions } from '@/data/lesson-ledger-additions';
import { conceptVisual } from '@/data/concept-visuals';
import { libraryPath } from '@/data/source-library';
import { verifiedApplicationOccurrences } from '@/lib/recording-first';
import FigureCard from '@/components/lesson/chapter/FigureCard';

import ExplanatoryVisual from '@/components/lesson/ExplanatoryVisual';
import { explanatoryVisual } from '@/data/explanatory-visuals';

export default function LedgerAdditions({lessonKey,ordinal,language,shownExplanation}) {
  const items=(lessonLedgerAdditions[lessonKey]||[]).filter(x=>x.after===ordinal);
  if(!items.length) return null;
  const es=language==='es';
  const reviewed=items.every(item=>item.reviewedApplication);
  return <aside className="mx-auto my-8 max-w-3xl rounded-2xl border border-border p-5 sm:p-8" aria-label={reviewed?(es?'Aplicaciones de la clase':'Class applications'):(es?'Borradores vinculados de la clase':'Draft additions from the original classes')}>
    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{reviewed?(es?'Aplicación · desde la clase':'Application · from the class'):(es?'Borrador del curso · desde la grabación':'Curriculum draft · from the original recording')}</p>
    {items.map(item=>{
      const [heading,body,...labels]=item[language]||item.en;
      const visual=conceptVisual(item.concept);
      const art=visual?.art || item.artwork;
      const explanation=explanatoryVisual(item.concept);
      return <section className="mb-6 last:mb-0" key={item.concept} id={'draft-'+item.concept.toLowerCase().replace('.','-')}>
        <h3 className="mb-2 text-lg font-semibold">{heading}</h3>
        {visual&&art&&<img className="mb-3 aspect-[2/1] w-full rounded-lg object-contain bg-muted" src={art} alt="" loading="lazy" />}
        <div className={!visual&&art?'grid gap-4 sm:grid-cols-[1fr_6rem]':'grid gap-3'}>
          <p className="text-sm leading-relaxed">{body}</p>
          {!visual&&art&&<img className="hidden h-24 w-full rounded-md object-cover sm:block" src={art} alt="" loading="lazy"/>}
        </div>
        {explanation && explanation===shownExplanation ? null : explanation ? <div className="mt-3"><ExplanatoryVisual visual={explanation} language={language} /></div> : item.kind==='parallel' ? <ul className="mt-3 grid gap-2 sm:grid-cols-3" aria-label={es?'Comparación':'Comparison'}>
          {labels.map((label,i)=><li className="rounded-lg border border-border p-3 text-sm leading-snug" key={i}>{label}</li>)}
        </ul> : <div className="mt-3"><FigureCard figure={{kind:'stages',steps:labels.map((primary,p)=>({primary,p}))}} reveal={false} language={language} /></div>}
        {item.references?.length>0&&<ul className="mt-2 flex flex-wrap gap-x-3 text-xs text-muted-foreground" aria-label={es?"Lecturas complementarias":"Further reading"}>
          {item.references.map(ref=><li key={ref.url}><a href={ref.url} rel="noreferrer" target="_blank" className="underline underline-offset-4">{es?ref.es:ref.en}</a></li>)}
        </ul>}
        {item.source&&<Link className="mt-3 inline-block text-xs underline underline-offset-4" to={libraryPath({source:item.source,time:item.time})}>{es?'Ver este momento de la clase':'Watch this moment in the class'}</Link>}
        {verifiedApplicationOccurrences(item).filter(moment=>moment[language] || moment.en).map(moment=><div key={moment.beat}>
          <Link className="mt-2 inline-block text-xs underline underline-offset-4" to={libraryPath({source:moment.source,time:moment.time})}>{moment[language] || moment.en}</Link>
        </div>)}
      </section>;
    })}
  </aside>;
}
