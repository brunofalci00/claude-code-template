import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadManifest, curationTable, replaceRegion, syncSource } from "../bin/sync-source.mjs";

const mk = (p) => mkdtempSync(join(tmpdir(), p));

test("loadManifest reads the named manifest file (source-agnostic)", () => {
  const tpl = mk("cct-src-lm-");
  try {
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "demo-curation.manifest.json"), JSON.stringify({ assets: [{ src: "a", dest: "b", layer: "global" }] }));
    const m = loadManifest(tpl, "demo-curation.manifest.json");
    assert.equal(m.assets.length, 1);
  } finally { rmSync(tpl, { recursive: true, force: true }); }
});

test("curationTable: header uses the sourceLabel, one row per entry (pure)", () => {
  const t = curationTable([{ dest: "global/x", src: "skills/x", layer: "global", kind: "skill", why: "w" }], "ponytail");
  assert.match(t, /\| Destino \| Origem \(ponytail\) \|/);
  assert.match(t, /global\/x/);
});

test("replaceRegion targets the exact marker; distinct markers are mutually non-substring", () => {
  const txt = "A\n<!-- BEGIN:curation-table -->\nECC\n<!-- END:curation-table -->\nMID\n<!-- BEGIN:curation-table:ponytail -->\nOLD\n<!-- END:curation-table:ponytail -->\nZ";
  const out = replaceRegion(txt, "<!-- BEGIN:curation-table:ponytail -->", "<!-- END:curation-table:ponytail -->", "NEW");
  assert.match(out, /<!-- BEGIN:curation-table -->\nECC\n<!-- END:curation-table -->/, "the plain ecc region is left untouched");
  assert.match(out, /<!-- BEGIN:curation-table:ponytail -->\nNEW\n<!-- END:curation-table:ponytail -->/, "only the ponytail region is swapped");
});

test("syncSource dry-run reports actions and writes nothing", () => {
  const tpl = mk("cct-src-tpl-"), src = mk("cct-src-clone-");
  try {
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "demo-curation.manifest.json"),
      JSON.stringify({ assets: [{ src: "skills/demo/SKILL.md", dest: "global/.claude/skills/demo/SKILL.md", kind: "skill", layer: "global", why: "demo" }] }));
    mkdirSync(join(src, "skills", "demo"), { recursive: true });
    writeFileSync(join(src, "skills", "demo", "SKILL.md"), "DEMO");

    const dry = syncSource({ template: tpl, sourceName: "demo", manifestFilename: "demo-curation.manifest.json", sourcePath: src, regionMarker: "curation-table:demo", write: false });
    assert.deepEqual(dry.applied, ["global/.claude/skills/demo/SKILL.md"]);
    assert.equal(dry.missing.length, 0);
    assert.ok(!existsSync(join(tpl, "global")), "dry-run must not write files");
  } finally { rmSync(tpl, { recursive: true, force: true }); rmSync(src, { recursive: true, force: true }); }
});

test("syncSource --write copies verbatim + fills its OWN region, leaving a sibling region intact", () => {
  const tpl = mk("cct-src-tpl2-"), src = mk("cct-src-clone2-");
  try {
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "ponytail-curation.manifest.json"),
      JSON.stringify({ assets: [{ src: "skills/ponytail/SKILL.md", dest: "global/.claude/skills/ponytail/SKILL.md", kind: "skill", layer: "global", why: "lazy" }] }));
    mkdirSync(join(tpl, "docs"), { recursive: true });
    // CURATION.md carrying BOTH an ecc (plain) region and a ponytail region
    writeFileSync(join(tpl, "docs", "CURATION.md"),
      "top\n<!-- BEGIN:curation-table -->\nECC-KEEP\n<!-- END:curation-table -->\nmid\n<!-- BEGIN:curation-table:ponytail -->\nOLD\n<!-- END:curation-table:ponytail -->\nbottom\n");
    mkdirSync(join(src, "skills", "ponytail"), { recursive: true });
    writeFileSync(join(src, "skills", "ponytail", "SKILL.md"), "LAZY-DEV");

    const wr = syncSource({ template: tpl, sourceName: "ponytail", sourceLabel: "ponytail", manifestFilename: "ponytail-curation.manifest.json", sourcePath: src, regionMarker: "curation-table:ponytail", write: true });
    assert.deepEqual(wr.applied, ["global/.claude/skills/ponytail/SKILL.md"]);
    assert.equal(readFileSync(join(tpl, "global", ".claude", "skills", "ponytail", "SKILL.md"), "utf8"), "LAZY-DEV");
    const cur = readFileSync(join(tpl, "docs", "CURATION.md"), "utf8");
    assert.match(cur, /ECC-KEEP/, "the sibling ecc region must be left intact");
    assert.match(cur, /Origem \(ponytail\)/, "ponytail table header written");
    assert.match(cur, /skills\/ponytail\/SKILL\.md/, "ponytail region filled with the asset");
    assert.doesNotMatch(cur, /OLD/, "old ponytail region content replaced");
    assert.match(cur, /top[\s\S]*bottom/, "surrounding prose preserved");
  } finally { rmSync(tpl, { recursive: true, force: true }); rmSync(src, { recursive: true, force: true }); }
});

test("syncSource reports MISSING sources without failing", () => {
  const tpl = mk("cct-src-tpl3-"), src = mk("cct-src-clone3-");
  try {
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "demo-curation.manifest.json"),
      JSON.stringify({ assets: [{ src: "skills/nope/SKILL.md", dest: "global/.claude/skills/nope/SKILL.md", layer: "global" }] }));
    const r = syncSource({ template: tpl, sourceName: "demo", manifestFilename: "demo-curation.manifest.json", sourcePath: src, write: true });
    assert.deepEqual(r.missing, ["skills/nope/SKILL.md"]);
    assert.equal(r.applied.length, 0);
  } finally { rmSync(tpl, { recursive: true, force: true }); rmSync(src, { recursive: true, force: true }); }
});

test("syncSource throws when sourcePath is missing or absent", () => {
  const tpl = mk("cct-src-tpl4-");
  try {
    assert.throws(() => syncSource({ template: tpl, sourceName: "demo", manifestFilename: "demo-curation.manifest.json", sourcePath: null, write: false }), /path required/);
    assert.throws(() => syncSource({ template: tpl, sourceName: "demo", manifestFilename: "demo-curation.manifest.json", sourcePath: join(tmpdir(), "definitely-absent-xyz-123"), write: false }), /not found/);
  } finally { rmSync(tpl, { recursive: true, force: true }); }
});

test("syncSource: absent ledger region is an honest no-op (no 'updated' log, file untouched)", () => {
  const tpl = mk("cct-src-tpl5-"), src = mk("cct-src-clone5-");
  try {
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "demo-curation.manifest.json"),
      JSON.stringify({ assets: [{ src: "skills/demo/SKILL.md", dest: "global/.claude/skills/demo/SKILL.md", layer: "global" }] }));
    mkdirSync(join(src, "skills", "demo"), { recursive: true });
    writeFileSync(join(src, "skills", "demo", "SKILL.md"), "DEMO");
    mkdirSync(join(tpl, "docs"), { recursive: true });
    // CURATION.md has an ecc region but NOT the demo region
    const before = "top\n<!-- BEGIN:curation-table -->\nECC\n<!-- END:curation-table -->\nbottom\n";
    writeFileSync(join(tpl, "docs", "CURATION.md"), before);
    const logs = [];
    syncSource({ template: tpl, sourceName: "demo", manifestFilename: "demo-curation.manifest.json", sourcePath: src, regionMarker: "curation-table:demo", write: true, log: (m) => logs.push(m) });
    assert.equal(readFileSync(join(tpl, "docs", "CURATION.md"), "utf8"), before, "absent region → CURATION.md untouched");
    assert.ok(logs.some((m) => /region curation-table:demo absent/.test(m)), "logs an honest 'absent' message");
    assert.ok(!logs.some((m) => /updated docs\/CURATION\.md/.test(m)), "must not claim it updated the ledger");
  } finally { rmSync(tpl, { recursive: true, force: true }); rmSync(src, { recursive: true, force: true }); }
});
