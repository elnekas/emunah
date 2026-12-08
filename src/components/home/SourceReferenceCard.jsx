import React from 'react';
import { Link } from 'react-router-dom';
import { classMeta, linkedLessons } from '@/data/source-library';
import { sourceBlurbs } from '@/data/source-blurbs';
import { sourceTitle } from '@/data/source-titles';

export default function SourceReferenceCard({ source, lessonsByKey, isAdmin }) {
  const meta = classMeta(source.transcript_key);
  const blurb = sourceBlurbs[source.transcript_key];
  const related = linkedLessons(source.transcript_key).filter(key => lessonsByKey.has(key));
  const driveId = isAdmin && /^[A-Za-z0-9_-]{20,}$/.test(source.audio_source_id || '') ? source.audio_source_id : '';
  return (
    <article className="source-card">
      <h3 className="source-card-title">{sourceTitle(source.transcript_key, meta?.lang)}</h3>
      <p className="text-sm text-muted-foreground">
        {[source.date, meta && (meta.lang === 'es' ? 'Español' : 'English'), meta && Math.round(meta.seconds / 60) + ' min'].filter(Boolean).join(' · ') || 'Source reference'}
      </p>
      {blurb && <p lang={meta?.lang || 'en'} className="mt-2 text-sm leading-relaxed text-foreground">{blurb}</p>}
      {related.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {related.map(key => (
            <li key={key}>
              <Link className="underline underline-offset-2" to={'/lesson/' + key}>
                {lessonsByKey.get(key)?.[meta?.lang === 'es' ? 'title_es' : 'title_en'] || key}
              </Link>
              {meta?.exact.includes(key) && <span className="ml-2 text-xs text-muted-foreground">Excerpt source</span>}
            </li>
          ))}
        </ul>
      )}
      {driveId && <a className="mt-3 inline-block text-sm underline underline-offset-2" href={'https://drive.google.com/file/d/' + driveId + '/view'} target="_blank" rel="noopener noreferrer">Open private original in Drive</a>}
    </article>
  );
}
