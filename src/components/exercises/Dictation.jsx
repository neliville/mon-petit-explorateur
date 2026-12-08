// Dictée : l'application lit le mot, l'enfant remplit une case par lettre avec un clavier adapté.
// Sans voix française sur l'appareil : le mot s'affiche quelques secondes puis se cache (copie différée).
import { useEffect, useRef, useState } from 'preact/hooks';
import { Delete, Volume2, Eye } from 'lucide-preact';
import { speak, onVoicesReady, speechAvailable } from '../../services/speech.js';
import { sounds } from '../../services/sound.js';
import { letterMarks } from '../../engines/exerciseEngine.js';
import { Button } from '../ui/index.jsx';

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'î', 'ô'];
const SHOW_MS = 4000;

export function LetterKeyboard({ onKey, onDelete, disabled }) {
  useEffect(() => {
    const onDown = (e) => {
      if (disabled) return;
      const k = e.key?.toLowerCase();
      if (k === 'backspace') onDelete();
      else if (k && k.length === 1 && (LETTERS.includes(k) || ACCENTS.includes(k))) onKey(k);
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  });
  return (
    <div class="letter-keyboard" role="group" aria-label="Clavier">
      <div class="letter-keyboard__grid">
        {LETTERS.map((l) => (
          <button key={l} type="button" disabled={disabled} onClick={() => onKey(l)}>{l}</button>
        ))}
        <button type="button" class="letter-keyboard__del" disabled={disabled} onClick={onDelete} aria-label="Effacer la dernière lettre">
          <Delete size={26} />
        </button>
      </div>
      <div class="letter-keyboard__accents">
        {ACCENTS.map((l) => (
          <button key={l} type="button" disabled={disabled} onClick={() => onKey(l)}>{l}</button>
        ))}
      </div>
    </div>
  );
}

export function SpellingInput({ ex, response, setResponse, done, tries, onHint }) {
  const word = [...ex.word];
  const typed = [...(response?.text ?? '')];
  const [voice, setVoice] = useState(speechAvailable());
  const [visible, setVisible] = useState(false);
  const [marked, setMarked] = useState(false);
  const spokenFor = useRef(null);

  useEffect(() => onVoicesReady(setVoice), []);

  // Lecture automatique à l'apparition du mot (ou affichage temporaire sans voix).
  useEffect(() => {
    if (spokenFor.current === ex.id) return;
    const t = setTimeout(() => {
      spokenFor.current = ex.id;
      if (voice) speak(ex.speak);
      else showWord();
    }, 350);
    return () => clearTimeout(t);
  }, [ex.id, voice]);

  // Après une validation ratée, on colore les lettres jusqu'à la prochaine modification.
  useEffect(() => {
    if (tries > 0) setMarked(true);
  }, [tries]);

  function showWord() {
    setVisible(true);
    setTimeout(() => setVisible(false), SHOW_MS);
  }

  const update = (text) => {
    setMarked(false);
    setResponse(text ? { text } : null);
  };
  const onKey = (k) => {
    if (typed.length >= word.length) return;
    sounds.tap();
    update(typed.join('') + k);
  };
  const onDelete = () => {
    sounds.tap();
    update(typed.slice(0, -1).join(''));
  };

  const marks = letterMarks(typed.join(''), ex.word);
  const reveal = done;

  return (
    <div class="stack">
      <div class="row" style={{ justifyContent: 'center' }}>
        {voice ? (
          <Button variant="primary" onClick={() => speak(ex.speak)} aria-label="Écouter le mot">
            <Volume2 size={26} /> Écouter
          </Button>
        ) : (
          <Button onClick={() => { onHint(); showWord(); }} disabled={visible || done}>
            <Eye size={24} /> Revoir le mot
          </Button>
        )}
      </div>
      {!voice && (
        <p class="small muted" style={{ textAlign: 'center' }}>
          {visible ? 'Regarde bien le mot, il va se cacher…' : 'Écris le mot que tu as vu.'}
        </p>
      )}
      {visible && !done && (
        <div class="exercise__prompt" aria-live="polite">{ex.det ? `${ex.det} ` : ''}{ex.word}</div>
      )}
      <div class="letter-boxes" style={{ '--n': word.length + (ex.det ? 2 : 0) }} aria-live="polite" aria-label={`Ton mot : ${typed.join('') || 'vide'}, ${word.length} lettres`}>
        {ex.det && <span class="letter-boxes__det">{ex.det}</span>}
        {word.map((ch, i) => {
          const value = reveal ? ch : typed[i] ?? '';
          const state = reveal ? 'ok' : marked && typed[i] != null ? (marks[i] ? 'ok' : 'ko') : '';
          const current = !done && i === typed.length;
          return (
            <button key={i} type="button" class={`letter-box ${state ? 'letter-box--' + state : ''} ${current ? 'letter-box--current' : ''}`}
              disabled={done || i >= typed.length} aria-label={`Lettre ${i + 1}${value ? ' : ' + value : ''}. Toucher pour réécrire à partir d'ici.`}
              onClick={() => { sounds.tap(); update(typed.slice(0, i).join('')); }}>
              {value}
            </button>
          );
        })}
      </div>
      {marked && !done && marks.some((m) => !m) && (
        <p class="small" style={{ textAlign: 'center' }}>Touche une case rouge pour réécrire à partir de là.</p>
      )}
      <LetterKeyboard onKey={onKey} onDelete={onDelete} disabled={done} />
    </div>
  );
}
