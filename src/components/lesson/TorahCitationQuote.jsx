import React, { useId } from 'react';
import { ArrowUpRight } from 'lucide-react';

export default function TorahCitationQuote({ citation, language, children }) {
  const headingId = useId();
  const es = language === 'es';
  const title = citation.titles?.[es ? 'es' : 'en'] || citation.ref;
  const languages = language === 'both' ? ['en', 'es'] : [es ? 'es' : 'en'];
  return <article className="torah-citation" aria-labelledby={headingId}>
    <h3 id={headingId}>
      {citation.url ? <a href={citation.url} target="_blank" rel="noopener noreferrer">
        {title}<ArrowUpRight size={14} aria-hidden="true" />
      </a> : title}
    </h3>
    {title !== citation.ref && <p className="torah-citation-ref">{citation.ref}</p>}
    {citation.he && <blockquote className="torah-citation-hebrew" lang="he" dir="rtl">{citation.he}</blockquote>}
    {languages.map(lang => citation[lang] && <blockquote key={lang} className="torah-citation-translation" lang={lang}>
      {citation[lang]}
    </blockquote>)}
    {children}
  </article>;
}
