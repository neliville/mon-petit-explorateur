# Analyse de faisabilité et arbitrages — v0.1 (8 décembre 2026)

Ce document éprouve le PRD (docs/PRD.md) pour un **développement rapide** et consigne les décisions prises pour la première itération. En cas d'écart, il prime sur le PRD.

## 1. Verdict

**Faisable rapidement, à condition de réduire fortement le périmètre du MVP.** La pile technique (Preact, Vite, Dexie, PWA, GitHub Pages) est adaptée et sans coût. Le point le plus lent n'est pas le code : c'est le **référentiel pédagogique**, dont la vérification ligne par ligne demande un humain.

La version 0.1 livrée dans ce dépôt est une application **utilisable dès maintenant** en français et en mathématiques. Le référentiel et le corpus sont en statut « à vérifier ».

## 2. Corrections factuelles (vérifiées le 8/12/2026)

| Sujet | PRD | Réalité vérifiée | Conséquence |
|---|---|---|---|
| Texte de référence FR/maths | « BO n°41 du 31 octobre 2024 » | Arrêté du **22-10-2024** (JO du 25-10-2024), publié au BO n°41, en application à la **rentrée 2025** pour CP, CE1 et CE2 en même temps | La précaution « ne pas appliquer au CE1 un programme du CP » est sans objet pour le français et les maths |
| Autres disciplines au CE1 en 2026-2027 | « programmes encore applicables » sans précision | Nouveaux programmes de sciences et technologie (BO n°24 du 11-06-2026), d'histoire-géographie et d'EPS (BO n°22 du 28-05-2026), et de langues vivantes : **CP seulement en 2026-2027**. Le CE1 reste sur « Questionner le monde » (BO n°31 du 30-07-2020) | Référentiel « autres matières » basé sur 2020, en évaluation parentale |
| Passage en CE2 (2027-2028) | « ajouter le CE2 sans redévelopper » | Le CE2 basculera sur les **nouveaux programmes** de sciences et technologie et d'histoire-géographie, et « Questionner le monde » disparaît de la grille horaire | L'extension CE2 nécessitera un nouveau référentiel. L'architecture versionnée le permet |
| Repères CE1 maths | non détaillés | Centaines dès P1 et nombres jusqu'à 1 000 au plus tard en P2. Doubles et moitiés au plus tard en P2. Tables ×2, puis ×3, ×4, ×5 au plus tard en P3. Fractions introduites dès le CE1. Soustraction posée au plus tard en P3 | Périodes recommandées du référentiel alignées sur ces repères |
| Liens du PRD | paramètres `utm_source=chatgpt.com` | — | Nettoyés |

Sources : BO n°41 du 31-10-2024 ; Éduscol « Enseigner au cycle 2 » ; repères annuels de progression CE1 ; BO n°22 et n°24 de 2026 (voir `src/data/curriculum/2026-2027/ce1/sources.json`).

**Calendrier :** nous sommes en décembre, en période 2. Un tiers de l'année est passé. Viser un usage réel dès la rentrée de janvier (P3) est plus utile qu'un MVP complet en fin d'année.

## 3. Incohérences internes du PRD et arbitrages

| # | Problème | Arbitrage retenu |
|---|---|---|
| 1 | Seuils « 80-89 acquise / 90-100 consolidée si conditions remplies », alors que « consolidée » exige aussi une révision réussie | Consolidée = indice ≥ 90 **et** une séance de révision réussie à ≥ 80 % au 1er essai, sans indice. Sinon : acquise |
| 2 | « Régularité des réussites (20 %) » non définie | Part des 5 dernières séances avec au moins 70 % de réussite au 1er essai |
| 3 | « Données insuffisantes » non chiffré | Moins de 3 questions = non évaluée |
| 4 | « Taux de révision » (révisions faites / planifiées) sans historique prévu dans le modèle | Remplacé en v0.1 par « révisions en attente ». Historique à ajouter |
| 5 | 24 écrans en P0 et 4 phases dans le MVP : incompatible avec « rapide » | MVP recentré (section 4) |
| 6 | « 150 questions éditoriales vérifiées » : vérifiées par qui ? | Corpus marqué `to_verify` + liste de contrôle (PEDAGOGICAL-VALIDATION.md). La validation est humaine |
| 7 | Évaluation diagnostique proposée à l'accueil mais classée P1 | Reportée. La première mission sert de découverte (niveau 1, sans enjeu) |
| 8 | Synthèse vocale « voix locales uniquement » | Seules les voix françaises `localService` sont utilisées. Sans voix locale, le bouton est masqué |
| 9 | Dictée audio | v0.2 : dictée interactive (voix locale + phrase de contexte, une case par lettre, clavier avec accents, correction lettre par lettre). Sans voix française, le mot s'affiche 4 s puis se cache (copie différée). Mots de la semaine saisis par le parent |
| 10 | Écriture cursive, lecture à voix haute, oral | Non évaluables automatiquement de façon fiable : **évaluation parentale** |
| 11 | Glisser-déposer + alternative tactile | Tout est en sélection tactile (rangements compris) : une seule interaction à maintenir |
| 12 | « Isolation » GitHub Pages | Toutes les apps Pages d'un compte partagent l'origine `neliville.github.io`, donc le même stockage navigateur. Ne pas héberger d'autre application non maîtrisée sur ce compte, ou passer à un sous-domaine dédié |
| 13 | Hébergement gratuit | GitHub Pages gratuit impose un dépôt **public**. Le code ne contient aucune donnée personnelle. À valider par toi |

## 4. Périmètre livré en v0.1

| Domaine | Statut |
|---|---|
| Socle : Preact + Vite, routage par hash, IndexedDB (Dexie, migrations versionnées), PWA installable, mode hors connexion, mise à jour non intrusive | ✅ |
| Référentiel CE1 2026-2027 : 52 compétences (20 FR, 21 maths, 11 autres disciplines), sources, périodes, prérequis | ✅ brouillon « à vérifier » |
| Générateurs : 36 générateurs (21 maths procéduraux, 15 français sur corpus relu), 3 niveaux, graine déterministe, anti-répétition | ✅ |
| Corpus français : 224 questions éditoriales (phrases, textes, sons, accords, vocabulaire), plus 8 catégories et 58 mots pour les générateurs « intrus » et « ordre alphabétique » | ✅ « à vérifier » |
| Types d'exercices : choix, saisie numérique (pavé virtuel), sélection de mots, rangement ; visuels horloge, fractions, opération posée, monnaie, figures | ✅ |
| Correction : retour immédiat, 2 essais, indice, solution expliquée, messages bienveillants | ✅ |
| Moteurs : maîtrise (60/20/20), répétition espacée (J+1 à J+30), mission du jour, difficulté adaptative | ✅ testés |
| Espace enfant : accueil, mission en 1 tap, reprise de séance, mondes, mini-leçons, révisions, trésors (étoiles, badges, couleurs) | ✅ |
| Espace parent : PIN ou question adulte, tableau de bord (couverture ≠ réussite), matrice filtrable, fiche compétence, validation manuelle argumentée, priorités, créateur de séance, hors écran, bilan imprimable, historique | ✅ |
| Sauvegarde : export/import JSON validé et transactionnel, CSV Excel, stockage persistant, rappel, suppression | ✅ |
| Tests : 73 tests unitaires (dont 250 graines × 3 niveaux par générateur), 1 test de bout en bout (profil → mission → reprise → parent → mode avion) | ✅ |
| CI/CD GitHub Actions → Pages | ✅ |
| Évaluation diagnostique, bilans hebdo automatiques, plusieurs profils, horloge à manipuler, exercices interactifs des autres matières | ⏭️ phase 5 |

Mesures : JavaScript initial ≈ 77 Ko compressés (objectif < 150 Ko). L'espace parent est chargé à la demande. Le précache fait environ 380 Ko. Les scores Lighthouse restent à mesurer sur un vrai téléphone Android.

## 5. Risques restants

1. **Validation pédagogique** : intitulés reformulés et pages des programmes non renseignées. C'est le préalable avant de parler de couverture du programme.
2. **Stockage** : un nettoyage du navigateur efface tout. La sauvegarde régulière est indispensable.
3. **Calibrage** : les seuils et la durée (1,6 question par minute) sont des hypothèses. Ils seront à ajuster après une semaine d'usage réel.
4. **Voix** : la qualité des voix locales varie selon les téléphones.

## 6. Prochaines étapes recommandées

1. Relire le référentiel et le corpus avec la liste de contrôle (PEDAGOGICAL-VALIDATION.md), puis passer les items à `validated`.
2. Tester une semaine avec l'enfant, puis ajuster la durée, la difficulté et les seuils.
3. Phase 5 : diagnostic court, dictée audio (si voix locale), horloge manipulable, bilans hebdomadaires, plusieurs profils.
4. Avant septembre 2027 : référentiel CE2 sur les nouveaux programmes, et archivage de l'année CE1.
