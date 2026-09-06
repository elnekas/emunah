import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import StatusBadge from '@/components/StatusBadge';

export default function EditorVersions() {
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    const fetchVersions = async () => {
      try {
        const all = await base44.entities.LessonVersion.list('-created_date');
        setVersions(all);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    fetchVersions();
  }, []);

  if (loading) return <div className="p-8 text-muted-foreground">Loading versions…</div>;
  if (error) return <div className="p-8 text-destructive">Error: {error}</div>;

  const grouped = versions.reduce((acc, v) => {
    if (!acc[v.lesson_key]) acc[v.lesson_key] = [];
    acc[v.lesson_key].push(v);
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8 max-w-5xl">
      <h1 className="font-body text-base font-medium text-foreground mb-1">Version History</h1>
      <p className="text-sm text-muted-foreground mb-8">Legacy and draft versions for comparison — these never overwrite live LessonContent</p>

      {versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No version records stored.</p>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([lessonKey, lessonVersions]) => (
            <div key={lessonKey}>
              <h2 className="font-mono text-sm mb-3 text-muted-foreground">{lessonKey}</h2>
              <div className="space-y-2">
                {lessonVersions.map((v) => (
                  <div key={v.id} className="emunah-surface p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-body text-base font-light text-foreground">v{v.version}</span>
                        <span className="text-xs text-muted-foreground">{v.language}</span>
                        {v.created_at && <span className="text-xs text-muted-foreground" style={{ opacity: 0.6 }}>{v.created_at}</span>}
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {v.status && <StatusBadge value={v.status} />}
                        <button
                          onClick={() => setExpandedId(expandedId === v.id ? null : v.id)}
                          className="text-xs underline text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {expandedId === v.id ? 'Hide' : 'View'} Body
                        </button>
                      </div>
                    </div>
                    {expandedId === v.id && v.body && (
                      <div className="mt-4 border-t pt-4" style={{ borderColor: 'hsl(var(--accent) / 0.1)' }}>
                        <pre className="text-xs whitespace-pre-wrap font-body text-foreground">{v.body}</pre>
                      </div>
                    )}
                    {expandedId === v.id && !v.body && (
                      <p className="mt-4 text-xs text-muted-foreground">No body text stored.</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}