import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test("F3: spine migrado — dream (global) e audit-ia (global command)", () => {
  assert.ok(existsSync(join(ROOT, "global", ".claude", "skills", "dream", "SKILL.md")), "dream skill ausente no global");
  assert.ok(existsSync(join(ROOT, "global", ".claude", "commands", "audit-ia.md")), "audit-ia command ausente no global");
});

test("F3: n8n skills + carrossel migrados pro overlay automation", () => {
  const s = join(ROOT, "overlays", "automation", ".claude", "skills");
  for (const n of ["n8n-code-javascript", "n8n-workflow-patterns", "n8n-validation-expert"]) assert.ok(existsSync(join(s, n, "SKILL.md")), `n8n skill ${n} ausente`);
  assert.ok(existsSync(join(ROOT, "overlays", "automation", ".claude", "commands", "carrossel.md")), "carrossel ausente");
});

test("F3 (A3): vault domain profile espelha as convenções do usuário (tipo/status/atualizado)", () => {
  const p = JSON.parse(readFileSync(join(ROOT, "overlays", "vault", "vault-manifest.domain.example.json"), "utf8"));
  for (const f of ["tipo", "status", "atualizado"]) assert.ok(p.frontmatter_required.global.includes(f), `profile domínio deve exigir ${f}`);
  assert.ok(p.content_roots.some((r) => /Produtos|Planejamento|Roadmap/.test(r)), "taxonomia por domínio ausente");
});
