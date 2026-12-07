# Answer key format (practice page input)

`keys.json` is an array of puzzles. Example: `examples/opera-game/keys.json`.

| Field | Meaning |
|---|---|
| `game`, `p` | game id and ply of the puzzle position |
| `title`, `ctx` | heading and one or two sentences of context shown to the student |
| `fen`, `side`, `n` | position, side to move, move number |
| `last` | `{from, to, san}` of the move that led here (highlighted) |
| `gameMove` | the move played in the game (SAN) |
| `cands` | candidate moves: `[{san, ev, line[], why, game, label}]`; `ev` = strong engine, side to move, pawns; `game:true` on the game move |
| `ideas` | key ideas: `[{id, t, line?, ar?, sq?}]`; `line` plays moves first, `ar` = arrows `[from,to]`, `sq` = highlighted squares |
| `opp` | the opponent's plan, one line |

Rules: every line must be legal from `fen`; every arrow must start on an occupied square after `line`;
every board fact in `t`/`why` must be checked by code (attackers/defenders, empty squares). Never write
"the engine prefers it" as a reason.
