---
description: Process the inbox — classify each captured item and route it into PARA notes
argument-hint: ""
allowed-tools: Read, Write, Edit, Grep, Glob, Bash
---
# Intake

Process everything in `inbox/`. For each file:

1. Read it and **classify**: project / area / resource / decision-pattern-gotcha.
2. **Search** (qmd skill or Grep) for an existing related note; prefer merging.
3. **File it** into the right PARA folder with proper frontmatter + `[[wikilinks]]`, following
   the vault conventions. Move or rewrite the content; once filed, **remove the inbox file**
   (`git rm` or delete) so the inbox drains.
4. If an item is ambiguous, leave it in `inbox/` and list it for the user to decide.

Output a table: inbox item → destination note (path) → action (new / merged / left in inbox).
End with how many items remain in `inbox/`.
