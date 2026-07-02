# Third-party credits

This template vendors curated assets from third-party projects, kept verbatim where possible.

## ecc — Everything Claude Code
- Source: https://github.com/affaan-m/ECC — MIT License, © Affaan Mustafa.
- What: curated agents (language reviewers/build-resolvers), skills (ops + context engineering), and rule packs, listed in [`docs/CURATION.md`](docs/CURATION.md) and selected via [`config/ecc-curation.manifest.json`](config/ecc-curation.manifest.json).
- Update: `node bin/sync-ecc.mjs --ecc <path-to-ecc-clone> --write`.

## ponytail — lazy senior dev
- Source: https://github.com/DietrichGebert/ponytail — MIT License, © Dietrich Gebert.
- What: 4 curated **advisory-only** skills (`ponytail`, `ponytail-review`, `ponytail-audit`, `ponytail-debt`) encoding a minimal-code discipline — SKILL.md only, no hooks/MCP/runtime (spine-safe). Listed in [`docs/CURATION.md`](docs/CURATION.md) and selected via [`config/ponytail-curation.manifest.json`](config/ponytail-curation.manifest.json). Rationale in [`docs/adr/0006-ponytail-curation.md`](docs/adr/0006-ponytail-curation.md).
- Update: `node bin/sync-ponytail.mjs --ponytail <path-to-ponytail-clone> --write` (non-clobber re-install of an already-installed skill needs `install-global --write --force`).

## obsidian-mind (vault overlay)
- The `vault` overlay vendors QMD helpers/MCP wrapper from breferrari/obsidian-mind — see `overlays/vault/THIRD_PARTY.md`.
