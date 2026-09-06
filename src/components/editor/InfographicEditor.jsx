import React from 'react';
import { DragDropContext, Droppable } from '@hello-pangea/dnd';
import useInfographicEditor from '@/hooks/useInfographicEditor';
import InfographicToolbar from '@/components/editor/InfographicToolbar';
import InfographicBlockEditor from '@/components/editor/InfographicBlockEditor';
import LessonInfographic from '@/components/lesson/LessonInfographic';

export default function InfographicEditor({ lesson, onSaved }) {
  const editor = useInfographicEditor(lesson, onSaved);
  const setField = (key, value) => editor.setDraft((draft) => ({ ...draft, [key]: value }));
  return (
    <section className="mb-8 min-w-0 emunah-surface p-3 sm:p-5">
      <div className="mb-4">
        <h2 className="font-body text-sm font-semibold text-foreground">Infographic Studio</h2>
        <p className="mt-1 text-xs text-muted-foreground">Map the article’s complete reasoning flow, then rework every step, connection, and illustration.</p>
      </div>
      <InfographicToolbar busy={editor.busy || editor.imageBusy} onGenerate={editor.generate} onAdd={editor.addBlock} onSave={editor.save} />
      {editor.message && <p className="mt-3 text-xs text-muted-foreground" role="status">{editor.message}</p>}
      <div className="mt-5 grid gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
        <div className="min-w-0 space-y-3" inert={editor.busy || editor.imageBusy ? '' : undefined}>
          <input value={editor.draft.title} onChange={(e) => setField('title', e.target.value)} placeholder="Infographic title" className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-semibold" />
          <textarea value={editor.draft.subtitle} onChange={(e) => setField('subtitle', e.target.value)} placeholder="One-sentence overview" rows={2} className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm" />
          <label className="block rounded-lg border border-border bg-muted p-3">
            <span className="mb-2 block text-xs font-semibold text-foreground">General image styling prompt</span>
            <textarea value={editor.draft.image_style || ''} onChange={(e) => setField('image_style', e.target.value)} rows={5} className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-xs leading-5" />
          </label>
          <DragDropContext onDragEnd={editor.moveBlock}><Droppable droppableId="infographic-blocks">{(provided) => (
            <div ref={provided.innerRef} {...provided.droppableProps} className="space-y-3">
              {editor.draft.blocks.map((block, index) => <InfographicBlockEditor key={block.id} block={block} index={index} onChange={(value) => editor.updateBlock(block.id, value)} onRemove={() => editor.removeBlock(block.id)} onImage={() => editor.makeImage(block)} imageBusy={editor.imageBusy === block.id} />)}
              {provided.placeholder}
              {!editor.draft.blocks.length && <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Create from the article or add your first block.</div>}
            </div>
          )}</Droppable></DragDropContext>
        </div>
        <div className="min-w-0"><p className="emunah-eyebrow mb-3">Live preview</p><LessonInfographic value={editor.draft} compact /></div>
      </div>
    </section>
  );
}