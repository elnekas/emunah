import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import StatusBadge from '@/components/StatusBadge';
import InfographicEditor from '@/components/editor/InfographicEditor';
import { ArrowLeft, ExternalLink } from 'lucide-react';

const statusFields = [
  { key: 'coverage_status', label: 'Coverage', options: ['not_imported', 'imported', 'review_needed', 'verified'] },
  { key: 'editorial_status', label: 'Editorial', options: ['source_skeleton', 'prose_draft', 'editorial_review', 'approved'] },
  { key: 'prose_status', label: 'Prose', options: ['not_started', 'drafting', 'ready_for_review', 'approved'] },
  { key: 'infographic_status', label: 'Infographic', options: ['not_started', 'brief_ready', 'in_production', 'ready_for_review', 'approved'] },
  { key: 'teacher_notes_status', label: 'Teacher Notes', options: ['not_started', 'drafting', 'ready_for_review', 'approved'] },
  { key: 'translation_status', label: 'Translation', options: ['not_started', 'in_progress', 'ready_for_review', 'approved'] },
  { key: 'publication_status', label: 'Publication', options: ['unpublished', 'ready_for_publish', 'published'] },
];

const treatmentOptions = ['FULL', 'MERGED', 'RECAP', 'ALTERNATE', 'OMIT_ADMIN'];

export default function EditorLessonWorkspace() {
  const { lessonKey } = useParams();
  const [lesson, setLesson] = useState(null);
  const [beats, setBeats] = useState([]);
  const [chunks, setChunks] = useState([]);
  const [coverageLinks, setCoverageLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [lessonResults, beatResults, chunkResults, coverageResults] = await Promise.all([
          base44.entities.LessonContent.filter({ lesson_key: lessonKey }),
          base44.entities.TeachingBeat.filter({ lesson_key: lessonKey }),
          base44.entities.SourceChunk.filter({ destination_lesson_key: lessonKey }),
          base44.entities.CoverageLink.filter({ lesson_key: lessonKey }),
        ]);

        if (cancelled) return;
        setLesson(lessonResults[0] || null);
        setBeats(beatResults.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
        setChunks(chunkResults);
        setCoverageLinks(coverageResults);
        setLoading(false);
      } catch (err) {
        if (!cancelled) { setError(err.message); setLoading(false); }
      }
    };
    fetchData();
    return () => { cancelled = true; };
  }, [lessonKey]);

  const updateStatus = async (field, value) => {
    try {
      await base44.entities.LessonContent.update(lesson.id, { [field]: value });
      setLesson(current => ({ ...current, [field]: value }));
    } catch (err) {
      setError(err.message);
    }
  };

  const updateCoverageLink = async (linkId, field, value) => {
    try {
      await base44.entities.CoverageLink.update(linkId, { [field]: value });
      setCoverageLinks(current => current.map(l => l.id === linkId ? { ...l, [field]: value } : l));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="p-8 text-muted-foreground">Loading lesson workspace…</div>;
  if (error && !lesson) return <div className="p-8 text-destructive">Error: {error}</div>;
  if (!lesson) return (
    <div className="p-8">
      <Link to="/editor/lessons" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Lessons
      </Link>
      <p className="text-muted-foreground">Lesson not found.</p>
    </div>
  );

  const duplicateChunks = chunks.filter(c => c.disposition === 'ALREADY_COVERED_ALTERNATE_WORDING' || c.duplicate_of_chunk_id);
  const primaryChunks = chunks.filter(c => c.disposition !== 'ALREADY_COVERED_ALTERNATE_WORDING' && !c.duplicate_of_chunk_id);

  return (
    <div className="p-4 md:p-8 max-w-5xl">
      {error && <p role="alert" className="mb-4 text-destructive">{error}<button className="ml-3 underline" onClick={() => setError(null)}>Dismiss</button></p>}
      <Link to="/editor/lessons" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Lessons
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="emunah-eyebrow-wide">Lesson {lesson.lesson_number || '—'}</span>
          <span className="text-xs font-mono text-muted-foreground" style={{ opacity: 0.6 }}>{lesson.lesson_key}</span>
        </div>
        <h1 className="font-body text-lg font-medium text-foreground">
          {lesson.title_en || lesson.title_es || 'Untitled'}
        </h1>
        {lesson.core_question_en && (
          <p className="mt-2 text-sm italic text-muted-foreground">{lesson.core_question_en}</p>
        )}
        <Link to={`/lesson/${lesson.lesson_key}`} className="inline-flex items-center gap-1.5 mt-4 text-sm font-medium text-accent">
          Preview lesson <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Status Controls */}
      <div className="mb-8 emunah-surface p-5">
        <h2 className="emunah-eyebrow-wide mb-4">Workflow Stages</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {statusFields.map((field) => (
            <div key={field.key}>
              <label className="text-xs font-medium block mb-1 text-muted-foreground">{field.label}</label>
              <select
                value={lesson[field.key] || ''}
                onChange={(e) => updateStatus(field.key, e.target.value)}
                className="emunah-select"
              >
                {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>

      <InfographicEditor
        key={lesson.id}
        lesson={lesson}
        onSaved={(diagram) => setLesson((current) => ({ ...current, diagram, infographic_status: 'in_production' }))}
      />

      {/* Beat Outline */}
      <section className="mb-8">
        <h2 className="font-body text-sm font-medium mb-4 text-foreground">Beat Outline</h2>
        {beats.length === 0 ? (
          <p className="text-sm text-muted-foreground">No teaching beats defined.</p>
        ) : (
          <div className="space-y-2">
            {beats.map((beat) => (
              <div key={beat.id} className="emunah-surface p-4">
                <div className="flex flex-wrap items-start gap-3">
                  <span className="font-body text-base font-light shrink-0 text-muted-foreground">
                    {String(beat.beat_number).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{beat.plan_text_en || beat.plan_text_es || '—'}</p>
                    {beat.editorial_notes && (
                      <p className="mt-2 text-xs italic text-muted-foreground">Editorial notes: {beat.editorial_notes}</p>
                    )}
                  </div>
                  {beat.source_status && <StatusBadge value={beat.source_status} />}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Source Chunks */}
      <section className="mb-8">
        <h2 className="font-body text-sm font-medium mb-4 text-foreground">Source Chunks</h2>
        {primaryChunks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No source chunks routed to this lesson.</p>
        ) : (
          <div className="space-y-2">
            {primaryChunks.map((chunk) => (
              <div key={chunk.id} className="emunah-surface p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <span className="text-xs font-mono text-muted-foreground" style={{ opacity: 0.6 }}>{chunk.chunk_id}</span>
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {chunk.disposition && <StatusBadge value={chunk.disposition} />}
                    {chunk.human_routing_status && <StatusBadge value={chunk.human_routing_status} label="Routing" />}
                  </div>
                </div>
                {chunk.excerpt_original && (
                  <p className="text-sm mt-2 text-foreground">{chunk.excerpt_original}</p>
                )}
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <span>Words: {chunk.word_count || 0}</span>
                  {chunk.primary_beat && <span>Primary beat: {chunk.primary_beat}</span>}
                  {chunk.language_profile && <span>Lang: {chunk.language_profile}</span>}
                </div>
                {chunk.editorial_note && (
                  <p className="mt-2 text-xs italic text-muted-foreground">Note: {chunk.editorial_note}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Duplicate / Alternate Chunks */}
      {duplicateChunks.length > 0 && (
        <section className="mb-8">
          <h2 className="font-body text-sm font-medium mb-4 text-foreground">Duplicates & Alternates</h2>
          <div className="space-y-2">
            {duplicateChunks.map((chunk) => (
              <div key={chunk.id} className="emunah-surface-muted p-4">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <span className="text-xs font-mono text-muted-foreground" style={{ opacity: 0.6 }}>{chunk.chunk_id}</span>
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {chunk.disposition && <StatusBadge value={chunk.disposition} />}
                    {chunk.duplicate_of_chunk_id && (
                      <span className="text-xs text-muted-foreground">dup of: {chunk.duplicate_of_chunk_id}</span>
                    )}
                  </div>
                </div>
                {chunk.excerpt_original && (
                  <p className="text-sm mt-2 text-foreground">{chunk.excerpt_original}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Coverage Links */}
      <section className="mb-8">
        <h2 className="font-body text-sm font-medium mb-4 text-foreground">Coverage Links</h2>
        {coverageLinks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No coverage links defined.</p>
        ) : (
          <div className="space-y-2">
            {coverageLinks.map((link) => (
              <div key={link.id} className="emunah-surface p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-mono block text-muted-foreground" style={{ opacity: 0.6 }}>
                      Chunk: {link.chunk_id} → Beat {link.beat_number || '—'}
                    </span>
                    {link.final_section_id_en && (
                      <span className="text-xs block mt-1 text-muted-foreground">Section: {link.final_section_id_en}</span>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <select
                      value={link.treatment || ''}
                      onChange={(e) => updateCoverageLink(link.id, 'treatment', e.target.value)}
                      className="emunah-select text-xs"
                    >
                      <option value="">—</option>
                      {treatmentOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={link.verified_en || false}
                        onChange={(e) => updateCoverageLink(link.id, 'verified_en', e.target.checked)}
                        className="w-4 h-4"
                      />
                      EN
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={link.verified_es || false}
                        onChange={(e) => updateCoverageLink(link.id, 'verified_es', e.target.checked)}
                        className="w-4 h-4"
                      />
                      ES
                    </label>
                  </div>
                </div>
                {link.editorial_comment && (
                  <p className="mt-2 text-xs italic text-muted-foreground">{link.editorial_comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}