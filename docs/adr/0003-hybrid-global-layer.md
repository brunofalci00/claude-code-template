# 3. Camada global híbrida (`~/.claude`) além dos overlays por repo

- Status: Accepted
- Date: 2026-07-02
- Deciders: Bruno

## Context
Os overlays instalam por repositório (`.claude/` na raiz). A meta é um sistema **universal** que valha em todos os repos sem re-setup, mantendo a especialização por projeto. Instalar tudo por repo não é "universal"; instalar tudo global infla o custo de token de toda sessão.

## Decision
Adotar deploy **híbrido**: o template gera **duas** superfícies.
- `global/` → instalado em `~/.claude` por `install-global.mjs` (**aditivo, non-clobber**): capacidades **leves e transversais** (reviewers, skills de ops, `context-router`, rules de referência). Merge de settings trata `hooks`/`permissions`/`statusLine`/`env` explicitamente (o engine de overlay só cobre hooks+permissions) e faz backup. **Não** instala `SessionStart`/memória — protege o spine existente do usuário e evita injeção duplicada.
- `overlays/` → aplicado por repo por `apply-overlay.mjs` (inalterado): especialização pesada/contextual.

Regra: **um lar por asset** (global OU overlay), rastreado em `docs/CURATION.md`.

## Consequences
- (+) Universal sem re-setup; token-lean por padrão (global mínimo).
- (+) Reversível: marker `~/.claude/.cct-global` lista o que foi instalado; backup de settings.
- (−) Duas superfícies pra manter; a regra "um lar por asset" precisa de disciplina (o manifesto + ledger ajudam).
- Guard "1 overlay por projeto" permanece; global e overlay coexistem por design.
