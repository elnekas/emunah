import React from 'react';
import { ImagePlus, Plus, Save, Sparkles } from 'lucide-react';

export default function InfographicToolbar({ busy, onGenerate, onAdd, onSave }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button onClick={onGenerate} disabled={!!busy} className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-xs font-semibold text-accent-foreground disabled:opacity-50"><Sparkles className="h-4 w-4" />{busy === 'generate' ? 'Creating…' : 'Create from article'}</button>
      <button disabled={!!busy} onClick={() => onAdd('key_point')} className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium"><Plus className="h-4 w-4" />Key point</button>
      <button disabled={!!busy} onClick={() => onAdd('illustration')} className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs font-medium"><ImagePlus className="h-4 w-4" />Illustration</button>
      <button onClick={onSave} disabled={!!busy} className="ml-auto inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"><Save className="h-4 w-4" />{busy === 'save' ? 'Saving…' : 'Save'}</button>
    </div>
  );
}