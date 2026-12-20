# Hob Virtual Tabletop

Run your game. Not ours.

An infinitely extendable, self-hosted virtual tabletop for people who take make-believe seriously.
Write homebrew the way the rulebooks are written, and hob plays it exactly like published content.
Run the table from your laptop, put the party's view on the TV, and hand every player a full game
controller on their phone with nothing to install. Everything lives in a wiki of plain files you own,
and any agent can work in it alongside you through the `hob` CLI. Hob bundles no AI and needs none.

**Status:** pre-release architecture and initial development. No supported release yet.

## Development

The TypeScript packages live in `packages/` and the Godot client in `godot/`. You need Node 26 (LTS)
with corepack, which provides the pnpm version in `package.json`, and Godot 4.8 for the client.

```sh
corepack enable
pnpm install
pnpm hob --help        # run the hob CLI from source
pnpm check             # Biome lint and format check (pnpm fix writes fixes)
pnpm typecheck
pnpm test              # Vitest, every package
```

Node runs the TypeScript sources directly; nothing is built before running or testing. Open
`godot/project.godot` in Godot 4.8 for the client; [gdtoolkit](https://github.com/Scony/godot-gdscript-toolkit)
lints and formats its GDScript (`gdlint godot`, `gdformat godot`).

See [architecture](docs/architecture.md), [foundation decisions](docs/adr/0001-foundation.md) and
[contributor guidance](AGENTS.md).

Related: [hob-dnd](https://github.com/hobvtt/hob-dnd), the D&D 5.2.1 rules pack.
