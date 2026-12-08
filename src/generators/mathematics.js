// Générateurs procéduraux de mathématiques CE1.
// Chaque générateur : (rng, difficulty) => exercice (voir docs/ARCHITECTURE.md, "Modèle d'exercice").
import { buildChoice, fixedChoice, numberAnswer, pluralize } from './helpers.js';

const PLACE = [
  { key: 'u', label: 'unités', div: 1 },
  { key: 'd', label: 'dizaines', div: 10 },
  { key: 'c', label: 'centaines', div: 100 },
];
const digit = (n, div) => Math.floor(n / div) % 10;

function threeDistinctDigits(rng, allowZero) {
  for (;;) {
    const c = rng.int(1, 9);
    const d = rng.int(allowZero ? 0 : 1, 9);
    const u = rng.int(allowZero ? 0 : 1, 9);
    if (c !== d && d !== u && c !== u) return c * 100 + d * 10 + u;
  }
}

export function placeValue(rng, difficulty) {
  const n = threeDistinctDigits(rng, difficulty >= 2);
  const place = difficulty === 1 ? rng.pick(PLACE.slice(0, 2)) : rng.pick(PLACE);
  const correct = digit(n, place.div);
  const others = [digit(n, 1), digit(n, 10), digit(n, 100)].filter((x) => x !== correct);
  const extra = (correct + rng.int(1, 8)) % 10;
  const choice = buildChoice(rng, correct, [...others, extra]);
  return {
    type: 'choice',
    instruction: `Quel est le chiffre des ${place.label} ?`,
    prompt: String(n),
    ...choice,
    hint: 'De droite à gauche : unités, dizaines, centaines.',
    explanation: `Dans ${n}, le chiffre des ${place.label} est ${correct}.`,
    key: `pv-${n}-${place.key}`,
  };
}

export function decompose(rng, difficulty) {
  let c, d, u, text;
  if (difficulty === 1) {
    c = rng.int(1, 9); d = rng.int(1, 9); u = rng.int(1, 9);
    text = `${pluralize(c, 'centaine')}, ${pluralize(d, 'dizaine')} et ${pluralize(u, 'unité')}`;
  } else if (difficulty === 2) {
    c = rng.int(1, 9); d = 0; u = rng.int(1, 9);
    if (rng.bool()) { d = rng.int(1, 9); u = 0; text = `${pluralize(c, 'centaine')} et ${pluralize(d, 'dizaine')}`; }
    else text = `${pluralize(c, 'centaine')} et ${pluralize(u, 'unité')}`;
  } else {
    c = rng.int(1, 7); d = rng.int(10, 19); u = rng.int(0, 9);
    text = `${pluralize(c, 'centaine')}, ${d} dizaines et ${pluralize(u, 'unité')}`;
  }
  const value = c * 100 + d * 10 + u;
  return {
    type: 'number',
    instruction: 'Écris le nombre.',
    prompt: text,
    ...numberAnswer(value),
    hint: '1 centaine = 100, 1 dizaine = 10.',
    explanation: `${c} × 100 + ${d} × 10 + ${u} = ${value}.`,
    key: `dec-${c}-${d}-${u}`,
  };
}

export function compare(rng, difficulty) {
  let a, b;
  if (difficulty === 1) {
    a = rng.int(100, 999); b = rng.int(100, 999);
    while (Math.floor(a / 100) === Math.floor(b / 100)) b = rng.int(100, 999);
  } else if (difficulty === 2) {
    const c = rng.int(1, 9);
    a = c * 100 + rng.int(0, 99); b = c * 100 + rng.int(0, 99);
    while (Math.floor(a / 10) === Math.floor(b / 10)) b = c * 100 + rng.int(0, 99);
  } else {
    const n = threeDistinctDigits(rng, true);
    const [x, y, z] = [Math.floor(n / 100), digit(n, 10), digit(n, 1)];
    a = n;
    b = rng.bool(0.2) ? n : x * 100 + z * 10 + y;
  }
  const sign = a < b ? '<' : a > b ? '>' : '=';
  return {
    type: 'choice',
    instruction: 'Choisis le bon signe.',
    prompt: `${a}  …  ${b}`,
    ...fixedChoice(['<', '=', '>'], sign),
    hint: "Compare d'abord les centaines, puis les dizaines, puis les unités.",
    explanation: `${a} ${sign} ${b}.`,
    key: `cmp-${a}-${b}`,
  };
}

export function orderNumbers(rng, difficulty) {
  const count = difficulty === 1 ? 3 : 4;
  const set = new Set();
  const hundred = rng.int(1, 9);
  while (set.size < count) {
    set.add(difficulty === 3 ? hundred * 100 + rng.int(0, 99) : rng.int(difficulty === 1 ? 10 : 100, 999));
  }
  const values = [...set];
  const descending = difficulty === 3 && rng.bool();
  const sorted = [...values].sort((x, y) => (descending ? y - x : x - y));
  const items = rng.shuffle(values).map((v, i) => ({ id: `n${i}`, label: String(v) }));
  const order = sorted.map((v) => items.find((it) => it.label === String(v)).id);
  return {
    type: 'order',
    instruction: descending ? 'Touche les nombres du plus grand au plus petit.' : 'Touche les nombres du plus petit au plus grand.',
    items,
    answer: { order },
    hint: 'Cherche d\'abord le nombre qui a le moins de centaines.',
    explanation: sorted.join(descending ? ' > ' : ' < '),
    key: `ord-${values.join('-')}`,
  };
}

export function sequence(rng, difficulty) {
  const steps = difficulty === 1 ? [1, 10] : difficulty === 2 ? [10, 100, -1, -10] : [10, -10, 100, -100];
  const step = rng.pick(steps);
  let start;
  if (difficulty === 3 && Math.abs(step) === 10) {
    // franchissement de centaine
    const c = rng.int(1, 8);
    start = step > 0 ? c * 100 + rng.int(60, 79) : c * 100 + rng.int(20, 39);
  } else {
    start = step > 0 ? rng.int(100, 1000 - 5 * step) : rng.int(5 * -step + 100, 999);
  }
  const terms = [0, 1, 2, 3].map((i) => start + i * step);
  const next = start + 4 * step;
  const verb = step > 0 ? `on ajoute ${step}` : `on enlève ${-step}`;
  return {
    type: 'number',
    instruction: 'Quel est le nombre suivant ?',
    prompt: `${terms.join(', ')}, …`,
    ...numberAnswer(next),
    hint: 'Regarde de combien on avance (ou on recule) à chaque fois.',
    explanation: `À chaque fois, ${verb}. Le nombre suivant est ${next}.`,
    key: `seq-${start}-${step}`,
  };
}

export function bracket(rng, difficulty) {
  let n;
  do n = rng.int(101, 989); while (n % 10 === 0);
  const byHundreds = difficulty >= 2 && rng.bool();
  const unit = byHundreds ? 100 : 10;
  const lo = Math.floor(n / unit) * unit;
  const correct = `${lo} et ${lo + unit}`;
  const otherUnit = byHundreds ? 10 : 100;
  const lo2 = Math.floor(n / otherUnit) * otherUnit;
  const distractors = [`${lo - unit} et ${lo}`, `${lo + unit} et ${lo + 2 * unit}`, `${lo2} et ${lo2 + otherUnit}`];
  return {
    type: 'choice',
    instruction: `Entre quelles ${byHundreds ? 'centaines' : 'dizaines'} se trouve ce nombre ?`,
    prompt: String(n),
    ...buildChoice(rng, correct, distractors),
    hint: byHundreds ? 'Regarde le chiffre des centaines.' : 'Regarde le nombre de dizaines.',
    explanation: `${lo} < ${n} < ${lo + unit}.`,
    key: `brk-${n}-${unit}`,
  };
}

export function complement(rng, difficulty) {
  let a;
  if (difficulty === 1) a = rng.int(1, 9);
  else if (difficulty === 2) do a = rng.int(11, 99); while (a % 10 === 0);
  else do a = rng.int(101, 999); while (a % 10 === 0);
  const target = Math.ceil(a / 10) * 10;
  const value = target - a;
  return {
    type: 'number',
    instruction: 'Combien faut-il ajouter ?',
    prompt: `${a} + ? = ${target}`,
    ...numberAnswer(value),
    hint: `Compte de ${a} jusqu'à ${target}.`,
    explanation: `${a} + ${value} = ${target}.`,
    key: `cpl-${a}`,
  };
}

export function doubleHalf(rng, difficulty) {
  const isDouble = rng.bool();
  if (isDouble) {
    const n = difficulty === 3 ? rng.pick([10, 15, 20, 25, 30, 40, 50]) : rng.int(difficulty === 1 ? 1 : 5, 9);
    return {
      type: 'number',
      instruction: 'Trouve le double.',
      prompt: `Le double de ${n}`,
      ...numberAnswer(2 * n),
      hint: `Le double, c'est ${n} + ${n}.`,
      explanation: `${n} + ${n} = ${2 * n}.`,
      key: `dbl-${n}`,
    };
  }
  const n = difficulty === 3 ? rng.pick([20, 30, 40, 50, 60, 100]) : 2 * rng.int(difficulty === 1 ? 1 : 5, 9);
  return {
    type: 'number',
    instruction: 'Trouve la moitié.',
    prompt: `La moitié de ${n}`,
    ...numberAnswer(n / 2),
    hint: 'Quel nombre, ajouté à lui-même, donne ce nombre ?',
    explanation: `${n / 2} + ${n / 2} = ${n}, donc la moitié de ${n} est ${n / 2}.`,
    key: `hlf-${n}`,
  };
}

function additionPair(rng, difficulty) {
  if (difficulty === 1) {
    for (;;) { const a = rng.int(11, 89); const b = rng.int(1, 9); if ((a % 10) + b < 10) return [a, b]; }
  }
  if (difficulty === 2) return [rng.int(11, 69), rng.int(11, 29)];
  return [rng.int(101, 799), rng.int(11, 199)];
}

export function addition(rng, difficulty) {
  const [a, b] = additionPair(rng, difficulty);
  return {
    type: 'number',
    instruction: 'Calcule.',
    prompt: `${a} + ${b} = ?`,
    ...numberAnswer(a + b),
    hint: 'Ajoute d\'abord les dizaines, puis les unités.',
    explanation: `${a} + ${b} = ${a + b}.`,
    key: `add-${a}-${b}`,
  };
}

function subtractionPair(rng, difficulty) {
  if (difficulty === 1) {
    for (;;) { const a = rng.int(12, 99); const b = rng.int(1, 9); if (a % 10 >= b) return [a, b]; }
  }
  if (difficulty === 2) { const a = rng.int(30, 99); return [a, rng.int(11, a - 5)]; }
  const a = rng.int(150, 999); return [a, rng.int(11, Math.min(199, a - 20))];
}

export function subtraction(rng, difficulty) {
  const [a, b] = subtractionPair(rng, difficulty);
  return {
    type: 'number',
    instruction: 'Calcule.',
    prompt: `${a} − ${b} = ?`,
    ...numberAnswer(a - b),
    hint: 'Tu peux chercher combien il faut ajouter à ' + b + ' pour aller à ' + a + '.',
    explanation: `${a} − ${b} = ${a - b}.`,
    key: `sub-${a}-${b}`,
  };
}

export function columnAddition(rng, difficulty) {
  let a, b;
  if (difficulty === 1) {
    for (;;) { a = rng.int(11, 88); b = rng.int(11, 88); if ((a % 10) + (b % 10) < 10 && a + b < 100) break; }
  } else if (difficulty === 2) {
    for (;;) { a = rng.int(15, 79); b = rng.int(15, 79); if ((a % 10) + (b % 10) >= 10) break; }
  } else { a = rng.int(105, 699); b = rng.int(55, 299); }
  const carry = (a % 10) + (b % 10) >= 10;
  return {
    type: 'number',
    instruction: "Calcule l'addition posée.",
    visual: { kind: 'column', op: '+', a, b },
    ...numberAnswer(a + b),
    hint: carry ? 'Commence par les unités. N\'oublie pas la retenue !' : 'Commence par les unités, puis les dizaines.',
    explanation: `${a} + ${b} = ${a + b}.`,
    key: `cadd-${a}-${b}`,
  };
}

export function columnSubtraction(rng, difficulty) {
  let a, b;
  if (difficulty === 1) {
    for (;;) { a = rng.int(25, 99); b = rng.int(11, a - 5); if (a % 10 >= b % 10) break; }
  } else if (difficulty === 2) {
    for (;;) { a = rng.int(30, 99); b = rng.int(11, a - 5); if (a % 10 < b % 10) break; }
  } else { a = rng.int(200, 999); b = rng.int(55, a - 50); }
  return {
    type: 'number',
    instruction: 'Calcule la soustraction posée.',
    visual: { kind: 'column', op: '−', a, b },
    ...numberAnswer(a - b),
    hint: 'Commence par les unités. Si tu ne peux pas enlever, utilise la méthode apprise en classe.',
    explanation: `${a} − ${b} = ${a - b}. Vérifie : ${a - b} + ${b} = ${a}.`,
    key: `csub-${a}-${b}`,
  };
}

function multiplicationExercise(rng, table, n, missing) {
  const product = table * n;
  if (missing) {
    return {
      type: 'number',
      instruction: 'Trouve le nombre manquant.',
      prompt: `? × ${table} = ${product}`,
      ...numberAnswer(n),
      hint: `Récite la table de ${table}.`,
      explanation: `${n} × ${table} = ${product}.`,
      key: `mulm-${table}-${n}`,
    };
  }
  return {
    type: 'number',
    instruction: 'Calcule.',
    prompt: `${n} × ${table} = ?`,
    ...numberAnswer(product),
    hint: `${n} × ${table}, c'est ${table} répété ${n} fois.`,
    explanation: `${n} × ${table} = ${product}.`,
    key: `mul-${table}-${n}`,
  };
}

export function multiplicationEasy(rng, difficulty) {
  if (difficulty === 1) return multiplicationExercise(rng, 2, rng.int(0, 5), false);
  if (difficulty === 2) return multiplicationExercise(rng, rng.pick([2, 10]), rng.int(0, 10), false);
  return multiplicationExercise(rng, rng.pick([2, 10]), rng.int(1, 10), rng.bool());
}

export function multiplicationTables(rng, difficulty) {
  if (difficulty === 1) return multiplicationExercise(rng, 5, rng.int(0, 10), false);
  if (difficulty === 2) return multiplicationExercise(rng, rng.pick([3, 4, 5]), rng.int(0, 10), false);
  return multiplicationExercise(rng, rng.pick([3, 4, 5]), rng.int(1, 10), rng.bool());
}

const FRACTION_WORDS = { 2: 'demi', 3: 'tiers', 4: 'quart' };
const fractionLabel = (k, n) => `${k}/${n}`;

export function fractionVisual(rng, difficulty) {
  const parts = rng.pick([2, 3, 4]);
  const shaded = difficulty === 1 ? 1 : rng.int(1, parts - 1 || 1);
  const shape = difficulty === 3 ? rng.pick(['bar', 'disc']) : 'disc';
  const correct = fractionLabel(shaded, parts);
  const pool = ['1/2', '1/3', '1/4', '2/3', '2/4', '3/4'];
  const value = (f) => { const [k, n] = f.split('/').map(Number); return k / n; };
  // On écarte les fractions égales à la bonne réponse (ex. 2/4 et 1/2) pour éviter toute ambiguïté.
  const distractors = rng.shuffle(pool.filter((p) => value(p) !== shaded / parts && (difficulty > 1 || p.startsWith('1/'))));
  const word = shaded === 1 ? `un ${FRACTION_WORDS[parts]}` : `${shaded} ${FRACTION_WORDS[parts]}s`.replace('tierss', 'tiers');
  return {
    type: 'choice',
    instruction: 'Quelle part de la figure est coloriée ?',
    visual: { kind: 'fraction', shape, parts, shaded },
    ...buildChoice(rng, correct, distractors),
    hint: `Compte le nombre de parts égales : il y en a ${parts}.`,
    explanation: `La figure est partagée en ${parts} parts égales et ${pluralize(shaded, 'part est coloriée', 'parts sont coloriées')} : c'est ${correct} (${word}).`,
    key: `frac-${shape}-${parts}-${shaded}`,
  };
}

const PEOPLE = [
  { name: 'Léo', p: 'il' }, { name: 'Inès', p: 'elle' }, { name: 'Sami', p: 'il' }, { name: 'Lina', p: 'elle' },
  { name: 'Hugo', p: 'il' }, { name: 'Zoé', p: 'elle' }, { name: 'Malo', p: 'il' }, { name: 'Jade', p: 'elle' },
];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const OBJECTS = ['billes', 'images', 'perles', 'cartes', 'autocollants', 'coquillages'];

export function wordProblemAdd(rng, difficulty) {
  const who = rng.pick(PEOPLE);
  const obj = rng.pick(OBJECTS);
  const max = difficulty === 1 ? 40 : difficulty === 2 ? 99 : 200;
  const a = rng.int(10, Math.floor(max / 2));
  const b = rng.int(5, Math.floor(max / 2) - 1);
  const kinds = difficulty === 1 ? ['gain', 'loss'] : difficulty === 2 ? ['gain', 'loss', 'total'] : ['initial', 'transfo', 'loss'];
  const kind = rng.pick(kinds);
  let text, value, op;
  switch (kind) {
    case 'gain':
      text = `${who.name} a ${a} ${obj}. ${cap(who.p)} en gagne ${b}. Combien de ${obj} a-t-${who.p} maintenant ?`;
      value = a + b; op = `${a} + ${b} = ${value}`; break;
    case 'loss': {
      const big = a + b;
      text = `${who.name} a ${big} ${obj}. ${cap(who.p)} en donne ${b} à un ami. Combien lui en reste-t-il ?`;
      value = a; op = `${big} − ${b} = ${a}`; break;
    }
    case 'total':
      text = `Dans la classe, il y a ${a} livres sur une étagère et ${b} livres sur une autre. Combien y a-t-il de livres en tout ?`;
      value = a + b; op = `${a} + ${b} = ${value}`; break;
    case 'initial':
      text = `${who.name} a gagné ${b} ${obj} à la récréation. Maintenant, ${who.p} en a ${a + b}. Combien en avait-${who.p} avant ?`;
      value = a; op = `${a + b} − ${b} = ${a}`; break;
    default:
      text = `Dans le bus, il y a ${a} personnes. À l'arrêt, des personnes montent. Maintenant, il y a ${a + b} personnes. Combien de personnes sont montées ?`;
      value = b; op = `${a + b} − ${a} = ${b}`;
  }
  return {
    type: 'number',
    instruction: 'Lis le problème et trouve la réponse.',
    prompt: text,
    ...numberAnswer(value),
    hint: 'Est-ce que la quantité augmente ou diminue ? Tu peux faire un dessin.',
    explanation: `${op}.`,
    key: `pba-${kind}-${a}-${b}`,
    speak: text,
  };
}

export function wordProblemMult(rng, difficulty) {
  const who = rng.pick(PEOPLE);
  if (difficulty === 1) {
    const n = rng.int(2, 5); const k = rng.pick([2, 3, 4, 5, 10]);
    const text = `Il y a ${n} boîtes. Dans chaque boîte, il y a ${k} crayons. Combien y a-t-il de crayons en tout ?`;
    return { type: 'number', instruction: 'Lis le problème et trouve la réponse.', prompt: text, ...numberAnswer(n * k),
      hint: `Tu peux ajouter ${k} plusieurs fois.`, explanation: `${n} × ${k} = ${n * k}.`, key: `pbm-g-${n}-${k}`, speak: text };
  }
  if (difficulty === 2) {
    const n = rng.int(2, 5); const each = rng.int(2, 6); const total = n * each;
    const text = `${who.name} partage ${total} bonbons entre ${n} amis. Chacun reçoit le même nombre de bonbons. Combien de bonbons reçoit chaque ami ?`;
    return { type: 'number', instruction: 'Lis le problème et trouve la réponse.', prompt: text, ...numberAnswer(each),
      hint: 'Distribue les bonbons un par un à chaque ami. Tu peux faire un dessin.', explanation: `${n} × ${each} = ${total}, donc chacun reçoit ${each} bonbons.`, key: `pbm-p-${n}-${each}`, speak: text };
  }
  const k = rng.pick([2, 4, 5, 6, 10]); const boxes = rng.int(2, 6); const total = k * boxes;
  const text = `On range ${total} œufs dans des boîtes de ${k}. Combien de boîtes faut-il pour ranger tous les œufs ?`;
  return { type: 'number', instruction: 'Lis le problème et trouve la réponse.', prompt: text, ...numberAnswer(boxes),
    hint: `Fais des paquets de ${k}.`, explanation: `${boxes} × ${k} = ${total}, il faut ${boxes} boîtes.`, key: `pbm-b-${k}-${boxes}`, speak: text };
}

export function money(rng, difficulty) {
  const pool = difficulty === 1 ? [1, 2, 5] : difficulty === 2 ? [1, 2, 5, 10, 20] : [1, 2, 5, 10, 20, 50];
  const count = difficulty === 1 ? rng.int(2, 4) : rng.int(3, 5);
  const items = Array.from({ length: count }, () => rng.pick(pool)).sort((x, y) => y - x);
  const total = items.reduce((s, v) => s + v, 0);
  return {
    type: 'number',
    instruction: 'Combien y a-t-il d\'euros en tout ?',
    visual: { kind: 'money', items },
    ...numberAnswer(total),
    unit: '€',
    hint: 'Commence par les billets, puis ajoute les pièces.',
    explanation: `${items.join(' € + ')} € = ${total} €.`,
    key: `mon-${items.join('-')}`,
  };
}

const clockLabel = (h, m) => (m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, '0')}`);

export function clock(rng, difficulty) {
  const h = rng.int(1, 12);
  const m = difficulty === 1 ? 0 : difficulty === 2 ? rng.pick([0, 30]) : rng.pick([15, 30, 45]);
  const correct = clockLabel(h, m);
  const swapped = m === 0 ? clockLabel(12, h * 5 === 60 ? 0 : h * 5) : clockLabel((m / 5) % 12 || 12, (h * 5) % 60);
  const distractors = [
    clockLabel((h % 12) + 1, m),
    clockLabel(h === 1 ? 12 : h - 1, m),
    swapped,
    clockLabel(h, (m + 30) % 60),
  ];
  return {
    type: 'choice',
    instruction: 'Quelle heure est-il ?',
    visual: { kind: 'clock', h, m },
    ...buildChoice(rng, correct, distractors),
    hint: 'La petite aiguille montre les heures, la grande montre les minutes.',
    explanation: `La petite aiguille indique ${h} heure${h > 1 ? 's' : ''}, la grande aiguille indique ${m} minutes : il est ${correct}.`,
    key: `clk-${h}-${m}`,
  };
}

const LENGTH_OBJECTS = [
  { name: 'un crayon', value: '15 cm', others: ['15 m', '1 m', '150 cm'] },
  { name: 'une porte', value: '2 m', others: ['2 cm', '20 m', '20 cm'] },
  { name: 'une gomme', value: '4 cm', others: ['4 m', '40 cm', '1 m'] },
  { name: 'un lit', value: '2 m', others: ['2 cm', '20 cm', '20 m'] },
  { name: 'une cuillère', value: '20 cm', others: ['20 m', '2 m', '2 cm'] },
];

export function length(rng, difficulty) {
  if (difficulty === 1) {
    const o = rng.pick(LENGTH_OBJECTS);
    return {
      type: 'choice',
      instruction: 'Quelle est la longueur la plus probable ?',
      prompt: `Combien mesure ${o.name} ?`,
      ...buildChoice(rng, o.value, o.others),
      hint: 'Pense à une règle : elle mesure environ 20 cm.',
      explanation: `${cap(o.name)} mesure environ ${o.value}.`,
      key: `len-est-${o.name}`,
    };
  }
  if (difficulty === 2) {
    const m = rng.int(1, 9);
    return {
      type: 'number',
      instruction: 'Convertis en centimètres.',
      prompt: `${m} m = ? cm`,
      ...numberAnswer(m * 100),
      unit: 'cm',
      hint: '1 m = 100 cm.',
      explanation: `${m} m = ${m} × 100 cm = ${m * 100} cm.`,
      key: `len-conv-${m}`,
    };
  }
  if (rng.bool()) {
    const m = rng.int(1, 4); const cm = rng.int(5, 95);
    return {
      type: 'number',
      instruction: 'Convertis en centimètres.',
      prompt: `${m} m ${cm} cm = ? cm`,
      ...numberAnswer(m * 100 + cm),
      unit: 'cm',
      hint: '1 m = 100 cm.',
      explanation: `${m} m = ${m * 100} cm, donc ${m} m ${cm} cm = ${m * 100 + cm} cm.`,
      key: `len-mix-${m}-${cm}`,
    };
  }
  const m = rng.int(1, 3); const cm = rng.pick([m * 100 - rng.int(5, 40), m * 100 + rng.int(5, 40), m * 100]);
  const sign = m * 100 < cm ? '<' : m * 100 > cm ? '>' : '=';
  return {
    type: 'choice',
    instruction: 'Compare les longueurs.',
    prompt: `${m} m  …  ${cm} cm`,
    ...fixedChoice(['<', '=', '>'], sign),
    hint: '1 m = 100 cm.',
    explanation: `${m} m = ${m * 100} cm, donc ${m} m ${sign} ${cm} cm.`,
    key: `len-cmp-${m}-${cm}`,
  };
}

const SHAPES = {
  square: 'un carré',
  rectangle: 'un rectangle',
  triangle: 'un triangle',
  circle: 'un cercle',
};

export function shapes(rng, difficulty) {
  if (difficulty === 2 && rng.bool()) {
    const shape = rng.pick(['square', 'rectangle', 'triangle']);
    const sides = shape === 'triangle' ? 3 : 4;
    return {
      type: 'number',
      instruction: 'Combien cette figure a-t-elle de côtés ?',
      visual: { kind: 'shape', shape, rotation: 0 },
      ...numberAnswer(sides),
      hint: 'Suis le bord de la figure avec ton doigt et compte les traits droits.',
      explanation: `${cap(SHAPES[shape])} a ${sides} côtés.`,
      key: `shp-sides-${shape}`,
    };
  }
  const shape = rng.pick(Object.keys(SHAPES));
  const rotation = difficulty === 3 && shape !== 'circle' ? rng.pick([20, 45, 70]) : 0;
  const correct = SHAPES[shape];
  return {
    type: 'choice',
    instruction: 'Quelle est cette figure ?',
    visual: { kind: 'shape', shape, rotation },
    ...buildChoice(rng, correct, Object.values(SHAPES).filter((s) => s !== correct)),
    hint: 'Compte les côtés et regarde si les côtés ont la même longueur.',
    explanation: shape === 'square'
      ? 'C\'est un carré : 4 côtés de même longueur et 4 angles droits, même s\'il est penché.'
      : shape === 'rectangle'
        ? 'C\'est un rectangle : 4 angles droits, les côtés opposés ont la même longueur.'
        : shape === 'triangle' ? 'C\'est un triangle : il a 3 côtés.' : 'C\'est un cercle : il est tout rond.',
    key: `shp-${shape}-${rotation}`,
  };
}
