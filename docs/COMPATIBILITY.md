# Editor Compatibility

## Supported Editors

| Editor | Status | Notes |
| :--- | :--- | :--- |
| **Visual Studio Code (`^1.85.0`)** | Target primary platform | Full support for Color Themes, File Icon Themes, semantic highlighting, and snippets. |
| **Google Antigravity IDE (`1.107.0` base)** | VSIX & Open VSX compatible | Built on VS Code; supports `--install-extension <vsix>` via `antigravity-ide.cmd` and searches `open-vsx.org` for public Extensions. |

## Unsupported or Separate Features

1. **Editor Background Wallpapers:**
   - VS Code color theme extensions cannot natively set background wallpaper images behind editor text.
   - Matching 4K SVG wallpapers are provided separately in `assets/wallpapers/` for desktop or manual customization.
2. **Product Icon Theme (`.woff` Font):**
   - Product icon themes (`contributes.productIconThemes`) require a compiled `.woff` icon font mapping VS Code Codicon IDs.
   - Draft configuration lives in `extensions/obsidian-theme/product-icons/` and is intentionally **not registered** in `package.json` until Phase 3 generates the compiled `.woff` font.
3. **Antigravity Desktop App vs. Antigravity IDE:**
   - Antigravity IDE loads VS Code `.vsix` extensions directly. The standalone Antigravity desktop application uses its own appearance settings rather than VS Code `.vsix` packages.
