# Architecture Decision Records

Significant, hard-to-reverse decisions are recorded here as numbered Markdown files
(`NNNN-title.md`), newest number highest. Each ADR is immutable once accepted; to change
a decision, write a new ADR that supersedes it.

Format (per file): **Title**, **Status** (proposed / accepted / superseded by NNNN),
**Context** (the forces at play), **Decision** (what we chose), **Consequences**
(what becomes easier/harder).

Start from `0001-record-architecture-decisions.md`.

## Index
- [0001 — Record architecture decisions](0001-record-architecture-decisions.md)
- [0002 — Distribution strategy: npx scaffold primary, plugin packaging deferred](0002-distribution-strategy.md)
- [0003 — Camada global híbrida (~/.claude) além dos overlays por repo](0003-hybrid-global-layer.md)
- [0004 — Engenharia de token/contexto como requisito de 1ª classe](0004-context-engineering-first-class.md)
- [0005 — Vendorização curada do ecc (não plugin, não bulk)](0005-ecc-curation-vendoring.md)
- [0006 — Ponytail: vendorização advisory-only (disciplina de código mínimo)](0006-ponytail-curation.md)
