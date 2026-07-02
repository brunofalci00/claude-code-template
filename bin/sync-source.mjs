#!/usr/bin/env node
// bin/sync-source.mjs — source-agnostic vendoring engine. Vendors a CURATED set from a third-party
// clone (ecc, ponytail, …) into this template, per a per-source manifest in config/. Dry-run by default.
// Files are copied VERBATIM (byte-identical to upstream) so re-syncs diff cleanly; provenance is tracked
// centrally in docs/CURATION.md (regenerated between per-source markers), not injected per-file.
//
// Thin wrappers (bin/sync-ecc.mjs, bin/sync-ponytail.mjs) call syncSource() with each source's defaults.
// Direct use: node bin/sync-source.mjs --source <name> --path <clone> [--region <marker>] [--write]
import { existsSync, mkdirSync, readFileSync, writeFileSync, cpSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

export const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function loadManifest(template, manifestFilename) {
  return JSON.parse(readFileSync(join(template, "config", manifestFilename), "utf8"));
}

export function sourceCommit(sourcePath) {
  try { return execFileSync("git", ["-C", sourcePath, "rev-parse", "--short", "HEAD"], { encoding: "utf8" }).trim(); }
  catch { return "unknown"; }
}

/** Build the CURATION ledger table from manifest entries. Pure. `sourceLabel` names the origin column. */
export function curationTable(entries, sourceLabel = "source") {
  const rows = entries.map((e) => `| \`${e.dest}\` | \`${e.src}\` | ${e.layer || "-"} | ${e.kind || "-"} | ${e.why || ""} |`);
  return [`| Destino | Origem (${sourceLabel}) | Camada | Tipo | Porquê |`, "|---|---|---|---|---|", ...rows].join("\n");
}

/** Replace the region between BEGIN/END markers. Pure. Markers absent → text unchanged. */
export function replaceRegion(text, begin, end, replacement) {
  const b = text.indexOf(begin), e = text.indexOf(end);
  if (b === -1 || e === -1 || e < b) return text;
  return text.slice(0, b + begin.length) + "\n" + replacement + "\n" + text.slice(e);
}

/**
 * Vendor one source's curated assets into the template. Dry-run unless write:true.
 * Writes the ledger into the region named by `regionMarker` so multiple sources coexist in one CURATION.md.
 * @returns {{ applied: string[], missing: string[], commit: string }}
 */
export function syncSource({ template = TEMPLATE, sourceName, sourceLabel = sourceName, manifestFilename, sourcePath, regionMarker = "curation-table", write = false, log = () => {} }) {
  if (!sourcePath) throw new Error(`${sourceName || "source"} path required: pass --path <path> or set the source env var`);
  if (!existsSync(sourcePath)) throw new Error(`${sourceName || "source"} clone not found: ${sourcePath}`);
  if (!manifestFilename) throw new Error("manifestFilename required");
  const manifest = loadManifest(template, manifestFilename);
  const commit = sourceCommit(sourcePath);
  const applied = [], missing = [];
  for (const e of manifest.assets) {
    const src = join(sourcePath, e.src), dest = join(template, e.dest);
    if (!existsSync(src)) { missing.push(e.src); log(`MISSING: ${e.src}`); continue; }
    applied.push(e.dest);
    log(`${write ? "copy" : "would copy"}: ${e.src} -> ${e.dest}`);
    if (write) { mkdirSync(dirname(dest), { recursive: true }); cpSync(src, dest, { recursive: true }); }
  }
  const curationPath = join(template, "docs", "CURATION.md");
  if (write && existsSync(curationPath)) {
    const begin = `<!-- BEGIN:${regionMarker} -->`, end = `<!-- END:${regionMarker} -->`;
    const region = `\n*Origem: ${sourceName}@${commit} · ${applied.length} assets vendorizados${missing.length ? ` · ${missing.length} MISSING` : ""}.*\n\n${curationTable(manifest.assets, sourceLabel)}\n`;
    const current = readFileSync(curationPath, "utf8");
    const updated = replaceRegion(current, begin, end, region);
    if (updated !== current) { writeFileSync(curationPath, updated); log(`updated docs/CURATION.md (${sourceName}@${commit})`); }
    else { log(`docs/CURATION.md: region ${regionMarker} absent — ledger unchanged`); }
  }
  return { applied, missing, commit };
}

const isEntry = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntry) {
  const argv = process.argv.slice(2);
  const write = argv.includes("--write");
  const get = (flag) => { const i = argv.indexOf(flag); return i >= 0 && argv[i + 1] ? argv[i + 1] : null; };
  const sourceName = get("--source");
  const sourcePath = get("--path") ? resolve(get("--path")) : null;
  if (!sourceName) { console.error("usage: sync-source.mjs --source <name> --path <clone> [--region <marker>] [--write]"); process.exit(1); }
  const manifestFilename = `${sourceName}-curation.manifest.json`;
  const regionMarker = get("--region") || `curation-table:${sourceName}`;
  try {
    const r = syncSource({ sourceName, manifestFilename, sourcePath, regionMarker, write, log: (m) => console.log(`[${write ? "WRITE" : "DRY "}] ${m}`) });
    console.log(`\n${write ? "Vendored" : "Would vendor"} ${r.applied.length} assets from ${sourceName}@${r.commit}.${r.missing.length ? ` MISSING: ${r.missing.length} (${r.missing.join(", ")})` : ""}`);
    if (!write) console.log("Re-run with --write to apply.");
  } catch (e) { console.error(e.message); process.exit(1); }
}
