import { useEffect, useState } from 'preact/hooks';
import { Download, Upload } from 'lucide-preact';
import { useProfile } from '../../app/context.js';
import { db } from '../../database/db.js';
import { updateProfile, hashPin, deleteProfileData } from '../../database/repositories.js';
import { exportBackup, importBackup, validateBackup, markBackupDone, lastBackupDate, masteryToCsv, downloadFile, requestPersistence } from '../../features/backup/backup.js';
import { CURRICULUM } from '../../features/curriculum/curriculum.js';
import { guessPeriod, toDay, diffDays, formatDayFr } from '../../utils/dates.js';
import { AVATARS } from '../child/Onboarding.jsx';
import { Button } from '../../components/ui/index.jsx';

export function Settings({ onProfileChange }) {
  const profile = useProfile();
  const [msg, setMsg] = useState('');
  const [pin, setPin] = useState('');
  const [lastBackup, setLastBackup] = useState(undefined);
  const [persist, setPersist] = useState(null);
  const [pending, setPending] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState('');

  useEffect(() => {
    lastBackupDate().then(setLastBackup);
    navigator.storage?.persisted?.().then((p) => setPersist({ supported: true, persisted: p })) ?? setPersist({ supported: false });
  }, []);

  const save = async (changes, message = 'Réglage enregistré.') => {
    await updateProfile(profile.id, changes);
    onProfileChange();
    setMsg(message);
  };

  const doExport = async () => {
    const data = await exportBackup();
    downloadFile(`sauvegarde-mon-petit-explorateur-${toDay()}.json`, JSON.stringify(data, null, 1), 'application/json');
    await markBackupDone();
    setLastBackup(new Date().toISOString());
    setMsg('Sauvegarde téléchargée. Rangez-la en lieu sûr (cloud personnel, clé USB…).');
  };

  const onFile = async (e) => {
    const file = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const errors = validateBackup(data);
      if (errors.length) setMsg(`Fichier refusé : ${errors.slice(0, 3).join(' ')}`);
      else setPending({ data, name: file.name });
    } catch {
      setMsg('Fichier illisible : ce n\'est pas un JSON valide.');
    }
  };

  const confirmImport = async () => {
    try {
      await importBackup(pending.data);
      setPending(null);
      setMsg('Restauration terminée.');
      onProfileChange();
    } catch (err) {
      setMsg(`Échec de la restauration, aucune donnée modifiée. ${err.message}`);
    }
  };

  const daysSinceBackup = lastBackup ? diffDays(lastBackup.slice(0, 10), toDay()) : null;

  return (
    <>
      <h1>Réglages et sauvegarde</h1>
      {msg && <p class="notice" role="status">{msg}</p>}

      <section class="card stack">
        <h2>Profil</h2>
        <div class="row">
          <label class="field">Prénom ou pseudonyme
            <input defaultValue={profile.name} maxLength={20} onChange={(e) => e.currentTarget.value.trim() && save({ name: e.currentTarget.value.trim() })} />
          </label>
          <label class="field">Avatar
            <select value={profile.avatar} onChange={(e) => save({ avatar: e.currentTarget.value })}>
              {AVATARS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
          <label class="field">Classe
            <select value={profile.grade} disabled><option>CE1</option></select>
          </label>
        </div>
      </section>

      <section class="card stack">
        <h2>Apprentissage</h2>
        <div class="row">
          <label class="field">Période scolaire
            <select value={profile.period} onChange={(e) => save({ period: Number(e.currentTarget.value), periodAuto: false })}>
              {[1, 2, 3, 4, 5].map((p) => <option key={p} value={p}>Période {p}</option>)}
            </select>
          </label>
          <label class="field">Durée de la mission
            <select value={profile.durationMin} onChange={(e) => save({ durationMin: Number(e.currentTarget.value) })}>
              {[5, 10, 15, 20].map((d) => <option key={d} value={d}>{d} minutes</option>)}
            </select>
          </label>
          <label class="field">Effets sonores
            <select value={profile.sound === false ? 'off' : 'on'} onChange={(e) => save({ sound: e.currentTarget.value === 'on' })}>
              <option value="on">Activés (sons et vibrations)</option>
              <option value="off">Coupés</option>
            </select>
          </label>
          <label class="field">Animations de fête
            <select value={profile.effects === false ? 'off' : 'on'} onChange={(e) => save({ effects: e.currentTarget.value === 'on' })}>
              <option value="on">Activées (confettis, arc-en-ciel)</option>
              <option value="off">Désactivées</option>
            </select>
          </label>
          <label class="field">Lecture des consignes
            <select value={profile.tts ? 'on' : 'off'} onChange={(e) => save({ tts: e.currentTarget.value === 'on' })}>
              <option value="on">Activée (voix de l'appareil)</option>
              <option value="off">Désactivée</option>
            </select>
          </label>
        </div>
        <p class="small muted">Les animations sont aussi coupées automatiquement si le téléphone est réglé sur « réduire les animations ».</p>
        <p class="small muted">D'après la date, nous serions en période {guessPeriod()} (les dates de vacances varient selon la zone).</p>
      </section>

      <section class="card stack">
        <h2>Code PIN parent</h2>
        <p class="small muted">Sépare l'espace parent de l'espace enfant. Ce n'est pas une protection cryptographique forte.</p>
        <div class="row">
          <label class="field">Nouveau code (4 à 6 chiffres)
            <input type="password" inputMode="numeric" pattern="\d{4,6}" value={pin} onInput={(e) => setPin(e.currentTarget.value.replace(/\D/g, '').slice(0, 6))} />
          </label>
          <Button size="small" variant="primary" disabled={pin.length < 4} onClick={async () => { await save({ pinHash: await hashPin(pin) }, 'Code PIN enregistré.'); setPin(''); }}>Enregistrer</Button>
          {profile.pinHash && <Button size="small" onClick={() => save({ pinHash: null }, 'Code PIN retiré.')}>Retirer le code</Button>}
        </div>
      </section>

      <section class="card stack">
        <h2>Sauvegarde et restauration</h2>
        <p class="notice">
          Les données sont stockées uniquement dans ce navigateur. Elles peuvent être effacées (nettoyage du navigateur, manque d'espace,
          désinstallation). Installer l'application ne remplace pas une sauvegarde : exportez régulièrement le fichier de sauvegarde.
        </p>
        <p>
          Dernière sauvegarde : <b>{lastBackup ? formatDayFr(lastBackup.slice(0, 10)) : 'jamais'}</b>
          {(daysSinceBackup == null || daysSinceBackup > 14) && <span class="pill pill--warn" style={{ marginLeft: '8px' }}>pensez à sauvegarder</span>}
        </p>
        <div class="row">
          <Button size="small" variant="primary" onClick={doExport}><Download size={18} /> Exporter la sauvegarde (JSON)</Button>
          <label class="btn btn--small" style={{ cursor: 'pointer' }}>
            <Upload size={18} /> Restaurer une sauvegarde
            <input type="file" accept="application/json,.json" class="sr-only" onChange={onFile} />
          </label>
          <Button size="small" onClick={async () => downloadFile(`competences-${toDay()}.csv`, masteryToCsv(await db.mastery.where('profileId').equals(profile.id).toArray()), 'text/csv;charset=utf-8')}>
            <Download size={18} /> Export CSV des compétences
          </Button>
        </div>
        {pending && (
          <div class="card card--soft stack" role="alertdialog" aria-label="Confirmer la restauration">
            <p><b>Remplacer toutes les données actuelles</b> par le contenu de « {pending.name} » (sauvegarde du {formatDayFr(pending.data.exportedAt?.slice(0, 10))}) ?</p>
            <div class="row">
              <Button size="small" variant="primary" onClick={confirmImport}>Oui, restaurer</Button>
              <Button size="small" onClick={() => setPending(null)}>Annuler</Button>
            </div>
          </div>
        )}
        <p class="small">
          Stockage persistant : {persist?.supported === false ? 'non pris en charge par ce navigateur' : persist?.persisted ? 'accordé' : 'non accordé'}{' '}
          {persist?.supported !== false && !persist?.persisted && (
            <button type="button" class="link-btn" onClick={async () => setPersist(await requestPersistence())}>Demander</button>
          )}
        </p>
      </section>

      <section class="card stack">
        <h2>Supprimer les données</h2>
        <p class="small">Efface définitivement le profil de {profile.name} et tout son historique sur cet appareil. Exportez d'abord une sauvegarde.</p>
        <div class="row">
          <label class="field">Tapez SUPPRIMER pour confirmer
            <input value={confirmDelete} onInput={(e) => setConfirmDelete(e.currentTarget.value)} />
          </label>
          <Button size="small" variant="danger" disabled={confirmDelete !== 'SUPPRIMER'} onClick={async () => { await deleteProfileData(profile.id); window.location.hash = '/'; window.location.reload(); }}>
            Supprimer
          </Button>
        </div>
      </section>

      <section class="card stack small">
        <h2>À propos</h2>
        <p>Mon Petit Explorateur v{__APP_VERSION__} · référentiel {CURRICULUM.grade} {CURRICULUM.curriculumVersion} ({CURRICULUM.status === 'draft' ? 'brouillon, références à vérifier' : 'validé'}).</p>
        <p class="muted">Aucune donnée n'est envoyée sur Internet : pas de compte, pas de statistiques, pas de publicité.</p>
        <ul style={{ margin: 0, paddingLeft: '20px' }}>
          {CURRICULUM.sources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}
        </ul>
      </section>
    </>
  );
}
