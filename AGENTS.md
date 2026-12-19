# Engineering guidance

Read [docs/architecture.md](docs/architecture.md) before any change; [ADR 0001](docs/adr/0001-foundation.md)
holds the foundation decisions, and the README's Development section the commands.

- Buy over build. Use maintained upstream libraries, native configuration and ecosystem conventions.
  Hob's own code goes into the llm-wiki compiler, the operation bus, audience projection and
  composition (rules grammar, rule elements, cues, flavour). Ask before writing a bespoke
  replacement for something a library already does.
- Every capability is a typed operation reachable from both the GUI and the `hob` CLI, through the
  same authoritative path, except interactions that only make sense for a person. Prove a capability
  through its operation and the CLI before the GUI presents it.
- Everything a person sees has a stable id and a vault path an agent can use. Agents check maps
  through `hob map preview` and `hob check`, never by generating or inspecting images.
- The vault is the only durable store. Use standard Markdown with common wiki conventions; no
  hob-only syntax. Configuration lives in vault notes with schemas.
- Secrecy is decided on the server. Never send a client data, an asset reference, a preview or an
  error it may not see.
- Determinism: take actor, clock and RNG from the operation context. Never call `Date.now()` or
  `Math.random()` in domain code.
- Keep renderer, transport and game systems out of domain logic. `@hobvtt/wiki` and
  `@hobvtt/rules` never depend on hob, a game system or Godot.
- First-party features ship as extensions on the public extension API. Grow an existing primitive
  before adding another.
- TypeScript: stable, strict, native ESM, Node LTS, pnpm workspace, package exports, Biome, Vitest.
  Godot: GDScript, gdtoolkit, GdUnit4. Standard GitHub Actions and dependency updates. Keep tests
  proportional: focused tests and type checks first.
- Rule code and tests quote the SRD text they implement. A rule the engine can't run is reported as
  unresolved, never approximated.
- Deliver vertical slices; stop when the behaviour works and is reasonably verified. Record material
  decisions once, in short ADRs.
- Docs state what hob does now. Never document past designs or prototypes.
- Repositories hold only SRD 5.2.1 and original content. Never copy private campaign data,
  proprietary assets, credentials or personal infrastructure configuration. Verify licences before
  reusing code or content.
- Hob bundles no agent and calls no model. No automatic deployment or publishing without a release
  decision.
