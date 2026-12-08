import { useState } from 'preact/hooks';
import { Trash2 } from 'lucide-preact';
import { useProfile, useReloadProfile } from '../../app/context.js';
import { useAssignments, useSessions } from '../../hooks/useProfileData.js';
import { interactiveSkills, SKILL_BY_ID, SUBJECT_LABELS, DOMAIN_LABELS } from '../../features/curriculum/curriculum.js';
import { createAssignment, deleteAssignment, updateProfile } from '../../database/repositories.js';
import { isDictationWord } from '../../generators/french.js';
import { formatDayFr, formatDuration } from '../../utils/dates.js';
import { Button } from '../../components/ui/index.jsx';

const TYPE_LABELS = { mission: 'Mission du jour', practice: 'Entraînement libre', review: 'Révisions', assignment: 'Séance préparée' };

export function Sessions() {
  const profile = useProfile();
  const assignments = useAssignments(profile.id);
  const sessions = useSessions(profile.id);
  const [subject, setSubject] = useState('mathematics');
  const [selected, setSelected] = useState([]);
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState('auto');
  const [mode, setMode] = useState('training');
  const [title, setTitle] = useState('');
  const [msg, setMsg] = useState('');
  if (!assignments || !sessions) return <p>Chargement…</p>;


  const skills = interactiveSkills().filter((s) => s.subject === subject);
  const toggle = (id) => setSelected(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  const create = async (e) => {
    e.preventDefault();
    if (!selected.length) return;
    await createAssignment({
      profileId: profile.id,
      title: title.trim() || (selected.length === 1 ? SKILL_BY_ID[selected[0]].childTitle : 'Séance spéciale'),
      skillIds: selected,
      count: Math.max(count, selected.length),
      difficulty,
      mode,
    });
    setSelected([]);
    setTitle('');
    setMsg('Séance créée : elle apparaît sur l\'accueil de l\'enfant.');
  };

  const done = sessions.filter((s) => s.endedAt).sort((a, b) => b.startedAt.localeCompare(a.startedAt));

  return (
    <>
      <h1>Séances</h1>
      <WeeklyWords />
      <form class="card stack" onSubmit={create}>
        <h2>Créer une séance</h2>
        <div class="row">
          <label class="field">Matière
            <select value={subject} onChange={(e) => { setSubject(e.currentTarget.value); setSelected([]); }}>
              <option value="mathematics">{SUBJECT_LABELS.mathematics}</option>
              <option value="french">{SUBJECT_LABELS.french}</option>
            </select>
          </label>
          <label class="field">Nombre de questions
            <input type="number" min="3" max="30" value={count} onInput={(e) => setCount(Number(e.currentTarget.value))} />
          </label>
          <label class="field">Difficulté
            <select value={difficulty} onChange={(e) => setDifficulty(e.currentTarget.value)}>
              <option value="auto">Adaptée automatiquement</option>
              <option value="1">Niveau 1 (découverte)</option>
              <option value="2">Niveau 2</option>
              <option value="3">Niveau 3 (approfondissement)</option>
            </select>
          </label>
          <label class="field">Mode
            <select value={mode} onChange={(e) => setMode(e.currentTarget.value)}>
              <option value="training">Entraînement (indices, 2 essais)</option>
              <option value="evaluation">Évaluation (1 essai, sans indice)</option>
            </select>
          </label>
        </div>
        <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
          <legend style={{ fontWeight: 700, marginBottom: '6px' }}>Compétences ({selected.length} choisie·s)</legend>
          <div class="stack" style={{ gap: '4px' }}>
            {skills.map((s) => (
              <label key={s.id} class="row" style={{ flexWrap: 'nowrap', minHeight: '44px', gap: '10px' }}>
                <input type="checkbox" checked={selected.includes(s.id)} onChange={() => toggle(s.id)} style={{ width: '22px', height: '22px' }} />
                <span>{s.title} <span class="small muted">· {DOMAIN_LABELS[s.domain]}</span></span>
              </label>
            ))}
          </div>
        </fieldset>
        <label class="field">Titre affiché à l'enfant (facultatif)
          <input value={title} maxLength={40} onInput={(e) => setTitle(e.currentTarget.value)} placeholder="Ex. : Révision avant le contrôle" />
        </label>
        <div class="row"><Button type="submit" variant="primary" size="small" disabled={!selected.length}>Créer la séance</Button>{msg && <span role="status" class="small">{msg}</span>}</div>
      </form>

      <div class="card stack">
        <h2>Séances préparées</h2>
        {assignments.length === 0 ? <p class="muted">Aucune.</p> : (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }} class="stack">
            {assignments.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map((a) => (
              <li key={a.id} class="row row--between">
                <span><b>{a.title}</b> — {a.count} questions, {a.mode === 'evaluation' ? 'évaluation' : 'entraînement'} · {a.status === 'done' ? `faite le ${formatDayFr(a.doneAt?.slice(0, 10))}` : 'à faire'}</span>
                <button type="button" class="icon-btn" aria-label={`Supprimer ${a.title}`} onClick={() => deleteAssignment(a.id)}><Trash2 size={20} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div class="card stack">
        <h2>Historique</h2>
        {done.length === 0 ? <p class="muted">Aucune séance terminée.</p> : (
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Type</th><th>Questions</th><th>1er essai</th><th>Temps actif</th></tr></thead>
              <tbody>
                {done.slice(0, 50).map((s) => (
                  <tr key={s.id}>
                    <td>{formatDayFr(s.startedAt.slice(0, 10))}</td>
                    <td>{TYPE_LABELS[s.type] ?? s.type}{s.mode === 'evaluation' ? ' (évaluation)' : ''}</td>
                    <td>{s.questions}</td>
                    <td>{s.questions ? Math.round((100 * s.firstTry) / s.questions) : 0} %</td>
                    <td>{formatDuration(s.activeMs ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

const DICTATION_SKILL = 'CE1-FR-ORT-004';

/** Parse « mot » ou « mot | phrase de contexte », une entrée par ligne. */
export function parseWords(text) {
  const words = [];
  const invalid = [];
  for (const line of text.split('\n').map((l) => l.trim()).filter(Boolean)) {
    const [w, ...rest] = line.split('|');
    const word = w.trim().normalize('NFC').toLowerCase();
    if (isDictationWord(word)) words.push({ w: word, s: rest.join('|').trim() || null });
    else invalid.push(line);
  }
  return { words, invalid };
}

function WeeklyWords() {
  const profile = useProfile();
  const reload = useReloadProfile();
  const initial = (profile.dictationWords ?? []).map((x) => (x.s ? `${x.w} | ${x.s}` : x.w)).join('\n');
  const [text, setText] = useState(initial);
  const [msg, setMsg] = useState('');
  const { words, invalid } = parseWords(text);

  const save = async () => {
    await updateProfile(profile.id, { dictationWords: words });
    reload();
    setMsg(`${words.length} mot(s) enregistré(s). Ils seront aussi proposés dans les dictées des missions.`);
  };
  const prepare = async () => {
    await updateProfile(profile.id, { dictationWords: words });
    await createAssignment({
      profileId: profile.id,
      title: 'Dictée des mots de la semaine',
      skillIds: [DICTATION_SKILL],
      count: Math.min(15, words.length),
      difficulty: 'auto',
      mode: 'training',
      customWordsOnly: true,
    });
    reload();
    setMsg("Dictée préparée : elle apparaît sur l'accueil de l'enfant.");
  };

  return (
    <div class="card stack">
      <h2>Mots de la semaine (dictée)</h2>
      <p class="small muted">
        Un mot par ligne, sans article. Ajoutez une phrase après « | » pour aider à distinguer les mots qui se prononcent pareil.
        Exemple : <code>vert | Le feu est vert.</code>
      </p>
      <label class="field">Liste de mots
        <textarea rows={6} value={text} onInput={(e) => { setText(e.currentTarget.value); setMsg(''); }} placeholder={'maison\nverre | Je bois un verre d\'eau.\ntoujours'} />
      </label>
      {invalid.length > 0 && (
        <p class="notice">Ignoré(s) : {invalid.join(', ')} — un seul mot par ligne, lettres uniquement (pas d'espace, de tiret ni d'apostrophe).</p>
      )}
      <div class="row">
        <Button size="small" onClick={save}>Enregistrer la liste</Button>
        <Button size="small" variant="primary" disabled={!words.length} onClick={prepare}>Préparer une dictée de ces mots</Button>
        {msg && <span role="status" class="small">{msg}</span>}
      </div>
    </div>
  );
}
