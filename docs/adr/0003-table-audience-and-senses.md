# 0003. One table audience, decided by shared and personal senses

Status: accepted, 2026-12-20.

The Stage, spectators and stream output are one `table` audience, alongside `gm` and one `player:<id>`
per player (with the characters assigned to them). The table sees what any present character
perceives through a sense the rules pack marks as shared (ordinary sight in light), plus anything the
GM reveals; a personal sense (darkvision, truesight, a whisper) reaches only that character's player.
We chose this so a split party still fills the TV while a character's private perception stays secret.

## Considered options

- **Union of everything present characters perceive.** Rejected: the TV would leak what only the
  darkvision elf sees.
- **Only what the GM explicitly reveals.** Rejected: the GM would have to reveal every lit room by hand.
- **Separate `stage` and `spectator` audiences.** Rejected: the Stage is already the spectator and stream output, so two projections would only drift.

## Consequences

An outcome whose source an audience may not see omits it, so flourishes must play without a source
(from the impact).
