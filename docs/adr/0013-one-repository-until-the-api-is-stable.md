# 0013. The D&D pack stays in this repository until the extension API is stable

Status: accepted, 2026-12-23.

The D&D rules pack (SRD 5.2.1) is a package here, built only on the public extension API. The rules engine and the pack change
together, and two repositories would make each change two pull requests.

## Considered options

- **A separate `hob-dnd` repository.** We did this, and dropped it. The pack can split out again at API version 1.0.

## Consequences

Nothing outside the pack may import it, and a check enforces that.
