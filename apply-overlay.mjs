#!/usr/bin/env node
// apply-overlay.mjs — scaffold a project from this template: copy the base layer,
// layer an overlay on top, merge the overlay's settings fragment into settings.json,
// and append its CLAUDE section. Dry-run by default; pass --write to apply.
//
// Usage:
//   node apply-overlay.mjs <target-dir> [overlay] [--write]
//   node apply-overlay.mjs ../my-vault vault --write
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const TEMPLATE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const write = argv.includes("--write");
const positional = argv.filter((a) => !a.startsWith("--"));
const target = positional[0] ? resolve(positional[0]) : null;
const overlay = positional[1] || "vault";

if (!target) {
  console.error("Usage: node apply-overlay.mjs <target-dir> [overlay] [--write]");
  process.exit(1);
}
const overlayDir = join(TEMPLATE, "overlays", overlay);
if (!existsSync(overlayDir)) {
  console.error(`Overlay not found: overlays/${overlay}`);
  process.exit(1);
}

const mode = write ? "WRITE" : "DRY ";
const log = (msg) => console.log(`[${mode}] ${msg}`);

// 1) Base layer — top-level entries copied verbatim.
const BASE_ENTRIES = ["CLAUDE.md", ".claude", "docs", "tests", ".gitignore", ".gitattributes"];
for (const entry of BASE_ENTRIES) {
  const src = join(TEMPLATE, entry);
  if (!existsSync(src)) continue;
  log(`base: ${entry} -> ${join(target, entry)}`);
  if (write) { mkdirSync(target, { recursive: true }); cpSync(src, join(target, entry), { recursive: true }); }
}

// 2) Overlay directories — known dirs with bespoke destinations.
//    content/ mirrors into the target root; the rest merge by name.
const dirMap = [
  ["content", "."],            // content/* -> target root (vault overlay)
  [".claude", ".claude"],      // merge hooks/scripts/commands/skills/agents
  [".github", ".github"],      // merge overlay CI workflows
  ["stacks", "stacks"],        // stack adapter docs
  ["tests", "tests"],          // overlay tests join base tests/
];
for (const [from, to] of dirMap) {
  const src = join(overlayDir, from);
  if (!existsSync(src)) continue;
  const dest = to === "." ? target : join(target, to);
  log(`overlay/${overlay}: ${from}/ -> ${dest}`);
  if (write) { mkdirSync(target, { recursive: true }); cpSync(src, dest, { recursive: true }); }
}

// 2b) Overlay root FILES — copy every top-level file into the target root, except the
//     ones handled specially (settings.fragment.json merged in step 3; CLAUDE.<overlay>.md
//     appended in step 4; README.md is the overlay's own doc). This avoids whack-a-mole as
//     overlays add root files (vault-manifest.json, constitution.md, CHANGELOG.md, mcp.example.json, ...).
const SKIP_ROOT_FILES = new Set(["settings.fragment.json", "README.md"]);
for (const entry of readdirSync(overlayDir, { withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const name = entry.name;
  if (SKIP_ROOT_FILES.has(name)) continue;
  if (name.startsWith("CLAUDE.") && name.endsWith(".md")) continue; // appended in step 4
  log(`overlay/${overlay}: ${name} -> ${join(target, name)}`);
  if (write) { mkdirSync(target, { recursive: true }); cpSync(join(overlayDir, name), join(target, name)); }
}

// 3) Merge the settings fragment into the target's .claude/settings.json.
const fragPath = join(overlayDir, "settings.fragment.json");
const targetSettings = join(target, ".claude", "settings.json");
if (existsSync(fragPath)) {
  log(`merge settings.fragment.json -> .claude/settings.json`);
  if (write) {
    const frag = JSON.parse(readFileSync(fragPath, "utf8"));
    const base = existsSync(targetSettings) ? JSON.parse(readFileSync(targetSettings, "utf8")) : {};
    base.hooks = base.hooks || {};
    for (const [event, entries] of Object.entries(frag.hooks || {})) {
      base.hooks[event] = [...(base.hooks[event] || []), ...entries];
    }
    if (frag.permissions) {
      base.permissions = base.permissions || {};
      for (const k of ["deny", "ask", "allow"]) {
        if (frag.permissions[k]) {
          base.permissions[k] = [...new Set([...(base.permissions[k] || []), ...frag.permissions[k]])];
        }
      }
    }
    writeFileSync(targetSettings, JSON.stringify(base, null, 2) + "\n");
  }
}

// 4) Append the overlay's CLAUDE section (CLAUDE.<overlay>.md) to the target CLAUDE.md.
const claudeSection = join(overlayDir, `CLAUDE.${overlay}.md`);
if (existsSync(claudeSection)) {
  log(`append CLAUDE.${overlay}.md -> CLAUDE.md`);
  if (write) {
    const section = readFileSync(claudeSection, "utf8");
    appendFileSync(join(target, "CLAUDE.md"), "\n" + section);
  }
}

const nextSteps = overlay === "vault"
  ? "set qmd_index in vault-manifest.json, then run tests."
  : "fill the <placeholders> in CLAUDE.md, optionally rename mcp.example.json to .mcp.json, then run tests.";
console.log(write
  ? `\nApplied base + '${overlay}' overlay to ${target}. Next: ${nextSteps}`
  : `\nDry run. Re-run with --write to apply to ${target}.`);
