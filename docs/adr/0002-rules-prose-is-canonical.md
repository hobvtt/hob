# 0002. Rules prose is canonical

Status: accepted, 2026-12-20.

A feature's mechanics come only from its rules prose, parsed by the rules pack's grammar; compiled rule
elements are a disposable cache and are never written into a note. We chose this so homebrew written
like the published rules is indistinguishable from them and a note has one source of truth, accepting
that anything the grammar can't parse needs a ruling at the table until the prose or the grammar
improves.

- An unresolved sentence doesn't block the rest of its feature: resolution pauses for the GM only
  when it reaches that step. `hob check` lists every unresolved sentence before play.
- A ruling applies once and is logged. Hob never saves it as a sentence-to-mechanics mapping.
- An override note replaces a book page's whole prose, never individual sentences.

## Considered options

- **Hand-composed rule elements in frontmatter, winning over prose.** Rejected: two sources of
  mechanics that drift, and homebrew that only works when written in a second, hob-only language.
- **Remembered rulings.** Rejected: a growing pile of sentence-specific patches instead of prose
  the grammar parses or a wider grammar.
