import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateAll } from "./validate-themes.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EXT_DIR = path.join(ROOT, "extensions", "obsidian-theme");
const VSCE_BIN = path.join(ROOT, "node_modules", "@vscode", "vsce", "vsce");

function runVsce(args) {
  if (!fs.existsSync(VSCE_BIN)) {
    throw new Error("Root @vscode/vsce CLI not found. Run npm install at repository root first.");
  }
  execFileSync(process.execPath, [VSCE_BIN, ...args], {
    cwd: EXT_DIR,
    stdio: "inherit",
  });
}

function main() {
  const doPackage = process.argv.includes("--package");
  const validation = validateAll();

  for (const w of validation.warnings) {
    console.warn(`[WARN] ${w}`);
  }
  if (!validation.ok) {
    for (const e of validation.errors) {
      console.error(`[ERROR] ${e}`);
    }
    process.exit(1);
  }
  console.log(`Validation passed (${validation.jsonFileCount} JSON files, ${validation.contrastReports.length} themes).`);

  if (doPackage) {
    const manifest = JSON.parse(fs.readFileSync(path.join(EXT_DIR, "package.json"), "utf8"));
    const outName = `${manifest.name}-${manifest.version}.vsix`;
    const outDir = path.join(ROOT, "dist");
    fs.mkdirSync(outDir, { recursive: true });
    const outPath = path.join(outDir, outName);

    console.log(`Packaging VSIX -> ${path.relative(ROOT, outPath)}`);
    runVsce(["package", "--out", outPath]);
    console.log("VSIX package created successfully.");
  }
}

main();
