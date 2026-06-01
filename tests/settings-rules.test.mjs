// Lint: nenhuma regra de permission pode usar "*" fora da posição final (matchers são prefixo).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function rulesOf(path) {
  const j = JSON.parse(readFileSync(path, "utf8"));
  const p = j.permissions || {};
  return [...(p.deny||[]), ...(p.ask||[]), ...(p.allow||[])];
}
function midWildcard(rule) {
  // Só Bash(...) casa por PREFIXO literal — aí "*" no meio/início é no-op.
  // Read/Glob/Grep/Edit(...) casam por GLOB, onde "**" é sintaxe válida; ficam fora.
  const m = String(rule).match(/^Bash\((.*)\)$/);
  if (!m) return false;
  const inner = m[1];
  const i = inner.indexOf("*");
  return i !== -1 && i !== inner.length - 1; // "*" só é válido na última posição
}

test("base settings.json: zero regras com wildcard no meio/início", () => {
  const bad = rulesOf(".claude/settings.json").filter(midWildcard);
  assert.deepEqual(bad, [], `regras no-op: ${bad.join(", ")}`);
});
test("automation fragment: zero regras com wildcard no meio/início", () => {
  const bad = rulesOf("overlays/automation/settings.fragment.json").filter(midWildcard);
  assert.deepEqual(bad, [], `regras no-op: ${bad.join(", ")}`);
});
