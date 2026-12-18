import React, { useState, useEffect, useRef, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, Loader2, ArrowLeft, BookOpen, ChevronDown, ChevronUp, LogIn, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import {
  DIALOGUE_COPY,
  buildGroundingPayload,
  wrapFirstUserMessage,
  extractDisplayMessage,
  getStarterPrompts,
} from '@/lib/olam-katan-dialogue';

const AGENT_NAME = 'olam_katan_dialogue';

export default function DialogueChat({ mode, figure, parsha, lang = 'en', inline = false, onSelectMember, onEnd }) {
  const t = DIALOGUE_COPY[lang] || DIALOGUE_COPY.en;
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [authNeeded, setAuthNeeded] = useState(null);
  const [error, setError] = useState(null);
  const [showGrounding, setShowGrounding] = useState(false);
  const scrollRef = useRef(null);
  const busyRef = useRef(false);
  const sentFirstRef = useRef(false);

  const groundingText = useMemo(
    () => buildGroundingPayload({ mode, figure, parsha, lang }),
    [mode, figure, parsha, lang]
  );

  const starters = useMemo(
    () => getStarterPrompts(mode, figure, parsha, lang),
    [mode, figure, parsha, lang]
  );

  useEffect(() => {
    let active = true;
    base44.auth.isAuthenticated().then((authed) => {
      if (active) setAuthNeeded(!authed);
    }).catch(() => {
      if (active) setAuthNeeded(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!conversation?.id) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
      if (Array.isArray(data?.messages)) {
        setMessages(data.messages);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [conversation?.id]);

  useEffect(() => {
    if (scrollRef.current && messages.length) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const lastMessage = messages[messages.length - 1];
  const awaitingReply = !error && (sending || lastMessage?.role === 'user');

  const sendText = async (rawText) => {
    const clean = rawText.trim();
    if (!clean || busyRef.current) return;
    busyRef.current = true;
    setSending(true);
    setError(null);
    setInput('');

    try {
      let conv = conversation;
      if (!conv) {
        conv = await base44.agents.createConversation({
          agent_name: AGENT_NAME,
          metadata: {
            name: `${figure.name} (${mode})`,
            mode,
            figure_id: figure.id,
            parsha_id: parsha?.id || null,
            ephemeral: true,
          },
        });
        setConversation(conv);
      }

      const payloadContent = !sentFirstRef.current
        ? wrapFirstUserMessage(groundingText, clean)
        : clean;
      sentFirstRef.current = true;

      setMessages((prev) => [...prev, { role: 'user', content: clean }]);
      await base44.agents.addMessage(conv, { role: 'user', content: payloadContent });

      const updated = await base44.agents.getConversation(conv.id);
      if (Array.isArray(updated?.messages)) {
        setMessages(updated.messages);
      }
    } catch (e) {
      const msg = e?.message || 'Could not send message.';
      if (e?.status === 401 || /401|unauth|login/i.test(msg)) {
        setAuthNeeded(true);
      } else {
        setError(msg);
      }
      setInput(clean);
    } finally {
      busyRef.current = false;
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendText(input);
    }
  };

  const handleSignIn = () => {
    const destination = new URL(window.location.href);
    if (destination.pathname.startsWith('/olam-katan/')) {
      destination.searchParams.set('lang', lang);
      destination.searchParams.set('inside', '1');
      if (mode === 'character') {
        destination.searchParams.set('entry', `${figure.isIndividual ? 'actor' : 'group'}:${figure.id}`);
      } else {
        destination.searchParams.set('mefaresh', figure.id);
        if (parsha) destination.searchParams.set('parsha', parsha.id);
      }
    }
    window.location.assign(`/login?returnTo=${encodeURIComponent(destination.pathname + destination.search)}`);
  };

  if (authNeeded === null) {
    return <div role="status" className="okd-center flex flex-1"><Loader2 className="w-5 h-5 animate-spin" /></div>;
  }

  const members = mode === 'character' && Array.isArray(figure.members) && figure.members.length > 1 ? figure.members : [];

  return (
    <div className={`okd-chat-shell${inline ? ' okd-chat-inline' : ''}`}>
      {inline ? (
        <header className="okd-inline-header">
          <div className="okd-inline-header-top">
            <span className="okd-inline-kicker">
              <Sparkles className="w-3 h-3" />
              <span>{figure.name}</span>
            </span>
            <button
              type="button"
              className="okd-btn-chip okd-btn-chip-xs"
              onClick={() => setShowGrounding((v) => !v)}
            >
              <BookOpen className="w-3 h-3" />
              {showGrounding ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
          {members.length > 0 && onSelectMember && (
            <div className="okd-inline-members">
              {members.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMember(m.id)}
                  className={`okd-inline-member-pill${m.id === figure.id ? ' active' : ''}`}
                >
                  {m.name}
                </button>
              ))}
            </div>
          )}
        </header>
      ) : (
        <header className="okd-chat-header">
          <div className="okd-chat-identity">
            <div className="okd-chat-avatar">
              <Image src={figure.portraitUrl} alt={figure.name} className="w-full h-full object-cover" fittingType="fill" />
            </div>
            <div className="min-w-0">
              <div className="okd-chat-title-row">
                <h2>{figure.name}</h2>
                {figure.hebrew && <span lang="he" dir="rtl" className="okd-chat-he">{figure.hebrew}</span>}
              </div>
              <div className="okd-chat-sub">
                {mode === 'mefaresh' ? figure.tradition : (figure.anchor || 'Olam Katan')}
                {parsha ? ` · ${parsha.name}` : ''}
              </div>
            </div>
          </div>

          <div className="okd-chat-header-actions">
            <button
              type="button"
              className="okd-btn-chip"
              onClick={() => setShowGrounding((v) => !v)}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.ledgerGrounding}</span>
              {showGrounding ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
            <button type="button" className="okd-btn-chip okd-btn-end" onClick={onEnd}>
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.endChat}</span>
            </button>
          </div>
        </header>
      )}

      {showGrounding && (
        <div className="okd-grounding-drawer">
          {mode === 'mefaresh' ? (
            <>
              <p className="okd-grounding-lead">{figure.lens}</p>
              <div className="okd-grounding-meta">
                <span>{figure.era}</span>
                <span>·</span>
                <span>{figure.citationCount} {figure.citationCount === 1 ? t.citation : t.citations}</span>
              </div>
              {figure.atlasExcerpts?.length > 0 && (
                <div className="okd-grounding-excerpt">
                  <strong>{figure.atlasExcerpts[0].title}</strong>
                  <p>{figure.atlasExcerpts[0].english}</p>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="okd-grounding-lead">{figure.partOfMe}</p>
              {figure.sources && (
                <p className="okd-grounding-sources"><strong>Sources:</strong> {figure.sources}</p>
              )}
            </>
          )}
        </div>
      )}

      {authNeeded ? (
        <div className="okd-auth-box">
          <Sparkles className="w-8 h-8 text-amber-400 mb-3" />
          <h3>{t.signInTitle}</h3>
          <p>{t.signInBody}</p>
          <button type="button" onClick={handleSignIn} className="okd-btn-primary">
            <LogIn className="w-4 h-4" />
            <span>{t.signInCta}</span>
          </button>
        </div>
      ) : (
        <>
          <div ref={scrollRef} className="okd-chat-messages">
            {messages.length === 0 && (
              <div className="okd-starters-wrap">
                <p className="okd-starters-note">{t.ephemeralNote}</p>
                <div className="okd-starters-grid">
                  {starters.map((prompt, i) => (
                    <button
                      key={i}
                      type="button"
                      className="okd-starter-btn"
                      onClick={() => sendText(prompt)}
                      disabled={sending}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              const display = isUser ? extractDisplayMessage(msg.content) : msg.content;
              if (!display) return null;
              return (
                <div key={idx} className={`okd-msg-row ${isUser ? 'user' : 'assistant'}`}>
                  {!isUser && (
                    <div className="okd-msg-avatar">
                      <Image src={figure.portraitUrl} alt={figure.name} className="w-full h-full object-cover" fittingType="fill" />
                    </div>
                  )}
                  <div className={`okd-bubble ${isUser ? 'user' : 'assistant'}`}>
                    {isUser ? (
                      <p>{display}</p>
                    ) : (
                      <div className="okd-markdown">
                        <ReactMarkdown>{display}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {awaitingReply && (
              <div className="okd-msg-row assistant">
                <div className="okd-msg-avatar">
                  <Image src={figure.portraitUrl} alt={figure.name} className="w-full h-full object-cover" fittingType="fill" />
                </div>
                <div className="okd-bubble assistant okd-thinking">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t.thinking}</span>
                </div>
              </div>
            )}

            {error && (
              <div className="okd-error-banner" role="alert">
                <span>{error}</span>
                <button type="button" onClick={() => setError(null)}>✕</button>
              </div>
            )}
          </div>

          <div className="okd-chat-input-bar">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.askPlaceholder}
              rows={1}
              className="okd-textarea"
              disabled={sending}
            />
            <button
              type="button"
              onClick={() => sendText(input)}
              disabled={!input.trim() || sending}
              className="okd-send-btn"
              aria-label="Send message"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}