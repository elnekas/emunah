import React from 'react';
import { Archive, Loader2, MessageSquare, Plus } from 'lucide-react';

export default function ConversationSidebar({ conversations, activeId, loading, busy, onNew, onSelect, onArchive }) {
  return <aside className="flex max-h-36 w-full shrink-0 flex-col border-b border-border bg-card md:max-h-none md:w-52 md:border-b-0 md:border-r">
    <button disabled={busy} onClick={onNew} className="m-2 flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-3 text-[13px] text-primary-foreground disabled:opacity-50"><Plus className="h-4 w-4" />New Chat</button>
    <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
      {loading ? <Loader2 className="m-4 h-5 w-5 animate-spin" aria-label="Loading conversations" /> : !conversations.length ? <p className="p-3 text-xs text-muted-foreground">No conversations yet</p> : conversations.map(conversation => <div key={conversation.id} className={`flex items-center rounded-md ${activeId === conversation.id ? 'bg-secondary' : ''}`}>
        <button disabled={busy} onClick={() => onSelect(conversation.id)} aria-current={activeId === conversation.id ? 'page' : undefined} className="flex min-h-11 min-w-0 flex-1 items-center gap-2 px-2 text-left text-[13px] disabled:opacity-50"><MessageSquare className="h-4 w-4 shrink-0" /><span className="truncate">{conversation.metadata?.name || 'Conversation'}</span></button>
        <button disabled={busy} onClick={event => onArchive(conversation.id, event)} aria-label={`Archive ${conversation.metadata?.name || 'conversation'}`} className="flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-50"><Archive className="h-4 w-4" /></button>
      </div>)}
    </div>
  </aside>;
}