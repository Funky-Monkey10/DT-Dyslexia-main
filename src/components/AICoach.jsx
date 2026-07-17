/**
 * AICoach — floating chat bubble powered by Gemini via /api/ai/chat/
 *
 * Renders a rocket-button in the bottom-right corner.
 * Click → expands into a chat panel where the child talks to "Cosmo".
 * Cosmo knows the child's name, XP, streak, and test scores from the
 * progress prop passed in from App.jsx.
 */
import { useState, useRef, useEffect } from 'react';
import { X, Send, Loader2, Bot, Sparkles } from 'lucide-react';
import { sendChatMessage } from '../services/aiService';

// ── Typing indicator ──────────────────────────────────────────────────────────
function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: '4px', padding: '4px 0', alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          style={{
            width: 7, height: 7, borderRadius: '50%',
            background: 'var(--accent-primary)',
            display: 'inline-block',
            animation: 'cosmoBounce 1.2s infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </div>
  );
}

// ── Single message bubble ─────────────────────────────────────────────────────
function Bubble({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      marginBottom: '0.75rem',
      gap: '0.5rem',
      alignItems: 'flex-end',
    }}>
      {!isUser && (
        <div style={{
          width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, #4f46e5, #818cf8)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '0.8rem',
        }}>
          🚀
        </div>
      )}
      <div style={{
        maxWidth: '78%',
        padding: '0.6rem 0.9rem',
        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
        background: isUser
          ? 'linear-gradient(135deg, #4f46e5, #818cf8)'
          : 'rgba(255,255,255,0.08)',
        border: isUser ? 'none' : '1px solid rgba(255,255,255,0.12)',
        color: '#f1f5f9',
        fontSize: '0.88rem',
        lineHeight: 1.5,
        fontFamily: 'var(--font-main)',
        wordBreak: 'break-word',
      }}>
        {msg.text}
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AICoach({ progress, username }) {
  const [open, setOpen]         = useState(false);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'cosmo',
      text: `Hi ${username || 'Explorer'}! 👋 I'm Cosmo, your AI learning buddy. Ask me anything — about letters, words, or how you're doing! 🚀`,
    },
  ]);
  const [hasUnread, setHasUnread] = useState(true);

  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Focus input when panel opens
  useEffect(() => {
    if (open) {
      setHasUnread(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', text }]);
    setLoading(true);

    try {
      const data = await sendChatMessage(text);
      setMessages(prev => [...prev, { role: 'cosmo', text: data.reply }]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'cosmo', text: "Oops! I couldn't connect right now. Make sure the backend is running! 🛸" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  // Quick-reply chips shown at start
  const QUICK_REPLIES = [
    'What should I learn today?',
    'How am I doing?',
    'What is phonics?',
    'Help me with a letter!',
  ];

  return (
    <>
      {/* ── Keyframe styles injected once ──────────────────────────────── */}
      <style>{`
        @keyframes cosmoBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30%            { transform: translateY(-5px); }
        }
        @keyframes cosmoFadeIn {
          from { opacity: 0; transform: scale(0.92) translateY(12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes cosmoPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(129,140,248,0.55); }
          50%       { box-shadow: 0 0 0 10px rgba(129,140,248,0); }
        }
        .cosmo-fab:hover { transform: scale(1.1) !important; }
        .cosmo-send:hover { background: #4f46e5 !important; }
        .cosmo-chip:hover { background: rgba(129,140,248,0.25) !important; border-color: #818cf8 !important; }
      `}</style>

      {/* ── Floating Action Button ──────────────────────────────────────── */}
      <button
        className="cosmo-fab"
        aria-label={open ? 'Close AI Coach' : 'Open AI Coach — Cosmo'}
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed',
          bottom: '1.5rem',
          right: '1.5rem',
          zIndex: 3000,
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: 'none',
          cursor: 'pointer',
          background: open
            ? 'rgba(30,27,75,0.95)'
            : 'linear-gradient(135deg, #4f46e5 0%, #818cf8 100%)',
          boxShadow: open
            ? '0 4px 20px rgba(0,0,0,0.4)'
            : '0 4px 20px rgba(79,70,229,0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.5rem',
          transition: 'all 0.2s var(--ease-spring)',
          animation: !open ? 'cosmoPulse 2.5s infinite' : 'none',
        }}
      >
        {open ? <X size={24} color="#f1f5f9" /> : '🚀'}
        {/* Unread badge */}
        {!open && hasUnread && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            width: 14, height: 14, borderRadius: '50%',
            background: '#f472b6',
            border: '2px solid #0f172a',
          }} />
        )}
      </button>

      {/* ── Chat panel ─────────────────────────────────────────────────── */}
      {open && (
        <div
          role="dialog"
          aria-label="Cosmo AI Coach"
          style={{
            position: 'fixed',
            bottom: '5rem',
            right: '1.5rem',
            zIndex: 2999,
            width: 340,
            maxWidth: 'calc(100vw - 2rem)',
            height: 480,
            maxHeight: 'calc(100vh - 8rem)',
            borderRadius: 20,
            background: 'rgba(15,23,42,0.97)',
            border: '1px solid rgba(129,140,248,0.25)',
            boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'cosmoFadeIn 0.22s var(--ease-spring)',
            backdropFilter: 'blur(20px)',
          }}
        >
          {/* Header */}
          <div style={{
            padding: '0.9rem 1.1rem',
            background: 'linear-gradient(135deg, rgba(79,70,229,0.6), rgba(129,140,248,0.3))',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.7rem',
            flexShrink: 0,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: 'linear-gradient(135deg, #4f46e5, #818cf8)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', flexShrink: 0,
            }}>
              🚀
            </div>
            <div>
              <div style={{ fontWeight: 800, color: '#f1f5f9', fontSize: '0.95rem', lineHeight: 1.2 }}>
                Cosmo <span style={{ fontSize: '0.7rem', background: 'rgba(52,211,153,0.2)', color: '#34d399', padding: '1px 6px', borderRadius: 6, fontWeight: 600, verticalAlign: 'middle' }}>AI</span>
              </div>
              <div style={{ color: '#94a3b8', fontSize: '0.75rem' }}>Your personal learning buddy</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Sparkles size={14} color="#f472b6" />
              <span style={{ color: '#94a3b8', fontSize: '0.72rem' }}>Powered by Gemini</span>
            </div>
          </div>

          {/* Progress pill — small context strip */}
          {progress && (
            <div style={{
              padding: '0.4rem 1rem',
              background: 'rgba(255,255,255,0.03)',
              borderBottom: '1px solid rgba(255,255,255,0.05)',
              display: 'flex',
              gap: '1rem',
              fontSize: '0.72rem',
              color: '#94a3b8',
              flexShrink: 0,
            }}>
              <span>⭐ {progress.totalXP ?? 0} XP</span>
              <span>🔥 {progress.streak?.count ?? 0} day streak</span>
              <span>📚 {(progress.lessonsCompleted ?? []).length} lessons</span>
            </div>
          )}

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
          }}>
            {messages.map((msg, i) => <Bubble key={i} msg={msg} />)}
            {loading && (
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,#4f46e5,#818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0 }}>🚀</div>
                <div style={{ padding: '0.6rem 0.9rem', borderRadius: '18px 18px 18px 4px', background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick-reply chips (only when one message) */}
          {messages.length === 1 && (
            <div style={{
              padding: '0.4rem 0.8rem',
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.4rem',
              borderTop: '1px solid rgba(255,255,255,0.06)',
              flexShrink: 0,
            }}>
              {QUICK_REPLIES.map(q => (
                <button
                  key={q}
                  className="cosmo-chip"
                  onClick={() => { setInput(q); setTimeout(() => inputRef.current?.focus(), 50); }}
                  style={{
                    padding: '0.3rem 0.7rem',
                    borderRadius: 20,
                    border: '1px solid rgba(129,140,248,0.3)',
                    background: 'rgba(129,140,248,0.1)',
                    color: '#c7d2fe',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-main)',
                    transition: 'all 0.15s',
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input area */}
          <div style={{
            padding: '0.7rem',
            borderTop: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            gap: '0.5rem',
            alignItems: 'flex-end',
            flexShrink: 0,
          }}>
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask Cosmo anything… 🌟"
              disabled={loading}
              style={{
                flex: 1,
                resize: 'none',
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(129,140,248,0.3)',
                borderRadius: 12,
                padding: '0.55rem 0.8rem',
                color: '#f1f5f9',
                fontSize: '0.88rem',
                fontFamily: 'var(--font-main)',
                outline: 'none',
                lineHeight: 1.4,
                overflowY: 'hidden',
                maxHeight: 80,
              }}
            />
            <button
              className="cosmo-send"
              onClick={send}
              disabled={!input.trim() || loading}
              aria-label="Send message"
              style={{
                width: 38, height: 38,
                borderRadius: '50%',
                border: 'none',
                background: input.trim() && !loading ? '#818cf8' : 'rgba(255,255,255,0.1)',
                color: '#f1f5f9',
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                transition: 'background 0.15s',
              }}
            >
              {loading
                ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                : <Send size={18} />
              }
            </button>
          </div>
        </div>
      )}
    </>
  );
}
