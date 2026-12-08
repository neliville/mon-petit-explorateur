// Indicateurs du tableau de bord parent. La couverture du programme (compétences observées)
// est volontairement distincte du taux de réussite aux exercices.
import { effectiveState } from '../../engines/masteryEngine.js';
import { addDays } from '../../utils/dates.js';

const ACQ = ['ACQUIRED', 'MASTERED'];

export function computeStats({ skills, mastery, attempts, sessions, manual = [], reviews = [], today, from = null }) {
  const inRange = (day) => !from || day >= from;
  const att = attempts.filter((a) => inRange(a.day));
  const total = skills.length;
  const states = skills.map((s) => effectiveState(mastery[s.id]));
  const assessed = states.filter((s) => s !== 'NOT_ASSESSED').length;
  const acquired = states.filter((s) => ACQ.includes(s)).length;
  const mastered = states.filter((s) => s === 'MASTERED').length;
  const needs = skills.filter((s) => effectiveState(mastery[s.id]) === 'NEEDS_PRACTICE');
  const autonomous = att.filter((a) => a.firstTry && !a.hintUsed).length;

  const subjects = [...new Set(skills.map((s) => s.subject))];
  const bySubject = subjects.map((subject) => {
    const list = skills.filter((s) => s.subject === subject);
    const st = list.map((s) => effectiveState(mastery[s.id]));
    return {
      subject,
      total: list.length,
      assessed: st.filter((x) => x !== 'NOT_ASSESSED').length,
      acquired: st.filter((x) => ACQ.includes(x)).length,
      needs: st.filter((x) => x === 'NEEDS_PRACTICE').length,
    };
  });

  const daily = Array.from({ length: 14 }, (_, i) => {
    const day = addDays(today, i - 13);
    const list = attempts.filter((a) => a.day === day);
    return { day, questions: list.length, firstTry: list.filter((a) => a.firstTry).length };
  });

  const ended = sessions.filter((s) => s.endedAt && inRange(s.endedAt.slice(0, 10)));
  const last7 = addDays(today, -6);
  const last30 = addDays(today, -29);
  return {
    total,
    assessed,
    coverage: total ? assessed / total : 0,
    acquired,
    mastered,
    acquisitionRate: total ? acquired / total : 0,
    consolidationRate: total ? mastered / total : 0,
    questions: att.length,
    autonomousRate: att.length ? autonomous / att.length : null,
    successRate: att.length ? att.filter((a) => a.correct).length / att.length : null,
    activeDays30: new Set(attempts.filter((a) => a.day >= last30).map((a) => a.day)).size,
    activeMs: ended.reduce((s, x) => s + (x.activeMs ?? 0), 0),
    activeMs7: sessions.filter((s) => s.endedAt && s.endedAt.slice(0, 10) >= last7).reduce((s, x) => s + (x.activeMs ?? 0), 0),
    sessionsDone: ended.length,
    offlineCount: manual.filter((m) => inRange((m.date ?? '').slice(0, 10))).length,
    bySubject,
    daily,
    toReinforce: needs,
    overdueReviews: reviews.filter((r) => r.dueDate < today).length,
  };
}

export const pct = (x) => (x == null ? '—' : `${Math.round(x * 100)} %`);
