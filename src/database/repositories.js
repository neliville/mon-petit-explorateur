// Accès aux données : toutes les écritures passent par ici.
import { db } from './db.js';
import { computeMastery } from '../engines/masteryEngine.js';
import { scheduleNext } from '../engines/revisionEngine.js';
import { toDay } from '../utils/dates.js';

const uid = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);

/* ---------- Réglages globaux ---------- */
export async function getSetting(key, fallback = null) {
  const row = await db.settings.get(key);
  return row ? row.value : fallback;
}
export const setSetting = (key, value) => db.settings.put({ key, value });

/* ---------- Profils ---------- */
export async function getActiveProfile() {
  const id = await getSetting('activeProfileId');
  if (id) {
    const p = await db.profiles.get(id);
    if (p) return p;
  }
  return (await db.profiles.toCollection().first()) ?? null;
}

export async function createProfile({ name, avatar, grade = 'CE1', period, durationMin = 10 }) {
  const profile = {
    id: uid(),
    name: name.trim(),
    avatar,
    avatarColor: '#6759D1',
    grade,
    curriculumVersion: '2026-2027',
    period,
    periodAuto: true,
    durationMin,
    tts: true,
    priorities: {},
    createdAt: new Date().toISOString(),
  };
  await db.transaction('rw', db.profiles, db.settings, async () => {
    await db.profiles.add(profile);
    await setSetting('activeProfileId', profile.id);
  });
  return profile;
}

export const updateProfile = (id, changes) => db.profiles.update(id, changes);

/* ---------- Tentatives et maîtrise ---------- */
export async function recomputeMastery(profileId, skillId) {
  const attempts = await db.attempts.where('[profileId+skillId]').equals([profileId, skillId]).sortBy('id');
  const prev = await db.mastery.get([profileId, skillId]);
  const { score, state, stats } = computeMastery(attempts);
  const record = {
    ...(prev ?? {}),
    profileId,
    skillId,
    score,
    state,
    stats,
    lastActivity: attempts.at(-1)?.day ?? prev?.lastActivity ?? null,
  };
  await db.mastery.put(record);
  return record;
}

/**
 * Enregistre la réponse finale à une question.
 * attempt = { profileId, skillId, sessionId, exerciseId, difficulty, correct, firstTry, tries, hintUsed, isReview, response }
 */
export async function recordAttempt(attempt) {
  return db.transaction('rw', db.attempts, db.mastery, async () => {
    await db.attempts.add({ ...attempt, date: new Date().toISOString(), day: toDay() });
    return recomputeMastery(attempt.profileId, attempt.skillId);
  });
}

/* ---------- Séances ---------- */
export async function startSession({ profileId, type, plan, mode = 'training', assignmentId = null }) {
  const session = { id: uid(), profileId, type, mode, plan, assignmentId, startedAt: new Date().toISOString(), endedAt: null, activeMs: 0 };
  await db.sessions.add(session);
  return session;
}

export const saveDraft = (draft) => db.sessionDrafts.put({ ...draft, savedAt: new Date().toISOString() });
export const getDraft = (profileId) => db.sessionDrafts.get(profileId);
export const clearDraft = (profileId) => db.sessionDrafts.delete(profileId);

/**
 * Clôture une séance : met à jour les révisions de chaque compétence travaillée.
 * results = [{ skillId, firstTry }]
 */
export async function finishSession(session, results, activeMs) {
  const today = toDay();
  const bySkill = new Map();
  for (const r of results) {
    const s = bySkill.get(r.skillId) ?? { n: 0, ok: 0 };
    s.n++;
    if (r.firstTry) s.ok++;
    bySkill.set(r.skillId, s);
  }
  await db.transaction('rw', db.sessions, db.reviews, db.sessionDrafts, db.assignments, async () => {
    await db.sessions.update(session.id, {
      endedAt: new Date().toISOString(),
      activeMs,
      questions: results.length,
      firstTry: results.filter((r) => r.firstTry).length,
    });
    for (const [skillId, s] of bySkill) {
      const prev = await db.reviews.get([session.profileId, skillId]);
      const next = scheduleNext(prev, s.ok / s.n, today);
      await db.reviews.put({ profileId: session.profileId, skillId, ...next });
    }
    await db.sessionDrafts.delete(session.profileId);
    if (session.assignmentId) await db.assignments.update(session.assignmentId, { status: 'done', doneAt: new Date().toISOString() });
  });
}

/* ---------- Espace parent ---------- */
export async function setManualState(profileId, skillId, manualState, note) {
  const prev = (await db.mastery.get([profileId, skillId])) ?? { profileId, skillId, score: null, state: 'NOT_ASSESSED' };
  await db.mastery.put({
    ...prev,
    manualState: manualState || null,
    manualNote: manualState ? note : null,
    manualDate: manualState ? new Date().toISOString() : null,
  });
}

export const addManualAssessment = (entry) =>
  db.manualAssessments.add({ ...entry, source: 'offline', createdAt: new Date().toISOString() });

export async function createAssignment({ profileId, title, skillIds, count, difficulty, mode, customWordsOnly = false }) {
  const assignment = { id: uid(), profileId, title, skillIds, count, difficulty, mode, customWordsOnly, status: 'todo', createdAt: new Date().toISOString() };
  await db.assignments.add(assignment);
  return assignment;
}

export const deleteAssignment = (id) => db.assignments.delete(id);

export async function setPriority(profile, skillId, value) {
  const priorities = { ...(profile.priorities ?? {}) };
  if (value === 'normal') delete priorities[skillId];
  else priorities[skillId] = value;
  await db.profiles.update(profile.id, { priorities });
}

/** Supprime toutes les données d'un profil. */
export async function deleteProfileData(profileId) {
  await db.transaction('rw', db.tables, async () => {
    for (const t of ['attempts', 'sessions', 'sessionDrafts', 'mastery', 'reviews', 'assignments', 'achievements', 'manualAssessments']) {
      await db.table(t).where('profileId').equals(profileId).delete();
    }
    await db.profiles.delete(profileId);
    const active = await getSetting('activeProfileId');
    if (active === profileId) await db.settings.delete('activeProfileId');
  });
}

/* ---------- PIN parent (séparation fonctionnelle, pas une protection forte) ---------- */
export async function hashPin(pin) {
  const data = new TextEncoder().encode(`mpe:${pin}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
