// Utilitaires de dates en heure locale (format AAAA-MM-JJ pour les jours).

export function toDay(date = new Date()) {
  const d = new Date(date);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d + n);
  return toDay(date);
}

export function diffDays(a, b) {
  const pa = a.split('-').map(Number);
  const pb = b.split('-').map(Number);
  const da = Date.UTC(pa[0], pa[1] - 1, pa[2]);
  const db = Date.UTC(pb[0], pb[1] - 1, pb[2]);
  return Math.round((db - da) / 86400000);
}

/**
 * Période scolaire indicative (1 à 5) d'après la date.
 * Approximation nationale : les vacances varient selon la zone, le parent peut corriger.
 */
export function guessPeriod(date = new Date()) {
  const d = new Date(date);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  if (month >= 9 && (month < 10 || (month === 10 && day < 20))) return 1;
  if (month === 10 || month === 11 || month === 12) return 2;
  if (month === 1 || (month === 2 && day < 15)) return 3;
  if (month === 2 || month === 3 || (month === 4 && day < 15)) return 4;
  if (month >= 4 && month <= 8) return 5;
  return 1;
}

export function formatDayFr(day) {
  if (!day) return '—';
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDuration(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
}
