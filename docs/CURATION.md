# CURATION — assets vendorizados do ecc

Índice de proveniência + ledger de token da vendorização curada do [affaan-m/ecc](https://github.com/affaan-m/ecc) (MIT) para o CCT.

**Princípios**
1. **Curado, não bulk** — só o que casa com a stack real (mobile/web/ops), nunca os 277 skills.
2. **Um lar por asset** — GLOBAL = leve/universal (carrega em toda sessão); OVERLAY = pesado/contextual (carrega só no repo daquele tipo).
3. **Verbatim** — arquivos copiados byte-a-byte (re-sync limpo, sem diff espúrio).
4. **Atualizar** — `node bin/sync-ecc.mjs --ecc <clone-do-ecc> --write` (regenera a tabela abaixo). Fonte da verdade da seleção: `config/ecc-curation.manifest.json`.

**Atribuição**: os assets abaixo derivam do ecc (MIT, © Affaan Mustafa). Ver `THIRD_PARTY.md`.

## Ledger (gerado por `sync-ecc`)
<!-- BEGIN:curation-table -->

*Origem: ecc@81af407 · 17 assets vendorizados.*

| Destino | Origem (ecc) | Camada | Tipo | Porquê |
|---|---|---|---|---|
| `global/.claude/agents/swift-reviewer.md` | `agents/swift-reviewer.md` | global | agent | iOS review (Thor/Aya); read-only, roda em qualquer máquina |
| `global/.claude/agents/swift-build-resolver.md` | `agents/swift-build-resolver.md` | global | agent | resolver de build Swift (Xcode/mac); útil na sessão do Mac |
| `global/.claude/agents/kotlin-reviewer.md` | `agents/kotlin-reviewer.md` | global | agent | Android/KMP review (Thor/Aya) |
| `global/.claude/agents/kotlin-build-resolver.md` | `agents/kotlin-build-resolver.md` | global | agent | resolver de build Gradle (roda no Windows com Android SDK) |
| `global/.claude/agents/typescript-reviewer.md` | `agents/typescript-reviewer.md` | global | agent | review TS/JS (Albor OS/Habitz/Lp_bora) |
| `global/.claude/skills/cost-aware-llm-pipeline` | `skills/cost-aware-llm-pipeline` | global | skill | roteamento/orçamento de LLM — casa com Content Engine |
| `global/.claude/skills/parallel-execution-optimizer` | `skills/parallel-execution-optimizer` | global | skill | padrão de paralelismo por subagente (token-lean) |
| `global/.claude/skills/agentic-engineering` | `skills/agentic-engineering` | global | skill | eval-first + decomposição + roteamento cost-aware |
| `global/.claude/skills/mcp-server-patterns` | `skills/mcp-server-patterns` | global | skill | você já opera MCP (qmd); base pra construir mais |
| `global/.claude/skills/skill-stocktake` | `skills/skill-stocktake` | global | skill | auditar a qualidade das próprias skills/commands |
| `global/.claude/skills/strategic-compact` | `skills/strategic-compact` | global | skill | compactação estratégica (opt-in, não hook) |
| `global/.claude/rules/ecc/common` | `rules/common` | global | rules | base agnóstica citada pelos reviewers |
| `global/.claude/rules/ecc/swift` | `rules/swift` | global | rules | referência Swift (citada por swift-reviewer) |
| `global/.claude/rules/ecc/kotlin` | `rules/kotlin` | global | rules | referência Kotlin/Android |
| `global/.claude/rules/ecc/typescript` | `rules/typescript` | global | rules | referência TS/JS |
| `global/.claude/rules/ecc/react` | `rules/react` | global | rules | referência React (funis/LP) |
| `global/.claude/rules/ecc/web` | `rules/web` | global | rules | referência web (design-quality + performance) |

<!-- END:curation-table -->

## Notas de token
- **Global carrega em TODA sessão** → manter mínimo. Reviewers de linguagem estão em global por escolha (revisão B1); movê-los pros overlays cortaria o custo de menu em repos não-código.
- **Skills de stack profundo** (SwiftUI/Compose/React/…) vivem em overlays → carregam só no repo daquele tipo.
- **Rules** (`rules/ecc/`) são **referência** (o Claude Code não carrega `~/.claude/rules/` nativamente); os reviewers as citam pelo nome.
