# Obsidian Product Icon Theme Architecture

VS Code Product Icon Themes (`contributes.productIconThemes`) override workbench UI icons (Explorer, Search, Source Control, Debug, Extensions, tree twisties) using a **compiled `.woff` icon font** rather than standalone `.svg` files.

## Status
- **Current state:** Draft architecture prepared; **not yet registered** in `extensions/obsidian-theme/package.json` and excluded from the `0.1.0` VSIX via `.vscodeignore` to prevent broken missing-glyph UI icons.
- **Target milestone:** Phase 3.

## Planned Build Pipeline
1. Author minimalist Obsidian UI glyphs as normalized 16x16 / 24x24 single-path SVGs (`product-icons/svg/*.svg`).
2. Compile glyphs into `extensions/obsidian-theme/product-icons/obsidian-product-icons.woff` (e.g., via `fantasticon` as a root devDependency).
3. Finalize `obsidian-product-icons.json` mapping standard VS Code product icon IDs (`explorer-view-icon`, `search-view-icon`, `source-control-view-icon`, `debug-view-icon`, `extensions-view-icon`, `chevron-down`, `chevron-right`) to Unicode codepoints in the `.woff` font.
4. Register `"productIconThemes"` in `extensions/obsidian-theme/package.json` and remove `product-icons/**` from `.vscodeignore` (or keep only the compiled `.woff` + JSON in the VSIX).
