# Architecture

PWA statique, local-first : aucun serveur applicatif, aucune donnée transmise.

```
src/
├── app/            App, routage par hash, contexte profil, bannière de mise à jour PWA
├── components/     ui/ (boutons, mascotte, pastilles…) · exercises/ (moteur d'affichage + visuels SVG)
├── data/           curriculum/<année>/<classe>/*.json · corpus/french.json
├── database/       db.js (schéma Dexie versionné) · repositories.js (toutes les écritures)
├── engines/        exercise · mastery · revision · mission · reward (fonctions pures, testées)
├── features/       curriculum (chargement) · missions (déroulé de séance) · progress (indicateurs) · backup
├── generators/     mathematics.js (procédural) · french.js (corpus) · index.js (registre)
├── hooks/          useLive (liveQuery Dexie) · useProfileData
├── pages/          child/ · parent/ (chargé à la demande)
└── services/       speech (Web Speech API, voix locales)
```

## Modèle d'exercice

```js
{
  id, skillId, difficulty, seed, key,          // key : détecte les répétitions
  type: 'choice' | 'number' | 'tokens' | 'order',
  instruction, prompt?, text?, visual?,        // visual.kind : clock | fraction | column | money | shape
  options?: [{ id, label }], tokens?: [string], items?: [{ id, label }], unit?,
  answer: { optionId } | { value } | { tokenIndexes } | { order },
  hint, explanation, speak?
}
```

La correction compare des identifiants ou des index, jamais du texte approximatif. Un exercice est entièrement reconstruit à partir de `(skillId, difficulty, seed)`. Le brouillon de séance ne stocke donc que ces trois valeurs, ce qui rend la reprise fiable.

## Données (IndexedDB, version 1)

`profiles`, `settings`, `attempts`, `sessions`, `sessionDrafts`, `mastery`, `reviews`, `assignments`, `manualAssessments`, `backupHistory` (+ `curriculumVersions`, `achievements` réservées). Toutes les tables métier portent un `profileId`.

**Migrations :** ne jamais modifier `db.version(1)`. Ajouter `db.version(2).stores({...}).upgrade(...)` et incrémenter `DB_VERSION`.

## Déroulé d'une séance

`launchSession` crée la séance et son brouillon. À chaque réponse : `recordAttempt` (tentative + recalcul de maîtrise dans une transaction), puis `prepareNext` (difficulté adaptée, nouvel exercice) et `saveDraft`. En fin de séance, `finishSession` met à jour les révisions (J+1 → J+30) et supprime le brouillon.

## Ajouter une compétence

1. Ajouter l'entrée JSON dans le référentiel (identifiant stable, source, périodes).
2. Si elle est interactive : écrire un générateur `(rng, difficulty) => exercice` et l'enregistrer dans `generators/index.js`.
3. `npm test` vérifie automatiquement 750 variantes du générateur.

## Ajouter une classe (CE2)

Créer `src/data/curriculum/2027-2028/ce2/`, puis faire charger le référentiel par `grade` et par `curriculumVersion` dans `features/curriculum/curriculum.js`. Les profils portent déjà `grade` et `curriculumVersion`.
