import { describe, it, expect } from 'vitest';
import { buildMission } from '../../src/engines/missionEngine.js';
import { interactiveSkills, SKILL_BY_ID } from '../../src/features/curriculum/curriculum.js';

const skills = interactiveSkills();
const base = { skills, mastery: {}, reviews: [], today: '2026-12-08', period: 2, durationMin: 10, seed: 1 };

describe('mission du jour', () => {
  it('propose une mission équilibrée pour un nouveau profil', () => {
    const m = buildMission(base);
    expect(m.totalQuestions).toBeGreaterThanOrEqual(12);
    expect(m.totalQuestions).toBeLessThanOrEqual(20);
    const subjects = new Set(m.plan.map((p) => SKILL_BY_ID[p.skillId].subject));
    expect(subjects.size).toBe(2);
    expect(m.plan.at(-1).role).toBe('challenge');
    for (const p of m.plan.filter((x) => x.role === 'discover')) {
      expect(Math.min(...SKILL_BY_ID[p.skillId].suggestedPeriods)).toBeLessThanOrEqual(2);
      for (const pre of SKILL_BY_ID[p.skillId].prerequisites) expect(SKILL_BY_ID[pre].generator).toBeFalsy();
    }
  });
  it('intègre les révisions échues et les compétences à renforcer', () => {
    const mastery = { 'CE1-MA-CAL-003': { state: 'NEEDS_PRACTICE', score: 30 } };
    const reviews = [{ skillId: 'CE1-FR-GRA-001', dueDate: '2026-12-07', step: 1 }];
    const m = buildMission({ ...base, mastery, reviews });
    expect(m.plan.find((p) => p.role === 'review')?.skillId).toBe('CE1-FR-GRA-001');
    expect(m.plan.some((p) => p.role === 'practice' && p.skillId === 'CE1-MA-CAL-003')).toBe(true);
  });
  it('respecte les compétences désactivées par le parent', () => {
    const priorities = Object.fromEntries(skills.filter((s) => s.subject === 'french').map((s) => [s.id, 'off']));
    const m = buildMission({ ...base, priorities });
    expect(m.plan.every((p) => SKILL_BY_ID[p.skillId].subject === 'mathematics')).toBe(true);
  });
  it('adapte le nombre de questions à la durée', () => {
    expect(buildMission({ ...base, durationMin: 5 }).totalQuestions).toBeLessThan(buildMission({ ...base, durationMin: 20 }).totalQuestions);
  });
  it('est déterministe pour une même graine', () => {
    expect(buildMission(base)).toEqual(buildMission(base));
  });
});
