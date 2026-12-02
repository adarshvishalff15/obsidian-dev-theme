<p align="center">
  <img src="./assets/banners/obsidian-banner.svg" alt="Obsidian Developer Theme Ecosystem" width="100%" />
</p>

# Obsidian Developer Theme Ecosystem

An independent, personal open-source developer theme ecosystem built around deep obsidian surfaces, warm ivory readability, and restrained champagne-gold accents.

- **Independent & Free:** MIT-licensed personal open-source project.
- **Three Tuned Variants:** **Obsidian Dark**, **Obsidian Midnight** (OLED), and **Obsidian Light** (warm ivory).
- **Modular Ecosystem:** VS Code extension, original SVG file icons, curated snippets, desktop SVG wallpapers, validation tooling, and CI automation.

---

## Repository Structure

```text
obsidian-dev-theme/
├── .github/                  # Issue/PR templates, CI validation, OIDC release template
├── assets/                   # Banners, vector logo, wallpapers, screenshot checklist
├── docs/                     # Installation, palette tokens, compatibility, roadmap
├── extensions/obsidian-theme/ # Installable VS Code / Antigravity extension package
├── scripts/                  # Asset generation, schema/contrast validation, VSIX build
├── LICENSE
└── package.json              # Root build & validation tooling (@vscode/vsce, ajv)
```

---

## Quick Start (Local Development)

> **Windows PowerShell note:** If your PowerShell `ExecutionPolicy` blocks `.ps1` shims, run `npm.cmd` instead of `npm` (or set `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`).

```bash
# Install root validation & packaging tooling
npm install

# Validate JSON schemas, icon references, and WCAG contrast
npm run validate

# Validate and package a local .vsix into dist/
npm run package
```

See [docs/INSTALLATION.md](./docs/INSTALLATION.md) for local installation in VS Code and Google Antigravity IDE.

---

## Documentation

- [Installation Guide](./docs/INSTALLATION.md)
- [Color Palette & Design Tokens](./docs/COLOR-PALETTE.md)
- [Editor Compatibility](./docs/COMPATIBILITY.md)
- [Contributing Guide](./docs/CONTRIBUTING.md)
- [Project Roadmap](./docs/ROADMAP.md)

---

## License

Released under the [MIT License](./LICENSE).
