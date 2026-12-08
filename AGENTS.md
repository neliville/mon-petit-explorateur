# Consignes pour les agents de développement

Lire d'abord `docs/ANALYSE-FAISABILITE.md` (il prime sur `docs/PRD.md`), puis `docs/ARCHITECTURE.md`.

## Règles non négociables

- JavaScript (ES2020+) et JSX Preact. **Pas de TypeScript**, pas de backend, pas de service cloud, pas de CDN, pas de tracker.
- Aucune donnée d'apprentissage ne quitte l'appareil. Aucune donnée personnelle dans le dépôt.
- Toute écriture en base passe par `src/database/repositories.js`. Toute évolution de schéma passe par une nouvelle `db.version(n)`.
- Les générateurs sont déterministes (`createRng(seed)`) et doivent passer `tests/unit/generators.test.js`.
- Français : aucune phrase générée au hasard, uniquement le corpus relu (`src/data/corpus/french.json`).
- Messages à l'enfant : bienveillants, jamais culpabilisants. Récompenses cosmétiques uniquement.
- Accessibilité : cibles d'au moins 56 px côté enfant, contraste d'au moins 4,5:1, pas d'information portée par la seule couleur.
- Ne jamais revendiquer une couverture officielle tant que le référentiel n'est pas `validated`.

## Commandes

```bash
npm ci
npm run dev        # http://localhost:5173/mon-petit-explorateur/
npm run lint
npm test           # Vitest
npm run test:e2e   # Playwright (build + preview)
npm run build
```

## Définition de « terminé »

Le code s'exécute, `lint`, `test` et `test:e2e` passent, la documentation est à jour et le fonctionnement hors connexion est vérifié.
