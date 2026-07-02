#!/usr/bin/env node
// bin/sync-ecc.mjs — vendor a CURATED set from an ecc (Everything Claude Code) clone into this
// template, per config/ecc-curation.manifest.json. Dry-run by default.
// Files are copied VERBATIM (byte-identical to upstream) so re-syncs diff cleanly; provenance is
// tracked centrally in docs/CURATION.md (regenerated between markers), not injected per-file.
//
// Usage: node bin/sync-ecc.mjs --ecc <path-to-ecc-clone> [--write]
//        ECC_PATH=<path> node bin/sync-ecc.mjs [--write]
import { existsSync, mkdirSync, readFileSync, writeFileSync, cpSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function loadManifest(template = TEMPLATE) {
  return JSON.parse(readFileSync(join(template, "config", "ecc-curation.manifest.json"), "utf8"));
}

export function eccCommit(eccPath) {
  try { return execFileSync("git", ["-C", eccPath, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(); }
  catch { return "unknown"; }
}

/** Build the CURATION ledger table from manifest entries. Pure. */
export function curationTable(entries) {
  const rows = entries.map((e) => `| \`${e.dest}\` | \`${e.src}\` | ${e.layer || "-"} | ${e.kind || "-"} | ${e.why || ""} |`);
  return ["| Destino | Origem (ecc) | Camada | Tipo | Porquê |", "|---|---|---|---|---|", ...rows].join("\n");
}

/** Replace the region between BEGIN/END markers. Pure. Markers absent → text unchanged. */
export function replaceRegion(text, begin, end, replacement) {
  const b = text.indexOf(begin), e = text.indexOf(end);
  if (b === -1 || e === -1 || e < b) return text;
  return text.slice(0, b + begin.length) + "\n" + replacement + "\n" + text.slice(e);
}

export function syncEcc({ template = TEMPLATE, eccPath, write = false, log = () => {} }) {
  if (!eccPath) throw new Error("ecc path required: pass --ecc <path> or set ECC_PATH");
  if (!existsSync(eccPath)) throw new Error(`ecc clone not found: ${eccPath}`);
  const manifest = loadManifest(template);
  const commit = eccCommit(eccPath);
  const applied = [], missing = [];
  for (const e of manifest.assets) {
    const src = join(eccPath, e.src), dest = join(template, e.dest);
    if (!existsSync(src)) { missing.push(e.src); log(`MISSING: ${e.src}`); continue; }
    applied.push(e.dest);
    log(`${write ? "copy" : "would copy"}: ${e.src} -> ${e.dest}`);
    if (write) { mkdirSync(dirname(dest), { recursive: true }); cpSync(src, dest, { recursive: true }); }
  }
  const curationPath = join(template, "docs", "CURATION.md");
  if (write && existsSync(curationPath)) {
    const region = `\n*Origem: ecc@${commit} · ${applied.length} assets vendorizados${missing.length ? ` · ${missing.length} MISSING` : ""}.*\n\n${curationTable(manifest.assets)}\n`;
    const updated = replaceRegion(readFileSync(curationPath, "utf8"), "<!-- BEGIN:curation-table -->", "<!-- END:curation-table -->", region);
    writeFileSync(curationPath, updated);
    log(`updated docs/CURATION.md (ecc@${commit})`);
  }
  return { applied, missing, commit };
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  const argv = process.argv.slice(2);
  const write = argv.includes("--write");
  const ei = argv.indexOf("--ecc");
  const eccPath = ei >= 0 && argv[ei + 1] ? resolve(argv[ei + 1]) : (process.env.ECC_PATH ? resolve(process.env.ECC_PATH) : null);
  try {
    const r = syncEcc({ eccPath, write, log: (m) => console.log(`[${write ? "WRITE" : "DRY "}] ${m}`) });
    console.log(`\n${write ? "Vendored" : "Would vendor"} ${r.applied.length} assets from ecc@${r.commit}.${r.missing.length ? ` MISSING: ${r.missing.length} (${r.missing.join(", ")})` : ""}`);
    if (!write) console.log("Re-run with --write to apply.");
  } catch (e) { console.error(e.message); process.exit(1); }
}
