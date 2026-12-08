import { Play, ChevronRight } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { navigate } from '../../app/router.js';
import { useMastery } from '../../hooks/useProfileData.js';
import { WORLDS, SKILL_BY_ID, DOMAIN_LABELS, skillsOfSubject, domainsOfSubject, isInteractive, worldOfSkill } from '../../features/curriculum/curriculum.js';
import { effectiveState } from '../../engines/masteryEngine.js';
import { launchSession, practicePlan } from '../../features/missions/session.js';
import { Button, Mascot, PageHeader, StatePill, WorldIcon } from '../../components/ui/index.jsx';

export function WorldMap() {
  return (
    <div class="page stack">
      <h1>Explorer les mondes</h1>
      <p class="muted">Choisis un monde. Tu peux aller où tu veux !</p>
      <div class="grid-2">
        {WORLDS.map((w) => (
          <button key={w.id} type="button" class="world-card" style={{ '--accent': w.color }} onClick={() => navigate(`/explorer/${w.id}`)}>
            <span class="world-card__icon"><WorldIcon name={w.icon} /></span>
            <span class="world-card__name">{w.name}</span>
            {!w.interactive && <span class="small muted">À vivre avec un adulte</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export function WorldPage({ worldId }) {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const world = WORLDS.find((w) => w.id === worldId);
  if (!world) return <div class="page"><p>Monde introuvable.</p></div>;
  if (!mastery) return <div class="page"><p>Chargement…</p></div>;
  const domains = domainsOfSubject(world.subject);
  return (
    <>
      <PageHeader title={world.name} fallback="/explorer" />
      <div class="page stack" style={{ paddingTop: 0 }}>
        {!world.interactive && (
          <Mascot>Dans ce monde, on découvre en vrai : avec tes parents, à l'école, dehors… Ils noteront tes réussites.</Mascot>
        )}
        {domains.map((d) => (
          <section key={d} class="stack" style={{ gap: '10px' }}>
            <h2 style={{ fontSize: '20px' }}>{DOMAIN_LABELS[d]}</h2>
            {skillsOfSubject(world.subject).filter((s) => s.domain === d).map((s) => {
              const state = effectiveState(mastery[s.id]);
              return isInteractive(s) ? (
                <button key={s.id} type="button" class="card row row--between" style={{ border: 'none', textAlign: 'left', flexWrap: 'nowrap', width: '100%' }}
                  onClick={() => navigate(`/competence/${s.id}`)}>
                  <span class="stack" style={{ gap: '6px' }}>
                    <b>{s.childTitle}</b>
                    <StatePill state={state} child />
                  </span>
                  <ChevronRight size={28} aria-hidden="true" />
                </button>
              ) : (
                <div key={s.id} class="card stack" style={{ gap: '6px' }}>
                  <b>{s.childTitle}</b>
                  <StatePill state={state} child />
                </div>
              );
            })}
          </section>
        ))}
      </div>
    </>
  );
}

export function SkillPage({ skillId }) {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const skill = SKILL_BY_ID[skillId];
  if (!skill) return <div class="page"><p>Compétence introuvable.</p></div>;
  if (!mastery) return <div class="page"><p>Chargement…</p></div>;
  const world = worldOfSkill(skill);
  const l = skill.lesson;
  return (
    <>
      <PageHeader title={skill.childTitle} fallback={`/explorer/${world?.id ?? ''}`} />
      <div class="page stack" style={{ paddingTop: 0 }}>
        <StatePill state={effectiveState(mastery[skill.id])} child />
        {l ? (
          <div class="card lesson stack" style={{ '--accent': world?.color }}>
            <h2>La petite leçon</h2>
            <dl>
              <dt>Ce qu'il faut savoir</dt>
              <dd>{l.explanation}</dd>
              <dt>Un exemple</dt>
              <dd>{l.example}</dd>
              <dt>À toi de réfléchir</dt>
              <dd>{l.question}</dd>
            </dl>
            <details>
              <summary style={{ minHeight: '44px', fontWeight: 700, cursor: 'pointer' }}>Voir la réponse</summary>
              <p style={{ marginTop: '8px' }}>{l.answer}</p>
            </details>
          </div>
        ) : (
          <Mascot>On apprend en s'entraînant : lis bien chaque consigne et utilise l'indice si tu en as besoin.</Mascot>
        )}
        <Button variant="primary" block onClick={() => launchSession(profile, { type: 'practice', plan: practicePlan(skill.id, mastery[skill.id]), title: skill.childTitle })}>
          <Play size={24} /> M'entraîner (6 questions)
        </Button>
      </div>
    </>
  );
}
