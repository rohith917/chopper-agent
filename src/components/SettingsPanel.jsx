import { useState } from 'react';

export default function SettingsPanel({ apiKey, onSaveApiKey, onClearApiKey, userName, onSaveName }) {
  const [apiKeyDraft, setApiKeyDraft] = useState('');
  const [nameDraft, setNameDraft] = useState(userName || '');

  return (
    <div className="glass settings-panel">
      <div className="settings-note">
        Paste your Anthropic API key so CHOPPER can think when this page is hosted outside Claude
        (e.g. on GitHub Pages). It's stored only in this browser and sent only to api.anthropic.com.
      </div>
      <div className="settings-row">
        <input
          type="password"
          placeholder="sk-ant-..."
          value={apiKeyDraft}
          onChange={(e) => setApiKeyDraft(e.target.value)}
        />
        <button
          className="btn-primary"
          onClick={() => {
            if (!apiKeyDraft.trim()) return;
            onSaveApiKey(apiKeyDraft.trim());
            setApiKeyDraft('');
          }}
        >
          SAVE
        </button>
        <button className="btn-ghost" onClick={onClearApiKey}>CLEAR</button>
      </div>
      <div className="field-status">
        {apiKey ? 'Key saved in this browser ✓ (running standalone mode)' : "No key saved — using Claude's built-in connection if available."}
      </div>

      <div className="settings-note">What should CHOPPER call you?</div>
      <div className="settings-row">
        <input
          type="text"
          placeholder="Your name (e.g. Rohith)"
          value={nameDraft}
          onChange={(e) => setNameDraft(e.target.value)}
        />
        <button
          className="btn-primary"
          onClick={() => onSaveName(nameDraft.trim())}
        >
          SAVE
        </button>
      </div>
      <div className="field-status">
        {userName ? `CHOPPER will address you as "${userName}".` : 'No name saved — CHOPPER will address you as "Sir".'}
      </div>
    </div>
  );
}
