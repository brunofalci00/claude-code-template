import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// Extract the hook-file suffix from a command like: node "${CLAUDE_PROJECT_DIR:-.}/.claude/hooks/x.mjs"
function hookSuffix(command) {
  const m = String(command).match(/\$\{CLAUDE_PROJECT_DIR:-\.\}\/(.+?\.mjs)/);
  return m ? m[1] : null;
}

function hookEntries(settings) {
  const out = [];
  for (const [event, groups] of Object.entries(settings.hooks || {})) {
    for (const g of groups) {
      for (const h of (g.hooks || [])) out.push({ event, matcher: g.matcher, command: h.command });
    }
  }
  return out;
}

test("base settings.json: every hook command resolves to an existing file + valid matcher", () => {
  const s = JSON.parse(readFileSync(join(REPO, ".claude", "settings.json"), "utf8"));
  const entries = hookEntries(s);
  assert.ok(entries.length > 0, "base settings has no hooks?");
  for (const e of entries) {
    assert.ok(typeof e.matcher === "string" && e.matcher.length > 0, `empty matcher in ${e.event}`);
    const suffix = hookSuffix(e.command);
    assert.ok(suffix, `command not in expected form: ${e.command}`);
    assert.ok(existsSync(join(REPO, suffix)), `base hook missing: ${suffix}`);
  }
});

test("each overlay fragment: every hook command resolves to an existing file in that overlay", () => {
  const overlaysDir = join(REPO, "overlays");
  for (const name of readdirSync(overlaysDir)) {
    const frag = join(overlaysDir, name, "settings.fragment.json");
    if (!existsSync(frag)) continue;
    const s = JSON.parse(readFileSync(frag, "utf8"));
    for (const e of hookEntries(s)) {
      assert.ok(typeof e.matcher === "string" && e.matcher.length > 0, `empty matcher in ${name}/${e.event}`);
      const suffix = hookSuffix(e.command);
      assert.ok(suffix, `[${name}] command not in expected form: ${e.command}`);
      assert.ok(existsSync(join(overlaysDir, name, suffix)), `[${name}] hook missing: ${suffix}`);
    }
  }
});

test("base hook command strings actually execute under bash (env expansion smoke)", (t) => {
  // Real CC runtime shell is sh/git-bash; validate the literal command + ${...} expansion there.
  let bashOk = true;
  try { execFileSync("bash", ["-c", "true"], { stdio: "ignore" }); } catch { bashOk = false; }
  if (!bashOk) { t.skip("bash not available"); return; }
  const s = JSON.parse(readFileSync(join(REPO, ".claude", "settings.json"), "utf8"));
  const blockDangerous = hookEntries(s).find((e) => /block-dangerous/.test(e.command));
  assert.ok(blockDangerous, "block-dangerous hook entry not found");
  const out = execFileSync("bash", ["-c", blockDangerous.command], {
    input: JSON.stringify({ tool_input: { command: "rm -rf /" } }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: REPO },
    encoding: "utf8",
  });
  assert.match(out, /"permissionDecision":"deny"/, "block-dangerous did not deny via its settings command string");
});

test("known test suites exist on disk (guards against silent under-run by node --test glob)", () => {
  const suites = [
    "tests/cli.test.mjs", "tests/settings-rules.test.mjs", "tests/apply-overlay.test.mjs",
    "tests/wiring.test.mjs", "tests/packaging.test.mjs",
    "overlays/vault/tests/qmd.test.mjs", "overlays/product/tests/product.test.mjs",
    "overlays/automation/tests/automation.test.mjs", "overlays/automation/tests/block-mcp.test.mjs",
    "overlays/library/tests/library.test.mjs",
  ];
  for (const f of suites) assert.ok(existsSync(join(REPO, f)), `missing test suite: ${f}`);
});
