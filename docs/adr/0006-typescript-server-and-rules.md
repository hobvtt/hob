# 0006. The server, CLI and rules are TypeScript, apart from the client

Status: accepted, 2026-12-23.

A Node process owns all game state, and Godot clients talk to it over WebSockets in JSON. Reading prose, a quick CLI and
fast tests are what TypeScript is good at, and the server runs without a game engine. TypeBox schemas define the messages.

## Considered options

- **Everything in Godot.** Rejected because its tools for text and tests are weaker, although it would mean one language.
- **Godot's high-level multiplayer.** Rejected: its wire format needs Godot at both ends.

## Consequences

- The protocol crosses two languages. Contract tests check both ends against the same messages.
- `node:sqlite` is a release candidate in Node 26, so only the event log's module uses it.
- Node runs only erasable TypeScript syntax.

Sources, read 2026-12-23: the Node documentation for [SQLite](https://nodejs.org/docs/latest-v26.x/api/sqlite.html),
[TypeScript](https://nodejs.org/api/typescript.html), and the
[release schedule](https://github.com/nodejs/Release).
