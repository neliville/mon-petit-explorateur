import { useEffect, useRef, useState } from 'preact/hooks';
import { X, Star } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { navigate } from '../../app/router.js';
import { getDraft, saveDraft, recordAttempt, finishSession } from '../../database/repositories.js';
import { prepareNext, currentExercise, totalQuestions } from '../../features/missions/session.js';
import { SKILL_BY_ID } from '../../features/curriculum/curriculum.js';
import { ExerciseView } from '../../components/exercises/ExerciseView.jsx';
import { Button, IconButton, ProgressBar, Mascot, MascotFace } from '../../components/ui/index.jsx';

const MAX_ACTIVE_PER_QUESTION = 120000;

export function SessionPlayer() {
  const profile = useProfile();
  const [draft, setDraft] = useState(undefined);
  const [summary, setSummary] = useState(null);
  const [busy, setBusy] = useState(false);
  const shownAt = useRef(Date.now());

  useEffect(() => {
    getDraft(profile.id).then((d) => setDraft(d ?? null));
  }, [profile.id]);

  useEffect(() => {
    shownAt.current = Date.now();
  }, [draft?.results.length]);

  if (summary) return <SessionSummary summary={summary} />;
  if (draft === undefined) return <div class="page"><p>Chargement…</p></div>;
  if (draft === null) {
    return (
      <div class="page stack">
        <Mascot>Il n'y a pas de séance en cours.</Mascot>
        <Button variant="primary" onClick={() => navigate('/')}>Retour à l'accueil</Button>
      </div>
    );
  }

  const exercise = currentExercise(draft);
  const total = totalQuestions(draft);
  const block = draft.plan[draft.items[draft.results.length]?.blockIndex ?? draft.blockIndex];
  const skill = block ? SKILL_BY_ID[block.skillId] : null;

  const onAnswered = async (r) => {
    if (busy) return;
    setBusy(true);
    const item = draft.items[draft.results.length];
    const blockOfItem = draft.plan[item.blockIndex];
    const spent = Math.min(MAX_ACTIVE_PER_QUESTION, Date.now() - shownAt.current);
    await recordAttempt({
      profileId: profile.id,
      skillId: item.skillId,
      sessionId: draft.sessionId,
      exerciseKey: item.key,
      difficulty: item.difficulty,
      correct: r.correct,
      firstTry: r.firstTry,
      tries: r.tries,
      hintUsed: r.hintUsed,
      isReview: Boolean(blockOfItem.isReview),
      mode: draft.mode,
      prompt: r.prompt,
      given: r.given,
    });
    const next = prepareNext({
      ...draft,
      activeMs: draft.activeMs + spent,
      results: [...draft.results, { skillId: item.skillId, blockIndex: item.blockIndex, correct: r.correct, firstTry: r.firstTry }],
    });
    if (next.finished) {
      await finishSession({ id: draft.sessionId, profileId: profile.id, assignmentId: draft.assignmentId }, next.results, next.activeMs);
      setSummary({ results: next.results, title: draft.title, type: draft.type });
    } else {
      await saveDraft(next);
      setDraft(next);
    }
    setBusy(false);
  };

  return (
    <div class="page page--plain stack">
      <div class="row" style={{ flexWrap: 'nowrap' }}>
        <IconButton label="Faire une pause et revenir à l'accueil" onClick={() => navigate('/')}>
          <X size={26} />
        </IconButton>
        <div style={{ flex: 1 }}>
          <ProgressBar value={draft.results.length} max={total} label={`Question ${draft.results.length + 1} sur ${total}`} />
          <p class="small muted" style={{ marginTop: '4px' }}>
            {block?.label} · {skill?.childTitle} · {draft.results.length + 1}/{total}
          </p>
        </div>
      </div>
      {exercise && (
        <div class="card">
          <ExerciseView key={exercise.id + draft.results.length} exercise={exercise} mode={draft.mode} tts={profile.tts} onAnswered={onAnswered} />
        </div>
      )}
    </div>
  );
}

function SessionSummary({ summary }) {
  const n = summary.results.length;
  const correct = summary.results.filter((r) => r.correct).length;
  const firstTry = summary.results.filter((r) => r.firstTry).length;
  const recovered = correct - firstTry;
  const stars = correct + 2;
  return (
    <div class="page page--plain stack" style={{ textAlign: 'center', alignItems: 'center' }}>
      <div class="pop"><MascotFace size={120} mood="wow" /></div>
      <h1>{summary.type === 'mission' ? 'Mission accomplie !' : 'Séance terminée !'}</h1>
      <div class="card stack" style={{ width: '100%' }}>
        <p style={{ fontSize: '22px', fontWeight: 800 }}>
          <Star size={28} fill="#FFC857" color="#B07D00" aria-hidden="true" style={{ verticalAlign: 'middle' }} /> +{stars} étoiles
        </p>
        <p>Tu as réussi <b>{correct}</b> question{correct > 1 ? 's' : ''} sur {n}.</p>
        {recovered > 0 && <p>Dont <b>{recovered}</b> en persévérant après une erreur : bravo pour tes efforts !</p>}
        {correct < n / 2 && <p>Ces notions sont nouvelles : on les reverra bientôt ensemble, c'est comme ça qu'on apprend.</p>}
      </div>
      <p class="muted">C'est fini pour aujourd'hui. Tu peux faire une pause ou aller jouer !</p>
      <Button variant="primary" block onClick={() => navigate('/')}>Retour à l'accueil</Button>
    </div>
  );
}
