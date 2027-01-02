# 0014. Agents look at screenshots, and checks have limits

Status: accepted, 2026-12-23.

Agents write nearly all the code, so they must see the result. One command takes screenshots of named scenes as the Stage and as a phone,
agents inspect them, and the owner approves the look of each slice. Text previews still check a map's layout.

- All checks for one change finish within 5 minutes, and all unit tests within 60 seconds.
- One slice is in progress at a time. It is done when the owner has played it and approved its look.
- A foundation decision changes only when a written, measured limit is missed. The change corrects the ADR of its topic.

## Considered options

- **Checking maps only as text.** We did this, and dropped it: text can't show whether a scene looks right.
- **No fixed limits.** Rejected: slow checks and unchecked growth made an earlier prototype costly to change.

## Consequences

Software rendering has no useful frame rate, so frame rates are measured on real devices.
