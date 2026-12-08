import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useStudyLink from '@/hooks/useStudyLink';
import { base44 } from '@/api/base44Client';
import SourceReferenceCard from '@/components/home/SourceReferenceCard';
import { classMeta, editedSourceReferences, libraryPath, linkedLessons } from '@/data/source-library';

export default function HomeSources({ isAdmin = false }) {
  const [params] = useSearchParams();
  const studyLink = useStudyLink();
  const lesson = params.get('lesson');
  const sourceKey = params.get('source');
  const seek = params.get('t');
  const requestedTime = sourceKey && seek!==null && /^\d{1,5}(?:\.\d{1,3})?$/.test(seek) ? Number(seek) : null;
  const [state, setState] = useState({ loading: true, sources: [], lessons: [], error: '' });
  useEffect(() => {
    let cancelled = false;
    Promise.all([base44.entities.SourceTranscript.list('transcript_key', 200),
      base44.entities.LessonContent.filter({ course_key: 'emunah-main', publication_status: 'published' }, 'lesson_number', 200)])
      .then(([sources, lessons]) => { if (!cancelled) setState({ loading: false, sources, lessons, error: '' }); })
      .catch(err => { if (!cancelled) setState({ loading: false, sources: [], lessons: [], error: err.message || 'Could not load sources.' }); });
    return () => { cancelled = true; };
  }, []);
  const lessons = new Map(state.lessons.map(record => [record.lesson_key, record]));
  const seen = new Set(state.sources.map(s => s.transcript_key));
  const filtered = [...state.sources, ...editedSourceReferences.filter(s => !seen.has(s.transcript_key))].filter(s => (!sourceKey || s.transcript_key === sourceKey) && (!lesson || linkedLessons(s.transcript_key).includes(lesson)));
  const recent = filtered.filter(s => classMeta(s.transcript_key)).sort((a, b) => classMeta(b.transcript_key).date.localeCompare(classMeta(a.transcript_key).date) || classMeta(b.transcript_key).n - classMeta(a.transcript_key).n);
  const earlier = filtered.filter(s => !classMeta(s.transcript_key));
  const renderGrid = records => <div className="source-grid">{records.map(s => <SourceReferenceCard key={s.transcript_key} source={s} lessonsByKey={lessons} isAdmin={isAdmin} requestedTime={requestedTime} />)}</div>;
  const publicFull = state.lessons.filter(l => /^https?:\/\//.test(l.audio_url || ''));
  return <><h2 className="sec-heading">Source Library</h2>
    {(lesson || sourceKey) && <div className="mb-4 flex flex-wrap gap-4 text-sm">
      <Link className="underline underline-offset-2" to={studyLink(libraryPath())}>All sources</Link>
      {lesson && <Link className="underline underline-offset-2" to={studyLink('/lesson/' + lesson)}>Back to lesson</Link>}
      {sourceKey && lesson && <Link className="underline underline-offset-2" to={studyLink(libraryPath({ lesson }))}>All sources for this lesson</Link>}
    </div>}
    {state.loading ? <p role="status" className="text-muted-foreground">Loading sources…</p> : state.error ? <p role="alert" className="text-destructive">{state.error}</p> : <>
      <p className="sec-sub">{filtered.length} source {filtered.length === 1 ? 'reference' : 'references'}{lesson && !sourceKey ? ' · ' + (lessons.get(lesson)?.title_en || lesson) : ''}</p>
      <p className="mb-5 text-sm text-muted-foreground">Play class recordings in the order they were taught. Edited classes are labeled in the player. Classes aligned in spoken order are marked separately from recordings with visuals for selected passages.</p>
      {!lesson && !sourceKey && publicFull.length > 0 && <div className="source-grid mb-6">{publicFull.map(l => <a className="source-card" key={l.id} href={l.audio_url} target="_blank" rel="noopener noreferrer"><h3 className="source-card-title">{l.title_en}</h3>Listen to recording</a>)}</div>}
      {recent.length > 0 && <><h3 className="mb-3 text-sm font-semibold">{sourceKey ? 'Class reference' : 'Recent classes'}</h3>{renderGrid(recent)}</>}
      {earlier.length > 0 && (lesson || sourceKey ? renderGrid(earlier) : <section className="mt-7 border-t border-border pt-3"><h3 className="mb-4 text-sm font-semibold">Earlier classes ({earlier.length})</h3>{renderGrid(earlier)}</section>)}
      {!filtered.length && <p className="text-muted-foreground">No source references found.</p>}
    </>}
  </>;
}