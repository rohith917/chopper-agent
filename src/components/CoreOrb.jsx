import { useEffect, useState } from 'react';

const STATE_STYLES = {
  idle: { glowOpacity: 0.12, glowR: 52, coreR: 34, color: '#3fe0c5', wave: false },
  listening: { glowOpacity: 0.4, glowR: 56, coreR: 37, color: '#3fe0c5', wave: true },
  thinking: { glowOpacity: 0.32, glowR: 52, coreR: 34, color: '#e8a94b', wave: false },
  speaking: { glowOpacity: 0.45, glowR: 58, coreR: 38, color: '#3fe0c5', wave: true },
};

export default function CoreOrb({
  coreState,
  micSupported,
  micActive,
  onMicToggle,
  voiceReplyOn,
  onToggleVoiceReply,
}) {
  const style = STATE_STYLES[coreState] || STATE_STYLES.idle;
  const [bars, setBars] = useState(() => Array(8).fill(4));

  useEffect(() => {
    if (!style.wave) {
      setBars(Array(8).fill(4));
      return;
    }
    const interval = setInterval(() => {
      setBars(Array.from({ length: 8 }, () => 4 + Math.random() * 16));
    }, 120);
    return () => clearInterval(interval);
  }, [style.wave]);

  return (
    <div className="core-wrap">
      <svg className="core-svg" viewBox="0 0 210 210">
        <g className="ring-hex">
          <polygon points="105,20 175,62 175,148 105,190 35,148 35,62" fill="none" stroke="#1e2731" strokeWidth="1" />
        </g>
        <g className="ring-outer">
          <circle cx="105" cy="105" r="95" fill="none" stroke="#1e2731" strokeWidth="1" />
          <circle cx="105" cy="105" r="95" fill="none" stroke="#3fe0c5" strokeWidth="2" strokeDasharray="46 550" strokeLinecap="round" />
        </g>
        <g className="ring-mid">
          <circle cx="105" cy="105" r="76" fill="none" stroke="#1e2731" strokeWidth="1" />
          <circle cx="105" cy="105" r="76" fill="none" stroke="#e8a94b" strokeWidth="2" strokeDasharray="28 450" strokeLinecap="round" />
        </g>
        <circle
          className="core-glow"
          cx="105" cy="105" r={style.glowR}
          fill={style.color}
          opacity={style.glowOpacity}
        />
        <circle
          className="core-center"
          cx="105" cy="105" r={style.coreR}
          fill="#10151c"
          stroke={style.color}
          strokeWidth="1.5"
        />
      </svg>

      <div className={`waveform${style.wave ? ' live' : ''}`}>
        {bars.map((h, i) => (
          <span key={i} style={{ height: `${h}px` }} />
        ))}
      </div>

      <div className="state-label">{coreState.toUpperCase()}</div>

      <div className="core-controls">
        <button
          className={`mic-btn${micActive ? ' active' : ''}`}
          disabled={!micSupported}
          title={micSupported ? 'Talk to CHOPPER' : 'Voice input not supported in this browser'}
          onClick={onMicToggle}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
        </button>
        <button className={`mute-btn${voiceReplyOn ? ' on' : ''}`} onClick={onToggleVoiceReply}>
          VOICE REPLY: {voiceReplyOn ? 'ON' : 'OFF'}
        </button>
      </div>
    </div>
  );
}
