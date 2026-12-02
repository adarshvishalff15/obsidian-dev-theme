# Roadmap

## Phase 1 — Foundation *(Completed)*
- Modular monorepo structure (`obsidian-dev-theme`)
- **Obsidian Dark**, **Obsidian Midnight**, and **Obsidian Light** themes
- Full workbench UI, 16-color terminal ANSI palettes, TextMate + semantic highlighting
- Original 15-icon **Obsidian Icons** SVG set
- Starter snippets for JavaScript/JSX, TypeScript/TSX, Python, HTML, and CSS
- Original PNG extension icon, SVG logo, banner, and 4K desktop wallpapers

## Phase 2 — Validation & Local Verification *(Completed / In Progress)*
- Automated JSON schema, asset path, SVG, and WCAG 2.1 contrast validator (`scripts/validate-themes.mjs`)
- Clean VSIX build runner (`scripts/build.mjs`)
- Antigravity IDE VSIX installation check
- VS Code Extension Development Host (`F5`) live testing *(pending local VS Code installation)*

## Phase 3 — Visual Assets & Product Icons *(Planned)*
- Capture real rendered editor screenshots for Dark, Midnight, and Light (`assets/screenshots/`)
- Build SVG-to-WOFF icon font pipeline (`product-icons/`) and register `productIconThemes`
- Expand file/folder SVG icon coverage for frameworks, containers, lockfiles, and Rust/Go/Java

## Phase 4 — Open-Source & CI *(Completed)*
- Repository & extension documentation (`docs/*`, `README.md`)
- GitHub issue & PR templates
- GitHub Actions CI validation & VSIX build workflow

## Phase 5 — Global Marketplace Release *(Manual User Setup)*
- Create personal GitHub repository and push `main`
- Create free personal Visual Studio Marketplace Publisher ID (replace `your-publisher-id`)
- Link GitHub repository via Marketplace **Trusted Publishing (OIDC)** and enable release publishing
