import { describe, it, expect } from 'vitest';
import { scheduleNext, dueReviews, isDue } from '../../src/engines/revisionEngine.js';
import { addDays, diffDays, guessPeriod } from '../../src/utils/dates.js';

describe('répétition espacée', () => {
  it('suit J+1, J+3, J+7, J+14, J+30 en cas de réussite', () => {
    let r = null;
    const gaps = [];
    let day = '2026-12-01';
    for (let i = 0; i < 6; i++) {
      r = scheduleNext(r, 1, day);
      gaps.push(diffDays(day, r.dueDate));
      day = r.dueDate;
    }
    expect(gaps).toEqual([1, 3, 7, 14, 30, 30]);
  });
  it('revient à J+1 en cas de difficulté et stagne en cas de réussite partielle', () => {
    const r = { step: 3 };
    expect(scheduleNext(r, 0.3, '2026-12-01').step).toBe(0);
    expect(scheduleNext(r, 0.6, '2026-12-01').step).toBe(3);
  });
  it('liste les révisions dues, les plus anciennes d\'abord', () => {
    const list = [{ skillId: 'a', dueDate: '2026-12-05' }, { skillId: 'b', dueDate: '2026-12-01' }, { skillId: 'c', dueDate: '2026-12-20' }];
    expect(dueReviews(list, '2026-12-08').map((r) => r.skillId)).toEqual(['b', 'a']);
    expect(isDue({ dueDate: '2026-12-08' }, '2026-12-08')).toBe(true);
  });
  it('dates', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(guessPeriod(new Date(2026, 11, 8))).toBe(2);
    expect(guessPeriod(new Date(2027, 0, 10))).toBe(3);
    expect(guessPeriod(new Date(2026, 8, 10))).toBe(1);
  });
});
