import { useProfile } from '../../app/context.js';
import { useAttempts, useMastery, useSessions, useReviews, useManualAssessments } from '../../hooks/useProfileData.js';
import { SKILLS, SKILL_BY_ID, SUBJECT_LABELS, WORLDS } from '../../features/curriculum/curriculum.js';
import { computeStats, pct } from '../../features/progress/stats.js';
import { toDay, formatDuration, formatDayFr } from '../../utils/dates.js';
import { ProgressBar } from '../../components/ui/index.jsx';

export function Kpi({ label, value, help }) {
  return (
    <div class="kpi">
      <div class="kpi__label">{label}</div>
      <div class="kpi__value">{value}</div>
      {help && <div class="kpi__help">{help}</div>}
    </div>
  );
}

export function DailyChart({ daily }) {
  const max = Math.max(1, ...daily.map((d) => d.questions));
  return (
    <div>
      <div class="chart" role="img" aria-label={`Questions par jour sur 14 jours : ${daily.map((d) => d.questions).join(', ')}`}>
        {daily.map((d) => (
          <div key={d.day} class="chart__bar" style={{ height: `${(100 * d.questions) / max}%`, opacity: d.questions ? 1 : 0.25 }} title={`${formatDayFr(d.day)} : ${d.questions} questions`} />
        ))}
      </div>
      <div class="chart-labels" aria-hidden="true">
        {daily.map((d) => <span key={d.day}>{Number(d.day.slice(8))}</span>)}
      </div>
    </div>
  );
}

export function Dashboard() {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const attempts = useAttempts(profile.id);
  const sessions = useSessions(profile.id);
  const reviews = useReviews(profile.id);
  const manual = useManualAssessments(profile.id);
  if (!mastery || !attempts || !sessions || !reviews || !manual) return <p>Chargement…</p>;
  const today = toDay();
  const st = computeStats({ skills: SKILLS, mastery, attempts, sessions, manual, reviews, today });
  const upcoming = [...reviews].sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 6);

  return (
    <>
      <h1>Tableau de bord</h1>
      <div class="kpis">
        <Kpi label="Couverture du programme" value={pct(st.coverage)} help={`${st.assessed} compétences observées sur ${st.total}`} />
        <Kpi label="Compétences acquises" value={pct(st.acquisitionRate)} help={`${st.acquired} acquises ou consolidées`} />
        <Kpi label="Consolidées" value={pct(st.consolidationRate)} help="réussies à nouveau lors d'une révision" />
        <Kpi label="Réussite autonome" value={pct(st.autonomousRate)} help="1er essai, sans indice (exercices)" />
        <Kpi label="Temps actif (7 j)" value={formatDuration(st.activeMs7)} help={`Total : ${formatDuration(st.activeMs)}`} />
        <Kpi label="Régularité" value={`${st.activeDays30} j`} help="jours avec activité sur 30 jours" />
      </div>
      <p class="small muted">
        La couverture indique quelles compétences ont été observées ; elle ne mesure pas la réussite. Les états sont un repère interne,
        pas une évaluation officielle.
      </p>

      <div class="card stack">
        <h2>Par matière</h2>
        {st.bySubject.map((s) => (
          <div key={s.subject} class="stack" style={{ gap: '4px' }}>
            <div class="row row--between"><b>{SUBJECT_LABELS[s.subject]}</b><span class="small muted">{s.acquired} acquises · {s.assessed}/{s.total} observées{s.needs ? ` · ${s.needs} à renforcer` : ''}</span></div>
            <ProgressBar value={s.acquired} max={s.total} color={WORLDS.find((w) => w.subject === s.subject)?.color} label={`${SUBJECT_LABELS[s.subject]} : compétences acquises`} />
          </div>
        ))}
      </div>

      <div class="card stack">
        <h2>Activité des 14 derniers jours</h2>
        <DailyChart daily={st.daily} />
        <p class="small muted">{st.questions} questions au total · {st.sessionsDone} séances terminées · {st.offlineCount} activités hors écran.</p>
      </div>

      <div class="card stack">
        <h2>À renforcer</h2>
        {st.toReinforce.length === 0 ? <p class="muted">Aucune difficulté repérée pour le moment.</p> : (
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {st.toReinforce.map((s) => <li key={s.id}><a href={`#/parent/competence/${s.id}`}>{s.title}</a></li>)}
          </ul>
        )}
      </div>

      <div class="card stack">
        <h2>Prochaines révisions</h2>
        {st.overdueReviews > 0 && <p class="notice">{st.overdueReviews} révision(s) en attente.</p>}
        {upcoming.length === 0 ? <p class="muted">Les révisions apparaîtront après les premières séances.</p> : (
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {upcoming.map((r) => <li key={r.skillId}>{formatDayFr(r.dueDate)} — {SKILL_BY_ID[r.skillId]?.title}</li>)}
          </ul>
        )}
      </div>
    </>
  );
}
