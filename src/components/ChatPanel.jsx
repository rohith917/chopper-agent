import { useEffect, useRef, useState } from 'react';

function nowLabel() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export default function ChatPanel({ messages, thinking, onSend, sendDisabled }) {
  const [draft, setDraft] = useState('');
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, thinking]);

  function handleSend() {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    onSend(text);
  }

  return (
    <div className="panel">
      <div className="chat-log glass" ref={logRef}>
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.role === 'user' ? 'user' : 'chopper'}${m.isError ? ' error' : ''}`}>
            <div className="meta">{(m.role === 'user' ? 'YOU' : 'CHOPPER') + ' · ' + m.time}</div>
            <div className="bubble">{m.text}</div>
          </div>
        ))}
        {thinking && (
          <div className="msg chopper">
            <div className="bubble typing"><span></span><span></span><span></span></div>
          </div>
        )}
      </div>
      <div className="chat-input-row">
        <input
          type="text"
          placeholder="Ask CHOPPER anything, or type a command..."
          autoComplete="off"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
        />
        <button className="send-btn" disabled={sendDisabled} onClick={handleSend}>SEND</button>
      </div>
    </div>
  );
}

export { nowLabel };
