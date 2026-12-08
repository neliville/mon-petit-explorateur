// Génération de la mission du jour : un mélange équilibré de découverte, d'entraînement,
// de révision et un petit défi final, adapté au temps disponible.
import { createRng } from '../utils/random.js';
import { effectiveState, suggestedDifficulty } from './masteryEngine.js';
import { dueReviews } from './revisionEngine.js';

export const QUESTIONS_PER_MINUTE = 1.6;

export const ROLE_LABELS = {
  review: 'Souvenir à réveiller',
  practice: 'Entraînement',
  discover: 'Nouvelle découverte',
  challenge: 'Le défi surprise',
  assignment: 'Séance préparée',
};

const PRIORITY_RANK = { high: 0, normal: 1, low: 2 };

function prerequisitesMet(skill, mastery, skillById) {
  return (skill.prerequisites ?? []).every((id) => {
    const pre = skillById[id];
    if (!pre || !pre.generator) return true;
    return effectiveState(mastery[id]) !== 'NOT_ASSESSED';
  });
}

/**
 * @param {object} p
 * @param {Array} p.skills compétences interactives
 * @param {Object} p.mastery { [skillId]: record }
 * @param {Array} p.reviews plannings { skillId, dueDate, step }
 * @param {string} p.today
 * @param {number} p.period 1..5
 * @param {number} p.durationMin 5..20
 * @param {Object} [p.priorities] { [skillId]: 'high'|'normal'|'low'|'off' }
 * @param {string|number} p.seed
 */
export function buildMission({ skills, mastery, reviews, today, period, durationMin = 10, priorities = {}, seed }) {
  const rng = createRng(`mission:${seed}`);
  const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));
  const prio = (id) => PRIORITY_RANK[priorities[id] ?? 'normal'] ?? 1;
  const usable = skills.filter((s) => s.generator && priorities[s.id] !== 'off');
  const total = Math.max(6, Math.round(durationMin * QUESTIONS_PER_MINUTE));
  const chosen = [];
  const take = (skill, role) => {
    if (skill && !chosen.some((c) => c.skillId === skill.id)) chosen.push({ skillId: skill.id, role });
  };
  const subjectsChosen = () => new Set(chosen.map((c) => skillById[c.skillId].subject));
  // Sélection une à une : on privilégie à chaque fois une matière pas encore présente.
  const takeDiverse = (list, n, role) => {
    const pool = list.filter((s) => !chosen.some((c) => c.skillId === s.id));
    for (let i = 0; i < n && pool.length; i++) {
      const used = subjectsChosen();
      const idx = Math.max(0, pool.findIndex((s) => !used.has(s.subject)));
      take(pool.splice(idx, 1)[0], role);
    }
  };
  const inPeriod = (s) => (s.suggestedPeriods ?? []).includes(period);
  const startsBy = (s) => Math.min(...(s.suggestedPeriods ?? [1])) <= period;

  // 1. Révision arrivée à échéance
  const due = dueReviews(reviews, today).map((r) => skillById[r.skillId]).filter((s) => s && usable.includes(s));
  const reviewSlots = durationMin >= 15 ? 2 : 1;
  for (const s of due.slice(0, reviewSlots)) take(s, 'review');

  // 2. Compétences à renforcer / en cours
  const practice = usable
    .filter((s) => ['NEEDS_PRACTICE', 'DEVELOPING'].includes(effectiveState(mastery[s.id])))
    .sort((a, b) => prio(a.id) - prio(b.id)
      || Number(inPeriod(b)) - Number(inPeriod(a))
      || (mastery[a.id]?.score ?? 0) - (mastery[b.id]?.score ?? 0));
  const practiceSlots = durationMin <= 5 ? 1 : 2;
  takeDiverse(practice, practiceSlots, 'practice');

  // 3. Découverte d'une compétence jamais évaluée (prérequis et période respectés)
  const discover = usable
    .filter((s) => effectiveState(mastery[s.id]) === 'NOT_ASSESSED' && startsBy(s) && prerequisitesMet(s, mastery, skillById))
    .sort((a, b) => prio(a.id) - prio(b.id)
      || Number(inPeriod(b)) - Number(inPeriod(a))
      || Math.min(...a.suggestedPeriods) - Math.min(...b.suggestedPeriods));
  const discoverSlots = chosen.length === 0 ? 3 : chosen.length < 3 ? 3 - chosen.length : 1;
  takeDiverse(discover, discoverSlots, 'discover');

  // 4. Rien d'autre ? on entretient les compétences acquises les plus anciennes
  if (chosen.length === 0) {
    const maintenance = usable
      .filter((s) => ['ACQUIRED', 'MASTERED'].includes(effectiveState(mastery[s.id])))
      .sort((a, b) => (mastery[a.id]?.lastActivity ?? '').localeCompare(mastery[b.id]?.lastActivity ?? ''));
    for (const s of maintenance.slice(0, 3)) take(s, 'review');
  }
  if (chosen.length === 0 && usable.length) take(usable[0], 'discover');

  // 5. Défi final : une compétence acquise non choisie, sinon un niveau au-dessus
  const challengePool = usable.filter(
    (s) => ['ACQUIRED', 'MASTERED'].includes(effectiveState(mastery[s.id])) && !chosen.some((c) => c.skillId === s.id),
  );
  const challengeCount = 2;
  const mainTotal = Math.max(chosen.length * 2, total - challengeCount);
  const base = Math.floor(mainTotal / chosen.length);
  let extra = mainTotal - base * chosen.length;

  const plan = chosen.map((c) => {
    const count = Math.min(6, Math.max(2, base + (extra-- > 0 ? 1 : 0)));
    return {
      skillId: c.skillId,
      role: c.role,
      label: ROLE_LABELS[c.role],
      count,
      difficulty: suggestedDifficulty(mastery[c.skillId]),
      isReview: c.role === 'review',
    };
  });

  const challengeSkill = challengePool.length ? rng.pick(challengePool) : skillById[rng.pick(chosen).skillId];
  if (challengeSkill) {
    const already = plan.find((p) => p.skillId === challengeSkill.id);
    plan.push({
      skillId: challengeSkill.id,
      role: 'challenge',
      label: ROLE_LABELS.challenge,
      count: challengeCount,
      difficulty: Math.min(3, (already?.difficulty ?? suggestedDifficulty(mastery[challengeSkill.id])) + (already ? 1 : 0)),
      isReview: !already,
    });
  }
  return { plan, totalQuestions: plan.reduce((s, p) => s + p.count, 0), durationMin };
}
