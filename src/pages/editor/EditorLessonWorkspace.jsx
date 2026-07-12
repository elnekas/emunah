import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import StatusBadge from '@/components/StatusBadge';
import { ArrowLeft } from 'lucide-react';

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
    const fetchData = async () => {
      try {
        const [lessonResults, beatResults, chunkResults, coverageResults] = await Promise.all([
          base44.entities.LessonContent.filter({ lesson_key: lessonKey }),
          base44.entities.TeachingBeat.filter({ lesson_key: lessonKey }),
          base44.entities.SourceChunk.filter({ destination_lesson_key: lessonKey }),
          base44.entities.CoverageLink.filter({ lesson_key: lessonKey }),
        ]);

        setLesson(lessonResults[0] || null);
        setBeats(beatResults.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
        setChunks(chunkResults);
        setCoverageLinks(coverageResults);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchData();
  }, [lessonKey]);

  const updateStatus = async (field, value) => {
    try {
      await base44.entities.LessonContent.update(lesson.id, { [field]: value });
      setLesson({ ...lesson, [field]: value });
    } catch (err) {
      setError(err.message);
    }
  };

  const updateCoverageLink = async (linkId, field, value) => {
    try {
      await base44.entities.CoverageLink.update(linkId, { [field]: value });
      setCoverageLinks(coverageLinks.map(l => l.id === linkId ? { ...l, [field]: value } : l));
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="p-8 text-muted-foreground">Loading lesson workspace…</div>;
  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;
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
    <div className="p-8 max-w-5xl">
      <Link to="/editor/lessons" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Lessons
      </Link>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-xs tracking-[0.15em] uppercase" style={{ color: 'hsl(30 12% 48%)' }}>
            Lesson {lesson.lesson_number || '—'}
          </span>
          <span className="text-xs font-mono" style={{ color: 'hsl(30 12% 48% / 0.6)' }}>{lesson.lesson_key}</span>
        </div>
        <h1 className="font-display text-3xl font-light" style={{ color: 'hsl(0 0% 10%)' }}>
          {lesson.title_en || lesson.title_es || 'Untitled'}
        </h1>
        {lesson.core_question_en && (
          <p className="mt-3 text-sm italic" style={{ color: 'hsl(30 12% 48%)' }}>{lesson.core_question_en}</p>
        )}
      </div>

      {/* Status Controls */}
      <div className="mb-8 border rounded-sm p-5" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
        <h2 className="text-xs tracking-[0.15em] uppercase mb-4" style={{ color: 'hsl(30 12% 48%)' }}>Workflow Stages</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {statusFields.map((field) => (
            <div key={field.key}>
              <label className="text-xs font-medium block mb-1" style={{ color: 'hsl(30 12% 48%)' }}>{field.label}</label>
              <select
                value={lesson[field.key] || ''}
                onChange={(e) => updateStatus(field.key, e.target.value)}
                className="w-full border rounded-sm px-2 py-1.5 text-sm bg-background"
                style={{ borderColor: 'hsl(30 12% 48% / 0.2)' }}
              >
                {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Beat Outline */}
      <section className="mb-8">
        <h2 className="font-display text-xl font-light mb-4" style={{ color: 'hsl(0 0% 10%)' }}>Beat Outline</h2>
        {beats.length === 0 ? (
          <p className="text-sm text-muted-foreground">No teaching beats defined.</p>
        ) : (
          <div className="space-y-2">
            {beats.map((beat) => (
              <div key={beat.id} className="border rounded-sm p-4" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
                <div className="flex items-start gap-3">
                  <span className="font-display text-lg font-light shrink-0" style={{ color: 'hsl(30 12% 48%)' }}>
                    {String(beat.beat_number).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm">{beat.plan_text_en || beat.plan_text_es || '—'}</p>
                    {beat.editorial_notes && (
                      <p className="mt-2 text-xs italic" style={{ color: 'hsl(30 12% 48%)' }}>Editorial notes: {beat.editorial_notes}</p>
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
        <h2 className="font-display text-xl font-light mb-4" style={{ color: 'hsl(0 0% 10%)' }}>Source Chunks</h2>
        {primaryChunks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No source chunks routed to this lesson.</p>
        ) : (
          <div className="space-y-2">
            {primaryChunks.map((chunk) => (
              <div key={chunk.id} className="border rounded-sm p-4" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="text-xs font-mono" style={{ color: 'hsl(30 12% 48% / 0.6)' }}>{chunk.chunk_id}</span>
                  <div className="flex gap-1.5">
                    {chunk.disposition && <StatusBadge value={chunk.disposition} />}
                    {chunk.human_routing_status && <StatusBadge value={chunk.human_routing_status} label="Routing" />}
                  </div>
                </div>
                {chunk.excerpt_original && (
                  <p className="text-sm mt-2" style={{ color: 'hsl(0 0% 10%)' }}>{chunk.excerpt_original}</p>
                )}
                <div className="flex gap-4 mt-2 text-xs" style={{ color: 'hsl(30 12% 48%)' }}>
                  <span>Words: {chunk.word_count || 0}</span>
                  {chunk.primary_beat && <span>Primary beat: {chunk.primary_beat}</span>}
                  {chunk.language_profile && <span>Lang: {chunk.language_profile}</span>}
                </div>
                {chunk.editorial_note && (
                  <p className="mt-2 text-xs italic" style={{ color: 'hsl(30 12% 48%)' }}>Note: {chunk.editorial_note}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Duplicate / Alternate Chunks */}
      {duplicateChunks.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display text-xl font-light mb-4" style={{ color: 'hsl(0 0% 10%)' }}>Duplicates & Alternates</h2>
          <div className="space-y-2">
            {duplicateChunks.map((chunk) => (
              <div key={chunk.id} className="border rounded-sm p-4" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 96.5%)' }}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <span className="text-xs font-mono" style={{ color: 'hsl(30 12% 48% / 0.6)' }}>{chunk.chunk_id}</span>
                  <div className="flex gap-1.5">
                    {chunk.disposition && <StatusBadge value={chunk.disposition} />}
                    {chunk.duplicate_of_chunk_id && (
                      <span className="text-xs" style={{ color: 'hsl(30 12% 48%)' }}>dup of: {chunk.duplicate_of_chunk_id}</span>
                    )}
                  </div>
                </div>
                {chunk.excerpt_original && (
                  <p className="text-sm mt-2" style={{ color: 'hsl(0 0% 10%)' }}>{chunk.excerpt_original}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Coverage Links */}
      <section className="mb-8">
        <h2 className="font-display text-xl font-light mb-4" style={{ color: 'hsl(0 0% 10%)' }}>Coverage Links</h2>
        {coverageLinks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No coverage links defined.</p>
        ) : (
          <div className="space-y-2">
            {coverageLinks.map((link) => (
              <div key={link.id} className="border rounded-sm p-4" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div className="flex-1 min-w-0">
                    <span className="text-xs font-mono block" style={{ color: 'hsl(30 12% 48% / 0.6)' }}>
                      Chunk: {link.chunk_id} → Beat {link.beat_number || '—'}
                    </span>
                    {link.final_section_id_en && (
                      <span className="text-xs block mt-1" style={{ color: 'hsl(30 12% 48%)' }}>Section: {link.final_section_id_en}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={link.treatment || ''}
                      onChange={(e) => updateCoverageLink(link.id, 'treatment', e.target.value)}
                      className="border rounded-sm px-2 py-1 text-xs bg-background"
                      style={{ borderColor: 'hsl(30 12% 48% / 0.2)' }}
                    >
                      <option value="">—</option>
                      {treatmentOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <label className="flex items-center gap-1.5 text-xs" style={{ color: 'hsl(30 12% 48%)' }}>
                      <input
                        type="checkbox"
                        checked={link.verified_en || false}
                        onChange={(e) => updateCoverageLink(link.id, 'verified_en', e.target.checked)}
                        className="w-4 h-4"
                      />
                      EN
                    </label>
                    <label className="flex items-center gap-1.5 text-xs" style={{ color: 'hsl(30 12% 48%)' }}>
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
                  <p className="mt-2 text-xs italic" style={{ color: 'hsl(30 12% 48%)' }}>{link.editorial_comment}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}