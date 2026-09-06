import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function HomeSources() {
  const [sources, setSources] = useState([]);
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    Promise.all([base44.entities.SourceTranscript.list('transcript_key', 200), base44.entities.LessonContent.filter({ course_key: 'emunah-main', publication_status: 'published' }, 'lesson_number', 200)])
      .then(([references, lessons]) => { if (!cancelled) { setSources(references); setRecordings(lessons.filter(l => /^https?:\/\//.test(l.audio_url || ''))); } })
      .catch(err => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);
  return <><h2 className="sec-heading">Source Library</h2>
    {loading ? <p role="status" className="text-muted-foreground">Loading sources…</p> : error ? <p role="alert" className="text-destructive">{error}</p> : <>
      <p className="sec-sub">{sources.length} source references · {recordings.length} public recording links</p>
      {!recordings.length && <p className="mb-6 text-muted-foreground">Public audio links have not been supplied yet; importing a transcript does not upload its recording.</p>}
      <div className="source-grid">{recordings.map(l => <a className="source-card" key={l.id} href={l.audio_url} target="_blank" rel="noopener noreferrer"><h3 className="source-card-title">{l.title_en}</h3><span className="text-accent text-sm">Listen to recording</span></a>)}</div>
      <div className="source-grid mt-6">{sources.map(source => <article className="source-card" key={source.id}><h3 className="source-card-title">{source.transcript_key}</h3><p className="text-sm text-muted-foreground">{source.date || 'Source reference'}</p></article>)}</div>
      {!sources.length && <p className="text-muted-foreground">No source references imported yet.</p>}
    </>}
  </>;
}