# Moment format (finder output)

Every finder returns an array of moments. Shared fields:

| Field | Meaning |
|---|---|
| `id` | game id (from the game JSON) |
| `p` | ply index of the position before the move (0 = start) |
| `move`, `mover` | move number, side to move (`w`/`b`) |
| `byPlayer` | true if the mover is the configured player, false if the opponent, null if unknown |
| `played` | the game move (SAN) |
| `e1`, `ea`, `gap` | eval of the best move, of the played move (mover's view, pawns), and the difference |
| `best`, `punish` | best line from the position; best reply line after the played move (UCI) |
| `types` | finder-specific labels, e.g. `quiet-resource`, `quiet-threat` |
| `finder` | finder name (added by tools/find-moments.js) |
| `confirmed` | added by tools/confirm.js: `{best, bestEv, playedEv, gap, depth}` |
