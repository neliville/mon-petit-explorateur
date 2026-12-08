// Déroulé d'une séance : file de blocs (compétence × nombre de questions), génération à la volée,
// difficulté adaptée dans chaque bloc, brouillon sauvegardé après chaque réponse (reprise possible).
import { SKILL_BY_ID } from '../curriculum/curriculum.js';
import { generateExercise, generateSeries } from '../../generators/index.js';
import { adaptDifficulty, suggestedDifficulty } from '../../engines/masteryEngine.js';
import { ROLE_LABELS } from '../../engines/missionEngine.js';
import { startSession, saveDraft } from '../../database/repositories.js';
import { navigate } from '../../app/router.js';

export function prepareNext(draft) {
  if (draft.items.length > draft.results.length) return draft; // exercice en cours
  let bi = draft.blockIndex;
  while (bi < draft.plan.length && draft.results.filter((r) => r.blockIndex === bi).length >= draft.plan[bi].count) bi++;
  if (bi >= draft.plan.length) return { ...draft, blockIndex: bi, finished: true };
  const block = draft.plan[bi];
  const skill = SKILL_BY_ID[block.skillId];
  const blockResults = draft.results.filter((r) => r.blockIndex === bi);
  const prevDifficulty = draft.difficulties?.[bi] ?? block.difficulty;
  const difficulty = draft.mode === 'evaluation' ? block.difficulty : adaptDifficulty(prevDifficulty, blockResults);
  const recentKeys = draft.items.slice(-8).map((i) => i.key);
  const [ex] = generateSeries(skill, difficulty, 1, `${draft.sessionId}-${draft.items.length}`, recentKeys, draft.ctx ?? {});
  return {
    ...draft,
    blockIndex: bi,
    difficulties: { ...(draft.difficulties ?? {}), [bi]: difficulty },
    items: [...draft.items, { skillId: skill.id, difficulty, seed: ex.seed, key: ex.key, blockIndex: bi }],
  };
}

export function currentExercise(draft) {
  const item = draft.items[draft.results.length];
  if (!item) return null;
  return generateExercise(SKILL_BY_ID[item.skillId], item.difficulty, item.seed, draft.ctx ?? {});
}

export const totalQuestions = (draft) => draft.plan.reduce((s, b) => s + b.count, 0);

/** Contexte de génération propre au profil (mots de la semaine pour la dictée). */
export const sessionCtx = (profile, extra = {}) => ({ customWords: profile.dictationWords ?? [], ...extra });

export async function launchSession(profile, { type, plan, mode = 'training', title, assignmentId = null, ctx = sessionCtx(profile) }) {
  const session = await startSession({ profileId: profile.id, type, plan, mode, assignmentId });
  const draft = prepareNext({
    profileId: profile.id,
    sessionId: session.id,
    type,
    mode,
    title,
    assignmentId,
    plan,
    ctx,
    blockIndex: 0,
    items: [],
    results: [],
    activeMs: 0,
    startedAt: session.startedAt,
  });
  await saveDraft(draft);
  navigate('/seance');
}

export function practicePlan(skillId, mastery, count = 6) {
  return [{ skillId, count, difficulty: suggestedDifficulty(mastery), role: 'practice', label: ROLE_LABELS.practice, isReview: false }];
}

export function reviewPlan(skillIds, masteryById) {
  return skillIds.slice(0, 4).map((id) => ({
    skillId: id, count: 3, difficulty: suggestedDifficulty(masteryById[id]), role: 'review', label: ROLE_LABELS.review, isReview: true,
  }));
}

export function assignmentPlan(assignment, masteryById) {
  const n = assignment.skillIds.length;
  const base = Math.floor(assignment.count / n);
  let extra = assignment.count - base * n;
  return assignment.skillIds.map((id) => ({
    skillId: id,
    count: base + (extra-- > 0 ? 1 : 0),
    difficulty: assignment.difficulty === 'auto' ? suggestedDifficulty(masteryById[id]) : Number(assignment.difficulty),
    role: 'assignment',
    label: ROLE_LABELS.assignment,
    isReview: false,
  })).filter((b) => b.count > 0);
}
