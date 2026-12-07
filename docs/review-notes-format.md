# Review notes format

`notes.json` is an array: `[{ply, kind: "turn"|"plan", t, best:[from,to], played, bestSan, ev, what, why, rule, lines:[{label, san[]}]}]`.
`ply` = the position before the move. `kind:"plan"` notes show under "How the mistake was punished".
Example: `examples/opera-game/notes.json`.
