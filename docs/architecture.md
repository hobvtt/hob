# Hob Virtual Tabletop — architecture

## Architecture

- System-neutral tabletop core: entities, capabilities, commands, permissions and audience-specific observations.
- Authoritative headless server; browser, Electron and CLI clients share one operation interface.
- Three.js rendering; prioritize a small Net Forge compatibility spike before choosing simulation infrastructure. Rapier and ECS should be supplied by the selected upstream engine, not duplicated.
- Wiki definitions and assets are durable source content; the server owns live state. Rules execute headlessly through a separate library.
- Optional rulesets, content and integrations extend the core through a small SDK. Manual play works without a ruleset.
- Start with a pnpm workspace; keep app and library boundaries explicit. Extract packages only for demonstrated responsibilities. No separate MCP server required; agents use the CLI/API.

## Ecosystem

- [hob-wiki](https://github.com/hobvtt/hob-wiki): compiled, portable knowledge.
- [hob-rules](https://github.com/hobvtt/hob-rules): game-neutral mechanics.
- [hob-dnd](https://github.com/hobvtt/hob-dnd): D&D 5.2 RAW and homebrew.

The first vertical slice is a movable tabletop entity synchronized between two authorized clients. Then load a wiki definition, attach a rule and run an encounter through the same interface.

Do not port prototype implementation details merely for parity. Retain validated requirements and appropriate, licensed implementations.

## Development baseline

Use a minimal TypeScript/pnpm setup, strict types, native ESM, standard package exports and focused CI. Adopt dependencies only when the first slice needs them. License selection and compatibility must be confirmed before importing prototype code or publishing packages.
