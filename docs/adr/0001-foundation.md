# 0001. Foundation

Status: accepted, 2026-12-19.

The decisions every later change builds on. [Architecture](../architecture.md) describes the system
they produce.

## Stack

- Server, CLI, wiki compiler, rules and extensions are TypeScript on Node LTS. Extensions are plain
  `.ts` files that hot-load without a build step, which suits trusted, self-extending code that
  agents write.
- Every game client is one Godot 4 project in GDScript: the Director and Stage as desktop exports and
  the phone Controller as a web export. GDScript is the Godot language that exports to the web.
- Art targets Godot's Compatibility renderer so phones and the TV match; Forward+ extras are
  optional on desktop.
- Documents render as HTML: an embedded webview on desktop, over the canvas in the browser.
- Transport is WebSockets with a small JSON protocol defined by TypeBox schemas.

## Product

- Hob doesn't bundle an agent or call a model. Outside harnesses use the CLI, and people use the GUI
  or CLI.
- Extensions are trusted, unsandboxed and hot-reloaded. They are installed as vault folders or git or
  npm packages named in config, and there is no catalog in v1. The API is unstable until 1.0, then
  semver. Client extensions deliver GDScript and assets to every client.
- Homebrew written in the published rules' grammar is compiled and simulated like published content.
  An unresolved rule pauses play for the GM.
- The Director is a full live director, and the GM can do or override anything a player does.

## Data

- One vault is a shared library plus `campaigns/<name>/`, in git.
- Core note types are note, scene, actor, asset, cue and config. Game-specific types come from packs.
- Maps are structured YAML, and the ASCII preview is derived. Square grids first, hex later.
- Live state is written back at scene changes, at session end and on demand.
- Private notes and GM whispers are owner-only vault notes.

## Play

- The GM can undo anything, and players undo their own last move until it resolves.
- Players join by a per-player QR code or link that binds a device token, and there are no accounts.
- Remote players use the Controller in a desktop browser.
- Players may enter physical dice rolls when the GM allows it.
- The Stage plays music and ambience and is also the spectator and stream output. Phones play only
  personal cues.

## Scope and publishing

- Licence: MIT.
- `hob` holds the app and the `@hobvtt/*` packages, with the `hob` CLI. `hob-dnd` is a separate
  rules-pack repository.
- Linux and macOS desktop first, then Windows. Phones run in any modern browser.
- Repositories contain only SRD 5.2.1 (CC BY 4.0) and original content. GMs import books they own
  locally.
- v1 supports the D&D 2024 rules (SRD 5.2.1). The 2014 rules are a later pack.
- Out of v1 but never blocked: GM-less play, a character builder, voice, sketch-to-3D maps, image
  generation, localization.
- A one-off script moves an existing prototype campaign. The product itself doesn't have a feature
  for that.
