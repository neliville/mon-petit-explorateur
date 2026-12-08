# Design system

Variables dans `src/styles/global.css`. Police : Nunito (400/700/800), embarquée localement.

| Jeton | Valeur | Usage |
|---|---|---|
| `--c-primary` | #6759D1 | Actions principales (texte blanc : contraste 5,4:1) |
| `--c-math` | #3979D9 | Monde des nombres (accent, jamais pour du texte) |
| `--c-french` | #F28B82 | Monde des mots (accent uniquement) |
| `--c-science` | #2DAA85 | Découvertes |
| `--c-reward` | #FFC857 | Étoiles, récompenses |
| `--c-text` | #25324A | Texte (12:1 sur le fond) |
| `--c-success` | #237A57 | Réussite (texte blanc : 5,3:1) |

Toutes les paires texte/fond utilisées dépassent 4,5:1. Un état n'est jamais signalé par la seule couleur : chaque pastille porte aussi un symbole et un libellé.

**Règles pour l'enfant :** cibles tactiles d'au moins 56 px, texte courant de 18 px minimum, 4 choix au maximum, une action principale par écran, aucun survol ni geste complexe, retour toujours visible, `prefers-reduced-motion` respecté.

**Composants :** `Button`, `IconButton`, `Mascot` / `MascotFace` (Pip, mascotte originale), `Avatar`, `StatePill`, `ProgressBar`, `PageHeader`, `BottomNav`, `WorldIcon`, `ExerciseView`, `VirtualNumberPad`, `InteractiveClock`, `FractionVisualizer`, `ColumnOperation`, `MoneyVisual`, `ShapeVisual`.
