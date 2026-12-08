// Mise à jour de la PWA : proposée, jamais imposée pendant un exercice. Les données IndexedDB ne sont pas touchées.
import { useEffect, useState } from 'preact/hooks';
import { Button } from '../components/ui/index.jsx';

let updateFn = null;
const listeners = new Set();
const state = { needRefresh: false, offlineReady: false };
const emit = () => listeners.forEach((l) => l({ ...state }));

export async function setupPwa() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  const { registerSW } = await import('virtual:pwa-register');
  updateFn = registerSW({
    onNeedRefresh() { state.needRefresh = true; emit(); },
    onOfflineReady() { state.offlineReady = true; emit(); },
  });
}

export function UpdateBanner({ hidden }) {
  const [s, setS] = useState({ ...state });
  useEffect(() => {
    listeners.add(setS);
    return () => listeners.delete(setS);
  }, []);
  if (hidden) return null;
  if (s.needRefresh) {
    return (
      <div class="banner" role="status">
        <span>Une nouvelle version est disponible.</span>
        <Button size="small" variant="primary" onClick={() => updateFn?.(true)}>Mettre à jour</Button>
      </div>
    );
  }
  if (s.offlineReady) {
    return (
      <div class="banner" role="status">
        <span>Prête à fonctionner hors connexion.</span>
        <Button size="small" onClick={() => { state.offlineReady = false; emit(); }}>OK</Button>
      </div>
    );
  }
  return null;
}
