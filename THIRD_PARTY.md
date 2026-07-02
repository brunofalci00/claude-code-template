# Third-party credits

This template vendors curated assets from third-party projects, kept verbatim where possible.

## ecc — Everything Claude Code
- Source: https://github.com/affaan-m/ECC — MIT License, © Affaan Mustafa.
- What: curated agents (language reviewers/build-resolvers), skills (ops + context engineering), and rule packs, listed in [`docs/CURATION.md`](docs/CURATION.md) and selected via [`config/ecc-curation.manifest.json`](config/ecc-curation.manifest.json).
- Update: `node bin/sync-ecc.mjs --ecc <path-to-ecc-clone> --write`.

## obsidian-mind (vault overlay)
- The `vault` overlay vendors QMD helpers/MCP wrapper from breferrari/obsidian-mind — see `overlays/vault/THIRD_PARTY.md`.
