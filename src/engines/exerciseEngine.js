// Correction des réponses : comparaison d'identifiants ou d'index stables, jamais de texte approximatif.

const sameSet = (a, b) => a.length === b.length && [...a].sort().join(',') === [...b].sort().join(',');

export function checkAnswer(exercise, response) {
  if (response == null) return false;
  switch (exercise.type) {
    case 'choice':
      return response.optionId === exercise.answer.optionId;
    case 'number': {
      const raw = String(response.value ?? '').trim().replace(/\s/g, '');
      if (!/^\d+$/.test(raw)) return false;
      return Number(raw) === exercise.answer.value;
    }
    case 'tokens':
      return Array.isArray(response.tokenIndexes) && sameSet(response.tokenIndexes, exercise.answer.tokenIndexes);
    case 'order':
      return Array.isArray(response.order) && response.order.join(',') === exercise.answer.order.join(',');
    case 'spelling':
      return normalizeWord(response.text) === normalizeWord(exercise.answer.text);
    default:
      return false;
  }
}

/** Normalisation d'une saisie : Unicode NFC, minuscules, sans espaces. Les accents comptent. */
export const normalizeWord = (s) => String(s ?? '').normalize('NFC').toLowerCase().replace(/\s/g, '');

/** Pour chaque lettre saisie : true si elle est à la bonne place. */
export function letterMarks(typed, word) {
  const t = [...normalizeWord(typed)];
  const w = [...normalizeWord(word)];
  return t.map((ch, i) => ch === w[i]);
}

/** Texte lisible de la bonne réponse (affiché après deux essais). */
export function solutionText(exercise) {
  switch (exercise.type) {
    case 'choice':
      return exercise.options.find((o) => o.id === exercise.answer.optionId)?.label ?? '';
    case 'number':
      return `${exercise.answer.value}${exercise.unit ? ' ' + exercise.unit : ''}`;
    case 'tokens':
      return exercise.answer.tokenIndexes.map((i) => exercise.tokens[i].replace(/[.,!?]/g, '')).join(' ');
    case 'order':
      return exercise.answer.order.map((id) => exercise.items.find((it) => it.id === id).label).join(' → ');
    case 'spelling':
      return exercise.answer.text;
    default:
      return '';
  }
}

export const MAX_TRIES = 2;

/**
 * Feedback pédagogique progressif : 1er échec → indice + nouvel essai ;
 * 2e échec → solution expliquée. Jamais de message culpabilisant.
 */
export function feedbackFor({ correct, tries, hintUsed, mode = 'training' }) {
  if (correct) {
    if (tries === 1 && !hintUsed) return { tone: 'success', message: pick(['Bravo, tu as trouvé !', 'Bien joué !', 'Super !', 'Exactement !']) };
    return { tone: 'success', message: pick(['Tu as réussi, bravo pour tes efforts !', 'Voilà, tu y es arrivé·e !']) };
  }
  if (mode === 'evaluation') return { tone: 'info', message: 'Réponse enregistrée.', done: true };
  if (tries < MAX_TRIES) return { tone: 'retry', message: 'Presque ! Regarde encore. Tu veux un petit indice ?', retry: true };
  return { tone: 'solution', message: 'Maintenant, regardons ensemble.', done: true };
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
