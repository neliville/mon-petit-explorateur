import { useState } from 'preact/hooks';
import { createProfile } from '../../database/repositories.js';
import { guessPeriod } from '../../utils/dates.js';
import { Button, Mascot, MascotFace } from '../../components/ui/index.jsx';

export const AVATARS = ['🦊', '🐱', '🦉', '🐰', '🐻', '🐸', '🐼', '🐢'];
const GRADES = [
  { id: 'CE1', label: 'CE1', available: true },
  { id: 'CE2', label: 'CE2 (bientôt)', available: false },
];

export function Onboarding({ onDone }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [grade, setGrade] = useState('CE1');
  const [period, setPeriod] = useState(guessPeriod());
  const [duration, setDuration] = useState(10);
  const [saving, setSaving] = useState(false);

  const finish = async () => {
    setSaving(true);
    const profile = await createProfile({ name: name || 'Explorateur', avatar, grade, period, durationMin: duration });
    onDone(profile);
  };

  const steps = [
    <div class="stack" style={{ alignItems: 'center', textAlign: 'center' }} key="welcome">
      <MascotFace size={140} />
      <h1>Mon Petit Explorateur</h1>
      <p style={{ fontSize: '22px' }}>Chaque jour, une nouvelle découverte !</p>
      <p class="muted">Je m'appelle Pip. Je vais t'accompagner dans ton aventure.</p>
      <Button variant="primary" block onClick={() => setStep(1)}>Commencer</Button>
      <p class="small muted">Tout reste sur cet appareil : pas de compte, pas de publicité.</p>
    </div>,
    <div class="stack" key="name">
      <Mascot>Comment veux-tu que je t'appelle ?</Mascot>
      <label class="field">
        Ton prénom ou un surnom
        <input value={name} maxLength={20} autoFocus onInput={(e) => setName(e.currentTarget.value)} style={{ fontSize: '24px', minHeight: '56px' }} />
      </label>
      <p class="small muted">Pas besoin de nom de famille ni de date de naissance.</p>
      <Button variant="primary" block disabled={!name.trim()} onClick={() => setStep(2)}>Suivant</Button>
    </div>,
    <div class="stack" key="avatar">
      <Mascot>Choisis ton compagnon d'aventure.</Mascot>
      <div class="grid-2" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }} role="radiogroup" aria-label="Avatar">
        {AVATARS.map((a) => (
          <button key={a} type="button" role="radio" aria-checked={avatar === a} class="option" style={{ fontSize: '40px', minHeight: '80px' }}
            aria-pressed={avatar === a} onClick={() => setAvatar(a)}>{a}</button>
        ))}
      </div>
      <Button variant="primary" block onClick={() => setStep(3)}>Suivant</Button>
    </div>,
    <div class="stack" key="grade">
      <Mascot>Un adulte peut m'aider pour les réglages suivants.</Mascot>
      <h2>Classe</h2>
      <div class="options">
        {GRADES.map((g) => (
          <button key={g.id} type="button" class="option" aria-pressed={grade === g.id} disabled={!g.available} onClick={() => setGrade(g.id)}>{g.label}</button>
        ))}
      </div>
      <h2>Période scolaire actuelle</h2>
      <div class="options" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        {[1, 2, 3, 4, 5].map((p) => (
          <button key={p} type="button" class="option" aria-pressed={period === p} onClick={() => setPeriod(p)}>P{p}</button>
        ))}
      </div>
      <p class="small muted">Proposée d'après la date ; modifiable plus tard dans l'espace parent.</p>
      <Button variant="primary" block onClick={() => setStep(4)}>Suivant</Button>
    </div>,
    <div class="stack" key="duration">
      <Mascot>Combien de temps pour la mission du jour ?</Mascot>
      <div class="options">
        {[5, 10, 15, 20].map((d) => (
          <button key={d} type="button" class="option" aria-pressed={duration === d} onClick={() => setDuration(d)}>{d} min</button>
        ))}
      </div>
      <p class="small muted">10 minutes par jour, c'est très bien pour commencer.</p>
      <Button variant="primary" block onClick={() => setStep(5)}>Suivant</Button>
    </div>,
    <div class="stack" style={{ alignItems: 'center', textAlign: 'center' }} key="done">
      <span style={{ fontSize: '80px' }} aria-hidden="true">{avatar}</span>
      <h1>C'est prêt, {name} !</h1>
      <p>Ta première mission t'attend. Elle commence par des découvertes : pas de stress, on apprend en essayant.</p>
      <div class="card card--soft small" style={{ textAlign: 'left' }}>
        <b>Pour les parents :</b> installez l'application depuis le menu du navigateur (« Ajouter à l'écran d'accueil »)
        pour l'utiliser hors connexion, et pensez à faire une sauvegarde régulière depuis l'espace parent.
      </div>
      <Button variant="primary" block disabled={saving} onClick={finish}>Découvrir mon aventure</Button>
    </div>,
  ];

  return (
    <div class="page page--plain">
      {step > 0 && step < 5 && (
        <button type="button" class="link-btn" onClick={() => setStep(step - 1)}>← Retour</button>
      )}
      {steps[step]}
    </div>
  );
}
