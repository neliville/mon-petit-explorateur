// Générateurs de français à partir d'un corpus rédigé et relu (aucune phrase générée au hasard).
import corpus from '../data/corpus/french.json';
import { buildChoice, fixedChoice } from './helpers.js';

/** Choisit un item de difficulté ≤ d, en privilégiant la difficulté exacte. */
function pickByDifficulty(rng, items, difficulty) {
  const exact = items.filter((it) => (it.d ?? 1) === difficulty);
  const lower = items.filter((it) => (it.d ?? 1) <= difficulty);
  const pool = exact.length && rng.bool(0.7) ? exact : lower.length ? lower : items;
  return rng.pick(pool);
}

const tokenize = (t) => t.split(' ');

export function verb(rng, difficulty) {
  const s = pickByDifficulty(rng, corpus.sentences, difficulty);
  const tokens = tokenize(s.t);
  const v = s.v.map((i) => tokens[i].replace(/[.,!?]/g, '')).join(' ');
  return {
    type: 'tokens',
    instruction: 'Touche le verbe.',
    tokens,
    answer: { tokenIndexes: s.v },
    hint: 'Dis la phrase avec « hier » ou « demain » : quel mot change ?',
    explanation: `Le verbe est « ${v} ».`,
    key: `verb-${s.t}`,
    speak: s.t,
  };
}

export function subject(rng, difficulty) {
  const s = pickByDifficulty(rng, corpus.sentences, difficulty);
  const tokens = tokenize(s.t);
  const v = s.v.map((i) => tokens[i].replace(/[.,!?]/g, '')).join(' ');
  const subj = s.s.map((i) => tokens[i].replace(/[.,!?]/g, '')).join(' ');
  return {
    type: 'tokens',
    instruction: 'Touche tous les mots du sujet.',
    tokens,
    answer: { tokenIndexes: s.s },
    hint: `Pose la question : « Qui est-ce qui ${v} ? »`,
    explanation: `Qui est-ce qui ${v} ? « ${subj} » : c'est le sujet.`,
    key: `subj-${s.t}`,
    speak: s.t,
  };
}

export function comprehension(rng, difficulty) {
  const text = pickByDifficulty(rng, corpus.comprehension, difficulty);
  const q = rng.pick(text.questions);
  return {
    type: 'choice',
    instruction: 'Lis le texte, puis réponds à la question.',
    text: text.text,
    prompt: q.q,
    ...buildChoice(rng, q.a, q.o),
    hint: 'Relis le texte doucement et cherche la phrase qui répond.',
    explanation: `La réponse est dans le texte : « ${q.a} ».`,
    key: `comp-${q.q}`,
    speak: `${text.text} ${q.q}`,
  };
}

export function onOm(rng) {
  const it = rng.pick(corpus.onOm);
  const after = it.full[it.full.indexOf(it.a) + 2] ?? '';
  return {
    type: 'choice',
    instruction: 'Complète avec « on » ou « om ».',
    prompt: it.w,
    ...fixedChoice(['on', 'om'], it.a),
    hint: 'Regarde la lettre qui suit : est-ce un m, un b ou un p ?',
    explanation: it.a === 'om'
      ? `On écrit « ${it.full} » : « om » devant ${after}.`
      : `On écrit « ${it.full} ».`,
    key: `onom-${it.w}`,
  };
}

export function anEn(rng, difficulty) {
  const pool = difficulty === 1 ? corpus.anEn.filter((x) => x.a === 'an' || x.a === 'en') : corpus.anEn;
  const it = rng.pick(pool);
  const labels = difficulty === 1 ? ['an', 'en'] : ['an', 'en', 'am', 'em'];
  return {
    type: 'choice',
    instruction: 'Complète le mot.',
    prompt: it.w,
    ...fixedChoice(labels, it.a),
    hint: 'Devant m, b, p, on écrit « am » ou « em ». Sinon, pense au mot que tu as déjà lu.',
    explanation: `On écrit « ${it.full} ».`,
    key: `anen-${it.w}`,
  };
}

export function plural(rng, difficulty) {
  const it = pickByDifficulty(rng, corpus.plural, difficulty);
  const correct = it.want === 'plur' ? it.plur : it.sing;
  const distractors = [it.want === 'plur' ? it.sing : it.plur];
  if (it.alt && difficulty >= 2) distractors.push(it.alt);
  return {
    type: 'choice',
    instruction: 'Choisis le mot bien écrit.',
    prompt: `${it.det} ___`,
    ...buildChoice(rng, correct, distractors),
    hint: `Regarde le petit mot devant : « ${it.det} ». Un seul ou plusieurs ?`,
    explanation: `On écrit « ${it.det} ${correct} »${it.want === 'plur' ? ' : plusieurs, donc la marque du pluriel.' : ' : un seul, donc pas de marque du pluriel.'}`,
    key: `plur-${it.det}-${it.sing}`,
  };
}

export function nounType(rng) {
  const it = rng.pick(corpus.nounType);
  const correct = it.a === 'propre' ? 'nom propre' : 'nom commun';
  return {
    type: 'choice',
    instruction: 'Est-ce un nom commun ou un nom propre ?',
    prompt: it.w,
    ...fixedChoice(['nom commun', 'nom propre'], correct),
    hint: 'Un nom propre commence par une majuscule : c\'est le nom d\'une personne, d\'un animal ou d\'un lieu précis.',
    explanation: it.a === 'propre'
      ? `« ${it.w} » est un nom propre : il commence par une majuscule.`
      : `« ${it.w} » est un nom commun : il n'a pas de majuscule et on peut mettre un déterminant devant (le, la, un, une…).`,
    key: `noun-${it.w}`,
  };
}

export function determiner(rng) {
  const it = rng.pick(corpus.determiner);
  const labels = it.set === 'def' ? ['le', 'la', 'les'] : ['un', 'une', 'des'];
  return {
    type: 'choice',
    instruction: 'Choisis le bon petit mot (déterminant).',
    prompt: `___ ${it.n}`,
    ...fixedChoice(labels, it.a),
    hint: 'Un seul ou plusieurs ? Masculin ou féminin ?',
    explanation: `On dit « ${it.a} ${it.n} ».`,
    key: `det-${it.n}`,
  };
}

export function punctuation(rng) {
  const it = rng.pick(corpus.punctuation);
  const names = { '.': 'un point', '?': "un point d'interrogation", '!': "un point d'exclamation" };
  return {
    type: 'choice',
    instruction: 'Quel signe faut-il à la fin de la phrase ?',
    prompt: `${it.t} …`,
    ...fixedChoice(['.', '?', '!'], it.a),
    hint: 'Est-ce une question ? Une phrase qui montre une émotion forte ? Ou une phrase qui raconte ?',
    explanation: `Il faut ${names[it.a]} : « ${it.t} ${it.a} »`.replace(' .', '.'),
    key: `punc-${it.t}`,
  };
}

export function tense(rng) {
  const it = rng.pick(corpus.tense);
  const labels = ['passé', 'présent', 'futur'];
  const words = { passé: 'avant (passé)', présent: 'maintenant (présent)', futur: 'plus tard (futur)' };
  return {
    type: 'choice',
    instruction: 'Quand se passe l\'action ?',
    prompt: it.t,
    ...fixedChoice(labels.map((l) => words[l]), words[it.a]),
    hint: 'Cherche le mot qui indique le moment : hier, aujourd\'hui, demain…',
    explanation: `L'action se passe ${words[it.a]}.`,
    key: `tense-${it.t}`,
    speak: it.t,
  };
}

const FORMS = {
  être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
  avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
};

export function etreAvoir(rng) {
  const it = rng.pick(corpus.etreAvoir);
  const others = rng.shuffle(FORMS[it.verb].filter((f) => f !== it.a));
  const sep = it.before.endsWith("'") ? '' : ' ';
  return {
    type: 'choice',
    instruction: `Complète avec le verbe ${it.verb} au présent.`,
    prompt: `${it.before}${sep}___ ${it.after}`,
    ...buildChoice(rng, it.a, others),
    hint: `Récite : ${it.verb === 'être' ? 'je suis, tu es, il est…' : "j'ai, tu as, il a…"}`,
    explanation: `${it.before}${sep}${it.a} ${it.after}`,
    key: `ea-${it.before}-${it.after}`,
  };
}

function relation(rng, list, label, keyPrefix) {
  const it = rng.pick(list);
  const sameGroup = list.filter((x) => x.g === it.g && x.w !== it.w && x.a !== it.a);
  const distractors = rng.sample(sameGroup, 3).map((x) => x.a);
  return { it, choice: buildChoice(rng, it.a, distractors), key: `${keyPrefix}-${it.w}`, label };
}

export function antonym(rng) {
  const { it, choice, key } = relation(rng, corpus.antonyms, 'contraire', 'ant');
  return {
    type: 'choice',
    instruction: 'Trouve le contraire.',
    prompt: it.w,
    ...choice,
    hint: 'Le contraire veut dire tout l\'inverse.',
    explanation: `Le contraire de « ${it.w} » est « ${it.a} ».`,
    key,
  };
}

export function synonym(rng) {
  const { it, choice, key } = relation(rng, corpus.synonyms, 'synonyme', 'syn');
  return {
    type: 'choice',
    instruction: 'Trouve le mot qui veut dire presque la même chose.',
    prompt: it.w,
    ...choice,
    hint: 'Essaie de remplacer le mot dans une phrase.',
    explanation: `« ${it.w} » et « ${it.a} » ont un sens proche.`,
    key,
  };
}

export function category(rng) {
  const [main, other] = rng.sample(corpus.categories, 2);
  const words = rng.sample(main.words, 3);
  const intrus = rng.pick(other.words);
  return {
    type: 'choice',
    instruction: 'Trouve l\'intrus : le mot qui ne va pas avec les autres.',
    ...buildChoice(rng, intrus, words),
    hint: 'Trois mots font partie de la même famille. Lesquels ?',
    explanation: `« ${words.join(' », « ')} » sont ${main.name}. « ${intrus} » n'en fait pas partie.`,
    key: `cat-${words.join('-')}-${intrus}`,
  };
}

export function alphabetical(rng, difficulty) {
  const all = corpus.alphabetWords;
  let words;
  if (difficulty === 1) {
    const byLetter = {};
    for (const w of all) (byLetter[w[0]] ??= []).push(w);
    const letters = rng.sample(Object.keys(byLetter).filter((l) => !'éè'.includes(l)), 4);
    words = letters.map((l) => rng.pick(byLetter[l]));
  } else if (difficulty === 2) {
    const groups = {};
    for (const w of all) (groups[w[0]] ??= []).push(w);
    const candidates = Object.values(groups).filter((g) => new Set(g.map((w) => w[1])).size >= 3);
    const g = rng.pick(candidates);
    const bySecond = {};
    for (const w of g) bySecond[w[1]] ??= w;
    words = rng.sample(Object.values(bySecond), 3);
  } else {
    words = rng.sample(all, 5);
  }
  const sorted = [...words].sort((x, y) => x.localeCompare(y, 'fr'));
  const items = rng.shuffle(words).map((w, i) => ({ id: `w${i}`, label: w }));
  return {
    type: 'order',
    instruction: 'Touche les mots dans l\'ordre alphabétique.',
    items,
    answer: { order: sorted.map((w) => items.find((it) => it.label === w).id) },
    hint: difficulty === 2 ? 'Les mots commencent par la même lettre : regarde la deuxième lettre.' : 'Regarde la première lettre de chaque mot.',
    explanation: `L'ordre alphabétique : ${sorted.join(', ')}.`,
    key: `alpha-${words.join('-')}`,
  };
}

/** Mot valide pour la dictée : lettres (accents compris), sans espace ni tiret, 2 à 14 lettres. */
export const isDictationWord = (w) => /^[a-zàâäçéèêëîïôöùûüœ]{2,14}$/u.test(String(w ?? '').normalize('NFC').toLowerCase());

/**
 * Dictée de mots : l'application lit le mot (et une phrase de contexte), l'enfant le saisit lettre par lettre.
 * ctx.customWords : mots de la semaine saisis par le parent [{ w, s? }] ; ctx.customOnly : uniquement ceux-là.
 */
export function dictation(rng, difficulty, ctx = {}) {
  const custom = (ctx.customWords ?? []).filter((x) => isDictationWord(x.w));
  let it;
  if (custom.length && (ctx.customOnly || rng.bool(0.6))) {
    const c = rng.pick(custom);
    it = { w: c.w.normalize('NFC').toLowerCase(), det: null, s: c.s || null, custom: true };
  } else {
    it = pickByDifficulty(rng, corpus.dictation, difficulty);
  }
  const shown = it.det ? `${it.det} ${it.w}` : it.w;
  const speakText = it.s ? `${shown}. ${it.s} ${shown}.` : `${shown}. ${shown}.`;
  return {
    type: 'spelling',
    instruction: 'Écoute bien et écris le mot.',
    word: it.w,
    det: it.det,
    sentence: it.s,
    answer: { text: it.w },
    speak: speakText,
    hint: `Le mot a ${it.w.length} lettres. Dis-le doucement et écoute chaque son.`,
    explanation: `On écrit « ${it.w} » : ${[...it.w].join('-')}.`,
    key: `dict-${it.w}`,
  };
}
