// Fonctions communes aux générateurs d'exercices.

const LETTERS = 'abcdefgh';

/**
 * Construit des options de QCM mélangées à partir de la bonne réponse et de distracteurs.
 * Les doublons (même libellé) sont éliminés ; la bonne réponse est toujours présente.
 */
export function buildChoice(rng, correct, distractors, max = 4) {
  const labels = [String(correct)];
  for (const d of distractors) {
    const l = String(d);
    if (!labels.includes(l) && labels.length < max) labels.push(l);
  }
  const shuffled = rng.shuffle(labels);
  const options = shuffled.map((label, i) => ({ id: LETTERS[i], label }));
  const answer = options.find((o) => o.label === String(correct)).id;
  return { options, answer: { optionId: answer } };
}

/** Options dans un ordre fixe (ex. <, =, >) : l'ordre stable aide l'enfant. */
export function fixedChoice(labels, correct) {
  const options = labels.map((label, i) => ({ id: LETTERS[i], label }));
  return { options, answer: { optionId: options.find((o) => o.label === correct).id } };
}

export function numberAnswer(value) {
  return { answer: { value } };
}

/** Nombre en toutes lettres (0 à 1000) — utilisé dans les explications. */
const UNITS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize'];
const TENS = { 20: 'vingt', 30: 'trente', 40: 'quarante', 50: 'cinquante', 60: 'soixante' };

function below100(n) {
  if (n <= 16) return UNITS[n];
  if (n < 20) return 'dix-' + UNITS[n - 10];
  if (n < 70) {
    const t = Math.floor(n / 10) * 10;
    const u = n % 10;
    if (u === 0) return TENS[t];
    if (u === 1) return `${TENS[t]} et un`;
    return `${TENS[t]}-${UNITS[u]}`;
  }
  if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + below100(n - 60);
  if (n === 80) return 'quatre-vingts';
  return 'quatre-vingt-' + below100(n - 80);
}

export function numberToWords(n) {
  if (n === 1000) return 'mille';
  if (n < 100) return below100(n);
  const h = Math.floor(n / 100);
  const r = n % 100;
  const hundreds = h === 1 ? 'cent' : `${UNITS[h]} cent${r === 0 ? 's' : ''}`;
  return r === 0 ? hundreds : `${hundreds} ${below100(r)}`;
}

export const pluralize = (n, word, plural = word + 's') => `${n} ${n > 1 ? plural : word}`;
