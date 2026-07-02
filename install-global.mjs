#!/usr/bin/env node
// install-global.mjs — install the CCT "global layer" into ~/.claude (the hybrid deploy).
// ADDITIVE & NON-CLOBBER by design: it never overwrites your existing custom agents/skills or
// clobbers your settings — so your current spine (session-start, dream, qmd, standup/wrap-up)
// stays intact. Mirrors apply-overlay.mjs. Exports installGlobal() + mergeGlobalSettings() (pure).
//
// Usage (from a clone):
//   node install-global.mjs [--write] [--force] [--home <dir>]
//   (dry-run by default; --home is for tests / non-default HOME)
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { homedir } from "node:os";

/**
 * Merge a global settings fragment into an existing settings object. PURE.
 * - hooks: concat per event (never replaces your hooks)
 * - permissions: union per bucket (deny/ask/allow), de-duped
 * - statusLine: set ONLY if you don't already have one (non-clobber)
 * - env: add ONLY keys you don't already have (non-clobber)
 * - every other existing key (enabledPlugins, model, …) is preserved untouched
 * The apply-overlay merge engine only understands hooks+permissions; this adds the
 * explicit statusLine/env handling the global layer needs (review finding A2).
 */
export function mergeGlobalSettings(base, frag) {
  const out = { ...base };
  if (frag.hooks) {
    out.hooks = { ...(base.hooks || {}) };
    for (const [ev, entries] of Object.entries(frag.hooks)) out.hooks[ev] = [...(out.hooks[ev] || []), ...entries];
  }
  if (frag.permissions) {
    out.permissions = { ...(base.permissions || {}) };
    for (const k of ["deny", "ask", "allow"]) {
      if (frag.permissions[k]) out.permissions[k] = [...new Set([...(out.permissions[k] || []), ...frag.permissions[k]])];
    }
  }
  if (frag.statusLine && !base.statusLine) out.statusLine = frag.statusLine;
  if (frag.env) {
    out.env = { ...(base.env || {}) };
    for (const [k, v] of Object.entries(frag.env)) if (!(k in out.env)) out.env[k] = v;
  }
  return out;
}

/** Recursively copy src→dest, skipping files that already exist (unless force). */
function copyTreeNonClobber(src, dest, { write, force, record }) {
  for (const e of readdirSync(src, { withFileTypes: true })) {
    const s = join(src, e.name), d = join(dest, e.name);
    if (e.isDirectory()) { if (write) mkdirSync(d, { recursive: true }); copyTreeNonClobber(s, d, { write, force, record }); }
    else if (existsSync(d) && !force) { record(`skip (exists): ${d}`); }
    else { record(`${existsSync(d) ? "overwrite" : "copy"}: ${d}`); if (write) { mkdirSync(dirname(d), { recursive: true }); copyFileSync(s, d); } }
  }
}

/**
 * Install <template>/global/ into <home>/.claude. Dry-run unless write:true.
 * @returns {{ applied: string[] }}
 */
export function installGlobal({ template, home = homedir(), write = false, force = false, version = "0.0.0", gitCommit = "unknown", log = () => {} }) {
  const globalDir = join(template, "global");
  if (!existsSync(globalDir)) throw new Error("global/ layer not found in template");
  const applied = [];
  const record = (m) => { applied.push(m); log(m); };
  const claudeHome = join(home, ".claude");

  // 1) copy global/.claude/* into ~/.claude (non-clobber)
  const srcClaude = join(globalDir, ".claude");
  if (existsSync(srcClaude)) { if (write) mkdirSync(claudeHome, { recursive: true }); copyTreeNonClobber(srcClaude, claudeHome, { write, force, record }); }

  // 2) merge settings.fragment.json → ~/.claude/settings.json (with a backup)
  const fragPath = join(globalDir, "settings.fragment.json");
  if (existsSync(fragPath)) {
    const target = join(claudeHome, "settings.json");
    record(`merge settings.fragment.json -> ${target}`);
    if (write) {
      const frag = JSON.parse(readFileSync(fragPath, "utf8"));
      const base = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
      if (existsSync(target)) { writeFileSync(target + ".cct-bak", readFileSync(target)); record(`backup: ${target}.cct-bak`); }
      mkdirSync(claudeHome, { recursive: true });
      writeFileSync(target, JSON.stringify(mergeGlobalSettings(base, frag), null, 2) + "\n");
    }
  }

  // 3) CLAUDE.global.md → ~/.claude/CLAUDE.md (only if absent)
  const cg = join(globalDir, "CLAUDE.global.md");
  if (existsSync(cg)) {
    const target = join(claudeHome, "CLAUDE.md");
    if (existsSync(target) && !force) record(`skip (exists): ${target}`);
    else { record(`${existsSync(target) ? "overwrite" : "create"}: ${target}`); if (write) { mkdirSync(claudeHome, { recursive: true }); copyFileSync(cg, target); } }
  }

  // 4) provenance marker (enables clean rollback)
  if (write) { mkdirSync(claudeHome, { recursive: true }); writeFileSync(join(claudeHome, ".cct-global"), `version=${version}\ncommit=${gitCommit}\n`); record(`marker: .cct-global`); }
  return { applied };
}

// --- CLI entry ---------------------------------------------------------------
const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  const TEMPLATE = dirname(fileURLToPath(import.meta.url));
  const argv = process.argv.slice(2);
  const write = argv.includes("--write");
  const force = argv.includes("--force");
  const hi = argv.indexOf("--home");
  const home = hi >= 0 && argv[hi + 1] ? resolve(argv[hi + 1]) : homedir();
  let version = "0.0.0";
  try { version = JSON.parse(readFileSync(join(TEMPLATE, "package.json"), "utf8")).version || version; } catch { /* ignore */ }
  const mode = write ? "WRITE" : "DRY ";
  try {
    installGlobal({ template: TEMPLATE, home, write, force, version, log: (m) => console.log(`[${mode}] ${m}`) });
    console.log(write
      ? `\nGlobal layer installed to ${join(home, ".claude")} (additive, non-clobber). Restart Claude Code.`
      : `\nDry run. Re-run with --write to apply to ${join(home, ".claude")}.`);
  } catch (e) { console.error(e.message); process.exit(1); }
}
