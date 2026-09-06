import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Send, Plus, MessageSquare, Archive, Loader2 } from 'lucide-react';
import MessageBubble from './MessageBubble';

const AGENT_NAME = 'site_manager';

export default function AgentChat() {
  const { conversationId: routeId } = useParams();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(routeId || null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const scrollRef = useRef(null);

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

  // Load messages when activeId changes
  const loadMessages = useCallback(async (convId) => {
    if (!convId) {
      setMessages([]);
      return;
    }
    setLoadingMsgs(true);
    try {
      const conv = await base44.agents.getConversation(convId);
      setMessages(conv.messages || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingMsgs(false);
    }
  }, []);

  useEffect(() => {
    loadMessages(activeId);
  }, [activeId, loadMessages]);

  // Subscribe to active conversation
  useEffect(() => {
    if (!activeId) return;
    const unsub = base44.agents.subscribeToConversation(activeId, (data) => {
      setMessages(data.messages || []);
    });
    return () => unsub();
  }, [activeId]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleNewConversation = async () => {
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
    }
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
    if (!input.trim() || sending) return;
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
      } catch (e) {
        setError(e.message);
        setInput(text);
      } finally {
        setSending(false);
      }
      return;
    }

    setInput('');
    try {
      const conv = await base44.agents.getConversation(activeId);
      await base44.agents.addMessage(conv, { role: 'user', content: text });
    } catch (e) {
      setInput(text);
      setError(e.message);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-full flex-col md:flex-row">
      {/* Conversation list */}
      <div className="w-full md:w-52 max-h-48 md:max-h-none border-r border-border flex flex-col shrink-0" style={{ background: 'hsl(var(--bg2))' }}>
        <div className="p-3">
          <button
            onClick={handleNewConversation}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5">
          {loadingConvos ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : conversations.length === 0 ? (
            <p className="text-xs text-muted-foreground px-3 py-4 text-center">No conversations yet</p>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => handleSelectConversation(conv.id)}
                className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm transition-colors group ${
                  activeId === conv.id
                    ? 'bg-secondary text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-secondary/50'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span className="flex-1 text-left truncate">
                  {conv.metadata?.name || 'Conversation'}
                </span>
                <Archive
                  aria-label="Archive conversation"
                  className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 shrink-0"
                  onClick={(e) => handleDeleteConversation(conv.id, e)}
                />
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col min-w-0">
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
            <p className="text-sm text-muted-foreground max-w-md">
              Chat with the AI agent to manage courses, lessons, teaching beats, transcripts, source chunks, coverage links, and lesson versions. Start a new conversation or type a message below.
            </p>
          </div>
        ) : (
          <>
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
              {loadingMsgs ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-muted-foreground">Send a message to get started.</p>
                </div>
              ) : (
                messages.map((msg, idx) => (
                  <MessageBubble key={idx} message={msg} />
                ))
              )}
            </div>
          </>
        )}

        {/* Input */}
        <div className="border-t border-border p-3" style={{ background: 'hsl(var(--bg2))' }}>
          <div className="flex gap-2 items-end">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask the agent to add a lesson, edit a course, import content…"
              rows={1}
              className="flex-1 resize-none rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring min-h-[40px] max-h-[200px]"
              style={{ fontFamily: 'var(--font-body)' }}
              disabled={sending}
            />
            <button
              onClick={handleSend}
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