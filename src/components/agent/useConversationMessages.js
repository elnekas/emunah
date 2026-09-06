import { useCallback, useEffect, useRef, useState } from 'react';
import { base44 } from '@/api/base44Client';

export default function useConversationMessages(activeId, setError) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const session = useRef(null);
  const refresh = useCallback(async (id) => {
    const current = session.current;
    if (!id || current?.id !== id) return;
    const revision = current.revision;
    const conversation = await base44.agents.getConversation(id);
    if (session.current === current && current.revision === revision) setMessages(conversation.messages || []);
  }, []);
  useEffect(() => {
    const current = { id: activeId, revision: 0 };
    session.current = current;
    setMessages([]);
    setLoading(!!activeId);
    if (!activeId) return;
    const unsubscribe = base44.agents.subscribeToConversation(activeId, data => {
      if (session.current !== current || !Array.isArray(data.messages)) return;
      current.revision++;
      setMessages(data.messages);
      setLoading(false);
    });
    refresh(activeId).catch(error => {
      if (session.current === current) setError(error.message);
    }).finally(() => { if (session.current === current) setLoading(false); });
    return () => { session.current = null; unsubscribe(); };
  }, [activeId, refresh, setError]);
  return { messages, setMessages, loading, refresh };
}