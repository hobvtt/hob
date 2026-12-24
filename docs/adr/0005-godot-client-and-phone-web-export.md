# 0005. Every view is one Godot project, and phones run its web export

Status: accepted, 2026-12-23.

The Director, Stage and Controller are one Godot 4 project in GDScript. The owner chose Godot as a fixed constraint, and
players don't install an app, which makes the Controller the web export, opened from a
QR code. GDScript is the only Godot language
that exports to the web. The server offers it over plain HTTP on the local network, with the single-threaded export.

## Considered options

- **C#.** Rejected because Godot 4.8 can't export a C# project to the web.
- **The threaded web export.** Rejected: it needs HTTPS and cross-origin isolation.
- **HTTPS with a local certificate authority.** Rejected: every player would have to install a certificate.
- **A native phone app.** Rejected: it breaks the no-install constraint.

## Consequences

- `mise.toml` pins the standard build of Godot, because the .NET build refuses to export even a GDScript project to the web.
- Browser features that need HTTPS, such as the screen wake lock, are missing on phones. NoSleep.js is the workaround,
  and no real phone has tested it yet.
- Phones reload pages and pause background tabs, so a Controller must resync its whole projection when it reconnects.

Sources, read 2026-12-23: the Godot guide to [exporting for the web](https://docs.godotengine.org/en/4.8/tutorials/export/exporting_for_web.html),
[`features.js` at 4.8](https://github.com/godotengine/godot/blob/4.8-stable/platform/web/js/engine/features.js),
[Chrome's HTTP warning and local addresses](https://chromium.googlesource.com/chromium/src/+/main/docs/security/ask-before-http/ask-before-http-adoption-guide.md).
