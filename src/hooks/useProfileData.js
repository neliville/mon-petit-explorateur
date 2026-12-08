import { db } from '../database/db.js';
import { useLive } from './useLive.js';

/** État de maîtrise de toutes les compétences du profil : { [skillId]: record } */
export function useMastery(profileId) {
  return useLive(async () => {
    const rows = await db.mastery.where('profileId').equals(profileId).toArray();
    return Object.fromEntries(rows.map((r) => [r.skillId, r]));
  }, [profileId], null);
}

export function useReviews(profileId) {
  return useLive(() => db.reviews.where('profileId').equals(profileId).toArray(), [profileId], null);
}

export function useSessions(profileId) {
  return useLive(() => db.sessions.where('profileId').equals(profileId).toArray(), [profileId], null);
}

export function useAttempts(profileId) {
  return useLive(() => db.attempts.where('profileId').equals(profileId).toArray(), [profileId], null);
}

export function useDraft(profileId) {
  return useLive(() => db.sessionDrafts.get(profileId), [profileId], null);
}

export function useAssignments(profileId) {
  return useLive(() => db.assignments.where('profileId').equals(profileId).toArray(), [profileId], null);
}

export function useManualAssessments(profileId) {
  return useLive(() => db.manualAssessments.where('profileId').equals(profileId).toArray(), [profileId], null);
}
