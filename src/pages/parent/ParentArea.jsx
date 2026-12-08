import { useMemo, useState } from 'preact/hooks';
import { ArrowLeft, Lock } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { navigate } from '../../app/router.js';
import { hashPin } from '../../database/repositories.js';
import { Button, MascotFace } from '../../components/ui/index.jsx';
import { Dashboard } from './Dashboard.jsx';
import { Matrix, SkillDetail } from './Skills.jsx';
import { Sessions } from './Sessions.jsx';
import { Offline } from './Offline.jsx';
import { Report } from './Report.jsx';
import { Settings } from './Settings.jsx';

const TABS = [
  { path: '', label: 'Tableau de bord' },
  { path: 'competences', label: 'Compétences' },
  { path: 'seances', label: 'Séances' },
  { path: 'hors-ecran', label: 'Hors écran' },
  { path: 'bilan', label: 'Bilan' },
  { path: 'reglages', label: 'Réglages et sauvegarde' },
];

function Gate({ onUnlock }) {
  const profile = useProfile();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const question = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 11 + Math.floor(Math.random() * 8);
    return { a, b };
  }, []);
  const submit = async (e) => {
    e.preventDefault();
    if (profile.pinHash) {
      if ((await hashPin(value)) === profile.pinHash) onUnlock();
      else setError('Code incorrect.');
    } else if (Number(value) === question.a * question.b) onUnlock();
    else setError('Ce n\'est pas la bonne réponse.');
  };
  return (
    <div class="page page--plain stack parent" style={{ maxWidth: '460px' }}>
      <button type="button" class="link-btn" onClick={() => navigate('/')}>← Retour à l'espace enfant</button>
      <div class="row"><Lock size={28} /><h1>Espace parent</h1></div>
      <form class="stack card" onSubmit={submit}>
        <label class="field">
          {profile.pinHash ? 'Code PIN parent' : `Question pour les adultes : combien font ${question.a} × ${question.b} ?`}
          <input type="password" inputMode="numeric" autoComplete="off" value={value} onInput={(e) => { setValue(e.currentTarget.value); setError(''); }} autoFocus />
        </label>
        {error && <p role="alert" style={{ color: '#a3261c' }}>{error}</p>}
        <Button variant="primary" type="submit">Entrer</Button>
        {!profile.pinHash && <p class="small muted">Vous pouvez définir un code PIN dans « Réglages ». Il sépare les espaces mais n'est pas une protection forte.</p>}
      </form>
    </div>
  );
}

export function ParentArea({ route, unlocked, onUnlock, onProfileChange }) {
  const profile = useProfile();
  if (!unlocked) return <Gate onUnlock={onUnlock} />;
  const [, sub, id] = route.parts;
  let page;
  switch (sub) {
    case 'competences': page = <Matrix />; break;
    case 'competence': page = <SkillDetail skillId={id} />; break;
    case 'seances': page = <Sessions />; break;
    case 'hors-ecran': page = <Offline />; break;
    case 'bilan': page = <Report />; break;
    case 'reglages': page = <Settings onProfileChange={onProfileChange} />; break;
    default: page = <Dashboard />;
  }
  const active = sub === 'competence' ? 'competences' : sub ?? '';
  return (
    <div class="parent">
      <div class="topbar no-print" style={{ maxWidth: '1000px' }}>
        <div class="topbar__title">
          <MascotFace size={44} />
          <div>
            <h1 style={{ fontSize: '22px' }}>Espace parent</h1>
            <p class="small muted">Suivi de {profile.name} · {profile.grade} · période {profile.period}</p>
          </div>
        </div>
        <Button size="small" onClick={() => navigate('/')}><ArrowLeft size={18} /> Espace enfant</Button>
      </div>
      <nav class="parent-tabs" aria-label="Sections de l'espace parent">
        {TABS.map((t) => (
          <a key={t.path} href={`#/parent${t.path ? '/' + t.path : ''}`} aria-current={active === t.path ? 'page' : undefined}>{t.label}</a>
        ))}
      </nav>
      <div class="page stack">{page}</div>
    </div>
  );
}
