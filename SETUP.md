# Setup & prerequisites

Everything you need to install, in order, per overlay. The base layer needs almost nothing;
each overlay adds a few external tools. The `npx` installer prints a short version of this per
overlay — this file is the full source of truth.

> Before running the installer, see `docs/ADOPTING.md` for scaffolder constraints (one overlay
> per project, `--force` overwrites same-named files, no in-place update).

## Base layer (always)
- **Node ≥ 18** — the hooks are ESM `.mjs` (no `jq` needed).
- **Git**.
- **GitHub CLI (`gh`)** — optional, for the product/automation git workflows.

Verify: `bash tests/hooks/run.sh` → `PASS=… FAIL=0`.

## Dev container (optional)

A reproducible, containerized dev environment ships at the repo root in `.devcontainer/`. It
installs Claude Code via Anthropic's official [dev container Feature](https://code.claude.com/docs/en/devcontainer)
and pins Node 22 for the template's own `npm test` (run on container build). It is a reference —
the scaffolder does **not** auto-include it; adopters copy the repo's `.devcontainer/` into their
scaffolded project to opt in.

- **VS Code:** open the folder → **Reopen in Container**.
- **GitHub Codespaces:** create a codespace on the repo.

---

## Overlay B — vault
| Tool | Install | Why |
|---|---|---|
| **QMD** (`@tobilu/qmd`) | `npm i -g @tobilu/qmd` | semantic search MCP + CLI |
| (index) | set a real `qmd_index` in `vault-manifest.json`, then `node .claude/scripts/qmd-bootstrap.mjs` | builds `~/.cache/qmd/<index>.sqlite` (first run downloads the embedding model) |
| **kepano obsidian-skills** | `git clone https://github.com/kepano/obsidian-skills` → copy its `skills/*` into `.claude/skills/` | Obsidian-flavored authoring (markdown, bases, canvas, cli, defuddle) |
| MCP | `.mcp.json` already ships (QMD wrapper) — no action | registers `mcp__qmd__*` |

Verify: `bash tests/hooks/run-vault.sh`, `bash tests/hooks/run-session-start.sh`,
`node --test tests/qmd.test.mjs`; open a Claude Code session → `mcp__qmd__*` tools appear.

## Overlay A — product
| Tool | Install | Why |
|---|---|---|
| **spec-kit** | `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git` then `specify init . --integration claude` | spec→plan→tasks workflow + `/speckit.*` commands |
| **ANTHROPIC_API_KEY** | add as a GitHub repo secret | the `claude-review.yml` PR-review CI action |
| MCP (optional) | `cp mcp.example.json .mcp.json`, set tokens | GitHub (read-only PAT) / Sentry |
| Stack lint/build | see `overlays/product/stacks/{android,ios-swift}.md` | `./gradlew`/`ktlint` · `xcodebuild`/`swiftlint` |

Verify: `node --test tests/product.test.mjs`; try `git commit` with a fake secret staged → blocked.

## Overlay C — automation
| Tool | Install | Why |
|---|---|---|
| **ANTHROPIC_API_KEY** | GitHub repo secret | the `scheduled-agent.yml` cron CI |
| MCP (optional) | `cp mcp.example.json .mcp.json`, set env | n8n (`n8n-mcp`) / read-only Postgres |
| (headless) | `claude -p "<task>" --permission-mode plan --allowedTools …` | dry-run pattern — see `overlays/automation/stacks/cron-headless.md` |
| Prod gate | tune `.claude/block-prod.patterns.json` | extend the deny patterns for your stack |

Verify: `node --test tests/automation.test.mjs`; a `terraform destroy` / `kubectl delete -n prod` is denied.

## Overlay D — library
| Tool | Install | Why |
|---|---|---|
| Publish tooling | npm account (`npm login`) · or `twine`/`uv` + a PyPI account | publishing the package |
| Version + changelog | set version in `package.json`/`pyproject.toml`; start a `[Unreleased]` entry | the pre-publish gate checks both |
| Stack | see `overlays/library/stacks/{npm,python}.md` | test/build/lint + publish per ecosystem |

Verify: `node --test tests/library.test.mjs`; `npm publish` without a version bump/changelog → blocked.

---

## Quick matrix
| | QMD | kepano skills | spec-kit | ANTHROPIC_API_KEY (CI) | MCP example | publish tooling |
|---|---|---|---|---|---|---|
| vault | ✅ | ✅ | — | — | (QMD ships) | — |
| product | — | — | ✅ | ✅ | optional | — |
| automation | — | — | — | ✅ | optional | — |
| library | — | — | — | — | — | ✅ |

For applying to an existing repo (vs a fresh scaffold), see `docs/ADOPTING.md`.
