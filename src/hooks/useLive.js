// Abonnement réactif à une requête Dexie (équivalent léger de useLiveQuery).
import { useEffect, useState } from 'preact/hooks';
import { liveQuery } from 'dexie';

export function useLive(query, deps = [], initial = undefined) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const sub = liveQuery(query).subscribe({
      next: setValue,
      error: (e) => console.error('[useLive]', e),
    });
    return () => sub.unsubscribe();
  }, deps);
  return value;
}
