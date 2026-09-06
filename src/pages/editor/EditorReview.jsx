import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import StatusBadge from '@/components/StatusBadge';

export default function EditorReview() {
  const [unresolvedChunks, setUnresolvedChunks] = useState([]);
  const [unsupportedBeats, setUnsupportedBeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [chunks, beats] = await Promise.all([
          base44.entities.SourceChunk.list(),
          base44.entities.TeachingBeat.list(),
        ]);
        setUnresolvedChunks(chunks.filter(c => c.human_routing_status === 'unresolved'));
        setUnsupportedBeats(beats.filter(b => b.source_status === 'THIN' || b.source_status === 'DEVELOP_OR_REROUTE'));
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 text-muted-foreground">Loading review queue…</div>;
  if (error) return <div className="p-8 text-destructive">Error: {error}</div>;

  return (
    <div className="p-4 md:p-8 max-w-5xl">
      <h1 className="font-body text-base font-medium text-foreground mb-1">Review Queue</h1>
      <p className="text-sm text-muted-foreground mb-8">Unresolved source chunks and beats needing attention</p>

      {/* Unresolved Chunks */}
      <section className="mb-10">
        <h2 className="font-body text-sm font-medium mb-4 text-foreground">
          Unresolved Chunks ({unresolvedChunks.length})
        </h2>
        {unresolvedChunks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No unresolved chunks. All source material has been routed.</p>
        ) : (
          <div className="space-y-2">
            {unresolvedChunks.map((chunk) => (
              <Link
                key={chunk.id}
                to={chunk.destination_lesson_key ? `/editor/lessons/${chunk.destination_lesson_key}` : '/editor/lessons'}
                className="block emunah-surface p-4 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                  <span className="text-xs font-mono text-muted-foreground" style={{ opacity: 0.6 }}>{chunk.chunk_id}</span>
                  {chunk.disposition && <StatusBadge value={chunk.disposition} />}
                </div>
                {chunk.excerpt_original && (
                  <p className="text-sm text-foreground">
                    {chunk.excerpt_original.length > 200 ? chunk.excerpt_original.substring(0, 200) + '…' : chunk.excerpt_original}
                  </p>
                )}
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                  <span>Words: {chunk.word_count || 0}</span>
                  {chunk.destination_lesson_key && <span>→ {chunk.destination_lesson_key}</span>}
                  {chunk.primary_beat && <span>Beat: {chunk.primary_beat}</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Unsupported Beats */}
      <section>
        <h2 className="font-body text-sm font-medium mb-4 text-foreground">
          Unsupported Beats ({unsupportedBeats.length})
        </h2>
        {unsupportedBeats.length === 0 ? (
          <p className="text-sm text-muted-foreground">No beats flagged as THIN or DEVELOP_OR_REROUTE.</p>
        ) : (
          <div className="space-y-2">
            {unsupportedBeats.map((beat) => (
              <Link
                key={beat.id}
                to={`/editor/lessons/${beat.lesson_key}`}
                className="block emunah-surface p-4 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex flex-wrap items-start gap-3">
                  <span className="font-body text-base font-light shrink-0 text-muted-foreground">
                    {String(beat.beat_number).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">{beat.plan_text_en || '—'}</p>
                    <span className="text-xs font-mono text-muted-foreground" style={{ opacity: 0.6 }}>{beat.lesson_key}</span>
                  </div>
                  {beat.source_status && <StatusBadge value={beat.source_status} />}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}