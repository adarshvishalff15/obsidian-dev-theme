# Contributing to Obsidian

Contributions, contrast improvements, language token refinements, and new original SVG file icons are welcome!

## Development Setup

1. Clone the repository and install root dev tooling:
   ```bash
   git clone https://github.com/adarshvishalff15/obsidian-dev-theme.git
   cd obsidian-dev-theme
   npm install
   ```
   *(On Windows PowerShell with restricted script policy, use `npm.cmd install`.)*

2. Edit files under `extensions/obsidian-theme/`:
   - `themes/*.json` — workbench colors, TextMate token colors, and semantic tokens.
   - `icons/svg/*.svg` and `icons/obsidian-icons.json` — original SVG file icons (must be 100% original artwork).
   - `snippets/*.json` — language snippets.

3. Run validation and build a local VSIX:
   ```bash
   npm run validate
   npm run package
   ```

## Guidelines

- Maintain WCAG 2.1 AA contrast (`>= 4.5:1`) for primary code tokens and workbench text.
- Never copy proprietary icons, screenshots, or trademarked artwork.
- Keep `extensions/obsidian-theme/` free of runtime dependencies and `node_modules`.
- Test theme changes visually across JavaScript, TypeScript, Python, HTML, CSS, JSON, Markdown, and the integrated terminal before opening a pull request.
