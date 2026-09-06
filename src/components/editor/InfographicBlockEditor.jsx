import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { GripVertical, ImageIcon, Trash2 } from 'lucide-react';

export default function InfographicBlockEditor({ block, index, onChange, onRemove, onImage, imageBusy }) {
  return (
    <Draggable draggableId={block.id} index={index}>{(provided) => (
      <div ref={provided.innerRef} {...provided.draggableProps} className="rounded-lg border border-border bg-card p-3 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button {...provided.dragHandleProps} aria-label="Reorder block" className="flex h-11 w-8 shrink-0 items-center justify-center text-muted-foreground"><GripVertical className="h-4 w-4" /></button>
          <select value={block.type} onChange={(e) => onChange({ ...block, type: e.target.value })} className="emunah-select min-w-0 flex-1 text-xs"><option value="key_point">Key point</option><option value="illustration">Illustration</option></select>
          <select value={block.role || 'development'} onChange={(e) => onChange({ ...block, role: e.target.value })} className="emunah-select min-w-0 flex-1 text-xs"><option value="opening">Opening</option><option value="premise">Premise</option><option value="development">Development</option><option value="tension">Tension</option><option value="bridge">Bridge</option><option value="resolution">Resolution</option><option value="takeaway">Takeaway</option></select>
          <button onClick={onRemove} aria-label="Delete block" className="ml-auto flex h-11 w-8 shrink-0 items-center justify-center text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
        <input value={block.heading || ''} onChange={(e) => onChange({ ...block, heading: e.target.value })} placeholder="Heading" className="mb-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-medium" />
        <textarea value={block.body || ''} onChange={(e) => onChange({ ...block, body: e.target.value })} placeholder="Explain this reasoning step" rows={4} className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <textarea value={block.relation_to_next || ''} onChange={(e) => onChange({ ...block, relation_to_next: e.target.value })} placeholder="Why does the next idea follow?" rows={2} className="mt-2 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-xs" />
        {block.type === 'illustration' && <div className="mt-2 space-y-2">
          <input value={block.image_prompt || ''} onChange={(e) => onChange({ ...block, image_prompt: e.target.value })} placeholder="Illustration direction" className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs" />
          <input value={block.image_url || ''} onChange={(e) => onChange({ ...block, image_url: e.target.value })} placeholder="Image URL" className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs" />
          <button onClick={onImage} disabled={imageBusy} className="inline-flex items-center gap-2 text-xs font-semibold text-accent disabled:opacity-50"><ImageIcon className="h-4 w-4" />{imageBusy ? 'Creating…' : block.image_url ? 'Rework illustration' : 'Create illustration'}</button>
        </div>}
      </div>
    )}</Draggable>
  );
}