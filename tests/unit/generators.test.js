import { describe, it, expect } from 'vitest';
import { interactiveSkills, SKILLS } from '../../src/features/curriculum/curriculum.js';
import { generateExercise, generateSeries, GENERATORS } from '../../src/generators/index.js';
import { checkAnswer, solutionText, letterMarks } from '../../src/engines/exerciseEngine.js';
import { isDictationWord } from '../../src/generators/french.js';
import { parseWords } from '../../src/pages/parent/Sessions.jsx';

const SEEDS = 250;

function correctResponse(ex) {
  switch (ex.type) {
    case 'choice': return { optionId: ex.answer.optionId };
    case 'number': return { value: String(ex.answer.value) };
    case 'tokens': return { tokenIndexes: [...ex.answer.tokenIndexes] };
    case 'order': return { order: [...ex.answer.order] };
    case 'spelling': return { text: ex.answer.text };
  }
}

describe('référentiel ↔ générateurs', () => {
  it('chaque compétence interactive référence un générateur existant', () => {
    for (const s of interactiveSkills()) expect(GENERATORS[s.generator], s.id).toBeTypeOf('function');
  });
  it('les identifiants de compétences sont uniques et les prérequis existent', () => {
    const ids = SKILLS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of SKILLS) for (const p of s.prerequisites ?? []) expect(ids, `${s.id} → ${p}`).toContain(p);
  });
  it('chaque compétence a une source et des périodes recommandées', () => {
    for (const s of SKILLS) {
      expect(s.source?.reference, s.id).toBeTruthy();
      expect(s.suggestedPeriods?.length, s.id).toBeGreaterThan(0);
    }
  });
});

describe.each(interactiveSkills().map((s) => [s.id, s]))('générateur %s', (_id, skill) => {
  it('produit des exercices valides, corrigeables et déterministes à chaque niveau', () => {
    for (const d of [1, 2, 3]) {
      for (let seed = 0; seed < SEEDS; seed++) {
        const ex = generateExercise(skill, d, seed);
        expect(['choice', 'number', 'tokens', 'order', 'spelling']).toContain(ex.type);
        expect(ex.instruction).toBeTruthy();
        expect(ex.explanation).toBeTruthy();
        expect(ex.hint).toBeTruthy();
        expect(ex.key).toBeTruthy();
        if (ex.type === 'choice') {
          const labels = ex.options.map((o) => o.label);
          expect(new Set(labels).size).toBe(labels.length);
          expect(ex.options.length).toBeGreaterThanOrEqual(2);
          expect(ex.options.length).toBeLessThanOrEqual(4);
          expect(ex.options.map((o) => o.id)).toContain(ex.answer.optionId);
        }
        if (ex.type === 'number') {
          expect(Number.isInteger(ex.answer.value)).toBe(true);
          expect(ex.answer.value).toBeGreaterThanOrEqual(0);
          expect(ex.answer.value).toBeLessThanOrEqual(1000);
        }
        if (ex.type === 'tokens') {
          expect(ex.answer.tokenIndexes.length).toBeGreaterThan(0);
          for (const i of ex.answer.tokenIndexes) expect(ex.tokens[i]).toBeTruthy();
        }
        if (ex.type === 'spelling') {
          expect(isDictationWord(ex.word)).toBe(true);
          expect(ex.speak).toContain(ex.word);
        }
        if (ex.type === 'order') {
          expect([...ex.answer.order].sort()).toEqual(ex.items.map((i) => i.id).sort());
        }
        expect(checkAnswer(ex, correctResponse(ex))).toBe(true);
        expect(solutionText(ex)).toBeTruthy();
        expect(generateExercise(skill, d, seed)).toEqual(ex);
      }
    }
  });
});

describe('justesse mathématique', () => {
  const byGen = (g) => interactiveSkills().find((s) => s.generator === g);
  it('additions et soustractions', () => {
    for (let i = 0; i < 300; i++) {
      for (const d of [1, 2, 3]) {
        const a = generateExercise(byGen('addition'), d, i);
        const [x, y] = a.prompt.match(/\d+/g).map(Number);
        expect(a.answer.value).toBe(x + y);
        const s = generateExercise(byGen('subtraction'), d, i);
        const [p, q] = s.prompt.match(/\d+/g).map(Number);
        expect(s.answer.value).toBe(p - q);
        expect(p - q).toBeGreaterThanOrEqual(0);
      }
    }
  });
  it('comparaisons', () => {
    for (let i = 0; i < 300; i++) {
      const ex = generateExercise(byGen('compare'), 1 + (i % 3), i);
      const [a, b] = ex.prompt.match(/\d+/g).map(Number);
      const label = ex.options.find((o) => o.id === ex.answer.optionId).label;
      expect(label).toBe(a < b ? '<' : a > b ? '>' : '=');
    }
  });
  it('addition sans retenue au niveau 1 pour l\'addition posée', () => {
    for (let i = 0; i < 300; i++) {
      const ex = generateExercise(byGen('columnAddition'), 1, i);
      expect((ex.visual.a % 10) + (ex.visual.b % 10)).toBeLessThan(10);
    }
  });
  it('les horloges restent dans les bornes attendues', () => {
    for (let i = 0; i < 300; i++) {
      const ex = generateExercise(byGen('clock'), 1, i);
      expect(ex.visual.m).toBe(0);
      expect(ex.visual.h).toBeGreaterThanOrEqual(1);
      expect(ex.visual.h).toBeLessThanOrEqual(12);
    }
  });
});

describe('séries', () => {
  it('évite les répétitions immédiates', () => {
    const skill = interactiveSkills().find((s) => s.generator === 'addition');
    const series = generateSeries(skill, 2, 8, 'x');
    expect(new Set(series.map((e) => e.key)).size).toBe(8);
  });
});

describe('dictée', () => {
  const skill = interactiveSkills().find((s) => s.generator === 'corpus:dictation');
  it('choisit des mots du niveau demandé', () => {
    for (let i = 0; i < 100; i++) {
      const ex = generateExercise(skill, 1, i);
      expect(ex.word.length).toBeLessThanOrEqual(8);
    }
  });
  it('utilise les mots de la semaine du parent', () => {
    const ctx = { customWords: [{ w: 'verre', s: "Je bois un verre d'eau." }], customOnly: true };
    for (let i = 0; i < 20; i++) {
      const ex = generateExercise(skill, 2, i, ctx);
      expect(ex.word).toBe('verre');
      expect(ex.speak).toContain("Je bois un verre d'eau.");
    }
  });
  it('corrige strictement, accents compris, et marque les lettres', () => {
    const ex = generateExercise(skill, 3, 1, { customWords: [{ w: 'éléphant' }], customOnly: true });
    expect(checkAnswer(ex, { text: 'éléphant' })).toBe(true);
    expect(checkAnswer(ex, { text: 'ÉLÉPHANT' })).toBe(true);
    expect(checkAnswer(ex, { text: 'elephant' })).toBe(false);
    expect(letterMarks('elefant', 'éléphant')).toEqual([false, true, false, false, false, false, false]);
    expect(letterMarks('maisom', 'maison')).toEqual([true, true, true, true, true, false]);
  });
  it('analyse la liste saisie par le parent', () => {
    const { words, invalid } = parseWords('maison\nvert | Le feu est vert.\npomme de terre\naujourd\'hui\n');
    expect(words).toEqual([{ w: 'maison', s: null }, { w: 'vert', s: 'Le feu est vert.' }]);
    expect(invalid).toHaveLength(2);
  });
});
