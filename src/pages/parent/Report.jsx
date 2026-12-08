import { useState } from 'preact/hooks';
import { Printer, Download } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { useAttempts, useMastery, useSessions, useManualAssessments, useReviews } from '../../hooks/useProfileData.js';
import { SKILLS, SUBJECT_LABELS, DOMAIN_LABELS, CURRICULUM } from '../../features/curriculum/curriculum.js';
import { computeStats, pct } from '../../features/progress/stats.js';
import { effectiveState } from '../../engines/masteryEngine.js';
import { masteryToCsv, downloadFile } from '../../features/backup/backup.js';
import { toDay, addDays, formatDayFr, formatDuration } from '../../utils/dates.js';
import { Button, StatePill } from '../../components/ui/index.jsx';
import { Kpi } from './Dashboard.jsx';

const WINDOWS = {
  week: { label: 'Semaine (7 jours)', from: (t) => addDays(t, -6) },
  month: { label: 'Mois (30 jours)', from: (t) => addDays(t, -29) },
  year: { label: 'Année scolaire', from: (t) => (t.slice(5) >= '09-01' ? `${t.slice(0, 4)}-09-01` : `${Number(t.slice(0, 4)) - 1}-09-01`) },
};

export function Report() {
  const profile = useProfile();
  const mastery = useMastery(profile.id);
  const attempts = useAttempts(profile.id);
  const sessions = useSessions(profile.id);
  const manual = useManualAssessments(profile.id);
  const reviews = useReviews(profile.id);
  const [win, setWin] = useState('week');
  const [subject, setSubject] = useState('');
  if (!mastery || !attempts || !sessions || !manual || !reviews) return <p>Chargement…</p>;
  const today = toDay();
  const from = WINDOWS[win].from(today);
  const skills = SKILLS.filter((s) => !subject || s.subject === subject);
  const st = computeStats({ skills, mastery, attempts: attempts.filter((a) => !subject || skills.some((s) => s.id === a.skillId)), sessions, manual, reviews, today, from });

  return (
    <>
      <div class="row row--between">
        <h1>Bilan pédagogique</h1>
        <div class="row no-print">
          <Button size="small" onClick={() => window.print()}><Printer size={18} /> Imprimer</Button>
          <Button size="small" onClick={() => downloadFile(`competences-${profile.name}-${today}.csv`, masteryToCsv(Object.values(mastery)), 'text/csv;charset=utf-8')}>
            <Download size={18} /> Export CSV
          </Button>
        </div>
      </div>
      <div class="filters no-print">
        <label class="field">Période d'analyse
          <select value={win} onChange={(e) => setWin(e.currentTarget.value)}>
            {Object.entries(WINDOWS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
        <label class="field">Matière
          <select value={subject} onChange={(e) => setSubject(e.currentTarget.value)}>
            <option value="">Toutes</option>
            {Object.entries(SUBJECT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>
      <p><b>{profile.name}</b> · {profile.grade} · du {formatDayFr(from)} au {formatDayFr(today)}{subject ? ` · ${SUBJECT_LABELS[subject]}` : ''}</p>
      <div class="kpis">
        <Kpi label="Questions traitées" value={st.questions} />
        <Kpi label="Réussite (finale)" value={pct(st.successRate)} />
        <Kpi label="Réussite autonome" value={pct(st.autonomousRate)} help="1er essai, sans indice" />
        <Kpi label="Séances" value={st.sessionsDone} help={`Temps actif : ${formatDuration(st.activeMs)}`} />
        <Kpi label="Couverture (à ce jour)" value={pct(st.coverage)} />
        <Kpi label="Acquises (à ce jour)" value={`${st.acquired}/${st.total}`} />
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Compétence</th><th>Domaine</th><th>État à ce jour</th><th>Indice</th></tr></thead>
          <tbody>
            {skills.map((s) => (
              <tr key={s.id}>
                <td>{s.title}</td>
                <td>{SUBJECT_LABELS[s.subject]} — {DOMAIN_LABELS[s.domain]}</td>
                <td><StatePill state={effectiveState(mastery[s.id])} />{mastery[s.id]?.manualState ? ' (parent)' : ''}</td>
                <td>{mastery[s.id]?.score != null ? `${mastery[s.id].score} %` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p class="small muted">
        États calculés par l'application (repère interne, non officiel). Référentiel {CURRICULUM.curriculumVersion} — {CURRICULUM.statusNote}
      </p>
    </>
  );
}
