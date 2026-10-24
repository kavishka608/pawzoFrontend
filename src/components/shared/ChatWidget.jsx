import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Bot, RotateCcw } from 'lucide-react';
import { chatbotService } from '@/services/communityService';
import { getErrorMessage } from '@/services/apiClient';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/components/ui/cn';

const SESSION_KEY = 'pawzo_chat_session';
const CONV_KEY = 'pawzo_chat_conversation';

const safeGet = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const safeSet = (k, v) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};

function guestSessionId() {
  let id = safeGet(SESSION_KEY);
  if (!id) {
    id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`).slice(0, 100);
    safeSet(SESSION_KEY, id);
  }
  return id;
}

const SUGGESTIONS = ['How often should I vaccinate my puppy?', 'My cat stopped eating', 'How do I report a lost pet?'];

/** Floating pet-care assistant backed by POST /api/chatbot/ask. */
export function ChatWidget() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [conversationId, setConversationId] = useState(() => safeGet(CONV_KEY));
  const listRef = useRef(null);
  const ownerKey = isAuthenticated ? `u${user?.id}` : 'guest';

  // Restore the last conversation when the widget opens.
  useEffect(() => {
    if (!open || !conversationId || messages.length) return;
    const params = isAuthenticated ? {} : { session_id: guestSessionId() };
    chatbotService
      .get(conversationId, params)
      .then((c) => setMessages((c.messages || []).map((m) => ({ role: m.role, text: m.message, id: m.id }))))
      .catch(() => {
        safeSet(CONV_KEY, null);
        setConversationId(null);
      });
  }, [open, conversationId, isAuthenticated, messages.length]);

  // Switching between guest and account starts a fresh thread.
  useEffect(() => {
    setMessages([]);
  }, [ownerKey]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending]);

  const send = async (msg) => {
    const content = (msg ?? text).trim();
    if (!content || sending) return;
    setText('');
    setMessages((m) => [...m, { role: 'user', text: content, id: `local-${Date.now()}` }]);
    setSending(true);
    try {
      const payload = { message: content };
      if (conversationId) payload.conversation_id = Number(conversationId);
      if (!isAuthenticated) payload.session_id = guestSessionId();
      const res = await chatbotService.ask(payload);
      setConversationId(String(res.conversation_id));
      safeSet(CONV_KEY, String(res.conversation_id));
      setMessages((m) => [...m, { role: 'assistant', text: res.reply?.message, id: res.reply?.id }]);
    } catch (err) {
      setMessages((m) => [...m, { role: 'assistant', text: getErrorMessage(err), id: `err-${Date.now()}`, error: true }]);
    } finally {
      setSending(false);
    }
  };

  const newChat = () => {
    safeSet(CONV_KEY, null);
    setConversationId(null);
    setMessages([]);
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-primary-600 text-white shadow-lift transition hover:scale-105 hover:bg-primary-700"
        aria-label={open ? 'Close assistant' : 'Open pet-care assistant'}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-40 flex h-[min(560px,calc(100vh-8rem))] w-[min(380px,calc(100vw-2rem))] animate-pop-in flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lift">
          <div className="flex items-center gap-3 bg-gradient-to-r from-primary-600 to-indigo-500 px-4 py-3.5 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20">
              <Bot className="h-5 w-5" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold">Pawzo assistant</p>
              <p className="text-xs text-indigo-100">Pet-care tips · not a substitute for a vet</p>
            </div>
            <button onClick={newChat} className="rounded-lg p-1.5 hover:bg-white/15" title="New conversation" aria-label="New conversation">
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-slate-600">Hi! Ask me anything about caring for your pet.</p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-primary-200 bg-white px-3 py-1.5 text-xs font-medium text-primary-700 hover:bg-primary-50">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={cn('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
                <div
                  className={cn(
                    'max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
                    m.role === 'user'
                      ? 'rounded-br-md bg-primary-600 text-white'
                      : m.error
                        ? 'rounded-bl-md border border-rose-200 bg-rose-50 text-rose-800'
                        : 'rounded-bl-md border border-slate-200 bg-white text-slate-700',
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex gap-1 px-2">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-slate-100 p-3"
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={2000}
              placeholder="Type your question…"
              className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-4 focus:ring-primary-500/15"
            />
            <button type="submit" disabled={!text.trim() || sending} className="grid h-10 w-10 place-items-center rounded-xl bg-primary-600 text-white disabled:opacity-50" aria-label="Send">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
