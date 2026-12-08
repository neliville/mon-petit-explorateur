// Synthèse vocale facultative : uniquement des voix françaises installées sur l'appareil (localService).
let cached = null;

function frenchLocalVoices() {
  if (!('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang?.toLowerCase().startsWith('fr') && v.localService);
}

export function speechAvailable() {
  return frenchLocalVoices().length > 0;
}

export function onVoicesReady(cb) {
  if (!('speechSynthesis' in window)) return () => {};
  const handler = () => cb(speechAvailable());
  window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  handler();
  return () => window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
}

export function speak(text) {
  const voices = frenchLocalVoices();
  if (!voices.length || !text) return false;
  cached ??= voices.find((v) => v.lang === 'fr-FR') ?? voices[0];
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, ', ').replace(/___/g, ', '));
  u.voice = cached;
  u.lang = cached.lang;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
  return true;
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}
