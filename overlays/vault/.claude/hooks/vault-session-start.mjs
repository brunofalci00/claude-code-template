#!/usr/bin/env node
// SessionStart hook. Injects a compact vault-context block into the session
// (written as plain markdown to stdout — added to the model's context) and kicks
// off a detached `qmd update` so search is fresh. Never blocks; best-effort.
//
// Set VAULT_SESSION_SKIP_REINDEX=1 to skip the QMD reindex (used by tests).
import { readFileSync, readdirSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { resolveQmdEntry, buildQmdCommand, readQmdIndex, qmdArgs } from "../scripts/lib-qmd.mjs";

const cwd = process.env.CLAUDE_PROJECT_DIR || process.cwd();
try { process.chdir(cwd); } catch { /* stay where we are */ }

// Fire-and-forget incremental reindex (skipped in tests).
if (process.env.VAULT_SESSION_SKIP_REINDEX !== "1") {
  try {
    let manifest = null;
    try { manifest = readFileSync("vault-manifest.json", "utf8"); } catch { /* none */ }
    const entry = resolveQmdEntry();
    if (entry) {
      const { cmd, args, shell } = buildQmdCommand(entry, qmdArgs(readQmdIndex(manifest), ["update"]));
      const child = spawn(cmd, args, { stdio: "ignore", shell, detached: true, windowsHide: true, cwd: tmpdir() });
      child.on("error", () => {});
      child.unref();
    }
  } catch { /* optional */ }
}

const take = (s, n) => s.split(/\r?\n/).slice(0, n).join("\n");
const mdFiles = (dir) => {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".md"))
      .map((e) => e.name).sort();
  } catch { return []; }
};

// Where the vault keeps things. PARA is the default; a vault on another taxonomy
// overrides via `paths` in vault-manifest.json instead of editing this file.
const PATHS = (() => {
  let m = {};
  try { m = JSON.parse(readFileSync("vault-manifest.json", "utf8")) || {}; } catch { /* defaults */ }
  const p = m.paths || {};
  return {
    northStar: p.north_star || "brain/North Star.md",
    brainDir: p.brain_dir || "brain",
    projectsDir: p.projects_dir || "projects",
    inboxDir: p.inbox_dir || "inbox",
  };
})();

function northStar() {
  try { return take(readFileSync(PATHS.northStar, "utf8"), 25); }
  catch { return `(${PATHS.northStar} not found)`; }
}
function brainTopics() {
  const f = mdFiles(PATHS.brainDir).map((n) => `- [[${n.replace(/\.md$/i, "")}]]`);
  return f.length ? f.join("\n") : "(none)";
}
function activeProjects() {
  const f = mdFiles(PATHS.projectsDir).filter((n) => n.toLowerCase() !== "index.md").map((n) => `- ${n.replace(/\.md$/i, "")}`);
  return f.length ? f.join("\n") : "(none)";
}
function inboxLine() {
  const n = mdFiles(PATHS.inboxDir).length;
  return n > 0 ? `${n} item(s) in ${PATHS.inboxDir}/ — run /intake to process.` : `${PATHS.inboxDir}/ is empty.`;
}
function recentChanges() {
  const r = spawnSync("git", ["log", "--oneline", "--since=48 hours ago", "--no-merges"], { encoding: "utf8", timeout: 5000 });
  if (r.status !== 0 || !r.stdout || !r.stdout.trim()) return "(no git history)";
  return r.stdout.trim().split("\n").slice(0, 15).join("\n");
}

const out = [
  "## Session Context",
  "",
  "### North Star (current goals)",
  northStar(),
  "",
  "### Brain topics (read on demand)",
  brainTopics(),
  "",
  "### Active projects",
  activeProjects(),
  "",
  "### Inbox",
  inboxLine(),
  "",
  "### Recent changes (last 48h)",
  recentChanges(),
  "",
  "Search the vault with the `qmd` skill / `mcp__qmd__*` tools before reading files.",
].join("\n");

process.stdout.write(out + "\n");
