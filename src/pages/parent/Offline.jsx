import { useState } from 'preact/hooks';
import { Trash2 } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { db } from '../../database/db.js';
import { useManualAssessments } from '../../hooks/useProfileData.js';
import { SKILLS, SKILL_BY_ID, SUBJECT_LABELS } from '../../features/curriculum/curriculum.js';
import { addManualAssessment } from '../../database/repositories.js';
import { toDay, formatDayFr } from '../../utils/dates.js';
import { Button } from '../../components/ui/index.jsx';

export const OFFLINE_ACTIVITIES = [
  'Dictée sur papier',
  'Opération posée sur cahier',
  'Lecture à voix haute',
  'Activité de géométrie',
  'Mesure avec une règle',
  'Activité sportive',
  'Production artistique',
  "Exercice réalisé à l'école",
  'Autre',
];
const RESULTS = ['Réussi', 'En cours', 'Difficile'];

export function Offline() {
  const profile = useProfile();
  const entries = useManualAssessments(profile.id);
  const [form, setForm] = useState({ date: toDay(), activity: OFFLINE_ACTIVITIES[0], skillId: '', result: 'Réussi', note: '' });
  const [msg, setMsg] = useState('');
  if (!entries) return <p>Chargement…</p>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.currentTarget.value });

  const save = async (e) => {
    e.preventDefault();
    await addManualAssessment({ profileId: profile.id, ...form, skillId: form.skillId || null });
    setForm({ ...form, note: '' });
    setMsg('Observation enregistrée.');
  };

  return (
    <>
      <h1>Activités hors écran</h1>
      <p class="muted">Ces observations sont conservées à part des résultats calculés automatiquement. Pour faire évoluer l'état d'une compétence, utilisez la validation manuelle dans sa fiche.</p>
      <form class="card stack" onSubmit={save}>
        <div class="row">
          <label class="field">Date<input type="date" value={form.date} onInput={set('date')} required /></label>
          <label class="field">Activité
            <select value={form.activity} onChange={set('activity')}>{OFFLINE_ACTIVITIES.map((a) => <option key={a}>{a}</option>)}</select>
          </label>
          <label class="field">Résultat
            <select value={form.result} onChange={set('result')}>{RESULTS.map((r) => <option key={r}>{r}</option>)}</select>
          </label>
        </div>
        <label class="field">Compétence concernée (facultatif)
          <select value={form.skillId} onChange={set('skillId')}>
            <option value="">—</option>
            {Object.entries(SUBJECT_LABELS).map(([subject, label]) => (
              <optgroup key={subject} label={label}>
                {SKILLS.filter((s) => s.subject === subject).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label class="field">Commentaire<textarea rows={2} value={form.note} onInput={set('note')} placeholder="Ex. : 8 mots justes sur 10" /></label>
        <div class="row"><Button type="submit" variant="primary" size="small">Enregistrer</Button>{msg && <span role="status" class="small">{msg}</span>}</div>
      </form>
      <div class="card stack">
        <h2>Observations</h2>
        {entries.length === 0 ? <p class="muted">Aucune observation.</p> : (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none' }} class="stack">
            {[...entries].sort((a, b) => b.date.localeCompare(a.date)).map((o) => (
              <li key={o.id} class="row row--between" style={{ flexWrap: 'nowrap' }}>
                <span>
                  <b>{formatDayFr(o.date)}</b> — {o.activity} : {o.result}
                  {o.skillId && <span class="small muted"> · {SKILL_BY_ID[o.skillId]?.title}</span>}
                  {o.note && <div class="small">{o.note}</div>}
                </span>
                <button type="button" class="icon-btn" aria-label="Supprimer l'observation" onClick={() => db.manualAssessments.delete(o.id)}><Trash2 size={20} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
