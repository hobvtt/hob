# 0008. Forward+ on the Mac, Compatibility on phones

Status: accepted, 2026-12-23.

The Director and Stage use Godot's Forward+ renderer, for volumetric fog, depth of field and better glow, because the look
of the shared display is the bar for every slice. Phones use Compatibility, the only renderer the web export has.

## Considered options

- **Compatibility everywhere.** We planned this and dropped it. It keeps one look to maintain but lacks volumetric fog and depth of field.

## Consequences

- Every scene must read well in both renderers and is checked in both.
- The limit is 60 frames per second for an hour, at the display's resolution, on the owner's MacBook Air. If a scene misses
  it after tuning, a new ADR steps down to the Mobile or Compatibility renderer. Nobody has measured this yet.

Source, read 2026-12-23: the [overview of renderers](https://docs.godotengine.org/en/stable/tutorials/rendering/renderers.html).
