# Stack adapter — Next.js / React / Supabase

Concrete values for a Next.js (App Router) + React + Supabase project (funnels/LPs, dashboards).

## Commands (CLAUDE.md kernel)
- Test: `pnpm test` (or `npm test`) — prefer a single test over the whole suite.
- Build / typecheck: `pnpm build` and `pnpm tsc --noEmit`.
- Lint/format: `pnpm lint` (`next lint`) and `pnpm format` (Prettier).
- DB (Supabase): `supabase db diff` / `supabase migration new <name>` / `supabase db push` (migrations, not ad-hoc writes).

## permissions.allow (.claude/settings.json)
```
"Bash(pnpm*)", "Bash(npm run*)", "Bash(npx next*)", "Bash(supabase db diff*)", "Bash(supabase migration*)"
```

## Secrets to keep out of commits
`.env*` (esp. `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ACCESS_TOKEN`), `NEXT_PUBLIC_*` only for truly public values, Stripe/RevenueCat/Hubla keys, webhook signing secrets. Never expose the service-role key to the client.

## Debug leftovers for /review to flag
`console.log(`, `debugger`, `// TODO`/`// FIXME`, `dangerouslySetInnerHTML` without sanitize, `any` casts, disabled `eslint`/`ts-expect-error` without reason.

## constitution.md ideas (spec-kit)
- Server Components by default; `"use client"` only where interactivity is needed (keep it at the leaves).
- Data fetching in Server Components / route handlers; never ship secrets to the client.
- Supabase: enforce **RLS on every table**; the anon key is public — security lives in RLS, not the client.
- Perf budget: watch waterfalls, bundle size, and re-renders (see the `react-performance` skill).

## CI (your own build/test workflow)
```yaml
runs-on: ubuntu-latest
steps:
  - uses: actions/checkout@v4
  - uses: pnpm/action-setup@v4
  - uses: actions/setup-node@v4
    with: { node-version: "22", cache: pnpm }
  - run: pnpm install --frozen-lockfile
  - run: pnpm lint && pnpm tsc --noEmit && pnpm test && pnpm build
```

## Patterns & review (skills + agents, load on demand)
- Deep patterns (vendored skills): `react-patterns`, `react-performance`.
- Review: `/review-frontend` → `react-reviewer`; `/review-db` → `database-reviewer` (schema/RLS). Rules: `~/.claude/rules/ecc/{react,typescript,web}/*`.
- Optional MCP: copy `mcp.example.json` → `.mcp.json` and enable the read-only `supabase` server for live schema inspection.
