import React from 'react';
import AgentChat from '@/components/agent/AgentChat';

export default function EditorAgent() {
  return (
    <div className="h-screen flex flex-col">
      <div className="px-6 py-4 border-b border-border" style={{ background: 'hsl(var(--bg2))' }}>
        <h1 className="font-display text-xl font-light text-foreground">Site Manager Agent</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Manage courses, lessons, beats, transcripts, chunks, coverage &amp; versions via chat</p>
      </div>
      <div className="flex-1 overflow-hidden">
        <AgentChat />
      </div>
    </div>
  );
}