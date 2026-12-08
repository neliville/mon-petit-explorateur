import { useMemo } from 'preact/hooks';
import { Play, Lock, Star } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { navigate } from '../../app/router.js';
import { useMastery, useReviews, useSessions, useDraft, useAssignments, useAttempts } from '../../hooks/useProfileData.js';
import { buildMission } from '../../engines/missionEngine.js';
import { interactiveSkills, SKILL_BY_ID, WORLDS } from '../../features/curriculum/curriculum.js';
import { launchSession, assignmentPlan, totalQuestions, sessionCtx } from '../../features/missions/session.js';
import { toDay, addDays } from '../../utils/dates.js';
import { Avatar, Button, IconButton, Mascot, WorldIcon } from '../../components/ui/index.jsx';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
};

export function Home() {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const reviews = useReviews(profile.id);
  const sessions = useSessions(profile.id);
  const draft = useDraft(profile.id);
  const assignments = useAssignments(profile.id);
  const attempts = useAttempts(profile.id);
  const today = toDay();

  const mission = useMemo(() => {
    if (!mastery || !reviews) return null;
    return buildMission({
      skills: interactiveSkills(),
      mastery,
      reviews,
      today,
      period: profile.period,
      durationMin: profile.durationMin,
      priorities: profile.priorities,
      seed: `${profile.id}-${today}`,
    });
  }, [mastery, reviews, profile, today]);

  if (!mission || !sessions || !assignments || !attempts) return <div class="page"><p>Chargement…</p></div>;

  const missionDoneToday = sessions.some((s) => s.type === 'mission' && s.endedAt && toDay(s.endedAt) === today);
  const todo = assignments.filter((a) => a.status === 'todo');
  const weekStart = addDays(today, -6);
  const weekStars = attempts.filter((a) => a.correct && a.day >= weekStart).length;

  const start = () => launchSession(profile, { type: 'mission', plan: mission.plan, title: 'Mission du jour' });

  return (
    <div class="page stack">
      <div class="row row--between" style={{ flexWrap: 'nowrap' }}>
        <div class="row" style={{ flexWrap: 'nowrap' }}>
          <Avatar profile={profile} />
          <div>
            <h1 style={{ fontSize: '26px' }}>{greeting()} {profile.name} !</h1>
            {weekStars > 0 && (
              <p class="small muted"><Star size={16} fill="#FFC857" color="#B07D00" aria-hidden="true" /> {weekStars} étoiles cette semaine</p>
            )}
          </div>
        </div>
        <IconButton label="Espace parent" onClick={() => navigate('/parent')}><Lock size={22} /></IconButton>
      </div>

      {draft && (
        <div class="card card--accent stack" style={{ '--accent': '#FFC857' }}>
          <h2>On reprend ?</h2>
          <p>Tu t'es arrêté·e à la question {draft.results.length + 1} sur {totalQuestions(draft)} de « {draft.title ?? 'ta séance'} ».</p>
          <Button variant="primary" onClick={() => navigate('/seance')}><Play size={22} /> Continuer</Button>
        </div>
      )}

      {!draft && (
        <div class="card card--accent stack" style={{ '--accent': 'var(--c-primary)' }}>
          {missionDoneToday ? (
            <>
              <Mascot mood="wow">Mission du jour accomplie ! Tu peux explorer les mondes, ou revenir demain.</Mascot>
              <Button onClick={start}>Une mission bonus</Button>
            </>
          ) : (
            <>
              <Mascot>Voici ta mission du jour : {mission.totalQuestions} petites questions, environ {profile.durationMin} minutes.</Mascot>
              <ul class="stack" style={{ listStyle: 'none', padding: 0, margin: 0, gap: '8px' }}>
                {mission.plan.map((b) => (
                  <li key={b.skillId + b.role} class="row small" style={{ flexWrap: 'nowrap' }}>
                    <WorldIcon name={WORLDS.find((w) => w.subject === SKILL_BY_ID[b.skillId].subject)?.icon} size={22} />
                    <span><b>{b.label}</b> · {SKILL_BY_ID[b.skillId].childTitle}</span>
                  </li>
                ))}
              </ul>
              <Button variant="primary" block onClick={start} data-testid="start-mission"><Play size={24} /> C'est parti !</Button>
            </>
          )}
        </div>
      )}

      {!draft && todo.map((a) => (
        <div key={a.id} class="card stack">
          <h3>Séance préparée pour toi : {a.title}</h3>
          <p class="small muted">{a.count} questions{a.mode === 'evaluation' ? ' · petit bilan' : ''}</p>
          <Button onClick={() => launchSession(profile, { type: 'assignment', plan: assignmentPlan(a, mastery), mode: a.mode, title: a.title, assignmentId: a.id, ctx: sessionCtx(profile, { customOnly: Boolean(a.customWordsOnly) }) })}>
            <Play size={20} /> Commencer
          </Button>
        </div>
      ))}

      <h2>Les mondes</h2>
      <div class="grid-2">
        {WORLDS.filter((w) => w.interactive).map((w) => (
          <button key={w.id} type="button" class="world-card" style={{ '--accent': w.color }} onClick={() => navigate(`/explorer/${w.id}`)}>
            <span class="world-card__icon"><WorldIcon name={w.icon} /></span>
            <span class="world-card__name">{w.name}</span>
          </button>
        ))}
      </div>
      <a href="#/explorer" class="link-btn" style={{ textAlign: 'center' }}>Voir tous les mondes</a>
    </div>
  );
}
