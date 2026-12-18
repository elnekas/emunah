import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Send, Plus, MessageSquare, Archive, Loader2 } from 'lucide-react';
import MessageBubble from '@/components/agent/MessageBubble';
import ConversationSidebar from '@/components/agent/ConversationSidebar';
import useConversationMessages from '@/components/agent/useConversationMessages';

const AGENT_NAME = 'site_manager';

export default function AgentChat() {
  const { conversationId: routeId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(routeId || null);

  const [input, setInput] = useState('');
  const [loadingConvos, setLoadingConvos] = useState(true);

  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);
  const busyRef = useRef(false);
  const { messages, setMessages, loading: loadingMsgs, refresh } = useConversationMessages(activeId, setError);
  const lastMessage = messages[messages.length - 1];
  const awaitingReply = !error && (sending || lastMessage?.role === 'user' || lastMessage?.tool_calls?.some(call => ['pending', 'running', 'in_progress'].includes(call.status)));

  // Load conversation list
  useEffect(() => {
    const loadConvos = async () => {
      try {
        const list = await base44.agents.listConversations({ agent_name: AGENT_NAME });
        setConversations((list || []).filter(conv => !conv.metadata?.archived));
      } catch (e) {
        setError(e.message);
      } finally {
        setLoadingConvos(false);
      }
    };
    loadConvos();
  }, []);

  // Sync activeId with route
  useEffect(() => {
    setActiveId(routeId || null);
  }, [routeId]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleNewConversation = async () => {
    if (busyRef.current) return;
    busyRef.current = true; setSending(true); setError(null);
    try {
      const conv = await base44.agents.createConversation({
        agent_name: AGENT_NAME,
        metadata: { name: 'New Conversation' },
      });
      setConversations(prev => [conv, ...(prev || [])]);
      setActiveId(conv.id);
      navigate(`/editor/agent/${conv.id}`);
      setMessages([]);
    } catch (e) {
      setError(e.message);
    } finally { busyRef.current = false; setSending(false); }
  };

  const handleSelectConversation = (convId) => {
    setActiveId(convId);
    navigate(`/editor/agent/${convId}`);
  };

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation();
    try {
      const conversation = conversations.find(c => c.id === convId);
      await base44.agents.updateConversation(convId, { metadata: { ...conversation?.metadata, archived: true } });
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (activeId === convId) {
        setActiveId(null);
        navigate('/editor/agent');
        setMessages([]);
      }
    } catch (e) {
      setError(e.message);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || busyRef.current) return;
    busyRef.current = true;
    const text = input;
    setSending(true);
    setError(null);
    if (!activeId) {
      // Create a conversation first
      try {
        const conv = await base44.agents.createConversation({
          agent_name: AGENT_NAME,
          metadata: { name: input.slice(0, 40) },
        });
        setConversations(prev => [conv, ...(prev || [])]);
        setActiveId(conv.id);
        navigate(`/editor/agent/${conv.id}`);

        setInput('');
        setSending(true);
        await base44.agents.addMessage(conv, { role: 'user', content: text });
        refresh(conv.id).catch(e => setError(`Message sent, but history could not refresh: ${e.message}`));
      } catch (e) {
        setError(e.message);
        setInput(text);
      } finally {
        busyRef.current = false;
        setSending(false);
      }
      return;
    }

    setInput('');
    try {
      const conv = await base44.agents.getConversation(activeId);
      await base44.agents.addMessage(conv, { role: 'user', content: text });
        refresh(conv.id).catch(e => setError(`Message sent, but history could not refresh: ${e.message}`));
    } catch (e) {
      setInput(text);
      setError(e.message);
    } finally {
      busyRef.current = false;
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full flex-col md:flex-row">
      <ConversationSidebar conversations={conversations} activeId={activeId} loading={loadingConvos} busy={sending} onNew={handleNewConversation} onSelect={handleSelectConversation} onArchive={handleDeleteConversation} />

      {/* Chat area */}
      <div className="min-h-0 flex-1 flex flex-col min-w-0">
        {error && (
          <div className="px-4 py-2 bg-red-50 border-b border-red-200 text-xs text-red-700">
            {error}
            <button onClick={() => setError(null)} className="ml-2 underline">dismiss</button>
          </div>
        )}
        {!activeId ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
            <MessageSquare className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <h2 className="font-display text-2xl font-light text-foreground mb-2">Site Manager Agent</h2>
            <p className="text-[13px] text-muted-foreground max-w-md">
              Chat with the AI agent to manage courses, lessons, teaching beats, transcripts, source chunks, coverage links, and lesson versions. Start a new conversation or type a message below.
            </p>
          </div>
        ) : (
          <>
            <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4 sm:px-4 sm:py-6 space-y-4">
              {loadingMsgs ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-[13px] text-muted-foreground">Send a message to get started.</p>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <MessageBubble key={idx} message={msg} />
                ))
              )}
              {awaitingReply && <p role="status" className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Waiting for the assistant…</p>}
            </div>
          </>
        )}

        {/* Input */}
        <div className="shrink-0 border-t border-border p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" style={{ background: 'hsl(var(--bg2))' }}>
          <div className="flex gap-2 items-end">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask the agent to add a lesson, edit a course, import content…"
              rows={1}
              aria-label="Message the editorial assistant"
              className="min-w-0 flex-1 resize-none rounded-md border border-border bg-background px-3 py-2 text-[13px] placeholder:text-[13px] focus:outline-none focus:ring-1 focus:ring-ring min-h-[40px] max-h-[200px]"
              style={{ fontFamily: 'var(--font-body)' }}
              disabled={sending}
            />
            <button
              onClick={handleSend}
              aria-label="Send message"
              disabled={!input.trim() || sending}
              className="rounded-md bg-primary text-primary-foreground p-2 hover:bg-primary/90 disabled:opacity-40 transition-colors shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}