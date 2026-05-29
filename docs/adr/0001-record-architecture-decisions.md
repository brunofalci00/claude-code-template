# 1. Record architecture decisions

## Status
Accepted

## Context
We need to record the architectural decisions made on this project, both to onboard
people (and AI agents) quickly and to preserve the rationale behind choices that are
expensive to revisit. Code shows *what* was built but rarely *why*.

## Decision
We will use Architecture Decision Records, as described by Michael Nygard, stored in
`docs/adr/` as numbered Markdown files.

## Consequences
- The "why" behind decisions survives across sessions and team/agent handoffs.
- Claude Code can read `docs/adr/` to ground its work in prior decisions.
- A small discipline cost: each significant decision needs a short write-up.
