// Base IndexedDB locale (Dexie). Aucune donnée ne quitte l'appareil.
// Toute évolution du schéma passe par une nouvelle version : ne jamais modifier une version publiée.
import Dexie from 'dexie';

export const DB_NAME = 'mon-petit-explorateur';
export const DB_VERSION = 1;

export const TABLES = [
  'profiles',
  'settings',
  'curriculumVersions',
  'attempts',
  'sessions',
  'sessionDrafts',
  'mastery',
  'reviews',
  'assignments',
  'achievements',
  'manualAssessments',
  'backupHistory',
];

export function createDb(name = DB_NAME, options) {
  const db = new Dexie(name, options);
  db.version(1).stores({
    profiles: 'id',
    settings: 'key',
    curriculumVersions: 'id',
    attempts: '++id, profileId, [profileId+skillId], sessionId, day',
    sessions: 'id, profileId, startedAt',
    sessionDrafts: 'profileId',
    mastery: '[profileId+skillId], profileId',
    reviews: '[profileId+skillId], profileId, dueDate',
    assignments: 'id, profileId, status',
    achievements: '[profileId+badgeId], profileId',
    manualAssessments: '++id, profileId, skillId, date',
    backupHistory: '++id, date',
  });
  // Exemple pour la suite :
  // db.version(2).stores({ ... }).upgrade(tx => ...);
  return db;
}

export const db = createDb();
