# PRD — Mon Petit Explorateur (version 1.0 d’origine)

> Document source conservé tel que fourni. Les corrections et arbitrages sont dans [ANALYSE-FAISABILITE.md](ANALYSE-FAISABILITE.md), qui prime en cas d’écart.

MON PETIT EXPLORATEUR

Version : 1.0
Type : Application éducative PWA — Local First
Niveau initial : CE1
Année scolaire : 2026-2027
Marché : France
Langue : Français
Hébergement : GitHub Pages

---

1. Mission confiée à l'agent de développement

Agis comme une équipe pluridisciplinaire composée des profils suivants :

- Product Manager spécialisé EdTech.
- Expert en pédagogie de l'école primaire française.
- UX/UI Designer spécialisé dans les interfaces pour enfants.
- Game Designer spécialisé dans les jeux éducatifs.
- Architecte logiciel.
- Développeur frontend senior spécialisé JavaScript, Preact et PWA.
- Expert en accessibilité numérique.
- Ingénieur QA.

Ta mission consiste à concevoir et développer une application pédagogique moderne, légère, performante, installable sur Android et entièrement fonctionnelle hors connexion après son initialisation.

L'application doit permettre à un enfant de développer ses compétences scolaires conformément au programme officiel français, tout en permettant à ses parents de suivre précisément ses apprentissages.

Il ne faut pas produire uniquement une démonstration graphique ou une succession d'écrans statiques. Toutes les fonctionnalités livrées doivent être réellement opérationnelles, testées et persistantes.

2. Objectifs produit

2.1. Objectifs pour l'enfant

- Apprendre en s'amusant.
- Comprendre les notions scolaires.
- S'entraîner de manière autonome.
- Développer sa confiance.
- Progresser à son rythme.
- Réviser les notions difficiles.
- Visualiser ses réussites.
- Développer des habitudes d'apprentissage.
- Pouvoir utiliser l'application avec une aide parentale minimale.

2.2. Objectifs pour le parent

- Connaître les compétences attendues en CE1.
- Identifier les compétences acquises.
- Identifier les compétences nécessitant un accompagnement.
- Mesurer la progression dans le temps.
- Générer des exercices personnalisés.
- Créer des séances de révision.
- Suivre les cinq périodes scolaires.
- Effectuer des évaluations ponctuelles.
- Préparer le passage dans la classe supérieure.

2.3. Principes fondamentaux

L'application doit être :

- Offline First.
- Mobile First.
- Local First.
- Sans publicité.
- Sans abonnement.
- Sans compte en ligne.
- Sans collecte de données personnelles à distance.
- Sans mécanisme de gamification addictif.
- Accessible et utilisable par un enfant de 7 ans.
- Extensible aux autres niveaux scolaires.

3. Référentiel pédagogique officiel

3.1. Sources de référence

Construire le référentiel à partir des documents officiels suivants :

- Bulletin officiel n° 41 du 31 octobre 2024.
- Annexe 3 : Programme de français du cycle 2.
- Annexe 4 : Programme de mathématiques du cycle 2.
- Éduscol : Programmes du cycle 2 applicables à la rentrée 2026-2027.
- Livrets d'accompagnement du français et des mathématiques en CE1.
- Programme d'enseignement moral et civique applicable au CE1.
- Programme d'éducation à la vie affective et relationnelle applicable au CE1.
- Programmes des autres disciplines effectivement en vigueur pour le CE1 en 2026-2027.
- Ressources officielles relatives aux évaluations nationales CE1.

Ne pas confondre les attendus de fin de cycle 2 avec les attendus propres au CE1.

Ne pas appliquer prématurément au CE1 un programme uniquement entré en vigueur pour le CP.

Chaque compétence doit posséder une référence pédagogique vérifiable.

La constitution exhaustive du référentiel officiel est un préalable à la validation pédagogique de l'application.

3.2. Structure hiérarchique

Organiser le référentiel selon le modèle :

Niveau scolaire → Matière → Domaine → Sous-domaine → Compétence → Objectif pédagogique → Activité.

Chaque compétence doit intégrer :

- Un identifiant stable.
- Un intitulé.
- Une description pédagogique.
- Une description adaptée à l'enfant.
- La matière.
- Le domaine.
- Les prérequis.
- La période scolaire recommandée.
- La source officielle.
- Les modalités d'évaluation.
- Les critères de réussite.
- Les exercices associés.
- Les niveaux de difficulté.

Les périodes non imposées officiellement doivent être identifiées comme des recommandations et rester modifiables par le parent.

4. Périmètre pédagogique

4.1. Français

Lecture et compréhension

- Correspondances graphèmes-phonèmes.
- Sons simples et complexes.
- Lecture de mots.
- Lecture de phrases.
- Lecture de textes.
- Fluidité de lecture.
- Compréhension explicite.
- Compréhension des informations implicites simples.
- Identification des personnages.
- Chronologie des événements.
- Lecture à voix haute.

Orthographe

- Sons on, om, ou, an, en, in, im, oi, eau.
- Valeurs des lettres.
- Lettres muettes.
- Mots fréquents.
- Mots invariables.
- Accords en genre et en nombre.
- Accords grammaticaux.
- Dictées de syllabes, de mots et de phrases.

Grammaire

- La phrase.
- La ponctuation.
- Le sujet.
- Le verbe.
- Le nom commun.
- Le nom propre.
- Le déterminant.
- Le groupe nominal.
- L'adjectif.
- Les pronoms personnels sujets.
- Le genre et le nombre.
- L'accord sujet-verbe.
- Les types et formes de phrases.

Conjugaison

- Identification du verbe.
- Infinitif.
- Radical et terminaison.
- Repérage dans le temps.
- Conjugaison des verbes et des temps explicitement attendus au CE1 selon le programme officiel.

Vocabulaire

- Synonymes.
- Contraires.
- Familles de mots.
- Catégorisation.
- Ordre alphabétique.
- Enrichissement lexical.

Écriture et expression orale

- Copie.
- Écriture cursive.
- Production de phrases.
- Description d'images.
- Production de textes courts.
- Expression orale.
- Reformulation.
- Récit.

4.2. Mathématiques

Nombres et numération

- Nombres jusqu'à 1 000.
- Lecture et écriture des nombres.
- Unités, dizaines et centaines.
- Décomposition.
- Comparaison.
- Encadrement.
- Rangement.
- Droite graduée.
- Suites numériques.

Calcul

- Calcul mental.
- Additions.
- Soustractions.
- Opérations posées.
- Calculs avec retenues.
- Multiplication.
- Tables de multiplication attendues au CE1.
- Doubles et moitiés.
- Compléments.
- Calculs à trous.

Fractions

- Partages en parts égales.
- Demi.
- Tiers.
- Quart.
- Représentation des fractions.
- Fractions d'un tout.
- Progression conforme aux attendus officiels.

Résolution de problèmes

- Problèmes additifs.
- Problèmes soustractifs.
- Problèmes multiplicatifs.
- Comparaisons.
- Partages et groupements.
- Problèmes à plusieurs étapes adaptés au niveau.

Grandeurs et mesures

- Longueurs.
- Masses.
- Monnaie.
- Heure.
- Durées.
- Mesures et conversions attendues au CE1.

Espace et géométrie

- Figures planes.
- Solides.
- Segments.
- Alignement.
- Angle droit.
- Symétrie.
- Quadrillages.
- Déplacements et repérage.

Organisation et gestion de données

- Lecture de tableaux.
- Classement de données.
- Représentations graphiques simples.
- Interprétation d'informations.

Ces listes constituent une cartographie de conception. Les intitulés définitifs, le niveau de difficulté et les objectifs doivent être vérifiés individuellement dans le référentiel officiel.

4.3. Autres matières

Prévoir également les domaines suivants :

- Questionner le monde.
- Le vivant.
- La matière.
- Les objets techniques.
- L'espace.
- Le temps.
- Anglais ou autre langue vivante.
- Enseignement moral et civique.
- Éducation à la vie affective et relationnelle.
- Arts plastiques.
- Éducation musicale.
- Éducation physique et sportive.

Les compétences nécessitant une activité physique, une manipulation réelle, une production orale ou une observation doivent pouvoir être évaluées manuellement par un parent.

5. Concept ludique et univers graphique

Transformer les matières en mondes à explorer.

Monde| Matière| Univers
Forêt des mots| Français| Forêt enchantée
Île des nombres| Mathématiques| Îles et trésors
Planète des découvertes| Questionner le monde| Nature et espace
Village des langues| Langues vivantes| Voyage
Royaume du vivre ensemble| EMC| Coopération
Atelier des artistes| Arts| Couleurs et création
Parc des champions| EPS| Jeux et mouvement

L'enfant possède un avatar et une mascotte qui l'accompagne dans ses apprentissages.

Les mondes sont accessibles sans obligation de terminer toutes les activités précédentes.

La progression débloque uniquement des récompenses cosmétiques.

6. Architecture fonctionnelle

6.1. Module d'accueil

Lors de la première utilisation :

1. Présenter brièvement l'application.
2. Créer un profil enfant avec un prénom ou un pseudonyme.
3. Choisir un avatar.
4. Sélectionner la classe.
5. Sélectionner la période scolaire actuelle.
6. Définir la durée quotidienne souhaitée.
7. Proposer une évaluation diagnostique facultative.
8. Présenter l'espace enfant.
9. Proposer l'installation de la PWA.

L'inscription ne doit nécessiter ni email, ni nom de famille, ni date de naissance exacte.

6.2. Espace enfant

Créer une navigation principale comportant quatre entrées maximum :

- Accueil.
- Explorer.
- Réviser.
- Mes trésors.

L'espace parent doit être accessible séparément.

Écran d'accueil

Afficher :

- Un message de bienvenue.
- L'avatar de l'enfant.
- La mascotte.
- La mission du jour.
- Un bouton principal « C'est parti ! ».
- Les mondes pédagogiques.
- Une indication simple des progrès récents.
- La dernière activité interrompue, si applicable.

Mission du jour

Générer une mission adaptée contenant généralement :

- Une compétence à découvrir ou à consolider.
- Une compétence précédemment travaillée.
- Une compétence nécessitant une révision.
- Un petit défi de fin de séance.

Durée configurable entre 5 et 20 minutes.

Durée proposée par défaut : 10 minutes.

6.3. Module de mini-leçons

Chaque compétence doit pouvoir être associée à une mini-leçon comprenant :

- Une explication courte.
- Un exemple concret.
- Une illustration.
- Une démonstration interactive lorsque cela est pertinent.
- Une activité guidée.
- Des exercices autonomes.

Éviter les longs blocs de texte.

Exemple :

Compétence : reconnaître le sujet.

Explication : le sujet indique de qui ou de quoi on parle.

Phrase : Le petit chat dort.

Question : Qui dort ?

Réponse : Le petit chat.

6.4. Moteur d'exercices

Créer un moteur générique capable de gérer différents types d'activités.

Type| Exemple
Choix unique| Identifier le verbe
Choix multiple| Sélectionner les noms
Texte à compléter| Compléter avec on ou om
Sélection de mots| Toucher le sujet d'une phrase
Association| Associer un mot et son contraire
Classement| Ranger des nombres
Remise en ordre| Reconstituer une phrase
Saisie numérique| Calculer une addition
Opération posée| Compléter les colonnes d'une soustraction
Droite graduée| Positionner un nombre
Fraction visuelle| Sélectionner la moitié d'une figure
Horloge interactive| Indiquer une heure
Monnaie interactive| Constituer une somme
Géométrie| Identifier ou reproduire une figure
Dictée| Écouter et écrire un mot
Compréhension| Lire un texte et répondre
Problème illustré| Résoudre une situation
Activité réelle| Effectuer une mesure avec une règle
Évaluation parentale| Évaluer une lecture à voix haute

Le glisser-déposer doit toujours disposer d'une alternative accessible par sélection tactile.

6.5. Générateur d'exercices

Mettre en place des générateurs procéduraux permettant de produire de nombreuses variantes.

Exemples :

- Additions.
- Soustractions.
- Tables de multiplication.
- Décomposition des nombres.
- Comparaison.
- Suites numériques.
- Monnaie.
- Heures.
- Fractions.
- Compléments.
- Calcul mental.
- Problèmes à structure contrôlée.

Pour le français, utiliser des corpus structurés et validés, avec des modèles de phrases lorsque leur construction grammaticale est fiable.

Ne pas générer aléatoirement des phrases susceptibles de contenir des erreurs grammaticales.

Chaque générateur doit :

- Respecter les contraintes de la compétence.
- Produire une réponse correcte vérifiable.
- Éviter les répétitions immédiates.
- Adapter la difficulté.
- Produire une explication.
- Être testable avec une graine aléatoire déterministe.

6.6. Système de correction

Après chaque réponse :

- Afficher un retour immédiat.
- Valoriser les bonnes réponses.
- Expliquer les erreurs.
- Permettre une nouvelle tentative.
- Proposer un indice si nécessaire.
- Présenter la solution si la difficulté persiste.

Exemples de messages :

- « Bravo, tu as trouvé ! »
- « Bien joué ! »
- « Presque ! Observe encore la phrase. »
- « Tu veux un petit indice ? »
- « Maintenant, essayons ensemble. »

Ne jamais utiliser de message humiliant ou culpabilisant.

7. Moteur pédagogique adaptatif

7.1. États de maîtrise

Chaque compétence dispose d'un état :

État| Code| Signification
Non évaluée| NOT_ASSESSED| Aucune observation suffisante
À renforcer| NEEDS_PRACTICE| Difficultés constatées
En cours d'acquisition| DEVELOPING| Réussite partielle
Acquise| ACQUIRED| Réussite autonome répétée
Consolidée| MASTERED| Réussite durable après révision

Ces états représentent un modèle interne de suivi pédagogique et non une notation officielle de l'Éducation nationale.

7.2. Indicateurs enregistrés

Pour chaque compétence :

- Nombre d'exercices réalisés.
- Nombre de bonnes réponses.
- Réussites au premier essai.
- Nombre d'erreurs.
- Nombre d'indices utilisés.
- Difficulté des exercices.
- Date de dernière activité.
- Nombre de séances distinctes.
- Historique des évaluations.
- Date de prochaine révision.
- Éventuelle validation parentale.

7.3. Règles initiales de maîtrise

Attribuer un indice interne de maîtrise compris entre 0 et 100.

Proposition de pondération :

- Exactitude des réponses : 60 %.
- Autonomie : 20 %.
- Régularité des réussites : 20 %.

Conditions complémentaires :

- Ne pas attribuer une maîtrise définitive après un seul exercice.
- Exiger au minimum six questions significatives et deux séances distinctes pour déclarer automatiquement une compétence acquise.
- Exiger une réussite sans aide lors d'une révision ultérieure pour la déclarer consolidée.
- Distinguer une première réponse correcte d'une réponse corrigée après un indice.
- Ne pas utiliser la vitesse comme critère général de maîtrise.

Seuils initiaux configurables :

Indice| État indicatif
Données insuffisantes| Non évaluée
0 à 49| À renforcer
50 à 79| En cours d'acquisition
80 à 89| Acquise, si conditions remplies
90 à 100| Consolidée, si conditions remplies

Une compétence ne peut pas être déclarée consolidée sur la seule base du score.

7.4. Répétition espacée

Planifier les révisions selon un calendrier initial configurable :

- J+1.
- J+3.
- J+7.
- J+14.
- J+30.

Adapter l'intervalle en fonction des résultats.

Une compétence réussie plusieurs fois doit être progressivement moins sollicitée, sans disparaître définitivement du programme de révision.

7.5. Priorisation des activités

La génération d'une séance doit tenir compte :

- De la période scolaire.
- Des prérequis.
- Des difficultés.
- Des révisions arrivées à échéance.
- Des compétences jamais évaluées.
- De la diversité des matières.
- Du temps disponible.

Permettre au parent de modifier les priorités.

8. Gamification responsable

Mettre en place :

- Des étoiles.
- Des badges.
- Des collections.
- Des accessoires pour l'avatar.
- Des cartes d'exploration.
- Des récompenses visuelles.
- Un carnet des découvertes.

Exemples de badges :

- Explorateur des nombres.
- Détective des mots.
- Champion des additions.
- Maître du sujet.
- Aventurier des fractions.
- Super lecteur.
- Expert des longueurs.
- Persévérance.
- Première découverte.

Récompenser également les efforts et les progrès, pas uniquement les bonnes réponses.

Interdire :

- Les classements publics.
- Les achats intégrés.
- Les récompenses aléatoires payantes.
- La perte punitive de séries quotidiennes.
- Les notifications culpabilisantes.
- Les mécanismes encourageant une utilisation excessive.

Après une mission, proposer une fin de séance claire.

9. Espace parent

L'espace parent doit adopter une interface plus analytique.

Prévoir une protection facultative par code PIN local. Ce code constitue une séparation fonctionnelle entre les espaces et non une protection cryptographique forte.

9.1. Tableau de bord

Afficher :

- Progression globale.
- Couverture du programme.
- Progression par matière.
- Compétences acquises.
- Compétences consolidées.
- Compétences à renforcer.
- Compétences non évaluées.
- Activités réalisées.
- Temps actif d'apprentissage.
- Évolution hebdomadaire.
- Évolution mensuelle.
- Prochaines révisions.

Distinguer impérativement le taux de couverture du programme du taux de réussite aux exercices.

9.2. Matrice de compétences

Créer un tableau filtrable :

Matière| Domaine| Compétence| Période| Maîtrise| Statut| Dernière activité
Français| Grammaire| Identifier le sujet| P2| 82 %| Acquise| Date
Français| Orthographe| Distinguer on et om| P2| 45 %| À renforcer| Date
Maths| Calcul| Addition posée| P2| 93 %| Consolidée| Date

Permettre le filtrage par :

- Matière.
- Domaine.
- Période.
- État de maîtrise.
- Priorité.
- Date.

9.3. Fiche détaillée d'une compétence

Afficher :

- Définition.
- Référence officielle.
- Objectifs pédagogiques.
- Progression.
- Historique des tentatives.
- Erreurs fréquentes.
- Exercices disponibles.
- Prochaine révision.
- Suggestions d'accompagnement.
- Validation manuelle argumentée.

9.4. Créateur de séance

Permettre au parent de sélectionner :

- Une matière.
- Une ou plusieurs compétences.
- Un niveau de difficulté.
- Un nombre de questions.
- Une durée.
- Un mode entraînement ou évaluation.

La séance doit apparaître dans l'espace enfant.

9.5. Bilans pédagogiques

Générer des bilans :

- Hebdomadaires.
- Mensuels.
- Par période scolaire.
- Par matière.
- De fin d'année.

Prévoir l'export CSV compatible Excel et un rapport imprimable via le navigateur.

9.6. Activités réalisées hors écran

Permettre au parent d'enregistrer :

- Une dictée papier.
- Une opération posée sur cahier.
- Une lecture à voix haute.
- Une activité de géométrie.
- Une mesure avec une règle.
- Une activité sportive.
- Une production artistique.
- Un exercice réalisé à l'école.

Ces observations doivent être distinguées des résultats obtenus automatiquement dans l'application.

10. Design system et exigences UX/UI

10.1. Direction artistique

Adopter une interface moderne inspirée des meilleures pratiques des applications éducatives pour enfants :

- Cartes illustrées.
- Composition Bento simplifiée.
- Couleurs douces et contrastées.
- Boutons larges et arrondis.
- Illustrations vectorielles.
- Mascotte expressive.
- Micro-interactions.
- Animations courtes.
- Navigation tactile intuitive.
- Espaces blancs généreux.
- Une action principale clairement identifiable par écran.

Ne pas reproduire directement l'identité visuelle d'une application existante.

10.2. Palette graphique

Usage| Couleur| Hexadécimal
Couleur principale| Violet doux| #6759D1
Mathématiques| Bleu| #3979D9
Français| Corail| #F28B82
Sciences| Vert| #2DAA85
Récompenses| Jaune doré| #FFC857
Univers créatif| Rose| #EE94B6
Arrière-plan| Blanc chaud| #F8F9FD
Texte principal| Bleu nuit| #25324A
Surface| Blanc| #FFFFFF
Succès| Vert foncé| #237A57

Vérifier le contraste des combinaisons réelles de texte et d'arrière-plan.

Ne jamais transmettre une information uniquement à l'aide d'une couleur.

10.3. Typographie

Utiliser une police sans empattement, arrondie et lisible, telle que Nunito, hébergée localement.

Élément| Taille indicative
Grand titre enfant| 28 à 32 px
Titre de carte| 20 à 24 px
Consigne| 20 à 24 px
Texte courant| 18 px minimum dans l'espace enfant
Bouton principal| 20 px
Réponse interactive| 24 à 32 px

10.4. Composants UI

Créer une bibliothèque réutilisable :

- PrimaryButton.
- IconButton.
- WorldCard.
- MissionCard.
- MascotMessage.
- ExerciseCard.
- AnswerOption.
- ProgressPath.
- RewardBadge.
- FeedbackPanel.
- SkillStatus.
- SkillProgress.
- ParentStatCard.
- AccessibleDialog.
- VirtualNumberPad.
- InteractiveClock.
- NumberLine.
- FractionVisualizer.
- ColumnOperation.
- GeometryGrid.

10.5. Interactions adaptées aux enfants

- Zones tactiles principales d'au moins 56 × 56 pixels CSS.
- Espacement suffisant entre les boutons.
- Maximum de quatre choix simultanés lorsque possible.
- Consignes courtes.
- Icônes accompagnées de libellés.
- Pas de survol obligatoire.
- Pas de gestes complexes obligatoires.
- Retour arrière toujours identifiable.
- Mode audio facultatif.
- Prise en compte de prefers-reduced-motion.
- Aucun défilement horizontal involontaire.

11. Écrans à développer

ID| Écran| Priorité
S01| Splash screen| P0
S02| Première configuration| P0
S03| Création du profil| P0
S04| Sélection de l'avatar| P0
S05| Accueil enfant| P0
S06| Mission du jour| P0
S07| Carte des mondes| P0
S08| Domaine pédagogique| P0
S09| Liste des compétences| P0
S10| Mini-leçon| P0
S11| Exercice interactif| P0
S12| Correction| P0
S13| Résultat de séance| P0
S14| Révisions| P0
S15| Récompenses| P1
S16| Personnalisation avatar| P1
S17| Accès espace parent| P0
S18| Tableau de bord parent| P0
S19| Référentiel pédagogique| P0
S20| Détail compétence| P0
S21| Historique| P0
S22| Créateur de séance| P0
S23| Évaluation diagnostique| P1
S24| Bilans pédagogiques| P1
S25| Paramètres| P0
S26| Sauvegarde et restauration| P0
S27| Installation PWA| P0
S28| Activités hors écran| P0
S29| Gestion de plusieurs profils| P2

12. Architecture technique

12.1. Stack imposée

- Preact.
- Vite.
- JavaScript moderne.
- npm.
- CSS natif et CSS Variables.
- IndexedDB.
- Dexie.js en mode local uniquement.
- vite-plugin-pwa.
- Workbox via le plugin PWA.
- Icônes et illustrations SVG.
- Web Speech API lorsque disponible.
- Vitest.
- Playwright.
- GitHub Actions.
- GitHub Pages.

Ne pas utiliser TypeScript, de backend distant, de service cloud de base de données ou de dépendance non justifiée.

12.2. Organisation du projet

mon-petit-explorateur/
├── public/
│   ├── icons/
│   ├── illustrations/
│   ├── audio/
│   └── fonts/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── ui/
│   │   ├── child/
│   │   ├── parent/
│   │   └── exercises/
│   ├── layouts/
│   ├── pages/
│   │   ├── child/
│   │   └── parent/
│   ├── features/
│   │   ├── curriculum/
│   │   ├── lessons/
│   │   ├── exercises/
│   │   ├── assessment/
│   │   ├── progress/
│   │   ├── missions/
│   │   ├── rewards/
│   │   └── backup/
│   ├── engines/
│   │   ├── exerciseEngine.js
│   │   ├── masteryEngine.js
│   │   ├── revisionEngine.js
│   │   ├── missionEngine.js
│   │   └── rewardEngine.js
│   ├── generators/
│   │   ├── mathematics/
│   │   └── french/
│   ├── data/
│   │   └── curriculum/
│   │       └── 2026-2027/
│   │           └── ce1/
│   │               ├── manifest.json
│   │               ├── french.json
│   │               ├── mathematics.json
│   │               ├── other-subjects.json
│   │               └── sources.json
│   ├── database/
│   │   ├── db.js
│   │   ├── migrations/
│   │   └── repositories/
│   ├── hooks/
│   ├── services/
│   ├── styles/
│   ├── utils/
│   └── main.jsx
├── tests/
│   ├── unit/
│   └── e2e/
├── docs/
│   ├── PRD.md
│   ├── ARCHITECTURE.md
│   ├── DESIGN-SYSTEM.md
│   ├── CURRICULUM.md
│   └── PEDAGOGICAL-VALIDATION.md
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── AGENTS.md
├── package.json
├── vite.config.js
└── README.md

13. Modèle de données

13.1. Tables IndexedDB

Table| Fonction
profiles| Profils locaux
settings| Préférences
curriculumVersions| Versions des programmes
attempts| Réponses aux exercices
sessions| Séances d'apprentissage
sessionDrafts| Séances interrompues
mastery| État des compétences
reviews| Révisions planifiées
assignments| Séances préparées par le parent
achievements| Récompenses
manualAssessments| Évaluations parentales
backupHistory| Historique des sauvegardes

Prévoir dès le départ le champ profileId, même si le MVP ne gère qu'un seul profil.

Utiliser des migrations de base de données versionnées.

13.2. Exemple de compétence JSON

{
  "id": "CE1-FR-GRAM-001",
  "grade": "CE1",
  "subject": "french",
  "domain": "grammar",
  "title": "Identifier le sujet",
  "childTitle": "Trouve qui fait l'action",
  "description": "Identifier le sujet d'une phrase simple.",
  "curriculumVersion": "2026-2027",
  "suggestedPeriods": [1, 2],
  "periodType": "recommended",
  "prerequisites": [],
  "difficultyLevels": [1, 2, 3],
  "assessmentModes": [
    "interactive",
    "manual"
  ],
  "source": {
    "reference": "BO n°41 du 31 octobre 2024",
    "document": "Annexe 3",
    "page": null,
    "validationStatus": "to_verify"
  }
}

Compléter les références de pages et vérifier le contenu pédagogique avant validation.

13.3. Exemple d'exercice JSON

{
  "id": "EX-FR-001",
  "skillId": "CE1-FR-GRAM-001",
  "type": "token-selection",
  "difficulty": 1,
  "instruction": "Touche le sujet de la phrase.",
  "content": {
    "tokens": [
      "Le",
      "petit",
      "chat",
      "dort",
      "sur",
      "le",
      "canapé."
    ]
  },
  "answer": {
    "tokenIndexes": [0, 1, 2]
  },
  "hint": "Qui dort ?",
  "explanation": "Le petit chat est le sujet."
}

La correction doit utiliser des identifiants ou des index stables plutôt qu'une simple comparaison approximative de texte.

14. Exigences PWA

L'application doit disposer :

- D'un manifest valide.
- D'une icône de 192 × 192 pixels.
- D'une icône de 512 × 512 pixels.
- D'une icône maskable.
- D'un service worker.
- D'un mode standalone.
- D'un écran hors connexion.
- D'un mécanisme de mise à jour.
- D'un indicateur de disponibilité hors ligne.

Mettre en cache localement tous les éléments indispensables :

- Interface.
- Référentiel.
- Exercices.
- Mini-leçons.
- Illustrations.
- Polices.
- Fichiers audio intégrés.

Ne jamais dépendre d'un CDN externe pour les fonctions essentielles.

La synthèse vocale ne doit utiliser que les voix locales disponibles pour les activités contenant des données personnelles. Prévoir une alternative lorsqu'aucune voix française locale n'est disponible.

La mise à jour de la PWA ne doit pas interrompre un exercice en cours ni supprimer les données.

15. Confidentialité et sauvegardes

Aucune donnée d'apprentissage ne doit être envoyée à GitHub ou à un service externe.

Ne pas intégrer :

- Google Analytics.
- Pixels publicitaires.
- Trackers.
- API externe de suivi.
- Reconnaissance vocale distante.
- Collecte de données de localisation.
- Informations personnelles dans le dépôt GitHub.

Implémenter :

- Export complet au format JSON versionné.
- Import avec validation du schéma.
- Confirmation avant écrasement.
- Restauration transactionnelle.
- Export CSV des compétences.
- Suppression des données par profil.
- Demande de persistance du stockage navigateur.
- Rappel local de sauvegarde périodique.

Informer le parent que le stockage navigateur peut être effacé et que l'installation d'une PWA ne remplace pas une sauvegarde externe.

Éviter d'héberger des applications tierces non fiables sur la même origine web, le chemin du dépôt GitHub Pages ne constituant pas une isolation de sécurité.

16. Exigences de performance

Objectifs à mesurer sur un smartphone Android représentatif :

Indicateur| Objectif
JavaScript initial compressé| Moins de 150 Ko
Premier affichage significatif| Moins de 2,5 secondes dans les conditions de test
Transition entre écrans| Quasi instantanée
Lighthouse Performance| 90 minimum
Lighthouse Accessibility| 95 minimum
Réponse à une interaction| Sans latence perceptible
Reprise hors connexion| Fonctionnelle
Cache initial MVP| Idéalement inférieur à 10 Mo

Charger les modules parent et les ressources secondaires à la demande.

Privilégier les illustrations SVG et les images WebP.

17. Déploiement GitHub Pages

Créer un dépôt nommé provisoirement :

"mon-petit-explorateur"

Configurer :

- Le chemin base de Vite.
- Le scope du service worker.
- Les chemins des ressources.
- Le start_url du manifest.
- La navigation par hash.
- GitHub Actions.
- La compilation automatique.
- Les tests avant déploiement.
- La publication du dossier dist.

Le workflow doit effectuer :

npm ci
npm run lint
npm run test
npm run build

Puis déployer automatiquement sur GitHub Pages si les vérifications sont réussies.

L'application doit être accessible à l'adresse :

"https://<utilisateur>.github.io/mon-petit-explorateur/"

L'installation sur Android doit pouvoir être réalisée depuis Chrome ou un navigateur compatible.

18. Roadmap de développement

Phase 0 — Fondations

- Initialisation du projet.
- Architecture.
- Design system.
- Navigation.
- Base de données.
- Profil enfant.
- PWA.
- GitHub Actions.
- Sauvegarde et restauration.

Phase 1 — Référentiel pédagogique

- Analyse des programmes officiels.
- Extraction des compétences propres au CE1.
- Création des fichiers JSON.
- Association des sources officielles.
- Vérification pédagogique.
- Gestion des cinq périodes.
- Matrice de couverture.

Phase 2 — Moteur d'apprentissage

- Moteur d'exercices.
- Mini-leçons.
- Générateurs mathématiques.
- Corpus français.
- Corrections.
- Indices.
- Niveaux de difficulté.

Phase 3 — MVP enfant

- Accueil.
- Missions quotidiennes.
- Mondes français et mathématiques.
- Exercices interactifs.
- Sauvegarde automatique.
- Reprise d'activité.
- Résultats de séance.

Phase 4 — MVP parent

- Tableau de bord.
- Matrice de compétences.
- Historique.
- Moteur de maîtrise.
- Répétition espacée.
- Créateur de séance.
- Activités hors écran.
- Export CSV.

Les phases 0 à 4 constituent le MVP.

Phase 5 — Enrichissement

- Gamification avancée.
- Récompenses.
- Avatars.
- Évaluations diagnostiques.
- Bilans mensuels.
- Exercices interactifs des autres matières.
- Activités audio.
- Entraînement à la lecture.

Phase 6 — Extension

- CE2.
- CP.
- CM1 et CM2.
- Plusieurs profils.
- Archivage des années scolaires.
- Passage dans la classe supérieure.
- Comparaison de progression annuelle.

19. Critères d'acceptation du MVP

Le MVP sera considéré comme fonctionnel si :

1. L'application est installable sur Android.
2. Elle fonctionne en mode avion après initialisation complète.
3. Un enfant peut commencer une mission en deux interactions maximum depuis l'accueil.
4. Les exercices de français et de mathématiques sont fonctionnels.
5. Au moins 20 modèles ou générateurs d'exercices et 150 questions éditoriales vérifiées sont disponibles.
6. Chaque compétence prioritaire de français et de mathématiques possède au moins une activité ou un mode d'évaluation manuelle.
7. Le référentiel couvre les disciplines du CE1, même lorsque certaines ne disposent pas encore d'exercices interactifs.
8. Les réponses sont correctement évaluées.
9. Les résultats persistent après fermeture.
10. Une séance interrompue peut être reprise.
11. Les compétences évoluent selon les règles de maîtrise.
12. Les révisions sont générées automatiquement.
13. Le parent peut suivre les acquis et les difficultés.
14. Le parent peut créer une séance personnalisée.
15. Les données peuvent être exportées et restaurées.
16. Une mise à jour ne supprime pas les données.
17. Aucun appel réseau externe non indispensable n'est effectué.
18. Les références pédagogiques sont vérifiables.
19. Les tests unitaires et fonctionnels passent.
20. Le déploiement GitHub Pages est reproductible.

Ne pas revendiquer une couverture pédagogique exhaustive tant que la matrice de couverture n'a pas été vérifiée.

20. Stratégie de tests

Tester notamment :

- Les générateurs mathématiques sur de nombreuses variantes.
- Les corrections grammaticales.
- Les limites de difficulté.
- Les doublons d'exercices.
- Les réponses multiples.
- Les indices.
- Le calcul de maîtrise.
- Le changement de période.
- La répétition espacée.
- L'intégrité des sauvegardes.
- Les migrations IndexedDB.
- La restauration après erreur.
- Les mises à jour du service worker.
- L'utilisation en mode avion.
- La reprise d'une séance.
- Les différents formats d'écran.
- L'accessibilité.
- La cohérence entre les compétences et les exercices.

Prévoir une recette utilisateur réelle avec un enfant accompagné d'un parent.

21. Instructions finales d'implémentation

Avant de commencer le développement :

1. Analyser ce PRD.
2. Identifier les éventuelles incohérences.
3. Formaliser les décisions d'architecture.
4. Produire le plan d'implémentation.
5. Définir les parcours utilisateurs.
6. Construire le design system.
7. Créer le backlog détaillé par epics et user stories.
8. Définir le schéma de données.
9. Constituer et vérifier le référentiel pédagogique.

Ensuite, développer progressivement les fonctionnalités.

À chaque phase :

- Produire du code réellement exécutable.
- Exécuter les tests.
- Corriger les erreurs.
- Mettre à jour la documentation.
- Vérifier le fonctionnement hors connexion.
- Éviter les fonctionnalités factices et les données de démonstration présentées comme définitives.

Ne pas intégrer de fonctionnalité lourde lorsqu'une solution native plus simple existe.

Ne pas stocker de données personnelles dans le code source.

L'objectif final est une application pédagogique moderne, fiable, agréable pour un enfant, réellement exploitable par un parent et maintenable sur plusieurs années scolaires.
