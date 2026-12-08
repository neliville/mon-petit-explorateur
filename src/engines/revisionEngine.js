// Répétition espacée : J+1, J+3, J+7, J+14, J+30 puis J+30 en continu (jamais d'abandon total).
import { addDays, diffDays } from '../utils/dates.js';

export const DEFAULT_INTERVALS = [1, 3, 7, 14, 30];

/**
 * Met à jour le planning de révision d'une compétence après une séance.
 * @param {{step?:number}|null} review planning existant
 * @param {number} successRate réussite au 1er essai sur la séance (0-1)
 * @param {string} today AAAA-MM-JJ
 */
export function scheduleNext(review, successRate, today, intervals = DEFAULT_INTERVALS) {
  const current = review?.step ?? -1;
  let step;
  if (successRate >= 0.8) step = Math.min(current + 1, intervals.length - 1);
  else if (successRate < 0.5) step = 0;
  else step = Math.max(current, 0);
  return { step, dueDate: addDays(today, intervals[step]), lastReviewed: today };
}

export const isDue = (review, today) => Boolean(review?.dueDate) && diffDays(review.dueDate, today) >= 0;

/** Révisions dues, les plus en retard d'abord. */
export function dueReviews(reviews, today) {
  return reviews.filter((r) => isDue(r, today)).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
