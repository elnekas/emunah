import React from 'react';
import { Link } from 'react-router-dom';
import useStudyLink from '@/hooks/useStudyLink';
import { classMeta, linkedLessons } from '@/data/source-library';
import { sourceBlurbs } from '@/data/source-blurbs';
import SourceWatch from '@/components/home/SourceWatch';
import { sourceTitle } from '@/data/source-titles';

export default function SourceReferenceCard({ source, lessonsByKey, isAdmin, requestedTime }) {
  const meta = classMeta(source.transcript_key);
  const title = sourceTitle(source.transcript_key, meta?.lang);
  const studyLink = useStudyLink();
  const language = meta?.lang || (source.language_profile === 'es' ? 'es' : 'en');
  const blurb = meta?.description || sourceBlurbs[source.transcript_key];
  const related = linkedLessons(source.transcript_key).filter(key => lessonsByKey.has(key));
  const driveId = isAdmin && /^[A-Za-z0-9_-]{20,}$/.test(source.audio_source_id || '') ? source.audio_source_id : '';
  return (
    <article className="source-card">
      <h3 className="source-card-title">{title}</h3>
      <p className="text-sm text-muted-foreground">
        {[source.date, meta && (meta.lang === 'es' ? 'Español' : 'English'), meta && Math.round(meta.seconds / 60) + ' min'].filter(Boolean).join(' · ') || 'Source reference'}
      </p>
      {source.transcript_key === 'T14' && <p className="mt-1 text-xs text-muted-foreground">Same audio as another catalogue entry, indexed here under a different topic.</p>}
      {['T03','T07'].includes(source.transcript_key) && <p className="mt-1 text-xs text-muted-foreground">Study recap, not a live class recording.</p>}
      {source.transcript_key === 'EMU-L26-R060' && <p className="mt-2 text-sm"><Link to="/courses/jewish-calendar/kislev-chanukah">Read the illustrated Jewish Calendar lesson</Link></p>}
      {blurb && <p lang={meta?.lang || 'en'} className="mt-2 text-sm leading-relaxed text-foreground">{blurb}</p>}
      {related.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {related.map(key => (
            <li key={key}>
              <Link className="underline underline-offset-2" to={studyLink('/lesson/' + key)}>
                {lessonsByKey.get(key)?.[meta?.lang === 'es' ? 'title_es' : 'title_en'] || key}
              </Link>
              {meta?.exact.includes(key) && <span className="ml-2 text-xs text-muted-foreground">Excerpt source</span>}
            </li>
          ))}
        </ul>
      )}
      <SourceWatch sourceKey={source.transcript_key} title={title} language={language} seconds={meta?.seconds} lessons={lessonsByKey} requestedTime={requestedTime} />
      {driveId && <a className="mt-3 inline-block text-sm underline underline-offset-2" href={'https://drive.google.com/file/d/' + driveId + '/view'} target="_blank" rel="noopener noreferrer">Open private original in Drive</a>}
    </article>
  );
}
