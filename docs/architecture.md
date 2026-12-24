# Hob Virtual Tabletop: architecture

Hob is an extensible, self-hosted virtual tabletop built for complete creative freedom,
where homebrew is mechanically indistinguishable from published rules. Hob parses the rules prose of
tabletop RPGs, starting with D&D, so homebrew written in the style and grammar of the official
rules is interpreted and simulated exactly like them.

Hob is a standard game and application that an agent can operate as fully as a person. It doesn't bundle an
agent or call a model. People operate it through the GUI or the CLI, and an outside agent harness
(Claude Code, Codex, omp or another) operates it through the CLI. Every capability is in both, except
interactions that only make sense for a person (dragging a token, orbiting the camera). An extension
may call a model; that is a future capability, never a requirement.

Decisions behind this document: the [foundation](foundation.md) and its [ADRs](adr/). Domain terms: [glossary](../GLOSSARY.md).

## Principles

- **Godot draws everything, and the vault is the system of record.**
- **Buy rather than build.** Hob's own code is the wiki compiler, the operation bus, audience
  projection, and composition (the rules grammar, rule elements, cues and flourishes as data), four
  things no library provides. Everything else is a maintained upstream project.
- **Human and agent parity.** Everything a person sees has a stable id and a vault path, so a person
  can point at it and an agent can act on it. One operation serves the GUI, the CLI and extensions,
  with identical validation, permissions, results and undo.
- **Extensible.** Extensions are trusted code with the same API core uses.
  First-party features are extensions too. Hob extends itself: an agent writes an extension, reloads
  it and reads its diagnostics mid-session.
- **Secrets stay on the server.** Each audience receives only what it may see. Nothing hidden is ever
  sent to a client, in data, assets, previews or errors.
- **Deterministic.** Requester, clock and seeded RNG come from the operation context; a campaign
  replays exactly from its last checkpoint.

## System

```mermaid
flowchart LR
  Director[Director: Godot desktop] -->|WebSocket| Server
  Stage[Stage: Godot window or app] -->|WebSocket| Server
  Controller[Controller: Godot web export on phones] -->|WebSocket| Server
  CLI[hob CLI: people, scripts, agents] --> Server
  Server[Server: Node + TypeScript] --> Bus[Operation bus]
  Bus --> Rules[Rules engine]
  Bus --> Live[Live state: SQLite event log]
  Bus --> Proj[Audience projection] --> Server
  Vault[(Vault in git)] --> Compiler[Wiki compiler] --> Bus
  Bus -->|write-back| Vault
```

### Stack

|Layer|Choice|
|---|---|
|Server, CLI, wiki compiler, rules, extensions|TypeScript on Node LTS, pnpm workspace|
|Director, Stage, Controller|Godot 4 in GDScript; desktop export and web export|
|Rendering|Forward+ for the Director and Stage, Compatibility for the Controller; every scene is checked in both|
|Documents (wiki, sheets, cards)|Typed blocks from the server, drawn with Godot controls; people edit notes in their own editor|
|Server host|Fastify|
|Transport|WebSockets with a small JSON message protocol; Godot's built-in WebSocketPeer|
|Schemas|TypeBox (JSON Schema): operations, queries, messages, projections, note types; GDScript types generated from them|
|Live state and event log|SQLite (`node:sqlite`) under `.hob/run/`, with `synchronous=FULL` so that a power loss can't undo a commit|
|Wiki parsing|unified and remark with wikilink and callout plugins, `yaml`, `csv-parse`|
|Rules grammar|Ohm, whose grammars extensions extend|
|Search|SQLite FTS5; semantic search is the agent's job|
|Vault history|git|
|Pathfinding and geometry|Recast navigation (WASM), a Clipper2 port|
|CLI|Commander|
|Distribution|Run from a checkout until another GM installs Hob; Docker for the server alone|
|Tests|Vitest; headless Godot scripts for the client; screenshots of named scenes|

Each dependency's licence is confirmed when it is first adopted.

## The vault

By default, hob stores persistent data in the vault, a git folder that a person or an agent reasons
over with tools. It contains any agent-parseable text (Markdown, YAML, JSON, CSV, Mermaid, LaTeX) and
media (images, audio, video), all shown in the wiki view. One vault is a shared library of notes plus
`campaigns/<name>/`.

Hob compiles the vault the way a compiler builds a program. The vault is the system of record. Live state
since the last checkpoint is in the event log under `.hob/run/`, and everything under `.hob/cache/` can be
deleted and rebuilt.

1. **Read.** One adapter per format turns a file into nodes. Media become typed assets with their
   metadata. Extensions add adapters.
2. **Link.** Wikilinks, embeds and typed references resolve into one graph with stable ids. Broken or
   ambiguous links are diagnostics with a file and line.
3. **Type.** A note's `type:` selects a schema registered by core or an extension.
   Core types stay minimal: note, scene, actor, asset, cue, config. Game-specific types come from
   rules packs.
4. **Compile.** Type compilers turn typed notes into artifacts (scenes and maps, actors, items,
   objects, cues, flourishes, appearance profiles, rule elements). Each artifact
   records its source files. Rule elements compiled from prose live in the cache, never in a note.
5. **Derive.** Search index, backlinks, thumbnails and media variants (Ogg Theora for video the
   Stage plays) go to the cache.
6. **Watch.** A file change recompiles only what depends on it; the running server swaps the new
   artifacts in between operations.

Rules for the vault:

- **No hob-only syntax.** Standard Markdown with common wiki conventions (wikilinks, callouts,
  embeds), readable by any model and in any editor. The wiki view is inspired by Obsidian.
- **Frontmatter for keys, body for people.** A value both need has one named source of truth, and
  `hob check` flags a copy that disagrees.
- **Predictable layout.** One folder per kind, with names an agent can guess.
- **Configuration is vault notes with schemas**, editable in the GUI or by hand.
- **Durable results are written back** at scene changes, at session end and on demand, then
  committed to git. A unique actor's token state (a PC, a named NPC) is written to the actor note
  and applies in later scenes. A shared actor's token state (a goblin stat block) stays in the
  scene note. Write-back touches only live-state frontmatter keys; a key that changed on disk since
  it was loaded is left alone and reported to the GM. A *promote token* operation turns one token
  of a shared actor into a new unique actor note.
- **Definition edits apply live.** An edited stat block takes effect at the next operation; a
  token's state doesn't change, and a state the edit makes invalid (6 HP against a new maximum of 5)
  is a diagnostic for the GM, never silently clamped.
- **Book content is imported locally.** The repositories contain only SRD 5.2.1 (CC BY 4.0) and
  original content; a GM imports books they own into their own vault, and hob never redistributes
  them. Book pages are read-only; editing one creates an override note that replaces the page's
  whole prose. `hob check` flags an override whose underlying page has changed since.

`hob check` reports diagnostics, and `hob query` returns compiled results. The server turns a
note into typed blocks, and Godot draws them. Projection removes secret blocks and unrevealed notes before any block
leaves the server. Hob shows Mermaid and LaTeX as source text.

## Server, operations and audiences

The server is a Node process with no Godot inside. It runs inside the Director app on a normal night,
or headless (`hob serve`, the Docker image).

**Operations.** Every change is a typed operation. The bus authenticates the requester from the
connection, validates the operation against the schema and authorizes it. It runs handlers on one
draft, then commits the draft and appends its results to the event log in one SQLite transaction. After a crash or a power loss, both
are there or neither is. Projections, outcomes and vault files follow only from a committed draft, so nobody sees a
change that a crash can still lose.
`--dry-run` drops the draft. The CLI's commands and the API's schema are generated from the
operation and query schemas.

**Queries.** Every read, such as `hob view`, `hob query`, `hob check` or `hob map preview`, is a typed query. It is
authorized like an operation but doesn't change state, so it has no undo and no event.

**Undo and approval.** The GM can undo anything back to the last checkpoint. A player can undo their
own last operation until something depends on it. A roll, a trigger or an outcome counts, and so does
another requester's operation. An undo is itself an operation; views snap back with
a neutral "undone" indicator and no flourish plays in reverse. Campaign config lists the operations
that need GM approval. A pending operation is not committed and blocks nobody; it is revalidated when
approved, and its undo window opens when it commits.

**Sessions and the event log.** The GM starts and ends each session (a game night) with an
operation, and a server restart doesn't end it. The event log belongs to the campaign and
continues across sessions. Ending a session is a checkpoint: write-back is committed to git, and no
undo or replay crosses it. Older log segments are kept for inspection and are disposable; rolling
back across sessions is a git revert of the vault.

**Audiences.** An audience is `gm`, `table` (the Stage, spectators and stream output) or
`player:<id>` (a player with every character assigned to them; an absent player's characters are
assigned to the GM). Each receives a projection of state, sent as JSON Patch deltas, and outcomes of
what happened (source, targets, area, results), filtered the same way. The table sees what any
present character perceives through a *shared* sense (sight in Bright Light or Dim Light) plus anything the GM
reveals; a *personal* sense (darkvision, truesight) reaches only that character's player, and so does a whisper.
The rules pack marks which senses are which. Hidden tokens, secret blocks, unrevealed notes, DCs
and asset references never leave the server. Vision and fog of war are computed on the server from map
geometry. An area that an audience stops perceiving is covered again, unless the GM has revealed it. Private player notes and GM whispers are owner-only vault notes.

**Movement.** Moves are operations. Continuous movement (a player steering, a patrol walking) runs on
the server at a fixed tick rate against the full map. The server streams positions without logging each
step and commits the finished walk as one move.

**Joining.** The GM issues a QR code or link per player, which binds a long-lived device credential.
Passwords are optional, and there are no accounts. Remote play is reached over a VPN such as
Tailscale or a reverse proxy. Hob serves plain HTTP on the LAN.

**CLI.** `hob` talks to a running server or loads the vault in-process. Output is JSON when piped,
with stable ids, documented exit codes and errors that say how to fix the problem.

## Director, Stage and Controller

The server is authoritative. It has three views, and none of them stores game state of its own.

|View|Runs on|Shows|
|---|---|---|
|Director|The GM's MacBook: the Godot app|Everything, with full live control. The GM can move any token or player, operate any object and change scenes. The GM also fires cues and runs combat. Notes and the Stage's camera, lighting and audio are here too. Private preview of scenes and cues, take live|
|Stage|The external display. The Director starts it as a second process of the same app, and it can run on another machine instead|The table's projection with minimal chrome: camera, lighting, weather, cues, music and ambience. It is also the spectator and stream output|
|Controller|Each player's phone or a remote player's desktop browser: the Godot client's web export, joined by QR|A full game controller: move and interact on the map, targeting, rolls (or entered physical rolls if the GM allows), reactions, a battle view in combat, the sheet, inventory, what the character knows, sounds only that player hears|

The GM can do or override anything a player does. A disconnected phone never pauses play, and the GM
can run every character from the Director.

### Agent views

Agents see what people see, as text and as screenshots:

- `hob view` returns the Director's open scene, camera, selection and what is on screen, so "this
  door" resolves.
- `hob map preview <scene>` prints a deterministic overhead ASCII grid per storey, with coordinates
  and a legend, croppable to a region or layer. `--as player:<id>` prints only what that character
  sees. A map edit with `--dry-run` prints the before-and-after preview and a diff.
- `hob check` reports unreachable rooms, doors off walls, overlapping props and tokens in walls, with
  a JSON summary of rooms and connections.

A map is YAML with one flow mapping per line, and the ASCII preview is derived from the compiled map. Square grids only.

One command takes screenshots of named scenes as the Stage and as a phone. Agents check the look there, and use the ASCII
preview for layout.

## Rules, homebrew and presentation

- **Rules are parsed from prose.** A rules pack includes a grammar for its game's rules language. Hob
  parses rules prose (spells, features, items, actions) into rule elements, so homebrew written
  like the published rules plays exactly like them, with no code. The prose is the only source of
  mechanics, and compiled rule elements are a cache. Each compiled block records its source sentence.
- **Unresolved sentences.** A sentence the grammar can't parse is unresolved, and `hob check` lists
  every one before play. The rest of the feature still compiles; play pauses for the GM only at
  the unresolved step, and the GM's ruling applies that once. A lasting fix is
  prose the grammar parses or a wider grammar, which is ordinary extension work.
- **Rule elements.** Triggers, predicates, selectors, calculations, effects, resources and choices,
  registered by packs. "Effect" is always mechanical. The word for presentation is "flourish".
- **Step-wise resolution.** An action resolves one step at a time. At each trigger point the pack
  declares, it pauses for reactions (Shield, Counterspell) and resumes from the state they leave.
  The turn is suspended until a pending decision is made. The turn record belongs to core, and the
  turn rules belong to the rules pack. The table, the CLI and the headless simulator use the same
  driver.
- **One path for all content.** Homebrew and published content go through the same readers and
  runtime. Optional rules are pages a campaign switches on.
- **Citations.** Rule code and tests quote the published SRD text they encode.
- **Presentation is separate.** Resolution emits semantic outcomes (source, targets, area, results).
  Appearance profiles map them to flourishes built from stages (cast, travel, impact, linger) and
  parts (particles, projectiles, light, sound, camera), seeded from the event id so every audience
  sees the same frames. Profiles resolve rules pack default, campaign, character, action and per-cast
  overrides; the campaign may lock layers as GM policy, and device settings (reduced motion,
  flashing, volume) apply last, only reduce, and affect only that device. An outcome whose source
  an audience may not see omits it, and the flourish plays from the impact. Flourishes are Godot
  scenes; one that fails or is off never blocks resolution or changes a number, and the real area
  and targets are always readable.

## Extensions

Extensions follow the [extension model of Pi](https://pi.dev/docs/latest/extensions), the coding agent. They are trusted code without a sandbox, on the same API core uses. Changing one restarts the server, which
replays the event log while the clients reconnect. An extension keeps its state in the game state, never in memory.

- **Server extensions** are TypeScript, loaded in the server process. Operations, note types, format
  adapters, rule elements, generators, importers and integrations are all added this way.
- **Client extensions** are GDScript files and Godot assets that the server sends to every client,
  phones included: panels, table layers, flourishes. Players trust their GM's table; on phones the
  code runs inside the browser sandbox.
- **Content packs** (notes, schemas, templates, art, Godot scenes for flourishes) don't need code.
- An extension is a folder in the vault's `extensions/` or a git repository named in config.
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

v1 covers the D&D 2024 rules (SRD 5.2.1), a MacBook with an external display, phones in a current browser, square grids and
English.

Out of v1 but never blocked:

- Drawing maps or editing notes inside Hob.
- Apps for Linux and Windows, and app stores.
- Remote play and voice.
- A character builder and image generation.
- Hex grids, the 2014 rules and translations.

## Repositories

`hobvtt/hob` holds the app and its packages:

|Package or folder|Holds|Depends on|
|---|---|---|
|`@hobvtt/wiki`|Format adapters, link graph, schemas, diagnostics, incremental build, document blocks, search|nothing in hob|
|`@hobvtt/rules`|Rule elements, the grammar framework, step-wise resolution, the turn driver|nothing in hob|
|`@hobvtt/protocol`|TypeBox schemas for operations, queries, messages and projections; generated GDScript types|nothing in hob|
|`@hobvtt/core`|Game domain, the bus, projection, the event log, type compilers, the extension host|wiki, rules, protocol|
|`@hobvtt/server`|Fastify host, WebSocket hub, auth, client connections, the Controller's web export, the `hob` CLI|core|
|`@hobvtt/dnd`|The D&D rules pack (SRD 5.2.1), an ordinary extension that lives here until the extension API is stable|the public extension API|
|`godot/`|The Godot client, with Director and Stage on the desktop and Controller as a web export|protocol's messages|

`@hobvtt/wiki` and `@hobvtt/rules` never depend on hob, a game system or Godot.

## Delivery

One slice at a time, each usable from the app and the CLI. A slice is done when the owner has played it and approved its look.

1. **One beautiful room.** A lit scene on the Stage. Each player joins by QR code and walks their character from their phone,
   with music, fog of war and undo, while a hidden token stays on the server.
2. **A fight.** Initiative, attacks, spells, Shield as a reaction, and the sheet and rolls on the phone. The same fight runs
   headless with the same results.
3. **Homebrew.** An item and a spell written as prose play like printed ones, and `hob check` lists what it can't parse.
4. **Notes.** Read and search the campaign in Hob, with secrets removed per audience.
5. **Living rooms.** Traps, doors, levers, patrols and cues.
6. **Flourishes.** One Fireball plays as a burst, as fireworks and as a silent micro-sun, with identical mechanics.
