// Registre des générateurs : l'identifiant est référencé par le champ "generator" du référentiel.
import * as maths from './mathematics.js';
import * as fr from './french.js';
import { createRng } from '../utils/random.js';

export const GENERATORS = {
  placeValue: maths.placeValue,
  decompose: maths.decompose,
  compare: maths.compare,
  orderNumbers: maths.orderNumbers,
  sequence: maths.sequence,
  bracket: maths.bracket,
  complement: maths.complement,
  doubleHalf: maths.doubleHalf,
  addition: maths.addition,
  subtraction: maths.subtraction,
  columnAddition: maths.columnAddition,
  columnSubtraction: maths.columnSubtraction,
  multiplicationEasy: maths.multiplicationEasy,
  multiplicationTables: maths.multiplicationTables,
  fractionVisual: maths.fractionVisual,
  wordProblemAdd: maths.wordProblemAdd,
  wordProblemMult: maths.wordProblemMult,
  money: maths.money,
  clock: maths.clock,
  length: maths.length,
  shapes: maths.shapes,
  'corpus:verb': fr.verb,
  'corpus:subject': fr.subject,
  'corpus:comprehension': fr.comprehension,
  'corpus:onOm': fr.onOm,
  'corpus:anEn': fr.anEn,
  'corpus:plural': fr.plural,
  'corpus:nounType': fr.nounType,
  'corpus:determiner': fr.determiner,
  'corpus:punctuation': fr.punctuation,
  'corpus:tense': fr.tense,
  'corpus:etreAvoir': fr.etreAvoir,
  'corpus:antonym': fr.antonym,
  'corpus:synonym': fr.synonym,
  'corpus:category': fr.category,
  alphabetical: fr.alphabetical,
  'corpus:dictation': fr.dictation,
};

/**
 * Produit un exercice reproductible pour une compétence.
 * @param {object} skill compétence du référentiel (doit avoir un "generator")
 * @param {number} difficulty 1 à 3
 * @param {number|string} seed graine déterministe
 * @param {object} [ctx] contexte de séance (ex. mots de la semaine pour la dictée)
 */
export function generateExercise(skill, difficulty, seed, ctx = {}) {
  const gen = GENERATORS[skill.generator];
  if (!gen) throw new Error(`Générateur inconnu : ${skill.generator}`);
  const d = Math.min(3, Math.max(1, difficulty));
  const ex = gen(createRng(`${skill.id}:${d}:${seed}`), d, ctx);
  return { ...ex, id: `${skill.id}#${d}#${seed}`, skillId: skill.id, difficulty: d, seed };
}

/** Génère n exercices en évitant les répétitions immédiates (même "key"). */
export function generateSeries(skill, difficulty, count, baseSeed, recentKeys = [], ctx = {}) {
  const out = [];
  const seen = new Set(recentKeys);
  let attempt = 0;
  while (out.length < count && attempt < count * 15) {
    const ex = generateExercise(skill, difficulty, `${baseSeed}-${attempt}`, ctx);
    attempt++;
    if (seen.has(ex.key) && attempt < count * 10) continue;
    seen.add(ex.key);
    out.push(ex);
  }
  return out;
}
