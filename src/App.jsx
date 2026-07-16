import { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import HudCorners from './components/HudCorners.jsx';
import BootOverlay from './components/BootOverlay.jsx';
import CoreOrb from './components/CoreOrb.jsx';
import SettingsPanel from './components/SettingsPanel.jsx';
import ChatPanel, { nowLabel } from './components/ChatPanel.jsx';
import TasksPanel from './components/TasksPanel.jsx';
import { storageGet, storageSet, storageDelete, storageGetJSON, storageSetJSON } from './lib/storage.js';
import { primeVoices, speak, cancelSpeech } from './lib/voice.js';
import { sendToClaude } from './lib/claude.js';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function timeOfDayGreeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Burning the midnight oil';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Good evening';
}

function App() {
  const [booting, setBooting] = useState(true);
  const [activeTab, setActiveTab] = useState('chat');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [apiKey, setApiKey] = useState(() => storageGet('chopper:apikey'));
  const [userName, setUserName] = useState(() => storageGet('chopper:name', ''));
  const [messages, setMessages] = useState(() => storageGetJSON('chopper:history', []));
  const [tasks, setTasks] = useState(() => storageGetJSON('chopper:tasks', []));
  const [coreState, setCoreState] = useState('idle');
  const [thinking, setThinking] = useState(false);
  const [voiceReplyOn, setVoiceReplyOn] = useState(true);
  const [clock, setClock] = useState(new Date());
  const notifiedIdsRef = useRef({});
  const greetedRef = useRef(false);

  const addressee = userName || 'Sir';

  const systemPrompt = useMemo(
    () =>
      `You are CHOPPER, a concise, capable personal assistant with a Jarvis-like personality — dry wit, unfailingly loyal, quietly confident. Address the user as "${addressee}" naturally (not every sentence). Keep spoken-style answers short and natural (2-4 sentences) unless the user clearly asks for detail, code, or a list. Be warm but efficient, like a competent aide, not a chatbot.`,
    [addressee]
  );

  // boot sequence
  useEffect(() => {
    primeVoices();
    const t = setTimeout(() => setBooting(false), 2000);
    return () => clearTimeout(t);
  }, []);

  // greet once, after boot, only if no prior history
  useEffect(() => {
    if (booting || greetedRef.current) return;
    greetedRef.current = true;
    if (messages.length === 0) {
      const text = `${timeOfDayGreeting()}, ${addressee}. CHOPPER online, all systems nominal. Ask me anything, or switch to the Tasks tab to set reminders.`;
      appendMessage('chopper', text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booting]);

  // clock tick
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // persist messages/tasks
  useEffect(() => { storageSetJSON('chopper:history', messages); }, [messages]);
  useEffect(() => { storageSetJSON('chopper:tasks', tasks); }, [tasks]);

  // reminder polling
  useEffect(() => {
    const t = setInterval(() => {
      let changed = false;
      tasks.forEach((task) => {
        if (task.remindAt && !task.done && !notifiedIdsRef.current[task.id]) {
          if (new Date(task.remindAt).getTime() <= Date.now()) {
            notifiedIdsRef.current[task.id] = true;
            const text = `Reminder, ${addressee}: ${task.text}`;
            appendMessage('chopper', text);
            speak(text, { onStart: () => setCoreState('speaking'), onEnd: () => setCoreState('idle') });
            changed = true;
          }
        }
      });
      if (changed) setTasks((prev) => [...prev]);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, 15000);
    return () => clearInterval(t);
  }, [tasks, addressee]);

  function appendMessage(role, text, isError) {
    setMessages((prev) => [...prev, { id: uid(), role, text, time: nowLabel(), isError: !!isError }]);
  }

  async function sendToChopper(userText) {
    setThinking(true);
    setCoreState('thinking');
    try {
      const apiMessages = [...messages, { role: 'user', text: userText }]
        .filter((m) => m.role === 'user' || m.role === 'chopper')
        .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));

      const text = await sendToClaude({ apiKey, systemPrompt, messages: apiMessages });
      setThinking(false);
      appendMessage('chopper', text);
      if (voiceReplyOn) {
        speak(text, { onStart: () => setCoreState('speaking'), onEnd: () => setCoreState('idle') });
      } else {
        setCoreState('idle');
      }
    } catch (err) {
      setThinking(false);
      const hint = apiKey
        ? 'Check your API key in the API KEY panel.'
        : 'Open the API KEY panel above and paste your Anthropic API key to enable standalone chat.';
      appendMessage('chopper', `I hit a snag reaching my reasoning core. ${hint}`, true);
      setCoreState('idle');
      console.error('CHOPPER error:', err);
    }
  }

  function handleSend(text) {
    appendMessage('user', text);
    sendToChopper(text);
  }

  const { supported: micSupported, listening: micActive, toggle: toggleMic } = useSpeechRecognition((transcript) => {
    appendMessage('user', transcript);
    sendToChopper(transcript);
  });

  useEffect(() => {
    if (micActive) setCoreState('listening');
    else if (coreState === 'listening') setCoreState('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [micActive]);

  function toggleVoiceReply() {
    setVoiceReplyOn((v) => {
      if (v) cancelSpeech();
      return !v;
    });
  }

  return (
    <>
      {booting && <BootOverlay />}
      <div className="backdrop" />
      <div className="scanline" />
      <HudCorners />

      <div className="app">
        <div className="hdr">
          <div className="brand"><span className="dot" />CHOPPER</div>
          <div className="hdr-right">
            <button className="mute-btn" onClick={() => setSettingsOpen((s) => !s)}>API KEY</button>
            <div className="status-line">
              SYS TIME {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              <br />
              <span className="sub">{clock.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</span>
            </div>
          </div>
        </div>

        {settingsOpen && (
          <SettingsPanel
            apiKey={apiKey}
            onSaveApiKey={(key) => { setApiKey(key); storageSet('chopper:apikey', key); }}
            onClearApiKey={() => { setApiKey(null); storageDelete('chopper:apikey'); }}
            userName={userName}
            onSaveName={(name) => { setUserName(name); storageSet('chopper:name', name); }}
          />
        )}

        <CoreOrb
          coreState={coreState}
          micSupported={micSupported}
          micActive={micActive}
          onMicToggle={toggleMic}
          voiceReplyOn={voiceReplyOn}
          onToggleVoiceReply={toggleVoiceReply}
        />

        <div className="tabs">
          <button className={`tab${activeTab === 'chat' ? ' active' : ''}`} onClick={() => setActiveTab('chat')}>Chat</button>
          <button className={`tab${activeTab === 'tasks' ? ' active' : ''}`} onClick={() => setActiveTab('tasks')}>Tasks</button>
        </div>

        {activeTab === 'chat' ? (
          <ChatPanel messages={messages} thinking={thinking} onSend={handleSend} sendDisabled={thinking} />
        ) : (
          <TasksPanel tasks={tasks} setTasks={setTasks} />
        )}

        <div className="footnote">RUNS LOCALLY IN YOUR BROWSER · VOICE REQUIRES CHROME/EDGE · REMINDERS FIRE WHILE TAB IS OPEN</div>
      </div>
    </>
  );
}

export default App;
