import { useEffect, useState } from 'preact/hooks';
import { ProfileContext, ReloadContext } from './context.js';
import { useRoute } from './router.js';
import { getActiveProfile } from '../database/repositories.js';
import { BottomNav } from '../components/ui/index.jsx';
import { Onboarding } from '../pages/child/Onboarding.jsx';
import { Home } from '../pages/child/Home.jsx';
import { WorldMap, WorldPage, SkillPage } from '../pages/child/Explorer.jsx';
import { Review } from '../pages/child/Review.jsx';
import { Treasures } from '../pages/child/Treasures.jsx';
import { SessionPlayer } from '../pages/child/SessionPlayer.jsx';
import { UpdateBanner } from './UpdateBanner.jsx';
import { setSoundEnabled } from '../services/sound.js';
import { setCelebrationsEnabled } from '../services/celebration.js';

/** L'espace parent est chargé à la demande pour alléger le démarrage. */
function LazyParent(props) {
  const [Mod, setMod] = useState(null);
  useEffect(() => {
    import('../pages/parent/ParentArea.jsx').then((m) => setMod(() => m.ParentArea));
  }, []);
  return Mod ? <Mod {...props} /> : <div class="page"><p>Chargement de l'espace parent…</p></div>;
}

export function App() {
  const [profile, setProfile] = useState(undefined);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const route = useRoute();

  const reload = () => getActiveProfile().then(setProfile);
  useEffect(() => {
    reload();
  }, []);

  useEffect(() => {
    if (route.parts[0] !== 'parent') setParentUnlocked(false);
  }, [route.parts[0]]);

  useEffect(() => {
    setSoundEnabled(profile?.sound !== false);
    setCelebrationsEnabled(profile?.effects !== false);
  }, [profile]);

  if (profile === undefined) return <div class="page"><p>Chargement…</p></div>;
  if (profile === null) return <Onboarding onDone={setProfile} />;

  const [section, a] = route.parts;
  let content;
  let showNav = true;
  switch (section) {
    case undefined:
      content = <Home />;
      break;
    case 'explorer':
      content = a ? <WorldPage worldId={a} /> : <WorldMap />;
      break;
    case 'competence':
      content = <SkillPage skillId={a} />;
      break;
    case 'reviser':
      content = <Review />;
      break;
    case 'tresors':
      content = <Treasures onProfileChange={reload} />;
      break;
    case 'seance':
      content = <SessionPlayer />;
      showNav = false;
      break;
    case 'parent':
      content = (
        <LazyParent route={route} unlocked={parentUnlocked} onUnlock={() => setParentUnlocked(true)} onProfileChange={reload} />
      );
      showNav = false;
      break;
    default:
      content = <Home />;
  }

  return (
    <ReloadContext.Provider value={reload}>
    <ProfileContext.Provider value={profile}>
      <div class="app">
        <main>{content}</main>
        {showNav && <BottomNav path={route.path} />}
        <UpdateBanner hidden={section === 'seance'} />
      </div>
    </ProfileContext.Provider>
    </ReloadContext.Provider>
  );
}
