#!/usr/bin/env node
// apply-overlay.mjs — scaffold a project from this template: copy the base layer,
// layer an overlay on top, merge the overlay's settings fragment into settings.json,
// and append its CLAUDE section. Dry-run by default; pass --write to apply.
//
// Usage (from a clone):
//   node apply-overlay.mjs <target-dir> [overlay] [--write] [--force]
// The reusable core is exported as applyOverlay() so bin/cli.mjs (the npx installer)
// can reuse the exact same logic.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Apply the base layer + one overlay into `target`.
 * @param {object} o
 * @param {string} o.template  absolute path to the template root (contains base files + overlays/)
 * @param {string} o.target    absolute path to the destination project
 * @param {string} o.overlay   overlay name under overlays/ (e.g. "vault")
 * @param {boolean} [o.write]   actually write (false = dry-run)
 * @param {(m:string)=>void} [o.log]
 * @returns {{ applied: string[] }}  list of actions (for logging/tests)
 */
export function applyOverlay({ template, target, overlay, write = false, force = false, log = () => {} }) {
  const overlayDir = join(template, "overlays", overlay);
  if (!existsSync(overlayDir)) throw new Error(`Overlay not found: overlays/${overlay}`);
  const applied = [];
  const record = (msg) => { applied.push(msg); log(msg); };
  const doCopy = (src, dest) => { if (write) { mkdirSync(target, { recursive: true }); cpSync(src, dest, { recursive: true }); } };

  // Guards (só quando grava; dry-run é informativo e não escreve nada).
  if (write) {
    const markerPath = join(target, ".claude", ".cct-overlay");
    if (existsSync(markerPath)) {
      const existing = readFileSync(markerPath, "utf8").trim();
      if (existing && existing !== overlay) {
        throw new Error(
          `Target already has the '${existing}' overlay applied (.claude/.cct-overlay). ` +
          `Stacking a different overlay is not supported — one overlay per project. ` +
          `To combine layers, merge manually (see docs/ADOPTING.md).`);
      }
      // marker ausente/igual/em branco → cai no guard de não-vazio abaixo (exige force).
    }
    if (existsSync(target) && readdirSync(target).length > 0 && !force) {
      throw new Error(`${target} is not empty. Pass force:true (--force) to scaffold into it anyway.`);
    }
  }

  // 1) Base layer — top-level entries copied verbatim.
  const BASE_ENTRIES = ["CLAUDE.md", ".claude", "docs", "tests", ".gitignore", ".gitattributes"];
  for (const entry of BASE_ENTRIES) {
    const src = join(template, entry);
    if (!existsSync(src)) continue;
    record(`base: ${entry}`);
    doCopy(src, join(target, entry));
  }

  // 2) Overlay directories — content/ mirrors into target root; the rest merge by name.
  const dirMap = [["content", "."], [".claude", ".claude"], [".github", ".github"], ["stacks", "stacks"], ["tests", "tests"]];
  for (const [from, to] of dirMap) {
    const src = join(overlayDir, from);
    if (!existsSync(src)) continue;
    const dest = to === "." ? target : join(target, to);
    record(`overlay/${overlay}: ${from}/`);
    doCopy(src, dest);
  }

  // 2b) Overlay root FILES — copy every top-level file except specially-handled ones.
  const SKIP_ROOT_FILES = new Set(["settings.fragment.json", "README.md"]);
  for (const entry of readdirSync(overlayDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const name = entry.name;
    if (SKIP_ROOT_FILES.has(name)) continue;
    if (name.startsWith("CLAUDE.") && name.endsWith(".md")) continue; // appended in step 4
    record(`overlay/${overlay}: ${name}`);
    doCopy(join(overlayDir, name), join(target, name));
  }

  // 3) Merge the settings fragment into the target's .claude/settings.json.
  const fragPath = join(overlayDir, "settings.fragment.json");
  if (existsSync(fragPath)) {
    record(`merge settings.fragment.json -> .claude/settings.json`);
    if (write) {
      const targetSettings = join(target, ".claude", "settings.json");
      const frag = JSON.parse(readFileSync(fragPath, "utf8"));
      const base = existsSync(targetSettings) ? JSON.parse(readFileSync(targetSettings, "utf8")) : {};
      base.hooks = base.hooks || {};
      for (const [event, entries] of Object.entries(frag.hooks || {})) {
        base.hooks[event] = [...(base.hooks[event] || []), ...entries];
      }
      if (frag.permissions) {
        base.permissions = base.permissions || {};
        for (const k of ["deny", "ask", "allow"]) {
          if (frag.permissions[k]) base.permissions[k] = [...new Set([...(base.permissions[k] || []), ...frag.permissions[k]])];
        }
      }
      mkdirSync(join(target, ".claude"), { recursive: true });
      writeFileSync(targetSettings, JSON.stringify(base, null, 2) + "\n");
    }
  }

  // 4) Append the overlay's CLAUDE section (CLAUDE.<overlay>.md) to the target CLAUDE.md.
  const claudeSection = join(overlayDir, `CLAUDE.${overlay}.md`);
  if (existsSync(claudeSection)) {
    record(`append CLAUDE.${overlay}.md -> CLAUDE.md`);
    if (write) appendFileSync(join(target, "CLAUDE.md"), "\n" + readFileSync(claudeSection, "utf8"));
  }

  // Provenance: registra qual overlay foi aplicado (recusa stacking de outro no re-apply).
  if (write) {
    mkdirSync(join(target, ".claude"), { recursive: true });
    writeFileSync(join(target, ".claude", ".cct-overlay"), overlay + "\n");
    record(`marker: .claude/.cct-overlay (${overlay})`);
  }

  return { applied };
}

/** List overlay names available under <template>/overlays/. */
export function listOverlays(template) {
  try {
    return readdirSync(join(template, "overlays"), { withFileTypes: true })
      .filter((e) => e.isDirectory()).map((e) => e.name).sort();
  } catch { return []; }
}

// --- CLI entry (clone usage) ---------------------------------------------------
const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  const TEMPLATE = dirname(fileURLToPath(import.meta.url));
  const argv = process.argv.slice(2);
  const write = argv.includes("--write");
  const force = argv.includes("--force");
  const positional = argv.filter((a) => !a.startsWith("--"));
  const target = positional[0] ? resolve(positional[0]) : null;
  const overlay = positional[1] || "vault";
  if (!target) { console.error("Usage: node apply-overlay.mjs <target-dir> [overlay] [--write] [--force]"); process.exit(1); }
  const mode = write ? "WRITE" : "DRY ";
  try {
    applyOverlay({ template: TEMPLATE, target, overlay, write, force, log: (m) => console.log(`[${mode}] ${m}`) });
  } catch (e) { console.error(e.message); process.exit(1); }
  const nextSteps = overlay === "vault"
    ? "set qmd_index in vault-manifest.json, then run tests."
    : "fill the <placeholders> in CLAUDE.md, optionally rename mcp.example.json to .mcp.json, then run tests.";
  console.log(write ? `\nApplied base + '${overlay}' overlay to ${target}. Next: ${nextSteps}` : `\nDry run. Re-run with --write to apply to ${target}.`);
}
