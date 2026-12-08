// Sauvegarde / restauration complète au format JSON versionné, et export CSV des compétences.
import { db, DB_VERSION, TABLES } from '../../database/db.js';
import { SKILLS, SUBJECT_LABELS, DOMAIN_LABELS } from '../curriculum/curriculum.js';
import { STATES, effectiveState } from '../../engines/masteryEngine.js';

export const BACKUP_APP = 'mon-petit-explorateur';

export async function exportBackup() {
  const tables = {};
  for (const name of TABLES) tables[name] = await db.table(name).toArray();
  return {
    app: BACKUP_APP,
    schemaVersion: DB_VERSION,
    curriculumVersion: '2026-2027',
    exportedAt: new Date().toISOString(),
    tables,
  };
}

const REQUIRED = {
  profiles: ['id', 'name'],
  attempts: ['profileId', 'skillId', 'sessionId'],
  sessions: ['id', 'profileId'],
  mastery: ['profileId', 'skillId'],
  reviews: ['profileId', 'skillId', 'dueDate'],
  assignments: ['id', 'profileId'],
  manualAssessments: ['profileId'],
  settings: ['key'],
};

/** Valide la structure d'une sauvegarde. Retourne la liste des erreurs (vide si valide). */
export function validateBackup(data) {
  const errors = [];
  if (!data || typeof data !== 'object') return ['Le fichier ne contient pas de données JSON valides.'];
  if (data.app !== BACKUP_APP) errors.push("Ce fichier n'est pas une sauvegarde de Mon Petit Explorateur.");
  if (!Number.isInteger(data.schemaVersion)) errors.push('Version de schéma manquante.');
  else if (data.schemaVersion > DB_VERSION) errors.push('Cette sauvegarde vient d\'une version plus récente de l\'application. Mettez l\'application à jour.');
  if (!data.tables || typeof data.tables !== 'object') {
    errors.push('Tables absentes.');
    return errors;
  }
  for (const [name, rows] of Object.entries(data.tables)) {
    if (!TABLES.includes(name)) { errors.push(`Table inconnue : ${name}.`); continue; }
    if (!Array.isArray(rows)) { errors.push(`La table ${name} est invalide.`); continue; }
    const req = REQUIRED[name] ?? [];
    rows.forEach((row, i) => {
      for (const k of req) if (row?.[k] == null) errors.push(`${name}[${i}] : champ « ${k} » manquant.`);
    });
    if (errors.length > 20) { errors.push('…'); break; }
  }
  if (!data.tables.profiles?.length) errors.push('Aucun profil dans la sauvegarde.');
  return errors;
}

/** Restauration transactionnelle : tout ou rien. */
export async function importBackup(data) {
  const errors = validateBackup(data);
  if (errors.length) throw new Error(errors.join('\n'));
  await db.transaction('rw', db.tables, async () => {
    for (const name of TABLES) {
      await db.table(name).clear();
      const rows = data.tables[name] ?? [];
      if (rows.length) await db.table(name).bulkAdd(rows);
    }
  });
  await db.backupHistory.add({ date: new Date().toISOString(), type: 'import' });
}

export async function markBackupDone() {
  await db.backupHistory.add({ date: new Date().toISOString(), type: 'export' });
}

export async function lastBackupDate() {
  const rows = await db.backupHistory.where('date').above('').toArray();
  const exports = rows.filter((r) => r.type === 'export').map((r) => r.date).sort();
  return exports.at(-1) ?? null;
}

const csvCell = (v) => {
  const s = v == null ? '' : String(v);
  return /[";\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Export CSV (séparateur « ; » et BOM UTF-8 pour Excel en français). */
export function masteryToCsv(masteryRecords) {
  const byId = Object.fromEntries(masteryRecords.map((m) => [m.skillId, m]));
  const header = ['Identifiant', 'Matière', 'Domaine', 'Compétence', 'Périodes', 'Indice de maîtrise', 'État calculé', 'Validation parent', 'État retenu', 'Questions', 'Réussites 1er essai', 'Dernière activité', 'Source', 'Statut de la source'];
  const lines = SKILLS.map((s) => {
    const m = byId[s.id];
    return [
      s.id,
      SUBJECT_LABELS[s.subject],
      DOMAIN_LABELS[s.domain],
      s.title,
      (s.suggestedPeriods ?? []).map((p) => 'P' + p).join(' '),
      m?.score ?? '',
      STATES[m?.state ?? 'NOT_ASSESSED'].label,
      m?.manualState ? STATES[m.manualState].label : '',
      STATES[effectiveState(m)].label,
      m?.stats?.questions ?? 0,
      m?.stats?.firstTry ?? 0,
      m?.lastActivity ?? '',
      s.source?.reference ?? '',
      s.source?.validationStatus ?? '',
    ].map(csvCell).join(';');
  });
  return '﻿' + [header.join(';'), ...lines].join('\r\n');
}

export function downloadFile(filename, content, type) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function requestPersistence() {
  if (!navigator.storage?.persist) return { supported: false, persisted: false };
  const persisted = (await navigator.storage.persisted()) || (await navigator.storage.persist());
  return { supported: true, persisted };
}
