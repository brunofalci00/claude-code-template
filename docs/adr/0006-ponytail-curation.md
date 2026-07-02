# 6. Ponytail — vendorização advisory-only (disciplina de código mínimo)

- Status: Accepted
- Date: 2026-07-02
- Deciders: Bruno

## Context
[DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (MIT, v4.8.4) é um asset "laziest senior dev — the best code is the code you never wrote", portado pra ~16 plataformas. O núcleo são **skills Claude-native** (SKILL.md puros) + uma filosofia *operacional* de escrever o mínimo de código — alinhada com a prioridade nº1 do CCT (token/contexto). Instalar o plugin inteiro traria hooks que bindam **SessionStart** (colidem com o spine — ADR-0003) + MCP/statusline/runtime redundantes pra Claude Code. A filosofia (KISS/DRY/YAGNI) já existe de forma **passiva** em `rules/ecc/common/coding-style.md`.

## Decision
**Vendorizar um subconjunto curado advisory-only** (mesmo padrão do ecc, ADR-0005):
- **Core 4 skills** → `global/.claude/skills/`: `ponytail` (disciplina núcleo: escada YAGNI→stdlib→nativo→1 linha, lite/full/ultra, guardas de segurança), `ponytail-review` (lente de over-engineering), `ponytail-audit` (repo-wide), `ponytail-debt` (ledger de atalhos `ponytail:`). Skip `gain`/`help` (scoreboard/quick-ref).
- **Advisory-only:** só os `SKILL.md`. **Nenhum** hook/MCP/statusline/plugin-runtime → spine protegido (global não ganha SessionStart; teste A1 trava).
- **Tudo global:** minimalismo é universal (mobile/web/conteúdo); skill custa só a descrição no menu.
- **Engine multi-fonte:** `bin/sync-source.mjs` (source-agnostic) + wrappers finos `sync-ecc`/`sync-ponytail`; **regiões de ledger por-fonte** em `docs/CURATION.md` (`curation-table` = ecc; `curation-table:ponytail` = ponytail). Seleção em `config/ponytail-curation.manifest.json`.
- **Complemento, não duplicação:** ponytail é o braço *operacional* (escada + review + debt) da regra *passiva* `coding-style.md`; cross-link no manifesto + `INTERCONNECTION.md`.
- Atribuição MIT em `THIRD_PARTY.md`.

## Consequences
- (+) Token-lean e alinhado à prioridade nº1; **complementa** a disciplina TDD/review sem substituí-la — `ponytail-review` sequencia **antes** do `code-reviewer`/`security-reviewer` (correção/segurança estão fora do escopo dele).
- (nota) As skills vendorizadas verbatim citam runtime que **não** adotamos ("ACTIVE EVERY RESPONSE", `/ponytail`, "pair with Caveman"): sob advisory-only isso é **aspiracional** — a disciplina vem do auto-invoke da skill (descrição "ANY coding task") + `/ponytail` manual, não de um hook. Não editamos (regra verbatim). Um "always-on" real fica como follow-up **opt-in** via *product overlay* (nunca global).
- (nota) Tensão TDD: ponytail diz "one-liner trivial não precisa de teste" vs. a régua de 80%. Convenção: one-liner em **trust-boundary** (auth, I/O, mutação, dinheiro) ainda ganha 1 teste; fora disso vale o "no test" do ponytail.
- (custo) 4 descrições globais ≈ ~460 tok/sessão (verbatim = não trimável) — custo consciente do "tudo global".
- (−) Não acompanha o upstream automaticamente (re-sync manual; v4.8.4 é ativo) — aceitável e explícito no manifesto.
