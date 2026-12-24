# 0010. A map is YAML with one flow mapping per line

Status: accepted, 2026-12-23.

Each room, door, light and token is one YAML flow mapping on its own line, with an id and explicit coordinates. Agents and
people write maps by hand, so an edit must be a one-line diff, and a standard parser must read it.

## Considered options

- **Nested YAML.** Rejected: an earlier prototype dropped it for its nested coordinates and noisy diffs.
- **A map language of our own.** Rejected because it adds a second parser and a syntax other tools can't read.
- **LDtk or Tiled.** Rejected: walls, doors and lights become conventions inside another editor's file.
- **Universal VTT.** Rejected as a source: it embeds the image as base64. It can be an import later.

## Consequences

Hob edits a map by replacing the changed value's text, never by printing the whole file again.

Sources, read 2026-12-23: [yaml](https://github.com/eemeli/yaml), [LDtk](https://ldtk.io/docs/game-dev/json-overview),
[Tiled](https://doc.mapeditor.org/en/stable/reference/json-map-format/).
