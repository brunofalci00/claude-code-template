import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { loadManifest, curationTable, replaceRegion, syncEcc } from "../bin/sync-ecc.mjs";

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mk = (p) => mkdtempSync(join(tmpdir(), p));

test("real manifest: non-empty, each asset has src+dest+layer", () => {
  const m = loadManifest(TEMPLATE);
  assert.ok(Array.isArray(m.assets) && m.assets.length > 0);
  for (const a of m.assets) { assert.ok(a.src, "src"); assert.ok(a.dest, "dest"); assert.ok(a.layer, "layer"); }
});

test("curationTable renders a row per entry (pure)", () => {
  const t = curationTable([{ dest: "global/x", src: "skills/x", layer: "global", kind: "skill", why: "w" }]);
  assert.match(t, /\| Destino \|/);
  assert.match(t, /global\/x/);
});

test("replaceRegion swaps between markers, leaves surrounding prose", () => {
  const txt = "A\n<!--B-->\nOLD\n<!--E-->\nZ";
  const out = replaceRegion(txt, "<!--B-->", "<!--E-->", "NEW");
  assert.match(out, /A\n<!--B-->\nNEW\n<!--E-->\nZ/);
  assert.equal(replaceRegion("no markers", "<!--B-->", "<!--E-->", "X"), "no markers");
});

test("syncEcc dry-run reports actions and writes nothing; --write copies + updates ledger", () => {
  const tpl = mk("cct-tpl-"), ecc = mk("cct-ecc-");
  try {
    // fixture template: manifest (1 entry) + docs/CURATION.md with markers
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "ecc-curation.manifest.json"),
      JSON.stringify({ assets: [{ src: "skills/demo/SKILL.md", dest: "global/.claude/skills/demo/SKILL.md", kind: "skill", layer: "global", why: "demo" }] }));
    mkdirSync(join(tpl, "docs"), { recursive: true });
    writeFileSync(join(tpl, "docs", "CURATION.md"), "top\n<!-- BEGIN:curation-table -->\nOLD\n<!-- END:curation-table -->\nbottom\n");
    // fixture ecc: the source file
    mkdirSync(join(ecc, "skills", "demo"), { recursive: true });
    writeFileSync(join(ecc, "skills", "demo", "SKILL.md"), "DEMO");

    const dry = syncEcc({ template: tpl, eccPath: ecc, write: false });
    assert.deepEqual(dry.applied, ["global/.claude/skills/demo/SKILL.md"]);
    assert.equal(dry.missing.length, 0);
    assert.ok(!existsSync(join(tpl, "global")), "dry-run must not write files");

    const wr = syncEcc({ template: tpl, eccPath: ecc, write: true });
    assert.equal(readFileSync(join(tpl, "global", ".claude", "skills", "demo", "SKILL.md"), "utf8"), "DEMO");
    const cur = readFileSync(join(tpl, "docs", "CURATION.md"), "utf8");
    assert.match(cur, /skills\/demo\/SKILL\.md/, "ledger updated with the asset");
    assert.match(cur, /top[\s\S]*bottom/, "surrounding prose preserved");
  } finally { rmSync(tpl, { recursive: true, force: true }); rmSync(ecc, { recursive: true, force: true }); }
});

test("syncEcc reports MISSING sources without failing", () => {
  const tpl = mk("cct-tpl2-"), ecc = mk("cct-ecc2-");
  try {
    mkdirSync(join(tpl, "config"), { recursive: true });
    writeFileSync(join(tpl, "config", "ecc-curation.manifest.json"),
      JSON.stringify({ assets: [{ src: "skills/nope/SKILL.md", dest: "global/.claude/skills/nope/SKILL.md", layer: "global" }] }));
    const r = syncEcc({ template: tpl, eccPath: ecc, write: true });
    assert.deepEqual(r.missing, ["skills/nope/SKILL.md"]);
    assert.equal(r.applied.length, 0);
  } finally { rmSync(tpl, { recursive: true, force: true }); rmSync(ecc, { recursive: true, force: true }); }
});
