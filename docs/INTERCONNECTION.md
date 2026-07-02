# INTERCONNECTION — como o sistema conversa consigo mesmo

O objetivo é um sistema **interligado** sem um roteador pesado que custe token. A seleção nativa do Claude (por `description`) já roteia; nós a tornamos confiável com **descriptions fortes + referência cruzada** e um punhado de convenções.

## Princípios
1. **Descriptions fortes** — todo agent/skill/command diz claramente *quando* usar (é o que a seleção nativa lê). Sem manifesto/roteador custom.
2. **Referência cruzada explícita** — agents citam as skills/rules que usam; commands despacham agents; skills apontam skills irmãs. Ex.: `swift-reviewer` cita `swift/coding-style` + `swiftui-patterns`. As skills `ponytail`/`ponytail-review` são o braço *operacional* da regra **passiva** `rules/ecc/common/coding-style.md` (KISS/DRY/YAGNI) — não a duplicam; `ponytail-review` corta complexidade **antes** do `code-reviewer`/`security-reviewer` (correção/segurança ficam pro pass normal).
3. **Artifact pattern** — trabalho pesado escreve em `runs/` e devolve um ponteiro; o orquestrador lê ponteiros, não transcrições (mantém contexto enxuto).
4. **Excerpt-first** — buscar antes de ler (ver `context-router` e `docs/CONTEXT-ENGINEERING.md`).

## Mapa intent → recurso (start here)
| Intenção | Recurso |
|---|---|
| "por onde começo / roteia isso" | skill `context-router` |
| revisar código que mexi | agent `*-reviewer` (swift/kotlin/typescript/…) |
| build quebrou | agent `*-build-resolver` |
| escrever menos código / simplificar / cortar over-engineering | skill `ponytail` (lite/full/ultra) |
| revisar só over-engineering (o que dá pra deletar) — **antes** do `*-reviewer` | skill `ponytail-review` |
| auditar bloat no repo inteiro · colher dívida `ponytail:` | skill `ponytail-audit` · `ponytail-debt` |
| padrão de stack (SwiftUI/React/…) | skill do overlay (`swiftui-patterns`, `react-performance`, …) |
| custo/latência de LLM | skill `cost-aware-llm-pipeline` |
| paralelizar com corretude | skill `parallel-execution-optimizer` |
| sessão enchendo | skill `strategic-compact` |
| auditar minhas skills | skill `skill-stocktake` |
| contexto de um tópico do vault | agent `context-loader` + skill `qmd` (overlay vault) |

## Camadas
- **Global (`~/.claude`)** — capacidades transversais (reviewers, ops, `context-router`). Instalado por `install-global.mjs`.
- **Overlay (por repo)** — especialização (stacks, comandos, MCPs). Aplicado por `apply-overlay.mjs`.
- **Regra**: um asset tem **um único lar** (global OU overlay) — evita duplicação e custo de token duplo. Ver `docs/CURATION.md`.
