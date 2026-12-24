import React from 'react';
import {Play} from 'lucide-react';
import {torahTime} from '@/lib/torah-citations';
import {r060SourceRows,r060RelationLabels} from '@/lib/r060-source-panel.js';
import TorahCitationQuote from '@/components/lesson/TorahCitationQuote';

export default function R060TorahMentions({citations, language, ready, onSeek}) {
  const es=language==='es', rows=r060SourceRows(citations);
  if(!ready||!rows.length) return null;
  return <aside id="source-watch-torah" className="source-watch-cues source-watch-torah" aria-labelledby="source-watch-torah-title" lang={language}>
    <header id="source-watch-torah-title">{es?'Lecturas relacionadas':'Related readings'}</header>
    <p>{es?'Los textos que siguen acompañan la clase. Los enlaces de tiempo llevan a la explicación relacionada, no a una cita literal del texto.':'These texts accompany the class. Each time link takes you to the related discussion, not to a reading of the quoted text.'}</p>
    {rows.map(({citation,relatedAt,kind})=><TorahCitationQuote key={citation.id} citation={citation} language={language}>
      <p className="torah-citation-ref">{r060RelationLabels[kind][es?1:0]}</p>
      {relatedAt!==null&&<button type="button" className="torah-citation-seek" onClick={()=>onSeek(relatedAt)}
        aria-label={(es?'Escuchar el pasaje relacionado con ':'Hear the discussion related to ')+citation.ref+' ('+torahTime(relatedAt)+')'}>
        <Play size={14} aria-hidden="true"/><time>{torahTime(relatedAt)}</time><span>{es?'Escuchar la explicación':'Hear the discussion'}</span>
      </button>}
    </TorahCitationQuote>)}
  </aside>;
}
