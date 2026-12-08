import { Star } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { useAttempts, useMastery, useSessions } from '../../hooks/useProfileData.js';
import { computeRewards, AVATAR_COLORS } from '../../engines/rewardEngine.js';
import { SKILLS } from '../../features/curriculum/curriculum.js';
import { updateProfile } from '../../database/repositories.js';
import { AVATARS } from './Onboarding.jsx';
import { Avatar } from '../../components/ui/index.jsx';

export function Treasures({ onProfileChange }) {
  const profile = useProfile();
  const attempts = useAttempts(profile.id);
  const sessions = useSessions(profile.id);
  const mastery = useMastery(profile.id);
  if (!attempts || !sessions || !mastery) return <div class="page"><p>Chargement…</p></div>;
  const r = computeRewards({ attempts, sessions, mastery, skills: SKILLS });

  const change = async (changes) => {
    await updateProfile(profile.id, changes);
    onProfileChange();
  };

  return (
    <div class="page stack">
      <h1>Mes trésors</h1>
      <div class="card row" style={{ flexWrap: 'nowrap' }}>
        <Avatar profile={profile} size="lg" />
        <div>
          <p style={{ fontSize: '28px', fontWeight: 800 }}>
            <Star size={30} fill="#FFC857" color="#B07D00" aria-hidden="true" style={{ verticalAlign: 'middle' }} /> {r.stars} étoiles
          </p>
          <p class="muted">{r.sessionsDone} séance{r.sessionsDone > 1 ? 's' : ''} terminée{r.sessionsDone > 1 ? 's' : ''}</p>
        </div>
      </div>

      <h2>Mes badges</h2>
      <div class="grid-2">
        {r.badges.map((b) => (
          <div key={b.id} class={`badge ${b.earned ? '' : 'badge--locked'}`}>
            <span class="badge__icon" aria-hidden="true">{b.icon}</span>
            <b>{b.label}</b>
            <span class="small muted">{b.earned ? 'Gagné !' : b.description}</span>
          </div>
        ))}
      </div>

      <h2>Mon compagnon</h2>
      <div class="grid-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {AVATARS.map((a) => (
          <button key={a} type="button" class="option" aria-pressed={profile.avatar === a} style={{ fontSize: '36px' }} onClick={() => change({ avatar: a })}>{a}</button>
        ))}
      </div>
      <h3>Couleurs</h3>
      <div class="row">
        {AVATAR_COLORS.map((c) => {
          const unlocked = r.stars >= c.stars;
          return (
            <button key={c.color} type="button" class="icon-btn" disabled={!unlocked}
              aria-label={unlocked ? `Couleur ${c.name}` : `Couleur ${c.name} : ${c.stars} étoiles nécessaires`}
              aria-pressed={profile.avatarColor === c.color}
              style={{ background: c.color, borderColor: profile.avatarColor === c.color ? '#25324A' : 'transparent', borderWidth: '4px', opacity: unlocked ? 1 : 0.35 }}
              onClick={() => change({ avatarColor: c.color })}>
              {!unlocked && <span style={{ fontSize: '12px', fontWeight: 800, color: '#25324A' }}>{c.stars}</span>}
            </button>
          );
        })}
      </div>
      <p class="small muted">Les étoiles se gagnent en réussissant, même après une erreur. Elles ne se perdent jamais.</p>
    </div>
  );
}
