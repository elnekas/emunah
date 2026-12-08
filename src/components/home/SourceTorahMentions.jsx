import React from 'react';
import { Play } from 'lucide-react';
import { torahTime } from '@/lib/torah-citations';
import TorahCitationQuote from '@/components/lesson/TorahCitationQuote';
import '@/components/lesson/torah-citations.css';

export default function SourceTorahMentions({ citations, language, ready, onSeek }) {
  const es = language === 'es';
  const spoken = citations.filter(citation => !citation.parallel);
  const related = citations.filter(citation => citation.parallel);
  return <aside id="source-watch-torah" className="source-watch-cues source-watch-torah" aria-labelledby="source-watch-torah-title" lang={language}>
    <header id="source-watch-torah-title">{es ? 'Fuentes mencionadas' : 'Sources mentioned'}</header>
    <p>{es ? 'Una selección de citas verificadas en esta clase.' : 'Selected references verified in this recording.'}</p>
    {spoken.length > 0 && !ready && <p>{es ? 'Los enlaces de tiempo se activan al cargar el audio.' : 'Timestamp controls become available once the audio loads.'}</p>}
    {spoken.map((citation, index) => <TorahCitationQuote key={citation.id + ':' + citation.at + ':' + index} citation={citation} language={language}>
      <button type="button" className="torah-citation-seek" onClick={() => onSeek(citation.at)} disabled={!ready}
        aria-label={(es ? 'Ir a ' : 'Jump to ') + torahTime(citation.at) + ': ' + citation.ref}>
        <Play size={14} aria-hidden="true" /><time>{torahTime(citation.at)}</time><span>{es ? 'Ir al momento' : 'Jump to mention'}</span>
      </button>
    </TorahCitationQuote>)}
    {related.length > 0 && <section className="mt-4" aria-label={es ? 'Referencias relacionadas' : 'Related references'}>
      <h3 className="my-2 text-sm font-semibold">{es ? 'Referencias relacionadas' : 'Related references'}</h3>
      {related.map((citation, index) => <TorahCitationQuote key={citation.id + ':' + index} citation={citation} language={language} />)}
    </section>}
  </aside>;
}
