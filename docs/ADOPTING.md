# Adopting this template in any repo

This template fits four archetypes. Pick the overlay that matches your repo, then either
**scaffold fresh** (greenfield) or **merge selectively** (a repo that already has its own
`.claude/` setup — don't clobber it).

## Archetype → overlay
| Your repo is… | Overlay | Signal |
|---|---|---|
| an app/service you build & ship | **product** | source code, build/test commands, deploys |
| docs / knowledge / specs, little code | **vault** | mostly `.md`, notes, research |
| scripts / pipelines / scheduled agents | **automation** | cron, n8n, `claude -p`, headless runs |
| a published package with a public API | **library** | `package.json`/`pyproject.toml`, semver, consumers |

Hybrids are fine (e.g. a monorepo that is `product` + has `automation` pipelines) — apply the
primary overlay, then cherry-pick pieces of a second.

## Greenfield (no existing `.claude/`)
```bash
npx create-claude-code-template ./my-repo --overlay <product|vault|automation|library>
# or, from a clone of this template:
node apply-overlay.mjs ./my-repo <overlay> --write
```
Then follow `SETUP.md` for that overlay (install tools, secrets, run tests).

## Existing repo (already has CLAUDE.md / .claude/)
Do **not** run the installer with `--force` — it would overwrite your setup. Merge by hand,
or paste the prompt below into a Claude Code session opened **in the target repo** and let it
do the careful merge.

The scaffolder refuses a non-empty target unless you pass `--force`. With `--force` it
scaffolds over the directory and **overwrites same-named files** (e.g. `.mcp.json`,
`CLAUDE.md`, `.claude/settings.json`) — for a repo with its own config, prefer a manual
merge over `--force`.

## Scaffolder behavior (overlays & re-runs)
- **One overlay per project.** On a successful apply the scaffolder writes
  `.claude/.cct-overlay` (the overlay name) and refuses to apply a *different* overlay on
  top — it would clobber the first. To combine layers (e.g. a vault that is also a product),
  merge the second overlay's `settings.fragment.json` and its `CLAUDE.<overlay>.md` section
  manually.
- **No in-place update.** Re-applying the *same* overlay with `--force` resets the project to
  the pristine template state and discards your customizations to `CLAUDE.md` /
  `settings.json`. (A future `--update` with 3-way merge is a known gap.)

---

## Generic adoption prompt (paste into a Claude Code session in the target repo)

```
Você vai adotar a infra do template claude-code-template
(github.com/brunofalci00/claude-code-template) NESTE repositório. Não toque em
arquivos até eu aprovar o plano.

1. DIAGNÓSTICO — detecte o arquétipo dominante (pode ser híbrido):
   - product    → app/serviço com código pra buildar e shippar
   - vault      → docs/conhecimento, pouco código
   - automation → scripts/pipelines/agentes/cron, execução headless
   - library    → pacote publicável com API pública e semver
   Diga qual(is) e o porquê, com evidências do repo (arquivos, linguagem, build).

2. ESTADO ATUAL — este repo já tem CLAUDE.md / .claude/ (hooks, commands, agents) /
   .mcp.json / settings.json? Liste o que existe. Classifique: GREENFIELD (sem infra
   relevante) ou EXISTING (já tem setup próprio).

3. MODO DE APLICAÇÃO:
   - GREENFIELD → aplique direto:
       node apply-overlay.mjs . <arquétipo> --write
       (ou: npx create-claude-code-template . --overlay <arquétipo>)
   - EXISTING → NÃO sobrescreva. Merge seletivo:
       (a) copie p/ .claude/ só os hooks/commands/agents que faltam;
       (b) concatene o overlays/<arquétipo>/settings.fragment.json no settings.json
           existente (arrays de hooks e permissions são concatenados, não substituídos);
       (c) anexe a seção CLAUDE.<arquétipo>.md ao fim do CLAUDE.md atual, sem apagar nada.

4. ADAPTE AO STACK — preencha os <placeholders> do CLAUDE.md com os comandos reais
   (test/build/lint) deste repo; use overlays/<arquétipo>/stacks/ como referência
   (android, ios-swift, npm, python, n8n, cron-headless). Ajuste os padrões dos hooks
   ao repo (ex: secret patterns, .claude/block-prod.patterns.json).

5. VERIFIQUE — rode as suítes copiadas (bash tests/hooks/*.sh, node --test), edite um
   arquivo de teste pra confirmar que os hooks disparam, e cheque que comandos/subagents
   aparecem. Siga SETUP.md pro overlay (instalar tools/secrets). Reporte pendências.

Comece pelo passo 1 (diagnóstico) e me mostre o plano completo ANTES de escrever qualquer arquivo.
```

## After adopting
Work through `SETUP.md` for the chosen overlay (external tools, CI secrets, index bootstrap),
then run the test suites under `tests/` to confirm the hooks fire.
