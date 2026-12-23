# 0012. Extensions are trusted code, reloaded by restarting the server

Status: accepted, 2026-12-23.

An extension is a folder with TypeScript for the server, GDScript and assets for the clients, or only content. Changing one
restarts the server, which replays the event log while the clients reconnect. A restart frees the old code and exercises
the same path as crash recovery.

## Considered options

- **Reloading modules inside the running server.** We planned this and dropped it, because Node doesn't document a way to evict a module.
- **One process per extension.** Rejected: an earlier prototype paid for it in start time and memory.

## Consequences

- An extension keeps its state in the game state, never in its own memory.
- An extension can do anything its user can. A GM installs only code they trust. On phones it runs in the browser sandbox.
- Extensions come as vault folders or git repositories. Node refuses to run TypeScript from a public npm package.

Sources, read 2026-12-23: the documentation for [Node modules](https://nodejs.org/api/module.html), [TypeScript in Node](https://nodejs.org/api/typescript.html).
