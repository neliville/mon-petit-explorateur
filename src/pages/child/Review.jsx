import { Play } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { useMastery, useReviews } from '../../hooks/useProfileData.js';
import { dueReviews } from '../../engines/revisionEngine.js';
import { SKILL_BY_ID } from '../../features/curriculum/curriculum.js';
import { launchSession, reviewPlan } from '../../features/missions/session.js';
import { toDay, formatDayFr } from '../../utils/dates.js';
import { Button, Mascot } from '../../components/ui/index.jsx';

export function Review() {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const reviews = useReviews(profile.id);
  if (!mastery || !reviews) return <div class="page"><p>Chargement…</p></div>;
  const today = toDay();
  const due = dueReviews(reviews, today).filter((r) => SKILL_BY_ID[r.skillId]?.generator && profile.priorities?.[r.skillId] !== 'off');
  const upcoming = reviews.filter((r) => r.dueDate > today).sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 5);

  return (
    <div class="page stack">
      <h1>Réviser</h1>
      {due.length === 0 ? (
        <>
          <Mascot mood="wow">Rien à réviser aujourd'hui. Ta mémoire est en pleine forme !</Mascot>
          {upcoming.length > 0 && (
            <div class="card stack">
              <h3>Prochains souvenirs à réveiller</h3>
              <ul style={{ margin: 0, paddingLeft: '20px' }}>
                {upcoming.map((r) => <li key={r.skillId}>{SKILL_BY_ID[r.skillId]?.childTitle} — {formatDayFr(r.dueDate)}</li>)}
              </ul>
            </div>
          )}
        </>
      ) : (
        <>
          <Mascot>Réviser, c'est réveiller ce que tu sais déjà. {due.length > 4 ? 'On commence par 4 notions.' : ''}</Mascot>
          <div class="card stack">
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              {due.slice(0, 4).map((r) => <li key={r.skillId}>{SKILL_BY_ID[r.skillId].childTitle}</li>)}
            </ul>
            <Button variant="primary" block onClick={() => launchSession(profile, {
              type: 'review', plan: reviewPlan(due.map((r) => r.skillId), mastery), title: 'Révisions',
            })}>
              <Play size={24} /> Réviser maintenant
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
