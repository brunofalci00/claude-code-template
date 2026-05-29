---
description: Freeform capture — dump anything and I'll route it into the right PARA notes
argument-hint: "<freeform text>"
allowed-tools: Read, Write, Edit, Grep, Glob
---
# Dump

Process the freeform content below. For each distinct piece of information:

1. **Classify** it: project update, area note, reference, or a durable decision/pattern/gotcha.
2. **Search first** — use the `qmd` skill (or Grep) to check if a related note already exists.
   Prefer appending to an existing note over creating a near-duplicate.
3. **Create or update** the note in the right PARA folder following the vault conventions
   (`CLAUDE.md` + `vault-manifest.json`): full frontmatter (required fields) and at least one
   `[[wikilink]]`.
   - project → `projects/`, ongoing responsibility → `areas/`, reference → `resources/`,
     decision/pattern/gotcha → append to `brain/Decisions.md` / `Patterns.md` / `Gotchas.md`.
   - Unsure / not worth filing yet → drop a note in `inbox/` for later `/intake`.
4. **Cross-link** — every new note links to at least one existing note.

Then summarize: what was captured, where each piece landed (paths), new vs updated, and
anything you couldn't classify (ask the user).

Content to process:
$ARGUMENTS
