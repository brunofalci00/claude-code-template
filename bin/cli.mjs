#!/usr/bin/env node
// create-claude-code-template — scaffold a Claude Code project (base layer + an overlay)
// without cloning. Wraps applyOverlay() from ../apply-overlay.mjs with prompts, placeholder
// filling, a non-empty-target guard, and a dotfile fallback. Zero runtime deps.
//
// Usage:
//   npx create-claude-code-template <dir> [overlay] [--name X] [--qmd-index Y] [--yes] [--force]
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { applyOverlay, listOverlays } from "../apply-overlay.mjs";

const FALLBACK_GITIGNORE = `CLAUDE.local.md\n.claude/settings.local.json\nnode_modules/\n.DS_Store\nThumbs.db\n*.log\n.qmd-refresh.sentinel\n`;
const FALLBACK_GITATTRIBUTES = `*.sh   text eol=lf\n*.mjs  text eol=lf\n*.cjs  text eol=lf\n*.js   text eol=lf\n`;

/** Parse argv into an options object. Pure. */
export function parseArgs(argv) {
  const a = { target: null, overlay: null, name: null, qmdIndex: null, yes: false, force: false, help: false };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const t = argv[i];
    if (t === "--help" || t === "-h") a.help = true;
    else if (t === "--yes" || t === "-y") a.yes = true;
    else if (t === "--force") a.force = true;
    else if (t === "--overlay") a.overlay = argv[++i] ?? null;
    else if (t === "--name") a.name = argv[++i] ?? null;
    else if (t === "--qmd-index") a.qmdIndex = argv[++i] ?? null;
    else if (t.startsWith("-")) { /* ignore unknown flags */ }
    else pos.push(t);
  }
  a.target = pos[0] ?? null;
  if (!a.overlay) a.overlay = pos[1] ?? null;
  return a;
}

/** Post-scaffold checklist for an overlay. Pure (returns string[]). The full per-overlay
 *  setup lives in SETUP.md; this is the terminal quick version that points there. */
export function nextSteps(overlay) {
  const common = ["Fill the <placeholders> in CLAUDE.md (stack commands — see stacks/ if present)."];
  const per = {
    vault: [
      "Install QMD: npm i -g @tobilu/qmd",
      "Set a real qmd_index in vault-manifest.json, then build the index: node .claude/scripts/qmd-bootstrap.mjs",
      "Install kepano obsidian-skills into .claude/skills/ (clone kepano/obsidian-skills, copy skills/*).",
    ],
    product: [
      "Spec-kit: uv tool install specify-cli --from git+https://github.com/github/spec-kit.git ; specify init . --integration claude",
      "Add an ANTHROPIC_API_KEY repo secret (for the Claude PR-review CI).",
      "Optional MCP: cp mcp.example.json .mcp.json and set tokens (GitHub/Sentry).",
    ],
    automation: [
      "Add an ANTHROPIC_API_KEY repo secret (for the scheduled-agent CI).",
      "Optional MCP: cp mcp.example.json .mcp.json and set tokens (n8n / read-only Postgres).",
      "Tune .claude/block-prod.patterns.json for your prod commands.",
    ],
    library: [
      "Set the initial version (package.json / pyproject.toml) and start a [Unreleased] CHANGELOG entry.",
      "Set up publish tooling/account (npm, or twine/uv for PyPI) — see stacks/.",
    ],
  };
  return [...common, ...(per[overlay] || []), "Run the test suites under tests/ to confirm hooks work.", "Full prerequisites & order: see SETUP.md."];
}

/** Fill template placeholders. Pure. `isManifest` swaps the qmd_index value. */
export function fillPlaceholders(text, { name, qmdIndex, isManifest } = {}) {
  let out = text;
  if (name) out = out.split("<PROJECT_NAME>").join(name);
  if (isManifest && qmdIndex) out = out.replace(/("qmd_index"\s*:\s*")[^"]*(")/, `$1${qmdIndex}$2`);
  return out;
}

function printHelp(overlays) {
  console.log(`create-claude-code-template — scaffold a Claude Code project

Usage:
  npx create-claude-code-template <dir> [overlay] [options]

Overlays: ${overlays.join(", ") || "(none found)"}

Options:
  --overlay <name>     overlay to apply (or pass as the 2nd positional)
  --name <name>        fill <PROJECT_NAME> in CLAUDE.md
  --qmd-index <name>   set qmd_index (vault overlay)
  --yes, -y            non-interactive (no prompts)
  --force              write into a non-empty directory
  --help, -h           this help`);
}

async function prompt(question, fallback) {
  const rl = (await import("node:readline/promises")).createInterface({ input: process.stdin, output: process.stdout });
  try { const ans = (await rl.question(question)).trim(); return ans || fallback; } finally { rl.close(); }
}

async function main() {
  const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const overlays = listOverlays(TEMPLATE);
  const args = parseArgs(process.argv.slice(2));

  if (args.help) { printHelp(overlays); process.exit(0); }

  const interactive = process.stdin.isTTY && !args.yes;
  let { target, overlay, name, qmdIndex } = args;

  if (!target) {
    if (!interactive) { console.error("Error: target directory required.\n"); printHelp(overlays); process.exit(1); }
    target = await prompt("Target directory: ", "");
    if (!target) { console.error("Aborted: no target."); process.exit(1); }
  }
  target = resolve(target);

  if (!overlay && interactive) overlay = await prompt(`Overlay [${overlays.join("/")}] (vault): `, "vault");
  overlay = overlay || "vault";
  if (!overlays.includes(overlay)) { console.error(`Error: unknown overlay '${overlay}'. Available: ${overlays.join(", ")}`); process.exit(1); }

  if (existsSync(target) && readdirSync(target).length > 0 && !args.force) {
    console.error(`Error: ${target} is not empty. Re-run with --force to scaffold into it anyway.`);
    process.exit(1);
  }

  if (!name && interactive) name = await prompt(`Project name (${basename(target)}): `, basename(target));
  name = name || basename(target);
  if (overlay === "vault" && !qmdIndex && interactive) qmdIndex = await prompt("QMD index name (vault search): ", "");

  // Scaffold.
  applyOverlay({ template: TEMPLATE, target, overlay, write: true, force: args.force, log: (m) => console.log(`[scaffold] ${m}`) });

  // Fill placeholders.
  const claudePath = join(target, "CLAUDE.md");
  if (existsSync(claudePath)) writeFileSync(claudePath, fillPlaceholders(readFileSync(claudePath, "utf8"), { name }));
  const manifestPath = join(target, "vault-manifest.json");
  if (qmdIndex && existsSync(manifestPath)) {
    writeFileSync(manifestPath, fillPlaceholders(readFileSync(manifestPath, "utf8"), { qmdIndex, isManifest: true }));
  }

  // Dotfile fallback (npm may strip .gitignore from the published tarball).
  mkdirSync(target, { recursive: true });
  if (!existsSync(join(target, ".gitignore"))) writeFileSync(join(target, ".gitignore"), FALLBACK_GITIGNORE);
  if (!existsSync(join(target, ".gitattributes"))) writeFileSync(join(target, ".gitattributes"), FALLBACK_GITATTRIBUTES);

  console.log(`\n✓ Scaffolded base + '${overlay}' into ${target}`);
  console.log("Next steps:");
  for (const step of nextSteps(overlay)) console.log(`  - ${step}`);
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) main().catch((e) => { console.error(e.message); process.exit(1); });
