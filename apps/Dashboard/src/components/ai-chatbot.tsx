import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { useChat } from '../hooks/useChat';

export default function AIChatbot({
  pendingReviews,
  averageRating,
}: {
  pendingReviews: number;
  averageRating: number;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const { messages, handleSend, quickReplyOptions } = useChat(pendingReviews, averageRating);
  const messagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, open]);

  const onSend = async () => {
    if (!input.trim()) return;
    const toSend = input;
    setInput('');
    await handleSend(toSend);
  };

  const handleKeyDown = async (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      await onSend();
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen((prev) => !prev)}
        style={{
          position: 'fixed',
          right: 24,
          bottom: 24,
          width: 56,
          height: 56,
          borderRadius: '50%',
          border: 'none',
          background: 'linear-gradient(135deg,#4f80ff,#7c6fff)',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          zIndex: 600,
          boxShadow: '0 10px 30px rgba(79,128,255,0.35)',
        }}
        aria-label="Chat with ReplyIQ AI"
        title="Chat with ReplyIQ AI"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {open && (
        <div
          style={{
            position: 'fixed',
            right: 24,
            bottom: 90,
            width: 'min(380px, calc(100vw - 24px))',
            height: 'min(520px, calc(100vh - 120px))',
            background: '#0d1228',
            border: '1px solid rgba(255,255,255,0.10)',
            borderRadius: 16,
            zIndex: 600,
            boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: 12, borderBottom: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <div style={{ color: '#dde6f8', fontWeight: 600, fontSize: 14 }}>✦ ReplyIQ Assistant</div>
              <div style={{ color: '#8394b8', fontSize: 11 }}>Typically replies instantly</div>
            </div>
            <button onClick={() => setOpen(false)} style={{ ...iconButtonStyle }} aria-label="Close chat">
              <X size={16} />
            </button>
          </div>

          <div ref={messagesRef} style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {messages.map((message) => (
              <div key={message.id} style={{ display: 'flex', flexDirection: 'column', alignItems: message.role === 'user' ? 'flex-end' : 'flex-start' }}>
                <div
                  style={{
                    maxWidth: '80%',
                    padding: '10px 12px',
                    borderRadius: 14,
                    background: message.role === 'user' ? '#356cff' : 'rgba(255,255,255,0.05)',
                    color: message.role === 'user' ? '#fff' : '#dde6f8',
                    fontSize: 13,
                    lineHeight: 1.45,
                  }}
                >
                  {message.typing ? 'Typing...' : message.content}
                </div>
                <span style={{ fontSize: 10, color: '#4d5f82', marginTop: 4 }}>{message.timestamp}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: '8px 10px', borderTop: '1px solid rgba(255,255,255,0.08)', borderBottom: '1px solid rgba(255,255,255,0.08)', overflowX: 'auto', whiteSpace: 'nowrap' }}>
            {quickReplyOptions.map((chip) => (
              <button
                key={chip}
                onClick={() => handleSend(chip)}
                style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: '#c8d3ec', borderRadius: 999, padding: '5px 10px', fontSize: 11, cursor: 'pointer', marginRight: 6 }}
              >
                {chip}
              </button>
            ))}
          </div>

          <div style={{ padding: 10, display: 'flex', gap: 8 }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about your reviews…"
              style={{
                flex: 1,
                resize: 'none',
                borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.12)',
                background: '#121935',
                color: '#dde6f8',
                padding: '10px 12px',
                minHeight: 42,
                maxHeight: 84,
                outline: 'none',
              }}
            />
            <button onClick={onSend} disabled={!input.trim()} style={{ ...iconButtonStyle, width: 40, height: 40, borderRadius: 999, background: '#4f80ff', color: '#fff', border: 'none', opacity: input.trim() ? 1 : 0.6 }} aria-label="Send chat message">
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const iconButtonStyle: CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: 8,
  border: '1px solid rgba(255,255,255,0.12)',
  background: 'transparent',
  color: '#8394b8',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

