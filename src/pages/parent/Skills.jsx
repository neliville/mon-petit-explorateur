import { useState } from 'preact/hooks';
import { useProfile, useReloadProfile } from '../../app/context.js';
import { navigate } from '../../app/router.js';
import { db } from '../../database/db.js';
import { useLive } from '../../hooks/useLive.js';
import { useMastery, useReviews, useManualAssessments } from '../../hooks/useProfileData.js';
import { SKILLS, SKILL_BY_ID, SUBJECT_LABELS, DOMAIN_LABELS, isInteractive } from '../../features/curriculum/curriculum.js';
import { STATES, effectiveState } from '../../engines/masteryEngine.js';
import { setManualState, setPriority, createAssignment } from '../../database/repositories.js';
import { formatDayFr } from '../../utils/dates.js';
import { Button, StatePill } from '../../components/ui/index.jsx';

const PRIORITIES = { high: 'Haute', normal: 'Normale', low: 'Basse', off: 'Désactivée' };

export function Matrix() {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const [f, setF] = useState({ subject: '', domain: '', period: '', state: '', priority: '' });
  if (!mastery) return <p>Chargement…</p>;
  const set = (k) => (e) => setF({ ...f, [k]: e.currentTarget.value, ...(k === 'subject' ? { domain: '' } : {}) });
  const prio = (id) => profile.priorities?.[id] ?? 'normal';
  const rows = SKILLS.filter((s) =>
    (!f.subject || s.subject === f.subject)
    && (!f.domain || s.domain === f.domain)
    && (!f.period || s.suggestedPeriods.includes(Number(f.period)))
    && (!f.state || effectiveState(mastery[s.id]) === f.state)
    && (!f.priority || prio(s.id) === f.priority));
  const domains = [...new Set(SKILLS.filter((s) => !f.subject || s.subject === f.subject).map((s) => s.domain))];

  return (
    <>
      <h1>Compétences</h1>
      <div class="filters">
        <label class="field">Matière
          <select value={f.subject} onChange={set('subject')}>
            <option value="">Toutes</option>
            {Object.entries(SUBJECT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label class="field">Domaine
          <select value={f.domain} onChange={set('domain')}>
            <option value="">Tous</option>
            {domains.map((d) => <option key={d} value={d}>{DOMAIN_LABELS[d]}</option>)}
          </select>
        </label>
        <label class="field">Période
          <select value={f.period} onChange={set('period')}>
            <option value="">Toutes</option>
            {[1, 2, 3, 4, 5].map((p) => <option key={p} value={p}>P{p}</option>)}
          </select>
        </label>
        <label class="field">État
          <select value={f.state} onChange={set('state')}>
            <option value="">Tous</option>
            {Object.values(STATES).map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
          </select>
        </label>
        <label class="field">Priorité
          <select value={f.priority} onChange={set('priority')}>
            <option value="">Toutes</option>
            {Object.entries(PRIORITIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <p class="small muted">{rows.length} compétence(s). Touchez une ligne pour le détail.</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Compétence</th><th>Domaine</th><th>Période</th><th>Maîtrise</th><th>État</th><th>Dernière activité</th></tr>
          </thead>
          <tbody>
            {rows.map((s) => {
              const m = mastery[s.id];
              return (
                <tr key={s.id} class="clickable" tabIndex={0} onClick={() => navigate(`/parent/competence/${s.id}`)}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/parent/competence/${s.id}`)}>
                  <td>
                    {s.title}
                    <div class="small muted">{SUBJECT_LABELS[s.subject]}{!isInteractive(s) ? ' · évaluation parentale' : ''}{prio(s.id) !== 'normal' ? ` · priorité ${PRIORITIES[prio(s.id)].toLowerCase()}` : ''}</div>
                  </td>
                  <td>{DOMAIN_LABELS[s.domain]}</td>
                  <td>{s.suggestedPeriods.map((p) => 'P' + p).join(' ')}</td>
                  <td>{m?.score != null ? `${m.score} %` : '—'}</td>
                  <td><StatePill state={effectiveState(m)} />{m?.manualState ? <div class="small muted">validé par le parent</div> : null}</td>
                  <td>{m?.lastActivity ? formatDayFr(m.lastActivity) : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function SkillDetail({ skillId }) {
  const profile = useProfile();
  const reloadProfile = useReloadProfile();
  const skill = SKILL_BY_ID[skillId];
  const mastery = useMastery(profile.id);
  const reviews = useReviews(profile.id);
  const manual = useManualAssessments(profile.id);
  const attempts = useLive(() => db.attempts.where('[profileId+skillId]').equals([profile.id, skillId]).toArray(), [profile.id, skillId], null);
  const [manualState, setMS] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  if (!skill) return <p>Compétence introuvable.</p>;
  if (!mastery || !reviews || !attempts || !manual) return <p>Chargement…</p>;
  const m = mastery[skill.id];
  const review = reviews.find((r) => r.skillId === skill.id);
  const errors = attempts.filter((a) => !a.firstTry && a.given).slice(-6).reverse();
  const offline = manual.filter((x) => x.skillId === skill.id);
  const src = skill.source ?? {};

  const saveManual = async (e) => {
    e.preventDefault();
    await setManualState(profile.id, skill.id, manualState || null, note.trim());
    setMsg(manualState ? 'Validation enregistrée.' : 'Validation manuelle retirée.');
    setNote('');
  };

  return (
    <>
      <button type="button" class="link-btn" onClick={() => navigate('/parent/competences')}>← Toutes les compétences</button>
      <h1>{skill.title}</h1>
      <p class="muted">{SUBJECT_LABELS[skill.subject]} · {DOMAIN_LABELS[skill.domain]} · périodes recommandées {skill.suggestedPeriods.map((p) => 'P' + p).join(', ')} · <code>{skill.id}</code></p>
      <div class="card stack">
        <p>{skill.description}</p>
        <p class="small"><b>Pour l'enfant :</b> « {skill.childTitle} »</p>
        {skill.prerequisites?.length > 0 && (
          <p class="small"><b>Prérequis :</b> {skill.prerequisites.map((p) => SKILL_BY_ID[p]?.title).join(' ; ')}</p>
        )}
        <p class="small">
          <b>Référence :</b> {src.reference} — {src.document}{src.page ? `, p. ${src.page}` : ''}.{' '}
          {src.url && <a href={src.url} target="_blank" rel="noopener noreferrer">Consulter la source</a>}{' '}
          {src.validationStatus !== 'validated' && <span class="pill pill--warn">référence à vérifier</span>}
        </p>
      </div>

      <div class="kpis">
        <div class="kpi"><div class="kpi__label">État retenu</div><div style={{ marginTop: '6px' }}><StatePill state={effectiveState(m)} /></div></div>
        <div class="kpi"><div class="kpi__label">Indice de maîtrise</div><div class="kpi__value">{m?.score != null ? `${m.score} %` : '—'}</div><div class="kpi__help">calcul : {STATES[m?.state ?? 'NOT_ASSESSED'].label.toLowerCase()}</div></div>
        <div class="kpi"><div class="kpi__label">Questions</div><div class="kpi__value">{m?.stats?.questions ?? 0}</div><div class="kpi__help">{m?.stats?.firstTry ?? 0} au 1er essai · {m?.stats?.hints ?? 0} indices · {m?.stats?.sessions ?? 0} séances</div></div>
        <div class="kpi"><div class="kpi__label">Prochaine révision</div><div class="kpi__value" style={{ fontSize: '20px' }}>{review ? formatDayFr(review.dueDate) : '—'}</div></div>
      </div>

      {(skill.manualHint || skill.lesson) && (
        <div class="card card--soft stack">
          <h3>Suggestions d'accompagnement</h3>
          {skill.lesson && <p>{skill.lesson.explanation} Exemple : {skill.lesson.example}</p>}
          {skill.manualHint && <p>À la maison : {skill.manualHint}</p>}
        </div>
      )}

      {errors.length > 0 && (
        <div class="card stack">
          <h3>Erreurs récentes</h3>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {errors.map((a) => <li key={a.id}>{a.prompt} → réponse donnée : <b>{a.given}</b>{a.correct ? ' (corrigée ensuite)' : ''}</li>)}
          </ul>
        </div>
      )}

      <form class="card stack" onSubmit={saveManual}>
        <h3>Validation manuelle argumentée</h3>
        <p class="small muted">Elle prime sur le calcul automatique (ex. observation en classe ou sur cahier). Laissez vide pour revenir au calcul.</p>
        {m?.manualState && <p class="small">Actuellement : <StatePill state={m.manualState} /> — « {m.manualNote} » ({formatDayFr(m.manualDate?.slice(0, 10))})</p>}
        <div class="row">
          <label class="field">État
            <select value={manualState} onChange={(e) => setMS(e.currentTarget.value)}>
              <option value="">— Calcul automatique —</option>
              {Object.values(STATES).filter((s) => s.code !== 'NOT_ASSESSED').map((s) => <option key={s.code} value={s.code}>{s.label}</option>)}
            </select>
          </label>
          <label class="field" style={{ flex: 1, minWidth: '220px' }}>Justification
            <input value={note} onInput={(e) => setNote(e.currentTarget.value)} required={Boolean(manualState)} placeholder="Ex. : dictée du 3/12 réussie sans erreur" />
          </label>
        </div>
        <div class="row"><Button type="submit" variant="primary" size="small">Enregistrer</Button>{msg && <span role="status" class="small">{msg}</span>}</div>
      </form>

      <div class="card stack">
        <h3>Priorité dans les missions</h3>
        <div class="row">
          {Object.entries(PRIORITIES).map(([k, v]) => (
            <Button key={k} size="small" variant={(profile.priorities?.[skill.id] ?? 'normal') === k ? 'primary' : 'default'}
              onClick={async () => { await setPriority(profile, skill.id, k); reloadProfile(); }}>{v}</Button>
          ))}
        </div>
        {isInteractive(skill) && (
          <Button size="small" onClick={async () => {
            await createAssignment({ profileId: profile.id, title: skill.childTitle, skillIds: [skill.id], count: 8, difficulty: 'auto', mode: 'training' });
            setMsg('Séance créée : elle apparaît sur l\'accueil de l\'enfant.');
          }}>Préparer une séance de 8 questions sur cette compétence</Button>
        )}
      </div>

      {offline.length > 0 && (
        <div class="card stack">
          <h3>Observations hors écran</h3>
          <ul style={{ margin: 0, paddingLeft: '20px' }}>
            {offline.map((o) => <li key={o.id}>{formatDayFr(o.date)} — {o.activity} : {o.result}{o.note ? ` (${o.note})` : ''}</li>)}
          </ul>
        </div>
      )}

      <div class="card stack">
        <h3>Historique des tentatives</h3>
        {attempts.length === 0 ? <p class="muted">Aucune tentative pour l'instant.</p> : (
          <div class="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Question</th><th>Résultat</th><th>Niveau</th></tr></thead>
              <tbody>
                {attempts.slice(-15).reverse().map((a) => (
                  <tr key={a.id}>
                    <td>{formatDayFr(a.day)}</td>
                    <td>{a.prompt}</td>
                    <td>{a.firstTry ? '✓ 1er essai' : a.correct ? '✓ après correction' : '✗'}{a.hintUsed ? ' · indice' : ''}{a.isReview ? ' · révision' : ''}</td>
                    <td>{a.difficulty}</td>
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
