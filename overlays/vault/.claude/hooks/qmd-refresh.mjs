#!/usr/bin/env node
// PostToolUse hook (matcher: Edit|Write|MultiEdit).
// Debounced, non-blocking trigger that re-indexes the vault with QMD after note
// edits. Runs `qmd update` only (fast BM25); vector `embed` is left to bootstrap
// and explicit reindex so a background run never silently downloads models.
// Spawns a detached worker and returns immediately. Always exits 0.
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveQmdEntry } from "../scripts/lib-qmd.mjs";

const DEBOUNCE_MS = 30_000;
const SKIP = ["/.git/", "/.obsidian/", "/node_modules/"];

/** True when a Write/Edit to filePath should trigger a refresh (.md, not infra). */
export function shouldRefreshForPath(filePath) {
  if (typeof filePath !== "string" || filePath === "") return false;
  if (!filePath.toLowerCase().endsWith(".md")) return false;
  const n = "/" + filePath.replaceAll("\\", "/");
  return !SKIP.some((s) => n.includes(s));
}

/** True when a previous refresh ran recently enough to skip this one. */
export function isDebounced(mtimeMs, nowMs, debounceMs) {
  if (mtimeMs === null) return false;
  const elapsed = nowMs - mtimeMs;
  if (elapsed < 0) return false;
  return elapsed < debounceMs;
}

function readStdin() { try { return readFileSync(0, "utf8"); } catch { return ""; } }

// Only run side effects when invoked as the hook entry, not when imported by tests.
const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  let fp = "";
  try {
    const d = JSON.parse(readStdin() || "{}");
    const ti = d.tool_input || {};
    fp = ti.file_path || ti.path || "";
  } catch { process.exit(0); }

  if (shouldRefreshForPath(fp)) {
    const scriptsDir = resolve(dirname(fileURLToPath(import.meta.url)), "..", "scripts");
    const sentinel = join(scriptsDir, ".qmd-refresh.sentinel");
    let mtime = null;
    try { mtime = statSync(sentinel).mtimeMs; } catch { /* no prior run */ }

    if (!isDebounced(mtime, Date.now(), DEBOUNCE_MS) && resolveQmdEntry() !== null) {
      try { writeFileSync(sentinel, ""); } catch { /* ignore */ }
      const worker = join(scriptsDir, "qmd-refresh-run.mjs");
      const child = spawn(process.execPath, [worker], {
        detached: true, stdio: "ignore", windowsHide: true, cwd: process.cwd(),
      });
      child.on("error", () => { /* silent per hook protocol */ });
      child.unref();
    }
  }
  process.exit(0);
}
