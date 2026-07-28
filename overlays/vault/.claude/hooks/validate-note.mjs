#!/usr/bin/env node
// PostToolUse hook (matcher: Edit|Write|MultiEdit).
// Vault hygiene: WARNS (never blocks) when a note misses required frontmatter fields or
// has no [[wikilink]]. Required fields come from the nearest vault-manifest.json
// (frontmatter_required.global), so each vault configures its own conventions.
// Contract: to warn, print { hookSpecificOutput: { hookEventName, additionalContext } }.
import { readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";

function readStdin() { try { return readFileSync(0, "utf8"); } catch { return ""; } }

let fp = "";
try {
  const data = JSON.parse(readStdin() || "{}");
  const ti = data.tool_input || {};
  fp = ti.file_path || ti.path || "";
} catch { process.exit(0); }
if (!fp) process.exit(0);

const norm = String(fp).replace(/\\/g, "/");
const base = basename(norm);

// Walk up to find the vault manifest. Read ONCE — it drives what we skip AND what we
// require, so a vault configures the validator without editing this file.
function findManifest(startDir) {
  let dir = startDir;
  for (let i = 0; i < 8; i++) {
    try { return JSON.parse(readFileSync(join(dir, "vault-manifest.json"), "utf8")); }
    catch { /* keep walking */ }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}
const manifest = findManifest(dirname(fp));
const arr = (v, fallback) => (Array.isArray(v) ? v : fallback);

// Skip non-notes and infrastructure files. A vault that keeps prose outside its note
// folders (source dirs, handoff docs, binary refs) ADDS them via
// validation.skip_segments / validation.skip_basenames — the defaults below always apply,
// so a vault never has to re-list `.claude/` just to skip its own `docs/`.
//
// NOTE: segments match as substrings of the ABSOLUTE path. Anchor yours with a leading
// slash ("/docs/") — a bare segment that also names an ancestor directory (e.g. the
// project folder itself) would match every file and silently disable the validator.
const ROOT_DOCS = ["README.md","CHANGELOG.md","CONTRIBUTING.md","ARCHITECTURE.md","CLAUDE.md","AGENTS.md","GEMINI.md",
                   "LICENSE.md","SETUP.md","PROFILES.md","THIRD_PARTY.md"];
const DEFAULT_SKIP = [".claude/",".codex/",".gemini/",".github/",".obsidian/","templates/","thinking/","inbox/"];
const skipSegments = [...DEFAULT_SKIP, ...arr(manifest?.validation?.skip_segments, [])];
const skipBasenames = new Set([...ROOT_DOCS, ...arr(manifest?.validation?.skip_basenames, [])]);
const required = arr(manifest?.frontmatter_required?.global, ["title", "date", "tags"]);

if (!norm.endsWith(".md")) process.exit(0);
if (skipBasenames.has(base) || base.startsWith("README.")) process.exit(0);
for (const seg of skipSegments) if (norm.includes(seg)) process.exit(0);

let content;
try { content = readFileSync(fp, "utf8"); } catch { process.exit(0); }

const warnings = [];
if (!content.startsWith("---")) {
  warnings.push("Missing YAML frontmatter (---).");
} else {
  const parts = content.split("---");
  const fm = parts.length >= 3 ? (parts[1] || "") : "";
  for (const field of required) {
    const esc = field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (!new RegExp("(^|\\n)\\s*" + esc + "\\s*:", "m").test(fm)) {
      warnings.push("Missing `" + field + "` in frontmatter.");
    }
  }
}
if (content.length > 300 && !content.includes("[[")) {
  warnings.push("No [[wikilinks]] — link to at least one other note.");
}

if (warnings.length > 0) {
  const list = warnings.map((w) => "  - " + w).join("\n");
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PostToolUse",
      additionalContext: "Vault hygiene warnings for `" + base + "`:\n" + list,
    },
  }));
}
process.exit(0);
