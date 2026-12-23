# 0004. A campaign event log with a checkpoint at session end

Status: accepted, 2026-12-20.

A session is a game night that the GM explicitly starts and ends. Server restarts don't end it. The event log belongs to the campaign and continues across
sessions. When a session ends, write-back is committed to git at a checkpoint that undo and replay
don't cross. We chose this because the vault in
git stays the only durable store and git already gives the GM history across nights, while one log per
campaign survives crashes mid-session without inventing a session per server run.

## Considered options

- **One event log per session.** Rejected: a crash or restart mid-session would split the night.
- **The event log committed to the vault, with undo across sessions.** Rejected: a second durable
  history beside git, and undo reaching into last week's write-back.

## Consequences

Log segments older than the last checkpoint are kept for inspection but are disposable. Rolling back
across sessions is a git revert of the vault.
