import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../src/database/db.js';
import { createProfile, recordAttempt, startSession, finishSession, getActiveProfile } from '../../src/database/repositories.js';
import { exportBackup, importBackup, validateBackup, masteryToCsv } from '../../src/features/backup/backup.js';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

async function seed() {
  const p = await createProfile({ name: 'Test', avatar: '🦊', period: 2 });
  const s = await startSession({ profileId: p.id, type: 'mission', plan: [] });
  for (let i = 0; i < 4; i++) {
    await recordAttempt({ profileId: p.id, skillId: 'CE1-MA-CAL-003', sessionId: s.id, correct: true, firstTry: i > 0, hintUsed: false, tries: 1, isReview: false });
  }
  await finishSession(s, [{ skillId: 'CE1-MA-CAL-003', firstTry: true }], 60000);
  return p;
}

describe('persistance, sauvegarde et restauration', () => {
  it('enregistre les tentatives et calcule la maîtrise', async () => {
    const p = await seed();
    const m = await db.mastery.get([p.id, 'CE1-MA-CAL-003']);
    expect(m.stats.questions).toBe(4);
    expect(m.score).not.toBeNull();
    const r = await db.reviews.get([p.id, 'CE1-MA-CAL-003']);
    expect(r.dueDate).toBeTruthy();
  });
  it('export → suppression → import restaure tout à l\'identique', async () => {
    const p = await seed();
    const backup = JSON.parse(JSON.stringify(await exportBackup()));
    expect(validateBackup(backup)).toEqual([]);
    await db.delete(); await db.open();
    expect(await getActiveProfile()).toBeNull();
    await importBackup(backup);
    expect((await getActiveProfile()).id).toBe(p.id);
    expect(await db.attempts.count()).toBe(4);
  });
  it('refuse un fichier invalide sans rien modifier', async () => {
    await seed();
    await expect(importBackup({ app: 'autre', tables: {} })).rejects.toThrow();
    expect(await db.attempts.count()).toBe(4);
    expect(validateBackup({ app: 'mon-petit-explorateur', schemaVersion: 99, tables: { profiles: [{ id: 'x', name: 'y' }] } }).length).toBeGreaterThan(0);
  });
  it('produit un CSV compatible Excel', async () => {
    const p = await seed();
    const csv = masteryToCsv(await db.mastery.where('profileId').equals(p.id).toArray());
    expect(csv.startsWith('﻿')).toBe(true);
    expect(csv).toContain('CE1-MA-CAL-003');
    expect(csv.split('\r\n')[0]).toContain(';');
  });
});
