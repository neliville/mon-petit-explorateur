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

## Effets de fête et sons

- **Réussite du premier coup, sans indice :** arc-en-ciel, confettis, « +1 ⭐ », arpège joyeux et petite vibration.
- **Réussite après un essai ou un indice :** moins de confettis et deux notes qui montent. L'effort est fêté lui aussi.
- **« Presque ! » :** deux notes douces et une petite secousse de l'option choisie. Jamais de buzzer ni de son punitif.
- **Fin de mission :** fanfare, pluie de confettis et compteur d'étoiles qui monte.
- **Mise en œuvre :** `src/services/sound.js` (Web Audio, sons synthétisés, aucun fichier) et `src/services/celebration.js` (canvas et SVG, aucune dépendance). Le calque d'effets n'intercepte jamais les touchers (`pointer-events: none`).
- **Réglages :** sons et animations peuvent être coupés séparément (espace parent), et le son depuis la séance. Les animations sont automatiquement désactivées si `prefers-reduced-motion` est actif.
