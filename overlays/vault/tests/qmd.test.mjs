// Unit tests for the QMD helpers — pure functions only, so they run without
// @tobilu/qmd installed. Run: node --test overlays/vault/tests/qmd.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildQmdCommand, readQmdIndex, qmdArgs } from "../.claude/scripts/lib-qmd.mjs";
import { shouldRefreshForPath, isDebounced } from "../.claude/hooks/qmd-refresh.mjs";

test("buildQmdCommand runs node directly when the entry resolves", () => {
  const r = buildQmdCommand("/x/qmd.js", ["update"]);
  assert.equal(r.shell, false);
  assert.equal(r.cmd, process.execPath);
  assert.deepEqual(r.args, ["/x/qmd.js", "update"]);
});

test("buildQmdCommand falls back to a single shell command when entry is null", () => {
  const r = buildQmdCommand(null, ["update"]);
  assert.equal(r.shell, true);
  assert.equal(r.cmd, "qmd update");
  assert.deepEqual(r.args, []);
});

test("readQmdIndex accepts a valid name, rejects invalid/missing/malformed", () => {
  assert.equal(readQmdIndex('{"qmd_index":"my-vault"}'), "my-vault");
  assert.equal(readQmdIndex('{"qmd_index":"../evil"}'), null);
  assert.equal(readQmdIndex('{"qmd_index":"<vault-name>"}'), null);
  assert.equal(readQmdIndex("{}"), null);
  assert.equal(readQmdIndex("not json"), null);
  assert.equal(readQmdIndex(null), null);
});

test("qmdArgs prepends --index only when set", () => {
  assert.deepEqual(qmdArgs("v", ["update"]), ["--index", "v", "update"]);
  assert.deepEqual(qmdArgs(null, ["update"]), ["update"]);
});

test("shouldRefreshForPath accepts md notes, rejects infra and non-md", () => {
  assert.equal(shouldRefreshForPath("notes/a.md"), true);
  assert.equal(shouldRefreshForPath("C:\\vault\\note.md"), true);
  assert.equal(shouldRefreshForPath("x/.git/c.md"), false);
  assert.equal(shouldRefreshForPath("x/node_modules/d.md"), false);
  assert.equal(shouldRefreshForPath("a.txt"), false);
  assert.equal(shouldRefreshForPath(""), false);
  assert.equal(shouldRefreshForPath(null), false);
});

test("isDebounced respects the window and null/clock-skew edges", () => {
  assert.equal(isDebounced(null, 1000, 100), false);
  assert.equal(isDebounced(1000, 1050, 100), true);
  assert.equal(isDebounced(1000, 1200, 100), false);
  assert.equal(isDebounced(2000, 1000, 100), false); // clock went backwards
});
