# Hob Virtual Tabletop: architecture

Hob is an infinitely extendable, self-hosted virtual tabletop built for complete creative freedom,
where homebrew is mechanically indistinguishable from published rules. Hob reads the grammar of
tabletop RPG rules, starting with D&D, so homebrew written in the style and grammar of the official
rules is interpreted and simulated exactly like them.

Hob is a standard game and application built to be exceedingly agent-friendly. It doesn't bundle an
agent or call a model. People operate it through the GUI or the CLI, and an outside agent harness
(Claude Code, Codex, omp or another) operates it through the CLI. Every capability is in both, except
interactions that only make sense for a person (dragging a token, orbiting the camera). An extension
may call a model; that is a future capability, never a requirement.

Decisions behind this document: [ADR 0001](adr/0001-foundation.md).

## Principles

- **Documents are web, the world is Godot, and the vault is the source of truth.**
- **Buy rather than build.** Hob's own code is the llm-wiki compiler, the operation bus, audience
  projection, and composition (the rules grammar, rule elements, cues and flavour as data), four
  things no library provides. Everything else is a maintained upstream project.
- **Human and agent parity.** Everything a person sees has a stable id and a vault path, so a person
  can point at it and an agent can act on it. One operation serves the GUI, the CLI and extensions,
  with identical validation, permissions, results and undo.
- **Infinitely extendable.** Extensions are trusted, hot-reloaded code with the same API core uses.
  First-party features are extensions too. Hob extends itself: an agent writes an extension, reloads
  it and reads its diagnostics mid-session.
- **Secrets stay on the server.** Each audience receives only what it may see. Nothing hidden is ever
  sent to a client, in data, assets, previews or errors.
- **Deterministic.** Actor, clock and seeded RNG come from the operation context; a session replays
  exactly from its event log.

## System

```mermaid
flowchart LR
  Director[Director: Godot desktop] -->|WebSocket| Server
  Stage[Stage: Godot window or app] -->|WebSocket| Server
  Controller[Controller: Godot web export on phones] -->|WebSocket| Server
  CLI[hob CLI: people, scripts, agents] --> Server
  Server[Server: Node + TypeScript] --> Bus[Operation bus]
  Bus --> Rules[Rules kernel]
  Bus --> Live[Live state: SQLite event log]
  Bus --> Proj[Audience projection] --> Server
  Vault[(llm-wiki vault in git)] --> Compiler[Wiki compiler] --> Bus
  Bus -->|write-back| Vault
```

### Stack

|Layer|Choice|
|---|---|
|Server, CLI, wiki compiler, rules, extensions|TypeScript on Node LTS, pnpm workspace|
|Director, Stage, Controller|Godot 4 in GDScript; desktop export and web export|
|Rendering target|Godot's Compatibility renderer, so phones and the TV match; Forward+ extras optional on desktop|
|Documents (wiki, sheets, editors)|HTML: an embedded webview on desktop, over the canvas in the browser; CodeMirror 6 for editing|
|Server host|Fastify|
|Transport|WebSockets with a small JSON message protocol; Godot's built-in WebSocketPeer|
|Schemas|TypeBox (JSON Schema): operations, messages, projections, note types; GDScript types generated from them|
|Live state and event log|SQLite (`node:sqlite`) under `.hob/run/`|
|Wiki parsing|unified and remark with wikilink and callout plugins, `yaml`, `csv-parse`|
|Search|SQLite FTS5; semantic search is the agent's job|
|Vault history|git|
|Pathing and geometry|Recast navigation (WASM), a Clipper2 port|
|CLI|Commander|
|Distribution|Godot export plus Velopack for desktop installers and updates; Docker for the server|
|Tests|Vitest; GdUnit4 for Godot scenes|

Each dependency's licence is confirmed when it is first adopted.

## The llm-wiki

By default, hob stores persistent data in the vault, a git folder that a person or an agent reasons
over with tools. It contains any agent-parseable text (Markdown, YAML, JSON, CSV, Mermaid, LaTeX) and
media (images, audio, video), all shown in the wiki view. One vault is a shared library of notes plus
`campaigns/<name>/`.

Hob compiles the vault the way a compiler builds a program. The vault is the only durable store, and
everything under `.hob/cache/` can be deleted and rebuilt.

1. **Read.** One adapter per format turns a file into nodes. Media become typed assets with their
   metadata. Extensions add adapters.
2. **Link.** Wikilinks, embeds and typed references resolve into one graph with stable ids. Broken or
   ambiguous links are diagnostics with a file and line.
3. **Type.** A note's `type:` selects a schema registered by core, a rules pack or an extension.
   Core types stay minimal: note, scene, actor, asset, cue, config. Game-specific types come from
   packs.
4. **Compile.** Type compilers turn typed notes into game objects (scenes and maps, actors, items,
   interactive objects, cues, flavour recipes, rule elements). Each object records its source files.
5. **Derive.** Search index, backlinks, thumbnails and media variants (Ogg Theora for video the
   Stage plays) go to the cache.
6. **Watch.** A file change recompiles only what depends on it; the running session swaps compiled
   objects in between operations.

Rules for the vault:

- **No hob-only syntax.** Standard Markdown with common wiki conventions (wikilinks, callouts,
  embeds), readable by any model and in any editor. The wiki view is inspired by Obsidian.
- **Frontmatter for keys, body for people.** A value both need has one named source of truth, and
  `hob check` flags a copy that disagrees.
- **Predictable layout.** One folder per kind, with names an agent can guess.
- **Configuration is vault notes with schemas**, editable in the GUI or by hand.
- **Durable results are written back** at scene changes, at session end and on demand, then
  committed to git.
- **Book content is imported locally.** The repositories contain only SRD 5.2.1 (CC BY 4.0) and
  original content; a GM imports books they own into their own vault, and hob never redistributes
  them. Book pages are read-only, and editing one creates an override note.

`hob check` reports diagnostics, and `hob query` returns compiled results. The server renders a note
to HTML with remark, and the page adds Mermaid and KaTeX. Media embeds become native elements. Secret
blocks and unrevealed notes are removed by projection before any HTML leaves the server.

## Server, operations and audiences

The server is a Node process with no Godot inside. It runs inside the Director app on a normal night,
or headless (`hob serve`, the Docker image) for remote play.

**Operations.** Every change is a typed operation. The bus authenticates the actor from the session,
validates the operation against the schema and authorizes it. It runs handlers on one draft and
commits the draft atomically, then appends to the event log, publishes projections and writes vault
files. `--dry-run` drops the draft. The GM can undo anything, and a player can undo their own last
move until something resolves. Any listed operation can require GM approval before it commits. The
CLI's commands and the API's schema are generated from the operation schemas.

**Audiences.** One projection per audience (`dm`, `stage`, `player:<id>`, `spectator`), sent as
JSON Patch deltas. Hidden tokens, secret blocks, unrevealed notes, DCs and asset references never
leave the server. Vision and fog are computed on the server from map geometry. Private player notes
and GM whispers are owner-only vault notes.

**Movement.** Moves are operations. Continuous movement (a player steering, a patrol walking) runs on
the server at a fixed tick against the full map. The server streams positions without logging each
step and commits the finished walk as one move.

**Joining.** The GM issues a QR code or link per player, which binds a long-lived device token.
Passwords are optional, and there are no accounts. Remote play is reached over a VPN such as
Tailscale or a reverse proxy. Hob serves plain HTTP on the LAN.

**CLI.** `hob` talks to a running server or loads the vault in-process. Output is JSON when piped,
with stable ids, documented exit codes and errors that say how to fix the problem.

## Director, Stage and Controller

One authoritative session has three views, and none of them stores game state of its own.

|View|Runs on|Shows|
|---|---|---|
|Director|The GM's laptop: the Godot app, with game panels in Godot controls and documents in a docked webview|Everything, with full live control. The GM can move any token or player, operate any object and change scenes. The GM also fires cues, runs combat and steers the Stage's camera, lighting and audio. Private preview of scenes and cues, a live Stage monitor, take live|
|Stage|A TV or projector: a second window of the Director app, or the app in Stage mode on another machine|The party's projection with minimal chrome: camera, lighting, weather, cues, music and ambience. The Stage is also the spectator and stream output|
|Controller|Each player's phone or a remote player's desktop browser: the Godot client's web export, joined by QR|A full game controller: move and interact on the map, targeting, rolls (or entered physical rolls if the GM allows), reactions, a battle view in combat, the sheet, inventory, what the character knows, personal sound cues|

The GM can do or override anything a player does. A disconnected phone never pauses play, and the GM
can run every character from the Director.

### Agent views

Agents see what people see, as text:

- `hob view` returns the Director's open scene, camera, selection and what is on screen, so "this
  door" resolves.
- `hob map preview <scene>` prints a deterministic overhead ASCII grid per storey, with coordinates
  and a legend, croppable to a region or layer. `--as player:<id>` prints only what that character
  sees. A map edit with `--dry-run` prints the before-and-after preview and a diff.
- `hob check` reports unreachable rooms, doors off walls, overlapping props and tokens in walls, with
  a JSON summary of rooms and connections.

Maps are stored as structured YAML, and the ASCII preview is derived from the compiled map. Square
grids first, hex later.

## Rules, homebrew and presentation

- **Rules are read from prose.** A rules pack includes a grammar for its game's rules language. Hob
  parses RAW-style text (spells, features, items, actions) into rule elements, so homebrew written
  like the published rules plays exactly like them, with no code. Each compiled block records its
  source sentence. A sentence the grammar can't read is unresolved: at the table, play pauses and
  the GM rules on it. Widening the grammar is ordinary extension work.
- **Rule elements.** Packs register triggers, predicates, selectors, calculations, effects, resources
  and choices, and a note's frontmatter may also compose them by hand.
- **Step-wise resolution.** An action resolves one step at a time. At each trigger point the pack
  declares, it pauses for reactions (Shield, Counterspell) and resumes from the state they leave.
  The turn is suspended until a pending decision is made. The turn record belongs to core, and the
  turn rules belong to the rules pack. The table, the CLI and the headless simulator use the same
  driver.
- **One path for all content.** Homebrew and published content go through the same readers and
  runtime. Optional rules are pages a campaign switches on.
- **Citations.** Rule code and tests quote the published SRD text they encode.
- **Presentation is separate.** Resolution emits semantic outcomes (source, targets, area, results).
  A user-configurable, composable VFX engine maps them to effects built from stages (cast, travel,
  impact, linger) and parts (particles, projectiles, light, sound, camera), seeded from the event id
  so every audience sees the same frames. Appearance profiles resolve default, campaign, character,
  action and per-cast overrides. Effects are Godot scenes; an effect that fails or is off never
  blocks resolution or changes a number, and the real area and targets are always readable.

## Extensions

Extensions follow Pi: trusted code, no sandbox, hot-reloaded, using the same API core uses.

- **Server extensions** are TypeScript, loaded in the server process. Operations, note types, format
  adapters, rule elements, generators, importers and integrations are all added this way.
- **Client extensions** are GDScript files and Godot assets that the server sends to every client,
  phones included: panels, table layers, effects.
- **Content packs** (notes, schemas, templates, art, effect scenes) don't need code.
- An extension is a folder in the vault's `extensions/` or a git or npm package named in config.
- The extension API is unstable until 1.0, then follows semver.

## Art direction

The game looks like an illustrated fantasy diorama with painted paper standees, storybook light and
chunky low-poly scenery, and readability comes first. Shaders define the look (a toon ramp, selective
outlines, coloured shadows, warm light, light fog, a colour grade) over bought CC0 kits. Creatures
are paper standees that lie flat from straight above and stand when the camera tilts. 2D art comes
from fixed prompt templates with size, background and pass/fail checks, or is drawn by a person.

## Generation

Generated content is ordinary vault content. It is written as notes and map files and is
deterministic from a seed. It is previewed before it applies, and it can be undone. Map generators
emit the same YAML an agent could write by hand; worlds, NPCs and session prep come from the GM's own
agent through the CLI.

## Scope of v1

v1 includes the D&D 2024 rules (SRD 5.2.1), Linux and macOS desktop, phones in any modern browser,
square grids, and English. Out of v1 but never blocked: GM-less play, a guided character builder,
voice and transcription, sketch-to-3D map generation, image generation, Windows, hex grids, the 2014
rules, localization.

## Repositories

`hobvtt/hob` holds the app and its packages:

|Package or folder|Holds|Depends on|
|---|---|---|
|`@hobvtt/wiki`|Format adapters, link graph, schemas, diagnostics, incremental build, HTML rendering, search|nothing in hob|
|`@hobvtt/rules`|Rule elements, the grammar framework, step-wise execution, the turn driver|nothing in hob|
|`@hobvtt/protocol`|TypeBox schemas for operations, messages and projections; generated GDScript types|nothing in hob|
|`@hobvtt/core`|Game domain, the bus, projection, the event log, type compilers, the extension host|wiki, rules, protocol|
|`@hobvtt/server`|Fastify host, WebSocket hub, auth, sessions, the Controller's web export, the `hob` CLI|core|
|`godot/`|The Godot client, with Director and Stage on desktop and Controller as a web export|protocol's generated types|

`@hobvtt/wiki` and `@hobvtt/rules` never depend on hob, a game system or Godot. `hobvtt/hob-dnd` is
the D&D 5.2.1 rules pack, an ordinary extension.

## Delivery

Spikes first, each throwaway: the webview in the Director on Linux and macOS; wiki Markdown in
remark; Godot's web export on phones; one move shown on all three views with a hidden token that is
never sent to the phone or the Stage. Then vertical slices, each usable from the GUI and the CLI:

1. Put a vault on the table. A scene note compiles to a map with tokens. Director, Stage and CLI move
   a token through one operation, with undo.
2. Use the wiki in hob. Read, search and edit notes in the Director and on phones, with secrets
   projected and diagnostics from `hob check`.
3. Run a fight with initiative, a seeded attack, Shield as a reaction, and a RAW-style homebrew item
   that compiles and plays like printed content. The same fight runs headless.
4. Add flavour. One Fireball plays as a burst, as fireworks and as a silent micro-sun, with identical
   mechanics.
5. Build a living room with a trapped door, a lever-linked gate, a patrol, and a cue previewed
   privately then taken live.
6. Use phones as Controller: join by QR, move, interact, roll, react, battle view, reconnect.
