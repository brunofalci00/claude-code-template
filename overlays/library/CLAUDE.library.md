## Library / package workflow

This repo is a published package — consumers depend on its **public API**. Stability and
versioning are first-class.

### Semver (binding)
- **MAJOR**: any breaking change to the public surface (removed/renamed export, changed required
  signature, narrowed types, changed default behavior, removed enum value).
- **MINOR**: backward-compatible additions (new export, new optional param).
- **PATCH**: backward-compatible fixes, no surface change.
- No breaking change ships without a **major** bump AND a CHANGELOG entry. Prefer **deprecate
  then remove** over removing outright.

### Public API
Be deliberate about what's exported. Internal code can change freely; the public surface is a
contract. Run `/api-check` before a release to catch breaking changes and get the required bump.

### CHANGELOG (Keep a Changelog)
Every user-facing change gets an entry under `[Unreleased]` (use `/changelog`). `/release` moves
`[Unreleased]` into a dated `[version]` section.

### Release flow
`/api-check` → `/release` (verify tests → bump → changelog → tag). The **pre-publish hook**
blocks `npm publish` / `twine upload` / `poetry publish` unless the version is bumped past the
latest tag and the CHANGELOG has the entry. Stack specifics: `stacks/npm.md`, `stacks/python.md`.

### Docs examples must run
README/usage examples are part of the contract — keep them executable (a test that runs README
snippets for npm; `doctest` / `pytest --doctest-modules` for Python). A broken example is a bug.
