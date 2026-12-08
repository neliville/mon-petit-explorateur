# Mon Petit Explorateur

*Chaque jour, une nouvelle découverte !*

Compagnon d'apprentissage pour le **CE1** (programmes 2026-2027), avec un espace enfant ludique et un espace parent de suivi pédagogique. L'application est une PWA installable sur Android, qui fonctionne hors connexion, sans compte, sans publicité et sans collecte de données.

👉 Application : https://neliville.github.io/mon-petit-explorateur/

## Ce que fait la version 0.1

- **Enfant** : mission du jour adaptée (découverte, entraînement, révision, défi), 52 compétences dans 7 mondes, mini-leçons, exercices interactifs (36 générateurs), indices et corrections bienveillantes, reprise d'une séance interrompue, étoiles et badges.
- **Parent** : tableau de bord (la couverture du programme est distincte de la réussite), matrice de compétences filtrable, fiche détaillée avec source officielle, validation manuelle argumentée, priorités, séances personnalisées, activités hors écran, bilan imprimable, export CSV.
- **Données** : stockées uniquement sur l'appareil (IndexedDB). Sauvegarde et restauration au format JSON.

⚠️ Le référentiel pédagogique et le corpus sont en statut **« à vérifier »** : voir [docs/PEDAGOGICAL-VALIDATION.md](docs/PEDAGOGICAL-VALIDATION.md).

## Installer sur Android

Ouvrir l'adresse dans Chrome, puis ouvrir le menu ⋮ et choisir « Installer l'application » (ou « Ajouter à l'écran d'accueil »). Après le premier chargement, l'application fonctionne en mode avion.

**Pensez à exporter une sauvegarde régulièrement** (Espace parent → Réglages et sauvegarde). Effacer les données du navigateur efface aussi la progression.

## Développement

```bash
npm ci
npm run dev
npm run lint && npm test && npm run test:e2e
npm run build
```

Chaque push sur `main` lance le linter, les tests et le build, puis le déploiement sur GitHub Pages (`.github/workflows/deploy.yml`).

Prérequis (une seule fois) : *Settings → Pages → Source : GitHub Actions*. Sans ce réglage, l'étape `deploy` échoue avec une erreur 404.

## Documentation

- [Analyse de faisabilité et arbitrages](docs/ANALYSE-FAISABILITE.md)
- [PRD d'origine](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN-SYSTEM.md) · [Référentiel](docs/CURRICULUM.md) · [Validation pédagogique](docs/PEDAGOGICAL-VALIDATION.md)
- [Consignes pour les agents](AGENTS.md)
