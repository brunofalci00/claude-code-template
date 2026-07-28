# Vault — perfis de convenção (PARA vs Domínio)

O overlay `vault` **não impõe** uma estrutura. Taxonomia, frontmatter obrigatório e o que o
validador ignora vêm do `vault-manifest.json` — `validate-note.mjs` e `vault-session-start.mjs`
leem esse arquivo, então trocar o profile muda o comportamento sem editar código.

## Perfil PADRÃO — PARA (genérico)
`vault-manifest.json` (default): `projects/areas/resources/archive/brain` + frontmatter
`[title, date, tags]`. Bom para começar do zero. **Nenhum campo abaixo é obrigatório** — omitir
tudo dá exatamente o comportamento PARA.

## Perfil DOMÍNIO/PT-BR (ex.: Albor)
`vault-manifest.domain.example.json`: taxonomia por domínio + frontmatter
`[tipo, status, atualizado]` + wikilink.

### Como trocar
1. `cp vault-manifest.domain.example.json vault-manifest.json` (ou copie só os campos que quiser).
2. Ajuste `frontmatter_required.global` à sua convenção.
3. Declare em `paths` onde as coisas moram, se não for PARA.
4. Some em `validation.skip_segments` a prosa que **não** é nota (docs de handoff, código-fonte).
5. Ajuste os `templates/` e o `CLAUDE.vault.md` se a linguagem das seções mudar.

---

## Campos que mudam comportamento

### `frontmatter_required.global` → `validate-note.mjs`
Lista de campos exigidos no frontmatter. Default `["title","date","tags"]`.

### `validation.skip_segments` / `validation.skip_basenames` → `validate-note.mjs`
O que **não** é nota. Os valores declarados **somam** aos embutidos (`.claude/`, `.github/`,
`.obsidian/`, `templates/`, `thinking/`, `inbox/`, `README.md`, `CLAUDE.md`, …), então você nunca
precisa relistar infra só pra ignorar o seu `docs/`.

> ⚠️ **Ancore os segmentos com barra inicial** (`"/docs/"`). O casamento é substring contra o
> **path absoluto** — um segmento cru que também nomeie um diretório ancestral (a pasta do
> projeto, por exemplo) casaria com todo arquivo e **desligaria o validador em silêncio**.

### `paths.*` → `vault-session-start.mjs`
Onde o hook procura o contexto que injeta em toda sessão. Todos opcionais; o default é PARA:

| Campo | Default |
|---|---|
| `paths.north_star` | `brain/North Star.md` |
| `paths.brain_dir` | `brain` |
| `paths.projects_dir` | `projects` |
| `paths.inbox_dir` | `inbox` |

Sem isso, um vault fora do PARA recebe `(none)` em três das cinco seções **toda sessão** — custo
de token recorrente e nenhum sinal.

### `content_roots` — **descritivo, não normativo**
Documenta onde vive o conteúdo, para leitura humana e para outras ferramentas. O
`qmd-bootstrap.mjs` registra a coleção com `collection add . --mask "**/*.md"` a partir da raiz do
vault, ou seja, **indexa todo markdown do repo** independentemente deste campo. Em repo híbrido
(código + vault) isso costuma ser desejável — os docs de engenharia entram na busca junto.

---

> ⚠️ **Histórico**: o overlay v1 assumia PARA + `[title,date,tags]` em constantes dentro dos
> hooks. Se o seu vault usa outra taxonomia, use o perfil domínio — antes desta mudança o
> validador avisava em notas válidas e o SessionStart injetava seções vazias.
