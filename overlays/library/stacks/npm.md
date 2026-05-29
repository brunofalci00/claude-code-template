# Stack adapter — npm package (TS/JS)

## Commands (CLAUDE.md kernel)
- Test: `npm test`
- Build / typecheck: `npm run build` (and `tsc --noEmit` for type-only check)
- Lint: `npm run lint`

## permissions.allow / ask
Allow: `Bash(npm test*)`, `Bash(npm run build*)`, `Bash(npm version*)`.
Ask (gated by the pre-publish hook): `Bash(npm publish*)`.

## Version & publish
- Version lives in `package.json` (`"version"`). Bump with `npm version <major|minor|patch>`
  (also creates a git tag) or via `/release`.
- Publish: `npm publish --access public` (scoped public packages). The pre-publish hook checks
  the version is bumped past the latest tag and the CHANGELOG has the entry.
- Control the published file set with the `files` field (or `.npmignore`); never ship secrets,
  tests, or source maps you don't intend to.

## Public surface
The entry is `exports`/`main`/`types` in `package.json`. Treat exported symbols as the contract;
`/api-check` reviews changes to it.

## Examples must run
Add a test that executes the README's usage snippets (e.g. extract fenced ```ts blocks and run
them, or keep `examples/*.test.ts`). A broken README example is a failing test.
