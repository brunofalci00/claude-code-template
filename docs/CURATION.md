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

*Origem: ecc@81af407 · 32 assets vendorizados.*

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
| `overlays/product/.claude/skills/swiftui-patterns` | `skills/swiftui-patterns` | product | skill | F1 iOS: state @Observable, navegação, performance de views |
| `overlays/product/.claude/skills/swift-concurrency-6-2` | `skills/swift-concurrency-6-2` | product | skill | F1 iOS: Swift 6.2 approachable concurrency / data isolation |
| `overlays/product/.claude/skills/swift-actor-persistence` | `skills/swift-actor-persistence` | product | skill | F1 iOS: persistência thread-safe via actors |
| `overlays/product/.claude/skills/swift-protocol-di-testing` | `skills/swift-protocol-di-testing` | product | skill | F1 iOS: DI por protocolo + Swift Testing (testável) |
| `overlays/product/.claude/skills/liquid-glass-design` | `skills/liquid-glass-design` | product | skill | F1 iOS 26: Liquid Glass (glassEffect) SwiftUI/UIKit/WidgetKit |
| `overlays/product/.claude/skills/foundation-models-on-device` | `skills/foundation-models-on-device` | product | skill | F1 iOS: LLM on-device (FoundationModels, @Generable) |
| `overlays/product/.claude/skills/ios-icon-gen` | `skills/ios-icon-gen` | product | skill | F1 iOS: gerar imagesets de ícone (SF Symbols/Iconify) |
| `overlays/product/.claude/skills/kotlin-patterns` | `skills/kotlin-patterns` | product | skill | F1 Android: Kotlin idiomático (null-safety, DSLs, coroutines) |
| `overlays/product/.claude/skills/kotlin-coroutines-flows` | `skills/kotlin-coroutines-flows` | product | skill | F1 Android: coroutines/Flow, StateFlow, concorrência estruturada |
| `overlays/product/.claude/skills/kotlin-testing` | `skills/kotlin-testing` | product | skill | F1 Android: Kotest/MockK, teste de coroutines, TDD |
| `overlays/product/.claude/skills/android-clean-architecture` | `skills/android-clean-architecture` | product | skill | F1 Android/KMP: módulos, UseCases, camadas, regra de dependência |
| `overlays/product/.claude/agents/react-reviewer.md` | `agents/react-reviewer.md` | product | agent | F2 web: review React/Next específico (Albor web/Habitz/Lp_bora) |
| `overlays/product/.claude/agents/database-reviewer.md` | `agents/database-reviewer.md` | product | agent | F2 web: review de schema/RLS/queries Postgres/Supabase |
| `overlays/product/.claude/skills/react-patterns` | `skills/react-patterns` | product | skill | F2 web: hooks discipline, server/client boundaries, Suspense |
| `overlays/product/.claude/skills/react-performance` | `skills/react-performance` | product | skill | F2 web: 70+ regras de perf React/Next (funis/LP) — waterfalls, bundle, re-render |

<!-- END:curation-table -->

## Notas de token
- **Global carrega em TODA sessão** → manter mínimo. Reviewers de linguagem estão em global por escolha (revisão B1); movê-los pros overlays cortaria o custo de menu em repos não-código.
- **Skills de stack profundo** (SwiftUI/Compose/React/…) vivem em overlays → carregam só no repo daquele tipo.
- **Rules** (`rules/ecc/`) são **referência** (o Claude Code não carrega `~/.claude/rules/` nativamente); os reviewers as citam pelo nome.
