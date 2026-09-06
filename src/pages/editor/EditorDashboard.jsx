import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

export default function EditorDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [transcripts, chunks, lessons, beats, coverageLinks] = await Promise.all([
          base44.entities.SourceTranscript.list(),
          base44.entities.SourceChunk.list(),
          base44.entities.LessonContent.list(),
          base44.entities.TeachingBeat.list(),
          base44.entities.CoverageLink.list(),
        ]);

        const totalWords = chunks.reduce((sum, c) => sum + (c.word_count || 0), 0);
        const alternates = chunks.filter(c => c.disposition === 'ALREADY_COVERED_ALTERNATE_WORDING');
        const unresolved = chunks.filter(c => c.human_routing_status === 'unresolved');
        const unsupportedBeats = beats.filter(b => b.source_status === 'THIN' || b.source_status === 'DEVELOP_OR_REROUTE');
        const verifiedEn = coverageLinks.filter(l => l.verified_en);
        const verifiedEs = coverageLinks.filter(l => l.verified_es);

        setStats({
          transcripts: transcripts.length,
          chunks: chunks.length,
          words: totalWords,
          lessons: lessons.length,
          alternates: alternates.length,
          unresolved: unresolved.length,
          unsupportedBeats: unsupportedBeats.length,
          verifiedEn: verifiedEn.length,
          verifiedEs: verifiedEs.length,
          totalCoverageLinks: coverageLinks.length,
        });
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div className="p-8 text-muted-foreground">Loading coverage data…</div>;
  if (error) return <div className="p-8 text-destructive">Error: {error}</div>;

  const cards = [
    { label: 'Transcripts', value: stats.transcripts },
    { label: 'Source Chunks', value: stats.chunks },
    { label: 'Source Words', value: stats.words.toLocaleString() },
    { label: 'Lessons', value: stats.lessons },
    { label: 'Alternates', value: stats.alternates },
    { label: 'Unresolved Reviews', value: stats.unresolved },
    { label: 'Unsupported Beats', value: stats.unsupportedBeats },
    { label: 'Verified EN', value: `${stats.verifiedEn} / ${stats.totalCoverageLinks}` },
    { label: 'Verified ES', value: `${stats.verifiedEs} / ${stats.totalCoverageLinks}` },
  ];

  return (
    <div className="p-4 md:p-8">
      <h1 className="font-body text-base font-medium text-foreground mb-1">Coverage Dashboard</h1>
      <p className="text-sm text-muted-foreground mb-8">Editorial foundation overview</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="emunah-surface p-5">
            <p className="emunah-eyebrow-wide mb-2">{card.label}</p>
            <p className="font-body text-2xl font-light text-foreground">{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}