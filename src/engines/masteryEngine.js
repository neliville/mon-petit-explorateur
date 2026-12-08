// Moteur de maîtrise : calcule un indice interne 0-100 et un état pédagogique.
// Modèle interne de suivi, pas une notation officielle de l'Éducation nationale.

export const STATES = {
  NOT_ASSESSED: { code: 'NOT_ASSESSED', label: 'Non évaluée', childLabel: 'À découvrir', order: 0 },
  NEEDS_PRACTICE: { code: 'NEEDS_PRACTICE', label: 'À renforcer', childLabel: 'On s\'entraîne', order: 1 },
  DEVELOPING: { code: 'DEVELOPING', label: "En cours d'acquisition", childLabel: 'Ça progresse', order: 2 },
  ACQUIRED: { code: 'ACQUIRED', label: 'Acquise', childLabel: 'Réussi', order: 3 },
  MASTERED: { code: 'MASTERED', label: 'Consolidée', childLabel: 'Super maîtrisé', order: 4 },
};

export const DEFAULT_RULES = {
  minQuestions: 3, // en dessous : données insuffisantes
  window: 20, // nombre de questions récentes prises en compte
  acquiredMinQuestions: 6,
  acquiredMinSessions: 2,
  thresholds: { needsPractice: 50, acquired: 80, mastered: 90 },
  weights: { accuracy: 0.6, autonomy: 0.2, regularity: 0.2 },
  sessionSuccessRate: 0.7, // une séance "réussie" pour la régularité
};

/**
 * @param {Array} attempts tentatives d'une compétence, triées chronologiquement.
 *   { correct, firstTry, hintUsed, sessionId, isReview, date }
 * @returns {{score:number|null, state:string, stats:object}}
 */
export function computeMastery(attempts, rules = DEFAULT_RULES) {
  const total = attempts.length;
  const sessionsAll = new Set(attempts.map((a) => a.sessionId));
  const stats = {
    questions: total,
    correct: attempts.filter((a) => a.correct).length,
    firstTry: attempts.filter((a) => a.firstTry).length,
    errors: attempts.filter((a) => !a.firstTry).length,
    hints: attempts.filter((a) => a.hintUsed).length,
    sessions: sessionsAll.size,
  };
  if (total < rules.minQuestions) return { score: null, state: 'NOT_ASSESSED', stats };

  const recent = attempts.slice(-rules.window);
  const accuracy = recent.filter((a) => a.correct).length / recent.length;
  const autonomy = recent.filter((a) => a.firstTry && !a.hintUsed).length / recent.length;

  // Régularité : part des séances récentes (max 5) où la réussite au 1er essai atteint le seuil.
  const bySession = new Map();
  for (const a of recent) {
    const s = bySession.get(a.sessionId) ?? { n: 0, ok: 0 };
    s.n++;
    if (a.firstTry) s.ok++;
    bySession.set(a.sessionId, s);
  }
  const lastSessions = [...bySession.values()].slice(-5);
  const regularity = lastSessions.filter((s) => s.ok / s.n >= rules.sessionSuccessRate).length / lastSessions.length;

  const w = rules.weights;
  const score = Math.round(100 * (w.accuracy * accuracy + w.autonomy * autonomy + w.regularity * regularity));

  const enoughForAcquired = total >= rules.acquiredMinQuestions && sessionsAll.size >= rules.acquiredMinSessions;
  // Consolidée : au moins une révision ultérieure réussie sans aide (≥ 80 % au 1er essai, sans indice).
  const reviewSessions = new Map();
  for (const a of attempts.filter((x) => x.isReview)) {
    const s = reviewSessions.get(a.sessionId) ?? { n: 0, ok: 0 };
    s.n++;
    if (a.firstTry && !a.hintUsed) s.ok++;
    reviewSessions.set(a.sessionId, s);
  }
  const reviewSuccess = [...reviewSessions.values()].some((s) => s.n >= 2 && s.ok / s.n >= 0.8);

  let state;
  const t = rules.thresholds;
  if (score < t.needsPractice) state = 'NEEDS_PRACTICE';
  else if (score < t.acquired || !enoughForAcquired) state = 'DEVELOPING';
  else if (score >= t.mastered && reviewSuccess) state = 'MASTERED';
  else state = 'ACQUIRED';

  return { score, state, stats: { ...stats, accuracy, autonomy, regularity, reviewSuccess } };
}

/** L'état retenu : la validation parentale argumentée prime sur le calcul automatique. */
export function effectiveState(record) {
  if (!record) return 'NOT_ASSESSED';
  return record.manualState ?? record.state ?? 'NOT_ASSESSED';
}

/** Difficulté conseillée (1-3) selon l'indice de maîtrise. */
export function suggestedDifficulty(record) {
  const score = record?.score;
  if (score == null) return 1;
  if (score < 50) return 1;
  if (score < 80) return 2;
  return 3;
}

/** Ajustement dans la séance : +1 après 3 réussites d'affilée au 1er essai, −1 après 2 échecs. */
export function adaptDifficulty(current, recentResults) {
  const last3 = recentResults.slice(-3);
  const last2 = recentResults.slice(-2);
  if (last3.length === 3 && last3.every((r) => r.firstTry)) return Math.min(3, current + 1);
  if (last2.length === 2 && last2.every((r) => !r.firstTry)) return Math.max(1, current - 1);
  return current;
}
