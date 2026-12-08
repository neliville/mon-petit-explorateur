# Validation pédagogique

Tant que cette validation n'est pas faite, l'application n'affirme aucune couverture officielle du programme. Les états de maîtrise restent un repère interne.

## Statuts

- `to_verify` : rédigé, non relu (statut de tout le référentiel et du corpus en v0.1).
- `validated` : relu par un adulte, référence vérifiée dans le texte officiel (page renseignée).

## Liste de contrôle pour une compétence (`src/data/curriculum/2026-2027/ce1/*.json`)

- [ ] L'attendu figure bien dans le programme **CE1** (pas seulement en fin de cycle 2).
- [ ] L'intitulé reformulé reste fidèle au texte officiel.
- [ ] La page du document officiel est renseignée dans `source.page`.
- [ ] Les périodes recommandées respectent les repères annuels de progression.
- [ ] Les prérequis sont cohérents.
- [ ] Le générateur associé ne dépasse pas l'attendu (taille des nombres, notions).
- [ ] `source.validationStatus` passe à `validated`.

## Liste de contrôle pour le corpus (`src/data/corpus/french.json`)

- [ ] Orthographe, accents et ponctuation de chaque phrase.
- [ ] Une seule bonne réponse possible, sans ambiguïté (ex. « tante » et « tente » exclus).
- [ ] Vocabulaire adapté à 7 ans et sans stéréotype.
- [ ] Sujets et verbes : les index correspondent bien aux mots (vérifié automatiquement par `tests/unit/corpus.test.js`).

## Procédure

1. Ouvrir la fiche dans l'espace parent : la référence et le lien vers la source sont affichés.
2. Corriger le JSON, puis lancer `npm test` (les tests vérifient la cohérence du corpus et des générateurs).
3. Committer avec un message du type `pédagogie: valide CE1-MA-CAL-003`.
