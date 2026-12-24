# 0009. Hob's own rules engine parses prose with Ohm

Status: accepted, 2026-12-23.

Parsing homebrew from prose is the product, and no engine we found does it, so Hob builds the engine and uses the Ohm parser
library for the grammar. Ohm grammars inherit from each other, so an extension can extend a rules pack's grammar.

## Considered options

- **An existing 5e engine** (battlecast-engine, 5e-quint). Rejected: their mechanics are written in code.
- **A hand-written parser.** Rejected because Ohm already gives grammar inheritance and the position of a failure.
- **Chevrotain or Lezer.** Rejected: their grammars are fixed when they are built, which makes extending them harder.
- **nearley.** Rejected: no commit found since 2024.

## Consequences

- Coverage is the project's largest risk. An earlier prototype fully simulated 64 of 339 SRD spells and 130 of 341 creatures.
- Before a session, `hob check` must parse every sentence that the party and that session's creatures use. Anything else pauses
  for the GM's ruling and is never guessed.
- Ohm 17 is the stable line and 18 is in beta. Only the grammar framework in `@hobvtt/rules` imports it.

Sources, read 2026-12-23: the [Ohm syntax reference](https://github.com/ohmjs/ohm/blob/main/doc/syntax-reference.md),
[battlecast-engine](https://github.com/bjedrzejewski/battlecast-engine), [5e-quint](https://github.com/dearlordylord/5e-quint).
