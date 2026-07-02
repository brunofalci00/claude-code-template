# 4. Engenharia de token/contexto como requisito de 1ª classe

- Status: Accepted
- Date: 2026-07-02
- Deciders: Bruno

## Context
O sistema roda em muitos repos e sessões longas; custo de token e saturação de contexto são o gargalo prático. O CCT já tinha peças (maxTurns, kernel enxuto, QMD lazy, artifact pattern) mas sem uma doutrina explícita nem alavancas fora do vault.

## Decision
Tornar a engenharia de contexto explícita e transversal:
- Skill `context-router` (global) — roteia pro caminho mais barato e correto (excerpt-first, delegar a `Explore`, artifact pattern).
- `context-budget.json` (global) — orçamento advisory (maxTurns por tipo + warn de tokens).
- Doutrina em `docs/CONTEXT-ENGINEERING.md`; regra excerpt-first no kernel.
- Vendorizar `parallel-execution-optimizer` e `strategic-compact` (ecc) como padrões oficiais.
- Preferir subagentes (`Explore`) pra varredura ampla — conclusão volta, dumps ficam de fora.

## Consequences
- (+) Comportamento token-lean por padrão, mensurável (ledger em CURATION.md).
- (+) "Talks to itself" sem roteador pesado (usa a seleção nativa + descriptions).
- (−) Advisory, não imposto por hook (decisão consciente: hooks de contexto brigariam com o spine). Adesão depende do kernel/skill serem lidos.
