# 0007. Godot draws notes, cards and sheets

Status: accepted, 2026-12-23.

The server parses a note and removes what the audience may not see. It sends the rest as typed blocks, which the client
draws with Godot controls. A page then looks like part of the game and works the same on a phone. Owners write notes in their own
editor or through an agent.

## Considered options

- **An embedded webview (Godot WRY).** We planned this and dropped it. Its last release was in January 2026, and it has
  no web export. A child webview also failed on Linux in an earlier prototype.
- **An embedded Chromium.** Rejected: gdCEF's download is about 1 GB.
- **HTML over the canvas on phones.** Rejected: a second renderer for the same pages.

## Consequences

Hob doesn't draw Mermaid diagrams, math formulas or raw HTML. It shows their source text.

Sources, read 2026-12-23: the [Godot WRY releases](https://github.com/doceazedo/godot_wry/releases),
[gdCEF releases](https://github.com/Lecrapouille/gdcef/releases).
