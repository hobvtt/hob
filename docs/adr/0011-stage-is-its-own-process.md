# 0011. The Stage is its own process

Status: accepted, 2026-12-23.

The Director starts a second copy of the app as the Stage, which connects to the server as the `table` audience. It never
receives a secret, so it can't show one, and the same mode works on another machine.

## Considered options

- **A second window of the Director.** Rejected: it uses less memory, but the process that draws it has received every secret.

## Consequences

The Stage opens full screen on the external display. macOS placement is untested, and Wayland ignores a window's position.
