# CONTEXT ENGINEERING — doutrina de token/contexto

Otimizar token e contexto é requisito de 1ª classe deste sistema. Alavancas, da mais barata pra mais cara:

## 1. Excerpt-first (não leia o arquivo inteiro "por segurança")
- Sabe o arquivo/símbolo? Leia só a fatia (offset/limit).
- Pergunta sobre docs/markdown? **QMD** (`mcp__qmd__*` → `qmd query` → Grep) e leia só os trechos.
- Pergunta sobre código? **Grep/Glob**; se espalha por muitos arquivos, delegue a um subagente **`Explore`** e fique com a conclusão.

## 2. Delegação por subagente (fan-out)
- Tarefas amplas/independentes → subagentes em paralelo (`parallel-execution-optimizer`), colhendo **ponteiros** (artifact pattern → `runs/`), não transcrições.
- Subagente mantém o contexto principal limpo: ele lê muito, você recebe pouco.

## 3. Progressive disclosure
- Kernel `CLAUDE.md` < 150 linhas; detalhe vai pra skills/ADRs, carregado sob demanda.
- `CLAUDE.global.md` idem curtíssimo (carrega em TODA sessão).

## 4. Orçamento explícito
- `context-budget.json` (global): `maxTurns` por tipo de agente + soft/hard warn de tokens por sessão. Advisory, consumido pelo `context-router`.

## 5. Compactação estratégica
- `strategic-compact` sugere compactar em pontos lógicos (entre fases) — opt-in, **não** hook (não briga com seu `pre-compact`).

## 6. "Um lar por asset" (custo de menu)
- Global carrega descriptions em TODA sessão → manter mínimo. Stack profundo vive em overlay → carrega só no repo daquele tipo. Ver `docs/CURATION.md`.

## Anti-padrões
- Ler arquivo grande inteiro pra usar 20 linhas.
- Puxar N arquivos pro thread principal em vez de delegar a `Explore`.
- Re-derivar um padrão que uma skill já documenta.
- Rodar a suíte inteira quando um teste-alvo basta.
