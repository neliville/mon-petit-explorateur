import { describe, it, expect } from 'vitest';
import { computeMastery, adaptDifficulty, effectiveState, suggestedDifficulty } from '../../src/engines/masteryEngine.js';

const att = (correct, firstTry, sessionId, extra = {}) => ({ correct, firstTry, hintUsed: false, sessionId, isReview: false, ...extra });

describe('moteur de maîtrise', () => {
  it('ne conclut rien avec trop peu de données', () => {
    expect(computeMastery([att(true, true, 's1'), att(true, true, 's1')]).state).toBe('NOT_ASSESSED');
  });
  it("n'attribue jamais « acquise » sur une seule séance", () => {
    const a = Array.from({ length: 10 }, () => att(true, true, 's1'));
    const r = computeMastery(a);
    expect(r.score).toBeGreaterThanOrEqual(80);
    expect(r.state).toBe('DEVELOPING');
  });
  it('déclare acquise après 6 questions et 2 séances réussies', () => {
    const a = [...Array.from({ length: 4 }, () => att(true, true, 's1')), ...Array.from({ length: 4 }, () => att(true, true, 's2'))];
    expect(computeMastery(a).state).toBe('ACQUIRED');
  });
  it('exige une révision réussie sans aide pour « consolidée »', () => {
    const base = [...Array.from({ length: 4 }, () => att(true, true, 's1')), ...Array.from({ length: 4 }, () => att(true, true, 's2'))];
    expect(computeMastery(base).state).toBe('ACQUIRED');
    const withReview = [...base, ...Array.from({ length: 3 }, () => att(true, true, 's3', { isReview: true }))];
    expect(computeMastery(withReview).state).toBe('MASTERED');
    const reviewWithHints = [...base, ...Array.from({ length: 3 }, () => att(true, true, 's3', { isReview: true, hintUsed: true }))];
    expect(computeMastery(reviewWithHints).state).not.toBe('MASTERED');
  });
  it('distingue une réussite au 1er essai d\'une réponse corrigée', () => {
    const first = Array.from({ length: 6 }, (_, i) => att(true, true, `s${i % 2}`));
    const corrected = Array.from({ length: 6 }, (_, i) => att(true, false, `s${i % 2}`));
    expect(computeMastery(first).score).toBeGreaterThan(computeMastery(corrected).score);
  });
  it('signale les difficultés', () => {
    const a = Array.from({ length: 6 }, (_, i) => att(false, false, `s${i % 2}`));
    expect(computeMastery(a).state).toBe('NEEDS_PRACTICE');
  });
  it('la validation parentale prime', () => {
    expect(effectiveState({ state: 'DEVELOPING', manualState: 'ACQUIRED' })).toBe('ACQUIRED');
    expect(effectiveState(undefined)).toBe('NOT_ASSESSED');
  });
  it('adapte la difficulté', () => {
    expect(adaptDifficulty(1, [{ firstTry: true }, { firstTry: true }, { firstTry: true }])).toBe(2);
    expect(adaptDifficulty(2, [{ firstTry: false }, { firstTry: false }])).toBe(1);
    expect(adaptDifficulty(3, [{ firstTry: true }, { firstTry: true }, { firstTry: true }])).toBe(3);
    expect(suggestedDifficulty({ score: 85 })).toBe(3);
    expect(suggestedDifficulty(null)).toBe(1);
  });
});
