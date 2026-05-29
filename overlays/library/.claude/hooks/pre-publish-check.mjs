#!/usr/bin/env node
// PreToolUse hook (matcher: Bash). When the command publishes a package, block it unless the
// release looks ready: the version must be bumped past the latest git tag, and the CHANGELOG
// must have an entry (a [version] section or non-empty [Unreleased]). Deterministic, fast.
// Deeper API/breaking-change judgement is the /api-check command + api-reviewer subagent.
//
// Deny contract: print { hookSpecificOutput: { permissionDecision: "deny", ... } } + exit 0.
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const normVer = (v) => String(v || "").replace(/^v/i, "").trim();

function changelogReady(changelogText, ver) {
  const text = changelogText || "";
  const esc = ver.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp("^##\\s*\\[?" + esc + "\\]?", "m").test(text)) return true; // [version] heading
  const m = text.match(/##\s*\[?unreleased\]?[^\n]*\n([\s\S]*?)(?=\n##\s|$)/i);
  return !!(m && m[1].trim().length > 0); // non-empty Unreleased section
}

/**
 * Pure readiness analysis. Returns an array of human-readable problems (empty = ready).
 */
export function analyzePublishReadiness({ version, latestTag, changelogText }) {
  const findings = [];
  const ver = normVer(version);
  const tag = normVer(latestTag);
  if (!ver) { findings.push("could not determine the package version"); return findings; }
  if (tag && ver === tag) {
    findings.push(`version ${ver} is already released (matches the latest tag) — it was not bumped`);
  }
  if (!changelogReady(changelogText, ver)) {
    findings.push(`no CHANGELOG entry for ${ver} — add a [${ver}] section or fill [Unreleased]`);
  }
  return findings;
}

function readStdin() { try { return readFileSync(0, "utf8"); } catch { return ""; } }
const isPublish = (cmd) => /\b(npm|pnpm|yarn)\s+publish\b/.test(cmd) || /\btwine\s+upload\b/.test(cmd) || /\bpoetry\s+publish\b/.test(cmd);

function readVersion(root) {
  try { return JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version || ""; } catch { /* not npm */ }
  try {
    const t = readFileSync(join(root, "pyproject.toml"), "utf8");
    const m = t.match(/^\s*version\s*=\s*["']([^"']+)["']/m);
    if (m) return m[1];
  } catch { /* not python */ }
  return "";
}
function latestGitTag(root) {
  const r = spawnSync("git", ["describe", "--tags", "--abbrev=0"], { cwd: root, encoding: "utf8", timeout: 5000 });
  return r.status === 0 ? (r.stdout || "").trim() : null;
}
function readChangelog(root) {
  try { return readFileSync(join(root, "CHANGELOG.md"), "utf8"); } catch { return ""; }
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  let cmd = "";
  try { const d = JSON.parse(readStdin() || "{}"); cmd = (d.tool_input && d.tool_input.command) || ""; }
  catch { process.exit(0); }

  if (isPublish(cmd)) {
    const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
    const findings = analyzePublishReadiness({
      version: readVersion(root), latestTag: latestGitTag(root), changelogText: readChangelog(root),
    });
    if (findings.length > 0) {
      process.stdout.write(JSON.stringify({
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason:
            "Publish blocked — release isn't ready:\n" + findings.map((f) => "  - " + f).join("\n") +
            "\nRun /release to bump the version, update the CHANGELOG, and tag.",
        },
      }));
      process.exit(0);
    }
  }
  process.exit(0);
}
