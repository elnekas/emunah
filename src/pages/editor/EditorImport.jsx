import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Upload, AlertTriangle, CheckCircle, FileJson } from 'lucide-react';

export default function EditorImport() {
  const [jsonInput, setJsonInput] = useState('');
  const [preview, setPreview] = useState(null);
  const [committing, setCommitting] = useState(false);
  const [commitResult, setCommitResult] = useState(null);
  const [error, setError] = useState(null);

  const handlePreview = async () => {
    setError(null);
    setPreview(null);
    setCommitResult(null);
    try {
      const data = JSON.parse(jsonInput);
      const response = await base44.functions.invoke('importCorpus', { data, commit: false });
      setPreview(response.data.preview);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Invalid JSON or request failed');
    }
  };

  const handleCommit = async () => {
    setCommitting(true);
    setError(null);
    try {
      const data = JSON.parse(jsonInput);
      const response = await base44.functions.invoke('importCorpus', { data, commit: true });
      setCommitResult(response.data.results);
      setPreview(null);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Commit failed');
    }
    setCommitting(false);
  };

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="font-display text-3xl font-light mb-2" style={{ color: 'hsl(0 0% 10%)' }}>Import Corpus</h1>
      <p className="text-sm mb-8" style={{ color: 'hsl(30 12% 48%)' }}>
        Paste structured JSON (entity-by-entity). Preview first, then commit. Duplicate chunk_ids are rejected; orphans are reported.
      </p>

      <div className="mb-4">
        <label className="text-xs tracking-[0.15em] uppercase block mb-2" style={{ color: 'hsl(30 12% 48%)' }}>
          <FileJson className="w-3.5 h-3.5 inline mr-1" /> JSON Payload
        </label>
        <textarea
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder={`{\n  "courses": [],\n  "lessons": [],\n  "teaching_beats": [],\n  "transcripts": [],\n  "chunks": [],\n  "coverage_links": [],\n  "lesson_versions": []\n}`}
          className="w-full h-64 border rounded-sm p-4 font-mono text-xs bg-background"
          style={{ borderColor: 'hsl(30 12% 48% / 0.2)', color: 'hsl(0 0% 10%)' }}
        />
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={handlePreview}
          disabled={!jsonInput.trim()}
          className="px-4 py-2 text-sm border rounded-sm disabled:opacity-50 hover:bg-secondary/50 transition-colors"
          style={{ borderColor: 'hsl(30 12% 48% / 0.3)', color: 'hsl(0 0% 10%)', minHeight: '44px' }}
        >
          Preview
        </button>
        <button
          onClick={handleCommit}
          disabled={!jsonInput.trim() || committing}
          className="px-4 py-2 text-sm rounded-sm disabled:opacity-50 transition-colors flex items-center gap-2"
          style={{ background: 'hsl(0 0% 10%)', color: 'hsl(40 33% 96.5%)', minHeight: '44px' }}
        >
          <Upload className="w-4 h-4" />
          {committing ? 'Committing…' : 'Commit Import'}
        </button>
      </div>

      {error && (
        <div className="border rounded-sm p-4 mb-6 flex items-start gap-3" style={{ borderColor: 'hsl(0 84% 60% / 0.3)', background: 'hsl(0 84% 60% / 0.05)' }}>
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'hsl(0 84% 50%)' }} />
          <div>
            <p className="text-sm font-medium" style={{ color: 'hsl(0 84% 40%)' }}>Error</p>
            <p className="text-sm mt-1" style={{ color: 'hsl(0 84% 30%)' }}>{error}</p>
          </div>
        </div>
      )}

      {preview && (
        <div className="border rounded-sm p-5 mb-6" style={{ borderColor: 'hsl(30 12% 48% / 0.15)', background: 'hsl(40 33% 99%)' }}>
          <h3 className="font-display text-lg font-light mb-4" style={{ color: 'hsl(0 0% 10%)' }}>Preview</h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {Object.entries(preview.counts).map(([key, count]) => (
              <div key={key} className="border rounded-sm p-3" style={{ borderColor: 'hsl(30 12% 48% / 0.1)' }}>
                <p className="text-xs tracking-wide uppercase" style={{ color: 'hsl(30 12% 48%)' }}>{key.replace(/_/g, ' ')}</p>
                <p className="font-display text-2xl font-light" style={{ color: 'hsl(0 0% 10%)' }}>{count}</p>
              </div>
            ))}
          </div>

          {preview.duplicates.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium mb-2 flex items-center gap-2" style={{ color: 'hsl(0 84% 40%)' }}>
                <AlertTriangle className="w-4 h-4" /> Duplicates ({preview.duplicates.length})
              </p>
              <ul className="text-xs space-y-1 ml-6" style={{ color: 'hsl(0 84% 30%)' }}>
                {preview.duplicates.map((d, i) => <li key={i}>• {d.chunk_id}: {d.message}</li>)}
              </ul>
            </div>
          )}

          {preview.orphans.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2" style={{ color: 'hsl(30 80% 40%)' }}>
                Orphans ({preview.orphans.length})
              </p>
              <ul className="text-xs space-y-1 ml-6" style={{ color: 'hsl(30 12% 40%)' }}>
                {preview.orphans.map((o, i) => <li key={i}>• {o.entity} — {o.message}</li>)}
              </ul>
            </div>
          )}

          {preview.duplicates.length === 0 && preview.orphans.length === 0 && (
            <p className="text-sm flex items-center gap-2" style={{ color: 'hsl(140 60% 40%)' }}>
              <CheckCircle className="w-4 h-4" /> No issues detected. Ready to commit.
            </p>
          )}
        </div>
      )}

      {commitResult && (
        <div className="border rounded-sm p-5" style={{ borderColor: 'hsl(140 60% 40% / 0.3)', background: 'hsl(140 60% 40% / 0.05)' }}>
          <h3 className="font-display text-lg font-light mb-4 flex items-center gap-2" style={{ color: 'hsl(0 0% 10%)' }}>
            <CheckCircle className="w-5 h-5" style={{ color: 'hsl(140 60% 40%)' }} /> Import Complete
          </h3>
          <div className="space-y-2">
            {Object.entries(commitResult).map(([entity, counts]) => (
              <div key={entity} className="flex justify-between text-sm" style={{ color: 'hsl(0 0% 10%)' }}>
                <span className="capitalize">{entity.replace(/_/g, ' ')}</span>
                <span>{counts.created} created, {counts.updated} updated</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}