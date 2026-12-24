# 0016. The event log records results, not operations

Status: accepted, 2026-12-24.

Each event contains what an operation changed, rolls included, and replay applies those changes without running the operation
again. We chose this because changing an extension restarts the server and replays the log, and new code must not rewrite
a fight that has already happened.

## Considered options

- **Record operations and run them again on replay.** Rejected: the log would be smaller, but a fixed damage bug or an
  edited rule would change hit points the table has already seen.

## Consequences

- The log takes more space than a list of operations would, until a checkpoint makes its old segments disposable.
- A changed extension must still read the events its older version wrote since the last checkpoint.
