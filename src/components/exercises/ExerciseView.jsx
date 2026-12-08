import { useEffect, useRef, useState } from 'preact/hooks';
import { Delete, Lightbulb, Volume2, Check, RotateCcw } from 'lucide-preact';
import { checkAnswer, feedbackFor, solutionText, MAX_TRIES } from '../../engines/exerciseEngine.js';
import { ExerciseVisual } from './visuals.jsx';
import { SpellingInput } from './Dictation.jsx';
import { Button, MascotFace } from '../ui/index.jsx';
import { speak, speechAvailable } from '../../services/speech.js';
import { sounds, buzz } from '../../services/sound.js';
import { confetti, rainbow, floatingStar, centerOf } from '../../services/celebration.js';

function ChoiceInput({ ex, response, setResponse, done, wrongIds }) {
  return (
    <div class="options" role="group" aria-label="Réponses possibles">
      {ex.options.map((o) => {
        const isAnswer = o.id === ex.answer.optionId;
        const cls = ['option', done && isAnswer && 'option--correct', done && isAnswer && 'bounce', wrongIds.includes(o.id) && 'option--wrong wiggle'].filter(Boolean).join(' ');
        return (
          <button key={o.id} type="button" class={cls} aria-pressed={response?.optionId === o.id} disabled={done || wrongIds.includes(o.id)}
            onClick={() => { sounds.tap(); setResponse({ optionId: o.id }); }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function VirtualNumberPad({ value, onChange, disabled }) {
  const press = (k) => {
    if (disabled) return;
    sounds.tap();
    if (k === 'del') onChange(value.slice(0, -1));
    else if (k === 'clear') onChange('');
    else if (value.length < 4) onChange(value + k);
  };
  useEffect(() => {
    const onKey = (e) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('del');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div class="numpad" role="group" aria-label="Pavé numérique">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((k) => (
        <button key={k} type="button" onClick={() => press(k)} disabled={disabled}>{k}</button>
      ))}
      <button type="button" onClick={() => press('clear')} disabled={disabled} aria-label="Effacer tout" style={{ fontSize: '18px' }}>Effacer</button>
      <button type="button" onClick={() => press('0')} disabled={disabled}>0</button>
      <button type="button" onClick={() => press('del')} disabled={disabled} aria-label="Effacer le dernier chiffre"><Delete size={28} /></button>
    </div>
  );
}

function NumberInput({ ex, response, setResponse, done }) {
  const value = response?.value ?? '';
  return (
    <div class="stack">
      <div class="number-display" aria-live="polite" aria-label="Ta réponse">
        {value || <span class="muted">?</span>}{value && ex.unit ? <span style={{ fontSize: '26px' }}> {ex.unit}</span> : null}
      </div>
      <VirtualNumberPad value={value} onChange={(v) => setResponse(v ? { value: v } : null)} disabled={done} />
    </div>
  );
}

function TokensInput({ ex, response, setResponse, done }) {
  const selected = response?.tokenIndexes ?? [];
  const toggle = (i) => {
    sounds.tap();
    const next = selected.includes(i) ? selected.filter((x) => x !== i) : [...selected, i];
    setResponse(next.length ? { tokenIndexes: next } : null);
  };
  return (
    <div class="tokens" role="group" aria-label="Mots de la phrase">
      {ex.tokens.map((t, i) => (
        <button key={i} type="button" class={`token ${done && ex.answer.tokenIndexes.includes(i) ? 'option--correct' : ''}`}
          aria-pressed={selected.includes(i)} disabled={done} onClick={() => toggle(i)}>
          {t}
        </button>
      ))}
    </div>
  );
}

function OrderInput({ ex, response, setResponse, done }) {
  const order = response?.order ?? [];
  const label = (id) => ex.items.find((it) => it.id === id).label;
  const add = (id) => { sounds.tap(); setResponse({ order: [...order, id] }); };
  const remove = (id) => {
    sounds.tap();
    const next = order.filter((x) => x !== id);
    setResponse(next.length ? { order: next } : null);
  };
  return (
    <div class="stack">
      <div class="order-answer" aria-label="Ton rangement" aria-live="polite">
        {order.length === 0 && <span class="muted">Touche les étiquettes dans l'ordre</span>}
        {order.map((id, i) => (
          <button key={id} type="button" class="token" disabled={done} onClick={() => remove(id)} aria-label={`${label(id)}, position ${i + 1}, toucher pour retirer`}>
            {label(id)}
          </button>
        ))}
      </div>
      <div class="tokens">
        {ex.items.filter((it) => !order.includes(it.id)).map((it) => (
          <button key={it.id} type="button" class="token" disabled={done} onClick={() => add(it.id)}>{it.label}</button>
        ))}
      </div>
      {order.length > 0 && !done && (
        <Button size="small" variant="ghost" onClick={() => setResponse(null)}><RotateCcw size={18} /> Recommencer</Button>
      )}
    </div>
  );
}

const INPUTS = { choice: ChoiceInput, number: NumberInput, tokens: TokensInput, order: OrderInput, spelling: SpellingInput };

const isComplete = (ex, r) => {
  if (!r) return false;
  if (ex.type === 'order') return r.order?.length === ex.items.length;
  if (ex.type === 'spelling') return [...(r.text ?? '')].length === [...ex.word].length;
  return true;
};

/**
 * Affiche un exercice et gère essais, indice et correction.
 * onAnswered({ correct, firstTry, tries, hintUsed, given })
 */
export function ExerciseView({ exercise: ex, mode = 'training', tts = true, onAnswered }) {
  const [response, setResponse] = useState(null);
  const [tries, setTries] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [correct, setCorrect] = useState(false);
  const [wrongIds, setWrongIds] = useState([]);
  const [canSpeak, setCanSpeak] = useState(false);
  const [firstGiven, setFirstGiven] = useState('');
  const actionsRef = useRef(null);
  const done = Boolean(feedback?.done || correct);
  const evaluation = mode === 'evaluation';

  useEffect(() => setCanSpeak(tts && speechAvailable()), [tts]);

  const validate = () => {
    const ok = checkAnswer(ex, response);
    const n = tries + 1;
    setTries(n);
    if (n === 1) setFirstGiven(describe(ex, response));
    if (ok) {
      setCorrect(true);
      setFeedback({ ...feedbackFor({ correct: true, tries: n, hintUsed }), done: true });
      celebrate(n === 1 && !hintUsed);
      return;
    }
    const fb = feedbackFor({ correct: false, tries: n, hintUsed, mode });
    setFeedback(fb);
    if (fb.retry) sounds.tryAgain();
    else if (!evaluation) sounds.solution();
    if (ex.type === 'choice') setWrongIds((w) => [...w, response.optionId]);
    if (fb.retry && !['choice', 'tokens', 'spelling'].includes(ex.type)) setResponse(null);
  };

  // Fête la réussite : plus grande si elle est obtenue du premier coup, sans aide.
  const celebrate = (perfect) => {
    const { x, y } = centerOf(actionsRef.current);
    if (perfect) {
      sounds.correct();
      buzz([20, 40, 20]);
      rainbow();
      confetti({ x, y, count: 80 });
    } else {
      sounds.correctAfterRetry();
      buzz(20);
      confetti({ x, y, count: 40, power: 10 });
    }
    floatingStar(x, y - 40);
  };

  const finish = () => {
    onAnswered({ correct, firstTry: correct && tries === 1, tries, hintUsed, given: firstGiven, prompt: ex.type === 'spelling' ? `Dictée : ${ex.word}` : ex.prompt ?? ex.instruction });
  };

  const Input = INPUTS[ex.type];
  return (
    <div class="exercise">
      <div class="exercise__instruction">
        <span>{ex.instruction}</span>
        {canSpeak && ex.type !== 'spelling' && (
          <button type="button" class="icon-btn" aria-label="Écouter la consigne" onClick={() => speak(`${ex.instruction} ${ex.speak ?? ex.prompt ?? ''}`)}>
            <Volume2 size={26} />
          </button>
        )}
      </div>
      {ex.text && <div class="exercise__text">{ex.text}</div>}
      {ex.prompt && <div class={`exercise__prompt ${ex.prompt.length > 40 ? 'exercise__prompt--text' : ''}`}>{ex.prompt}</div>}
      <ExerciseVisual visual={ex.visual} />
      <Input ex={ex} response={response} setResponse={setResponse} done={done} wrongIds={wrongIds} tries={tries} onHint={() => setHintUsed(true)} />

      {showHint && !done && (
        <div class="feedback feedback--info"><span><Lightbulb size={20} aria-hidden="true" /> {ex.hint}</span></div>
      )}

      {feedback && (
        <div class={`feedback feedback--${feedback.tone} pop`} role="status" aria-live="polite">
          <div class="row" style={{ flexWrap: 'nowrap' }}>
            <span class={feedback.tone === 'success' ? 'mascot-jump' : ''} style={{ display: 'inline-flex' }}>
              <MascotFace size={52} mood={feedback.tone === 'success' ? 'wow' : 'think'} />
            </span>
            <strong>{feedback.message}</strong>
          </div>
          {feedback.tone === 'solution' && (
            <p>La bonne réponse : <b>{solutionText(ex)}</b>. {ex.explanation}</p>
          )}
          {feedback.tone === 'success' && tries > 1 && <p>{ex.explanation}</p>}
        </div>
      )}

      <div class="row" style={{ justifyContent: 'center' }} ref={actionsRef}>
        {!done && !evaluation && !showHint && (
          <Button variant="ghost" size="small" onClick={() => { sounds.hint(); setShowHint(true); setHintUsed(true); }}>
            <Lightbulb size={20} /> {tries > 0 ? 'Oui, un indice' : 'Un indice ?'}
          </Button>
        )}
        {!done && (
          <Button variant="primary" onClick={validate} disabled={!isComplete(ex, response)}>
            <Check size={24} /> Valider {tries > 0 && tries < MAX_TRIES ? '(2e essai)' : ''}
          </Button>
        )}
        {done && (
          <Button variant="primary" onClick={finish} autoFocus>Continuer</Button>
        )}
      </div>
    </div>
  );
}

function describe(ex, r) {
  if (!r) return '';
  if (ex.type === 'choice') return ex.options.find((o) => o.id === r.optionId)?.label ?? '';
  if (ex.type === 'number') return r.value;
  if (ex.type === 'tokens') return r.tokenIndexes.map((i) => ex.tokens[i]).join(' ');
  if (ex.type === 'order') return r.order.map((id) => ex.items.find((it) => it.id === id)?.label).join(', ');
  if (ex.type === 'spelling') return r.text;
  return '';
}
