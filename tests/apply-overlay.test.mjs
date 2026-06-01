import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { applyOverlay, listOverlays } from "../apply-overlay.mjs";

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mkTmp = () => mkdtempSync(join(tmpdir(), "cct-ov-"));

test("listOverlays returns the 4 overlays", () => {
  const o = listOverlays(TEMPLATE);
  for (const n of ["vault", "product", "automation", "library"]) assert.ok(o.includes(n), `missing ${n}`);
});

test("apply writes the .cct-overlay marker with the overlay name", () => {
  const t = mkTmp();
  try {
    applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true });
    const marker = join(t, ".claude", ".cct-overlay");
    assert.ok(existsSync(marker), "marker not written");
    assert.equal(readFileSync(marker, "utf8").trim(), "vault");
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("stacking a DIFFERENT overlay is refused (even with force)", () => {
  const t = mkTmp();
  try {
    applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true });
    assert.throws(
      () => applyOverlay({ template: TEMPLATE, target: t, overlay: "product", write: true, force: true }),
      /[Ss]tacking a different overlay is not supported/);
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("re-applying the SAME overlay: refused without force, allowed (reset) with force", () => {
  const t = mkTmp();
  try {
    applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true });
    assert.throws(
      () => applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true }),
      /is not empty/);
    applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true, force: true });
    assert.equal(readFileSync(join(t, ".claude", ".cct-overlay"), "utf8").trim(), "vault");
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("a blank/corrupt marker is treated as absent (recoverable with force)", () => {
  const t = mkTmp();
  try {
    mkdirSync(join(t, ".claude"), { recursive: true });
    writeFileSync(join(t, ".claude", ".cct-overlay"), "   \n");
    assert.throws(
      () => applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true }),
      /is not empty/);                       // blank marker → NOT a stacking error
    applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true, force: true });
    assert.equal(readFileSync(join(t, ".claude", ".cct-overlay"), "utf8").trim(), "vault");
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("non-empty target (no marker) without force is refused; with force proceeds", () => {
  const t = mkTmp();
  try {
    writeFileSync(join(t, "preexisting.txt"), "x");
    assert.throws(
      () => applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true }),
      /is not empty/);
    applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: true, force: true });
    assert.ok(existsSync(join(t, ".claude", ".cct-overlay")));
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("dry-run writes nothing and does not throw on a non-empty target", () => {
  const t = mkTmp();
  try {
    writeFileSync(join(t, "preexisting.txt"), "x");
    const r = applyOverlay({ template: TEMPLATE, target: t, overlay: "vault", write: false });
    assert.ok(Array.isArray(r.applied) && r.applied.length > 0, "dry-run should report actions");
    assert.ok(!existsSync(join(t, ".claude")), "dry-run must not write");
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("CLI entry parses --force: node apply-overlay.mjs --write --force scaffolds into a non-empty dir", () => {
  const t = mkTmp();
  const script = join(TEMPLATE, "apply-overlay.mjs");
  try {
    writeFileSync(join(t, "pre.txt"), "x");
    assert.throws(() => execFileSync("node", [script, t, "vault", "--write"], { stdio: "pipe" }),
      undefined, "without --force the direct CLI must refuse a non-empty dir");
    execFileSync("node", [script, t, "vault", "--write", "--force"], { stdio: "pipe" });
    assert.ok(existsSync(join(t, ".claude", ".cct-overlay")), "marker should exist after --force");
  } finally { rmSync(t, { recursive: true, force: true }); }
});

test("merge is correct: automation overlay yields its hooks + perms + CLAUDE section", () => {
  const t = mkTmp();
  try {
    applyOverlay({ template: TEMPLATE, target: t, overlay: "automation", write: true });
    const s = JSON.parse(readFileSync(join(t, ".claude", "settings.json"), "utf8"));
    const matchers = s.hooks.PreToolUse.map((h) => h.matcher);
    assert.ok(matchers.includes("mcp__.*"), "mcp matcher missing from merge");
    assert.ok(s.permissions.deny.includes("Bash(terraform apply*)"), "terraform deny missing");
    const claude = readFileSync(join(t, "CLAUDE.md"), "utf8");
    assert.ok(/automation/i.test(claude), "automation CLAUDE section not appended");
  } finally { rmSync(t, { recursive: true, force: true }); }
});
