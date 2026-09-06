import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Upload, AlertTriangle, CheckCircle, FileJson } from 'lucide-react';

export default function EditorImport() {
  const [jsonInput, setJsonInput] = useState('');
  const [preview, setPreview] = useState(null);
  const [committing, setCommitting] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [previewInput, setPreviewInput] = useState('');
  const [commitResult, setCommitResult] = useState(null);
  const [error, setError] = useState(null);

  const handlePreview = async () => {
    setError(null);
    setPreview(null);
    setCommitResult(null);
    setPreviewing(true);
    try {
      const data = JSON.parse(jsonInput);
      const response = await base44.functions.invoke('importCorpus', { data, commit: false });
      setPreview(response.data.preview);
      setPreviewInput(jsonInput);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Invalid JSON or request failed');
    } finally { setPreviewing(false); }
  };

  const handleCommit = async () => {
    if (!preview || previewInput !== jsonInput || preview.duplicates.length || preview.orphans.length) return;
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
      <h1 className="font-body text-base font-medium text-foreground mb-1">Import Corpus</h1>
      <p className="text-sm text-muted-foreground mb-8">
        Paste structured JSON (entity-by-entity). Preview first, then commit. Duplicate keys and broken references are rejected before importing.
      </p>

      <div className="mb-4">
        <label className="emunah-eyebrow-wide block mb-2">
          <FileJson className="w-3.5 h-3.5 inline mr-1" /> JSON Payload
        </label>
        <textarea
          value={jsonInput}
          onChange={(e) => { setJsonInput(e.target.value); setPreview(null); }}
          disabled={previewing || committing}
          placeholder={`{\n  "courses": [],\n  "lessons": [],\n  "teaching_beats": [],\n  "transcripts": [],\n  "chunks": [],\n  "coverage_links": [],\n  "lesson_versions": []\n}`}
          className="w-full h-64 border rounded-sm p-4 font-mono text-xs bg-background text-foreground"
          style={{ borderColor: 'hsl(var(--accent) / 0.2)' }}
        />
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={handlePreview}
          disabled={!jsonInput.trim() || previewing || committing}
          className="px-4 py-2 text-sm border rounded-sm disabled:opacity-50 hover:bg-secondary/50 transition-colors border-border text-foreground min-h-[44px]"
        >
          {previewing ? 'Checking…' : 'Preview'}
        </button>
        <button
          onClick={handleCommit}
          disabled={!preview || previewInput !== jsonInput || !!preview.duplicates.length || !!preview.orphans.length || committing || previewing}
          className="px-4 py-2 text-sm rounded-sm disabled:opacity-50 transition-colors flex items-center gap-2 bg-foreground text-background min-h-[44px]"
        >
          <Upload className="w-4 h-4" />
          {committing ? 'Committing…' : 'Commit Import'}
        </button>
      </div>

      {error && (
        <div className="border-l-2 p-4 mb-6 flex items-start gap-3" style={{ borderColor: 'hsl(var(--destructive) / 0.4)', background: 'hsl(var(--destructive) / 0.05)' }}>
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-destructive" />
          <div>
            <p className="text-sm font-medium text-destructive">Error</p>
            <p className="text-sm mt-1 text-destructive" style={{ opacity: 0.8 }}>{error}</p>
          </div>
        </div>
      )}

      {preview && (
        <div className="emunah-surface p-5 mb-6">
          <h3 className="font-body text-sm font-medium mb-4 text-foreground">Preview</h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
            {Object.entries(preview.counts).map(([key, count]) => (
              <div key={key} className="emunah-surface-muted p-3">
                <p className="emunah-eyebrow-wide text-xs">{key.replace(/_/g, ' ')}</p>
                <p className="font-body text-xl font-light text-foreground">{count}</p>
              </div>
            ))}
          </div>

          {preview.duplicates.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium mb-2 flex items-center gap-2 text-destructive">
                <AlertTriangle className="w-4 h-4" /> Duplicates ({preview.duplicates.length})
              </p>
              <ul className="text-xs space-y-1 ml-6 text-destructive" style={{ opacity: 0.8 }}>
                {preview.duplicates.map((d, i) => <li key={i}>• {d.message}</li>)}
              </ul>
            </div>
          )}

          {preview.orphans.length > 0 && (
            <div>
              <p className="text-sm font-medium mb-2 text-earth">
                Orphans ({preview.orphans.length})
              </p>
              <ul className="text-xs space-y-1 ml-6 text-earth" style={{ opacity: 0.8 }}>
                {preview.orphans.map((o, i) => <li key={i}>• {o.entity} — {o.message}</li>)}
              </ul>
            </div>
          )}

          {preview.duplicates.length === 0 && preview.orphans.length === 0 && (
            <p className="text-sm flex items-center gap-2 text-moss">
              <CheckCircle className="w-4 h-4" /> No issues detected. Ready to commit.
            </p>
          )}
        </div>
      )}

      {commitResult && (
        <div className="border-l-2 p-5" style={{ borderColor: 'hsl(var(--moss) / 0.4)', background: 'hsl(var(--moss) / 0.05)' }}>
          <h3 className="font-body text-sm font-medium mb-4 flex items-center gap-2 text-foreground">
            <CheckCircle className="w-5 h-5 text-moss" /> Import Complete
          </h3>
          <div className="space-y-2">
            {Object.entries(commitResult).map(([entity, counts]) => (
              <div key={entity} className="flex justify-between text-sm text-foreground">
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