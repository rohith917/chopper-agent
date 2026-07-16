import { useEffect, useState } from 'react';

const STAGES = [
  'INITIALIZING CORE...',
  'CALIBRATING VOICE MATRIX...',
  'LOADING MEMORY BANKS...',
  'SYSTEMS ONLINE',
];

export default function BootOverlay() {
  const [stageIndex, setStageIndex] = useState(0);

  useEffect(() => {
    const timers = STAGES.map((_, i) =>
      setTimeout(() => setStageIndex(i), i * 480)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="boot-overlay">
      <div className="boot-brand">CHOPPER</div>
      <div className="boot-ring" />
      <div className="boot-lines">
        <span className={stageIndex === STAGES.length - 1 ? 'ok' : ''}>{STAGES[stageIndex]}</span>
      </div>
    </div>
  );
}
