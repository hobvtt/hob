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

## Session direction and interactive worlds

One authoritative session serves three complementary interfaces: Director (DM laptop/workstation), Controller (optional browser/phone for assigned characters), Stage (shared cinematic display). The DM can run everything without connected players. Join via QR/link and authorized character assignment; reconnect without disrupting play. Director privately previews/prepares scenes and cues, monitors the actual public output, and explicitly takes presentation live. Stage has minimal chrome and configurable camera, environment, lighting, overlays, audio, transitions and tactical/cinematic/theatre-of-mind presets. Controller prioritizes contextual actions, movement, targeting, rolls, reactions, resources, inventory and permitted knowledge; no install required. Reuse shared operations and configurable panels, with server-side audience filtering; never transmit hidden data.

Composable entities expose capabilities, contextual actions and schema-driven inspectors. During preparation the DM places doors, containers, traps, trigger regions and patrol waypoints and composes when/if/then behaviours. Runtime triggers use authoritative movement/interaction/time events; doors can be locked, unlocked or trapped; detection, disarming, bypass, resetting and patrol interruption follow configured mechanics. Use existing simulation/navigation and simple state machines where sufficient; no autonomous AI requirement. Cues compose permitted gameplay commands and presentation actions (reveal, initiative, camera, sound, lighting), with private preview that does not mutate live state. Manual, approval and automatic policies, pause/override and inspectable outcomes reduce DM workload. Share mechanical execution through hob-rules rather than inventing a parallel rules engine. Keep presentation sequencing outside mechanical execution.

## Composable presentation — flavour is free

Mechanical definitions and presentation recipes are independent. The renderer consumes authorized semantic events/observations and a resolved recipe, never decides hits, damage, targets, area, resource use or turn timing. A failed or disabled animation must not block play. A recipe is portable, declarative, reusable and extensible: cast/charge, projectile/model/sprite, trajectory, trail/particles, impact, aftermath, lighting, sound and camera tracks; parallel/sequential timing, delays, parameter bindings, outcome branches, variation pools and seeded presentation randomness independent of game RNG. Use existing Three.js animation, audio and particle/timeline libraries where appropriate; evaluate AVTT's existing dependencies (including three.quarks) and maintained alternatives before writing anything custom. Prefer standard glTF/GLB, textures and audio assets. Avoid one-off spell renderers or a speculative node-graph framework.

Appearance profiles map semantic action identifiers/tags to recipes. Resolve predictable overrides (ruleset default, campaign/theme, character profile, specific action, authorized per-cast choice); document precedence and GM policy. Allow player-owned profiles and per-cast variants, including intentionally silent phases, arbitrary palette, speed, visual scale, sound timing and asset replacement. Preserve readable source, destination, actual mechanical area and outcomes through independent tactical cues, not cosmetic size. Protect secrets at every audience boundary (including asset references and preview). Stage can show cinematic detail, Controller concise feedback, Director inspectable preview; quality/reduced-motion/flashing and sound controls must not change mechanics. Cap costly effects, dispose resources, and provide simple fallbacks. Use the same recipe player for director cues and spell presentation where semantics overlap.

Authoring: simple preset editor with color/scale/speed/intensity/audio/variation controls; advanced stage/track composer with preview, asset references, ordering and branching as demonstrated by use cases. Save recipes and profiles as consumer-defined wiki notes with schemas and reference validation. A preview is non-authoritative. No model or code required for ordinary reflavouring.

Acceptance examples: one Fireball definition rendered as an ordinary burst, varied fireworks and a silent white-hot pinpoint micro-sun with a delayed deep thud; a firecracker-like vs enormous cinematic impact with the same mechanical radius/damage; Magic Missile represented by angry chickens with unchanged targeting. These must work by composition/data, not spell-name branches. Separate actual mechanical homebrew from presentation-only overrides.

## Development baseline

Use a minimal TypeScript/pnpm setup, strict types, native ESM, standard package exports and focused CI. Adopt dependencies only when the first slice needs them. License selection and compatibility must be confirmed before importing prototype code or publishing packages.
