const PREFERRED_VOICE_NAMES = [
  'Google UK English Male',
  'Microsoft Ryan Online (Natural) - English (United Kingdom)',
  'Microsoft David - English (United States)',
  'Microsoft David',
  'Daniel',
  'Google US English',
  'Alex',
];

let cachedVoice = null;

function pickVoice() {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  for (const name of PREFERRED_VOICE_NAMES) {
    const exact = voices.find((v) => v.name === name);
    if (exact) return exact;
  }
  const maleish = voices.find(
    (v) => /male|david|daniel|ryan|alex|guy/i.test(v.name) && v.lang.startsWith('en')
  );
  if (maleish) return maleish;

  const anyEnglish = voices.find((v) => v.lang.startsWith('en'));
  return anyEnglish || voices[0];
}

export function primeVoices() {
  if (!window.speechSynthesis) return;
  cachedVoice = pickVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = pickVoice();
  };
}

export function speak(text, { onStart, onEnd } = {}) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1.02;
  utter.pitch = 0.92;
  if (!cachedVoice) cachedVoice = pickVoice();
  if (cachedVoice) utter.voice = cachedVoice;
  if (onStart) utter.onstart = onStart;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export function cancelSpeech() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}
