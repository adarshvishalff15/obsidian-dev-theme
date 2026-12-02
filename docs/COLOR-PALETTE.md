# Obsidian Color Palette & Design System

Each Obsidian variant shares the same design philosophy—calm surfaces, warm typography, and restrained gold highlights—while tuning surface steps and syntax luminance independently for its background mode.

## Surface & Accent Tokens

| Role | Obsidian Dark | Obsidian Midnight | Obsidian Light |
| :--- | :--- | :--- | :--- |
| Title / Activity / Status Bar | `#0B0B0D` | `#000000` | `#EAE3D5` |
| Editor Canvas | `#101013` | `#050507` | `#FAF7F1` |
| Sidebar | `#141418` | `#09090C` | `#F2EDE3` |
| Elevated Widget / Hover | `#1B1B20` | `#101014` | `#FFFFFF` |
| Primary Border | `#242329` | `#1B1B21` | `#DCD4C5` |
| Accent (Champagne Gold / Bronze) | `#D6AD60` | `#DCB66B` | `#7F5814` |
| Primary Foreground | `#E8E2D7` | `#ECE7DD` | `#1E1C20` |
| Muted Text | `#938F99` | `#8E8A94` | `#5F5A53` |

## Syntax Tokens

| Token Group | Obsidian Dark | Obsidian Midnight | Obsidian Light |
| :--- | :--- | :--- | :--- |
| Comments | `#7E7B86` | `#797682` | `#6B655E` |
| Keywords & Storage | `#C49BD6` | `#CAA4DC` | `#743E94` |
| Strings | `#A8BE91` | `#AFC599` | `#3E662B` |
| Functions & Constants | `#E2BD78` | `#E6C382` | `#785110` |
| Types & Classes | `#D6AD60` | `#DCB66B` | `#7F5814` |
| Numbers & Booleans | `#D99C85` | `#DF9F89` | `#A44229` |
| Properties & Keys | `#C8ABC0` | `#CEB1C6` | `#804569` |
| Namespaces & Escapes | `#8EB8BF` | `#94BFC6` | `#256670` |

## Contrast Validation

Run `npm run validate` to automatically audit WCAG 2.1 contrast ratios across all three variants. All primary UI elements and TextMate token colors target `>= 4.5:1` contrast against their respective backgrounds.
