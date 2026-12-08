// Gamification responsable : récompenses uniquement cosmétiques, qui valorisent aussi l'effort.
// Pas de série punitive, pas de classement, pas d'aléatoire.
import { effectiveState } from './masteryEngine.js';

const acquired = (mastery, id) => ['ACQUIRED', 'MASTERED'].includes(effectiveState(mastery[id]));
const countAcquired = (mastery, skills, subject) => skills.filter((s) => s.subject === subject && acquired(mastery, s.id)).length;

export const BADGES = [
  { id: 'first', label: 'Première découverte', icon: '🌱', description: 'Terminer une première séance.', test: (c) => c.sessionsDone >= 1 },
  { id: 'perseverance', label: 'Persévérance', icon: '💪', description: 'Réussir 10 questions après une première erreur.', test: (c) => c.recovered >= 10 },
  { id: 'regular', label: "Habitué·e de l'aventure", icon: '📅', description: 'Apprendre pendant 5 jours différents.', test: (c) => c.activeDays >= 5 },
  { id: 'explorer', label: 'Grand explorateur', icon: '🧭', description: 'Terminer 10 séances.', test: (c) => c.sessionsDone >= 10 },
  { id: 'numbers', label: 'Explorateur des nombres', icon: '🏝️', description: 'Réussir 3 compétences de maths.', test: (c) => countAcquired(c.mastery, c.skills, 'mathematics') >= 3 },
  { id: 'words', label: 'Détective des mots', icon: '🔎', description: 'Réussir 3 compétences de français.', test: (c) => countAcquired(c.mastery, c.skills, 'french') >= 3 },
  { id: 'subject', label: 'Maître du sujet', icon: '👑', description: 'Réussir « Trouve qui fait l\'action ».', test: (c) => acquired(c.mastery, 'CE1-FR-GRA-002') },
  { id: 'additions', label: 'Champion des additions', icon: '➕', description: 'Réussir « Les additions ».', test: (c) => acquired(c.mastery, 'CE1-MA-CAL-003') },
  { id: 'fractions', label: 'Aventurier des fractions', icon: '🍕', description: 'Réussir « Les parts égales ».', test: (c) => acquired(c.mastery, 'CE1-MA-FRA-001') },
  { id: 'reader', label: 'Super lecteur', icon: '📖', description: 'Réussir « Je lis et je comprends ».', test: (c) => acquired(c.mastery, 'CE1-FR-LEC-001') },
  { id: 'lengths', label: 'Expert des longueurs', icon: '📏', description: 'Réussir « Les longueurs ».', test: (c) => acquired(c.mastery, 'CE1-MA-GM-003') },
];

export const AVATAR_COLORS = [
  { color: '#6759D1', stars: 0, name: 'Violet' },
  { color: '#3979D9', stars: 0, name: 'Bleu' },
  { color: '#2DAA85', stars: 20, name: 'Vert' },
  { color: '#F28B82', stars: 50, name: 'Corail' },
  { color: '#FFC857', stars: 100, name: 'Doré' },
  { color: '#EE94B6', stars: 200, name: 'Rose' },
];

export function computeRewards({ attempts, sessions, mastery, skills }) {
  const sessionsDone = sessions.filter((s) => s.endedAt).length;
  const stars = attempts.filter((a) => a.correct).length + sessionsDone * 2;
  const recovered = attempts.filter((a) => a.correct && !a.firstTry).length;
  const activeDays = new Set(attempts.map((a) => a.day)).size;
  const ctx = { sessionsDone, recovered, activeDays, mastery, skills };
  const badges = BADGES.map(({ test, ...b }) => ({ ...b, earned: test(ctx) }));
  const unlockedColors = AVATAR_COLORS.filter((c) => stars >= c.stars);
  return { stars, badges, unlockedColors, sessionsDone, activeDays };
}
