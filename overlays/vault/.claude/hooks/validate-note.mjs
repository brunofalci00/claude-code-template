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

// Skip non-notes and infrastructure files.
const ROOT_DOCS = new Set(["README.md","CHANGELOG.md","CONTRIBUTING.md","ARCHITECTURE.md","CLAUDE.md","AGENTS.md","GEMINI.md"]);
const SKIP_SEGMENTS = [".claude/",".codex/",".gemini/",".github/",".obsidian/","templates/","thinking/","inbox/"];
if (!norm.endsWith(".md")) process.exit(0);
if (ROOT_DOCS.has(base) || base.startsWith("README.")) process.exit(0);
for (const seg of SKIP_SEGMENTS) if (norm.includes(seg)) process.exit(0);

// Walk up to find the vault manifest and read required global fields.
function requiredFields(startDir) {
  let dir = startDir;
  for (let i = 0; i < 8; i++) {
    try {
      const m = JSON.parse(readFileSync(join(dir, "vault-manifest.json"), "utf8"));
      const req = m && m.frontmatter_required && m.frontmatter_required.global;
      if (Array.isArray(req)) return req;
    } catch { /* keep walking */ }
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return ["title", "date", "tags"]; // sensible default
}

let content;
try { content = readFileSync(fp, "utf8"); } catch { process.exit(0); }

const warnings = [];
if (!content.startsWith("---")) {
  warnings.push("Missing YAML frontmatter (---).");
} else {
  const parts = content.split("---");
  const fm = parts.length >= 3 ? (parts[1] || "") : "";
  for (const field of requiredFields(dirname(fp))) {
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
