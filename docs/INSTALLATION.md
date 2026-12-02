# Installation Guide

## 1. Install from a Local `.vsix` Package

First build the VSIX package from the repository root:

```bash
npm install
npm run package
```

This outputs `dist/obsidian-dev-theme-0.1.0.vsix`.

### Visual Studio Code
```bash
code --install-extension ./dist/obsidian-dev-theme-0.1.0.vsix
```
Or open the **Extensions** view (`Ctrl+Shift+X`), click `...` (**Views and More Actions**), and select **Install from VSIX...**.

### Google Antigravity IDE
```powershell
& "$env:LOCALAPPDATA\Programs\Antigravity IDE\bin\antigravity-ide.cmd" --install-extension .\dist\obsidian-dev-theme-0.1.0.vsix
```
Or use **Extensions → `...` → Install from VSIX...** inside Antigravity IDE.

## 2. Live Testing via Extension Development Host (VS Code)

1. Open `extensions/obsidian-theme/` in VS Code (`code ./extensions/obsidian-theme`).
2. Press `F5` to launch an **Extension Development Host** window.
3. Open Command Palette (`Ctrl+Shift+P`) → **Preferences: Color Theme** → pick **Obsidian Dark**, **Obsidian Midnight**, or **Obsidian Light**.
4. Open Command Palette (`Ctrl+Shift+P`) → **Preferences: File Icon Theme** → pick **Obsidian Icons**.

## 3. Install from Visual Studio Marketplace *(After Publishing)*

Replace `your-publisher-id` once published:
```bash
code --install-extension your-publisher-id.obsidian-dev-theme
```
