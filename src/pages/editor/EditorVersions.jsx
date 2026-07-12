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
  if (error) return <div className="p-8 text-red-600">Error: {error}</div>;

  // Group by lesson_key
  const grouped = versions.reduce((acc, v) => {
    if (!acc[v.lesson_key]) acc[v.lesson_key] = [];
    acc[v.lesson_key].push(v);
    return acc;
  }, {});

  return (
    <div className="p-8 max-w-5xl">
      <h1 className="font-display text-3xl font-light mb-2" style={{ color: 'hsl(0 0% 10%)' }}>Version History</h1>
      <p className="text-sm mb-8" style={{ color: 'hsl(30 12% 48%)' }}>Legacy and draft versions for comparison — these never overwrite live LessonContent</p>

      {versions.length === 0 ? (
        <p className="text-sm text-muted-foreground">No version records stored.</p>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([lessonKey, lessonVersions]) => (
            <div key={lessonKey}>
              <h2 className="font-mono text-sm mb-3" style={{ color: 'hsl(30 12% 48%)' }}>{lessonKey}</h2>
              <div className="space-y-2">
                {lessonVersions.map((v) => (
                  <div key={v.id} className="border rounded-sm p-4" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="font-display text-lg font-light" style={{ color: 'hsl(0 0% 10%)' }}>v{v.version}</span>
                        <span className="text-xs" style={{ color: 'hsl(30 12% 48%)' }}>{v.language}</span>
                        {v.created_at && <span className="text-xs" style={{ color: 'hsl(30 12% 48% / 0.6)' }}>{v.created_at}</span>}
                      </div>
                      <div className="flex items-center gap-2">
                        {v.status && <StatusBadge value={v.status} />}
                        <button
                          onClick={() => setExpandedId(expandedId === v.id ? null : v.id)}
                          className="text-xs underline"
                          style={{ color: 'hsl(30 12% 48%)' }}
                        >
                          {expandedId === v.id ? 'Hide' : 'View'} Body
                        </button>
                      </div>
                    </div>
                    {expandedId === v.id && v.body && (
                      <div className="mt-4 border-t pt-4" style={{ borderColor: 'hsl(30 12% 48% / 0.1)' }}>
                        <pre className="text-xs whitespace-pre-wrap font-body" style={{ color: 'hsl(0 0% 10%)' }}>{v.body}</pre>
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