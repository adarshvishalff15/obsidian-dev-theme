import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const EXT_DIR = path.join(ROOT, "extensions", "obsidian-theme");

const HEX_COLOR_PATTERN = "^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$";

function readJson(filePath, errors) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`Invalid JSON in ${path.relative(ROOT, filePath)}: ${err.message}`);
    return null;
  }
}

function collectFiles(dir, extFilter, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, extFilter, out);
    } else if (!extFilter || entry.name.endsWith(extFilter)) {
      out.push(full);
    }
  }
  return out;
}

function relativeLuminance(hex) {
  const clean = hex.replace("#", "");
  const full =
    clean.length <= 4
      ? clean
          .slice(0, 3)
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  const channels = [0, 2, 4].map((offset) => {
    const val = parseInt(full.slice(offset, offset + 2), 16) / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(fgHex, bgHex) {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function checkPngDimensions(filePath, errors) {
  const buf = fs.readFileSync(filePath);
  const pngMagic = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (buf.length < 24 || !buf.subarray(0, 8).equals(pngMagic)) {
    errors.push(`Extension icon is not a valid PNG: ${path.relative(ROOT, filePath)}`);
    return;
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width < 128 || height < 128) {
    errors.push(`Extension icon must be at least 128x128 (got ${width}x${height}).`);
  }
}

function createValidators() {
  const ajv = new Ajv({ allErrors: true, strict: false });

  const manifestSchema = {
    type: "object",
    required: ["name", "displayName", "description", "version", "publisher", "license", "engines", "categories", "contributes"],
    properties: {
      name: { type: "string", minLength: 1 },
      displayName: { type: "string", minLength: 1 },
      description: { type: "string", minLength: 1 },
      version: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+" },
      publisher: { type: "string", pattern: "^[a-z0-9][a-z0-9-]*$" },
      license: { type: "string", minLength: 1 },
      icon: { type: "string", minLength: 1 },
      engines: {
        type: "object",
        required: ["vscode"],
        properties: { vscode: { type: "string", minLength: 1 } },
      },
      categories: { type: "array", items: { type: "string" }, minItems: 1 },
      contributes: {
        type: "object",
        required: ["themes", "iconThemes", "snippets"],
        properties: {
          themes: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["label", "uiTheme", "path"],
              properties: {
                id: { type: "string" },
                label: { type: "string", minLength: 1 },
                uiTheme: { enum: ["vs", "vs-dark", "hc-black", "hc-light"] },
                path: { type: "string", minLength: 1 },
              },
            },
          },
          iconThemes: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["id", "label", "path"],
              properties: {
                id: { type: "string", minLength: 1 },
                label: { type: "string", minLength: 1 },
                path: { type: "string", minLength: 1 },
              },
            },
          },
          snippets: {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["language", "path"],
              properties: {
                language: { type: "string", minLength: 1 },
                path: { type: "string", minLength: 1 },
              },
            },
          },
        },
      },
    },
  };

  const themeSchema = {
    type: "object",
    required: ["name", "type", "colors", "tokenColors"],
    properties: {
      name: { type: "string", minLength: 1 },
      type: { enum: ["dark", "light", "hcDark", "hcLight"] },
      semanticHighlighting: { type: "boolean" },
      colors: {
        type: "object",
        minProperties: 10,
        additionalProperties: { type: "string", pattern: HEX_COLOR_PATTERN },
      },
      tokenColors: {
        type: "array",
        minItems: 5,
        items: {
          type: "object",
          required: ["scope", "settings"],
          properties: {
            name: { type: "string" },
            scope: { anyOf: [{ type: "string" }, { type: "array", items: { type: "string" } }] },
            settings: {
              type: "object",
              properties: {
                foreground: { type: "string", pattern: HEX_COLOR_PATTERN },
                background: { type: "string", pattern: HEX_COLOR_PATTERN },
                fontStyle: { type: "string" },
              },
            },
          },
        },
      },
      semanticTokenColors: { type: "object" },
    },
  };

  const iconThemeSchema = {
    type: "object",
    required: ["iconDefinitions", "file", "folder", "fileExtensions"],
    properties: {
      iconDefinitions: {
        type: "object",
        minProperties: 1,
        additionalProperties: {
          type: "object",
          required: ["iconPath"],
          properties: { iconPath: { type: "string", minLength: 1 } },
        },
      },
      file: { type: "string", minLength: 1 },
      folder: { type: "string", minLength: 1 },
      folderExpanded: { type: "string" },
      rootFolder: { type: "string" },
      rootFolderExpanded: { type: "string" },
      fileExtensions: { type: "object", additionalProperties: { type: "string" } },
      fileNames: { type: "object", additionalProperties: { type: "string" } },
      languageIds: { type: "object", additionalProperties: { type: "string" } },
    },
  };

  const snippetFileSchema = {
    type: "object",
    minProperties: 1,
    additionalProperties: {
      type: "object",
      required: ["prefix", "body"],
      properties: {
        prefix: { anyOf: [{ type: "string", minLength: 1 }, { type: "array", items: { type: "string" }, minItems: 1 }] },
        body: { anyOf: [{ type: "string" }, { type: "array", items: { type: "string" }, minItems: 1 }] },
        description: { type: "string" },
      },
    },
  };

  return {
    validateManifest: ajv.compile(manifestSchema),
    validateTheme: ajv.compile(themeSchema),
    validateIconTheme: ajv.compile(iconThemeSchema),
    validateSnippets: ajv.compile(snippetFileSchema),
  };
}

function formatAjvErrors(label, validateFn, errors) {
  if (!validateFn.errors) return;
  for (const err of validateFn.errors) {
    errors.push(`${label} schema error at "${err.instancePath || "/"}": ${err.message}`);
  }
}

function auditThemeContrast(theme, fileLabel, errors) {
  const c = theme.colors;
  const uiChecks = [
    ["editor.foreground", "editor.background", 4.5],
    ["sideBar.foreground", "sideBar.background", 4.5],
    ["statusBar.foreground", "statusBar.background", 4.5],
    ["button.foreground", "button.background", 4.5],
    ["tab.activeForeground", "tab.activeBackground", 4.5],
    ["tab.inactiveForeground", "tab.inactiveBackground", 4.5],
    ["terminal.foreground", "terminal.background", 4.5],
  ];

  const report = { name: theme.name, ui: {}, minTokenContrast: Infinity };

  for (const [fgKey, bgKey, minRatio] of uiChecks) {
    if (!c[fgKey] || !c[bgKey]) {
      errors.push(`${fileLabel}: missing color key ${!c[fgKey] ? fgKey : bgKey}`);
      continue;
    }
    const ratio = contrastRatio(c[fgKey], c[bgKey]);
    report.ui[`${fgKey}/${bgKey}`] = Number(ratio.toFixed(2));
    if (ratio < minRatio) {
      errors.push(`${fileLabel}: UI contrast ${fgKey} (${c[fgKey]}) on ${bgKey} (${c[bgKey]}) is ${ratio.toFixed(2)} (< ${minRatio})`);
    }
  }

  const editorBg = c["editor.background"];
  for (const rule of theme.tokenColors) {
    const fg = rule.settings?.foreground;
    if (!fg) continue;
    const ratio = contrastRatio(fg, editorBg);
    if (ratio < report.minTokenContrast) report.minTokenContrast = ratio;
    if (ratio < 4.5) {
      errors.push(`${fileLabel}: token "${rule.name || "unnamed"}" (${fg}) contrast on ${editorBg} is ${ratio.toFixed(2)} (< 4.5)`);
    }
  }

  const termBg = c["terminal.background"];
  const skipAnsi = theme.type === "light" ? ["terminal.ansiWhite", "terminal.ansiBrightWhite"] : ["terminal.ansiBlack"];
  for (const [key, val] of Object.entries(c)) {
    if (!key.startsWith("terminal.ansi") || skipAnsi.includes(key)) continue;
    const ratio = contrastRatio(val, termBg);
    if (ratio < 3.0) {
      errors.push(`${fileLabel}: terminal color ${key} (${val}) contrast on ${termBg} is ${ratio.toFixed(2)} (< 3.0)`);
    }
  }

  report.minTokenContrast = Number(report.minTokenContrast.toFixed(2));
  return report;
}

export function validateAll() {
  const errors = [];
  const warnings = [];
  const validators = createValidators();

  // 1. Parse every JSON file in the extension directory
  const jsonFiles = collectFiles(EXT_DIR, ".json");
  for (const jf of jsonFiles) {
    readJson(jf, errors);
  }

  // 2. Validate extension manifest
  const manifestPath = path.join(EXT_DIR, "package.json");
  const manifest = readJson(manifestPath, errors);
  if (!manifest) return { ok: false, errors, warnings, contrastReports: [] };

  if (!validators.validateManifest(manifest)) {
    formatAjvErrors("package.json", validators.validateManifest, errors);
  }

  if (manifest.publisher === "your-publisher-id") {
    warnings.push('Manifest publisher is still placeholder "your-publisher-id" (expected before Marketplace release).');
  }

  if (manifest.icon) {
    const iconFull = path.join(EXT_DIR, manifest.icon);
    if (!fs.existsSync(iconFull)) {
      errors.push(`Missing extension icon: ${manifest.icon}`);
    } else {
      checkPngDimensions(iconFull, errors);
    }
  }

  // 3. Validate contributed themes + contrast
  const contrastReports = [];
  for (const themeEntry of manifest.contributes?.themes ?? []) {
    const themePath = path.resolve(EXT_DIR, themeEntry.path);
    if (!fs.existsSync(themePath)) {
      errors.push(`Missing theme file: ${themeEntry.path}`);
      continue;
    }
    const theme = readJson(themePath, errors);
    if (!theme) continue;
    if (!validators.validateTheme(theme)) {
      formatAjvErrors(themeEntry.path, validators.validateTheme, errors);
    }
    contrastReports.push(auditThemeContrast(theme, themeEntry.path, errors));
  }

  // 4. Validate icon themes & SVG files
  for (const iconEntry of manifest.contributes?.iconThemes ?? []) {
    const iconJsonPath = path.resolve(EXT_DIR, iconEntry.path);
    if (!fs.existsSync(iconJsonPath)) {
      errors.push(`Missing icon theme file: ${iconEntry.path}`);
      continue;
    }
    const iconData = readJson(iconJsonPath, errors);
    if (!iconData) continue;
    if (!validators.validateIconTheme(iconData)) {
      formatAjvErrors(iconEntry.path, validators.validateIconTheme, errors);
    }

    const iconDir = path.dirname(iconJsonPath);
    const defs = iconData.iconDefinitions ?? {};
    for (const [defId, def] of Object.entries(defs)) {
      const svgFull = path.resolve(iconDir, def.iconPath);
      if (!fs.existsSync(svgFull)) {
        errors.push(`Missing SVG asset for icon "${defId}": ${def.iconPath}`);
        continue;
      }
      const svgContent = fs.readFileSync(svgFull, "utf8");
      if (!svgContent.includes("<svg") || !svgContent.includes("</svg>")) {
        errors.push(`Invalid SVG markup in ${path.relative(ROOT, svgFull)}`);
      }
    }

    const checkRef = (group, key, targetId) => {
      if (targetId && !defs[targetId]) {
        errors.push(`${iconEntry.path}: ${group}.${key} references unknown iconDefinition "${targetId}"`);
      }
    };
    for (const rootKey of ["file", "folder", "folderExpanded", "rootFolder", "rootFolderExpanded"]) {
      checkRef("root", rootKey, iconData[rootKey]);
    }
    for (const mapKey of ["fileExtensions", "fileNames", "languageIds"]) {
      for (const [k, targetId] of Object.entries(iconData[mapKey] ?? {})) {
        checkRef(mapKey, k, targetId);
      }
    }
  }

  // 5. Validate snippet files
  const checkedSnippets = new Set();
  for (const snipEntry of manifest.contributes?.snippets ?? []) {
    const snipPath = path.resolve(EXT_DIR, snipEntry.path);
    if (checkedSnippets.has(snipPath)) continue;
    checkedSnippets.add(snipPath);
    if (!fs.existsSync(snipPath)) {
      errors.push(`Missing snippet file: ${snipEntry.path}`);
      continue;
    }
    const snipData = readJson(snipPath, errors);
    if (!snipData) continue;
    if (!validators.validateSnippets(snipData)) {
      formatAjvErrors(snipEntry.path, validators.validateSnippets, errors);
    }
  }

  return { ok: errors.length === 0, errors, warnings, contrastReports, jsonFileCount: jsonFiles.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const result = validateAll();
  console.log(`Validated ${result.jsonFileCount} JSON files across extensions/obsidian-theme.`);
  for (const r of result.contrastReports) {
    console.log(
      `  [Contrast] ${r.name}: editor=${r.ui["editor.foreground/editor.background"]}, ` +
        `sidebar=${r.ui["sideBar.foreground/sideBar.background"]}, ` +
        `statusBar=${r.ui["statusBar.foreground/statusBar.background"]}, ` +
        `button=${r.ui["button.foreground/button.background"]}, ` +
        `minToken=${r.minTokenContrast}`
    );
  }
  for (const w of result.warnings) {
    console.warn(`  [WARN] ${w}`);
  }
  if (!result.ok) {
    for (const e of result.errors) {
      console.error(`  [ERROR] ${e}`);
    }
    process.exit(1);
  }
  console.log("All validations passed.");
}
