import { describe, it, expect } from 'vitest';
import corpus from '../../src/data/corpus/french.json';
import { isDictationWord } from '../../src/generators/french.js';

describe('corpus de français', () => {
  it('phrases : sujet et verbe valides et disjoints', () => {
    for (const s of corpus.sentences) {
      const tokens = s.t.split(' ');
      for (const i of [...s.s, ...s.v]) expect(tokens[i], s.t).toBeTruthy();
      expect(s.s.some((i) => s.v.includes(i)), s.t).toBe(false);
      expect(/[.!?]$/.test(s.t), s.t).toBe(true);
    }
  });
  it('compréhension : la bonne réponse ne figure pas parmi les distracteurs', () => {
    for (const t of corpus.comprehension) for (const q of t.questions) {
      expect(q.o).not.toContain(q.a);
      expect(q.o.length).toBeGreaterThanOrEqual(2);
    }
  });
  it('on/om et an/en : le mot complet est cohérent avec le modèle', () => {
    for (const it of [...corpus.onOm, ...corpus.anEn]) {
      expect(it.w.replace('…', it.a), it.w).toBe(it.full);
    }
  });
  it('« om » seulement devant m, b, p', () => {
    for (const it of corpus.onOm) {
      const next = it.full[it.full.indexOf('…') === -1 ? it.w.indexOf('…') + 2 : 0];
      if (it.a === 'om') expect('mbp', it.full).toContain(next);
    }
  });
  it('pluriels : singulier et pluriel différents', () => {
    for (const p of corpus.plural) expect(p.sing).not.toBe(p.plur);
  });
  it('contraires et synonymes : au moins 3 distracteurs possibles par groupe', () => {
    for (const list of [corpus.antonyms, corpus.synonyms]) {
      for (const it of list) {
        const n = list.filter((x) => x.g === it.g && x.w !== it.w && x.a !== it.a).length;
        expect(n, it.w).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('catégories : aucun mot partagé entre deux catégories', () => {
    const all = corpus.categories.flatMap((c) => c.words);
    expect(new Set(all).size).toBe(all.length);
  });
  it('mots de l\'ordre alphabétique : uniques', () => {
    expect(new Set(corpus.alphabetWords).size).toBe(corpus.alphabetWords.length);
  });
  it('dictée : mots valides, uniques, présents dans leur phrase, 3 niveaux', () => {
    const words = corpus.dictation.map((x) => x.w);
    expect(new Set(words).size).toBe(words.length);
    for (const x of corpus.dictation) {
      expect(isDictationWord(x.w), x.w).toBe(true);
      expect(x.s.toLowerCase(), x.w).toContain(x.w);
      expect([1, 2, 3]).toContain(x.d);
    }
    for (const d of [1, 2, 3]) expect(corpus.dictation.filter((x) => x.d === d).length).toBeGreaterThanOrEqual(10);
  });
});
