// Effets sonores synthétisés avec la Web Audio API : aucun fichier audio, fonctionne hors connexion.
// Sons doux et courts : la réussite est fêtée, l'erreur n'est jamais punitive (pas de buzzer).

let ctx = null;
let master = null;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value !== false;
}

export const isSoundEnabled = () => enabled;

function audio() {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Joue une note avec une enveloppe douce. */
function note(freq, start, duration, { type = 'triangle', volume = 0.18, slideTo = null } = {}) {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

const N = { C4: 262, E4: 330, G4: 392, A4: 440, C5: 523, D5: 587, E5: 659, G5: 784, A5: 880, C6: 1047, E6: 1319, G6: 1568 };

export const sounds = {
  /** Toucher une réponse ou une touche. */
  tap() {
    note(N.A5, 0, 0.06, { type: 'sine', volume: 0.07 });
  },
  /** Bonne réponse du premier coup : petit arpège joyeux + scintillement. */
  correct() {
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => note(f, i * 0.07, 0.18, { volume: 0.16 }));
    note(N.E6, 0.3, 0.12, { type: 'sine', volume: 0.08 });
    note(N.G6, 0.36, 0.16, { type: 'sine', volume: 0.07 });
  },
  /** Bonne réponse après un essai : on félicite l'effort. */
  correctAfterRetry() {
    [N.G5, N.C6].forEach((f, i) => note(f, i * 0.09, 0.2, { volume: 0.15 }));
  },
  /** « Presque ! » : deux notes douces qui descendent, sans aucune connotation de punition. */
  tryAgain() {
    note(N.E4, 0, 0.16, { type: 'sine', volume: 0.12 });
    note(N.C4, 0.14, 0.22, { type: 'sine', volume: 0.1 });
  },
  /** Solution affichée : ton neutre et apaisant. */
  solution() {
    note(N.G4, 0, 0.25, { type: 'sine', volume: 0.1 });
    note(N.C5, 0.12, 0.3, { type: 'sine', volume: 0.08 });
  },
  /** Indice : petite glissade « magique ». */
  hint() {
    note(800, 0, 0.3, { type: 'sine', volume: 0.08, slideTo: 1500 });
    note(1200, 0.12, 0.25, { type: 'sine', volume: 0.05, slideTo: 2000 });
  },
  /** Une étoile gagnée. */
  star() {
    note(N.G6, 0, 0.12, { type: 'sine', volume: 0.07 });
  },
  /** Fin de mission : petite fanfare. */
  fanfare() {
    [N.C5, N.E5, N.G5].forEach((f, i) => note(f, i * 0.12, 0.16, { volume: 0.17 }));
    [N.C5, N.E5, N.G5, N.C6].forEach((f) => note(f, 0.42, 0.7, { volume: 0.1 }));
    [N.E6, N.G6].forEach((f, i) => note(f, 0.5 + i * 0.1, 0.2, { type: 'sine', volume: 0.06 }));
  },
};

/** Petite vibration sur Android (ignorée ailleurs). */
export function buzz(pattern = 25) {
  if (!enabled) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* non disponible */
  }
}
