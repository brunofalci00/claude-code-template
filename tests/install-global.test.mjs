import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { installGlobal, mergeGlobalSettings } from "../install-global.mjs";

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mkHome = () => mkdtempSync(join(tmpdir(), "cct-home-"));

test("mergeGlobalSettings: hooks concat, perms union, statusLine/env non-clobber, other keys preserved", () => {
  const base = { enabledPlugins: ["p"], hooks: { SessionStart: [{ a: 1 }] }, permissions: { allow: ["X"] }, statusLine: { keep: true }, env: { A: "1" } };
  const frag = { hooks: { SessionStart: [{ b: 2 }], Stop: [{ c: 3 }] }, permissions: { allow: ["X", "Y"], deny: ["Z"] }, statusLine: { should: "not apply" }, env: { A: "nope", B: "2" } };
  const m = mergeGlobalSettings(base, frag);
  assert.deepEqual(m.enabledPlugins, ["p"], "existing key preserved");
  assert.equal(m.hooks.SessionStart.length, 2, "hooks concat, not replace");
  assert.equal(m.hooks.Stop.length, 1, "new event added");
  assert.deepEqual(m.permissions.allow, ["X", "Y"], "allow union+dedup");
  assert.deepEqual(m.permissions.deny, ["Z"], "deny added");
  assert.deepEqual(m.statusLine, { keep: true }, "statusLine NOT overwritten");
  assert.equal(m.env.A, "1", "existing env key NOT overwritten");
  assert.equal(m.env.B, "2", "new env key added");
});

test("global fragment ships NO SessionStart hook (protects the spine — A1)", () => {
  const frag = JSON.parse(readFileSync(join(TEMPLATE, "global", "settings.fragment.json"), "utf8"));
  assert.ok(!(frag.hooks && frag.hooks.SessionStart), "global layer must not add a SessionStart hook");
});

test("dry-run writes nothing", () => {
  const h = mkHome();
  try {
    const r = installGlobal({ template: TEMPLATE, home: h, write: false });
    assert.ok(r.applied.length > 0, "dry-run should report actions");
    assert.ok(!existsSync(join(h, ".claude")), "dry-run must not write");
  } finally { rmSync(h, { recursive: true, force: true }); }
});

test("--write installs global assets + provenance marker", () => {
  const h = mkHome();
  try {
    installGlobal({ template: TEMPLATE, home: h, write: true, version: "9.9.9" });
    assert.ok(existsSync(join(h, ".claude", "skills", "context-router", "SKILL.md")), "context-router skill not installed");
    assert.ok(existsSync(join(h, ".claude", "context-budget.json")), "context-budget.json not installed");
    assert.ok(existsSync(join(h, ".claude", "CLAUDE.md")), "global CLAUDE.md not created");
    assert.match(readFileSync(join(h, ".claude", ".cct-global"), "utf8"), /version=9\.9\.9/);
  } finally { rmSync(h, { recursive: true, force: true }); }
});

test("non-clobber: an existing custom file is preserved (spine safe)", () => {
  const h = mkHome();
  try {
    mkdirSync(join(h, ".claude", "skills", "context-router"), { recursive: true });
    writeFileSync(join(h, ".claude", "skills", "context-router", "SKILL.md"), "MINE");
    installGlobal({ template: TEMPLATE, home: h, write: true });
    assert.equal(readFileSync(join(h, ".claude", "skills", "context-router", "SKILL.md"), "utf8"), "MINE", "must not overwrite custom skill");
  } finally { rmSync(h, { recursive: true, force: true }); }
});

test("settings merge preserves existing hooks/plugins and writes a backup", () => {
  const h = mkHome();
  try {
    mkdirSync(join(h, ".claude"), { recursive: true });
    writeFileSync(join(h, ".claude", "settings.json"), JSON.stringify({ enabledPlugins: ["superpowers"], hooks: { SessionStart: [{ mine: true }] } }));
    installGlobal({ template: TEMPLATE, home: h, write: true });
    const s = JSON.parse(readFileSync(join(h, ".claude", "settings.json"), "utf8"));
    assert.deepEqual(s.enabledPlugins, ["superpowers"], "enabledPlugins preserved");
    assert.equal(s.hooks.SessionStart.length, 1, "existing SessionStart intact (global adds none)");
    assert.equal(s.env.CCT_GLOBAL, "1", "global env applied");
    assert.ok(existsSync(join(h, ".claude", "settings.json.cct-bak")), "backup missing");
  } finally { rmSync(h, { recursive: true, force: true }); }
});
