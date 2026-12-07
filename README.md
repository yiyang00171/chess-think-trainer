# chess-think-trainer

Turn your own chess games into practice puzzles that train **thinking**, not memory.
For each key moment you write your move, the lines you calculated and your reasons; an engine checks
every move, every line and every claim, and an LLM (optional) turns the checked facts into short feedback.

- **Finders** pick the moments. The first one, `quiet-move`, finds quiet positional threats and resources
  (not tactics) where the best move beats the game move by 2+ pawns. More training types plug in the same way.
- **Practice page** (default output): one self-contained HTML file with a board, input boxes,
  in-page Stockfish, grounded grading, "what-if" lines and a "Show engine answer" button.
- **Review page** (on request): game replay, eval graph, the moments as notes with a threat check,
  and an engine that checks any move you try on the board.

Design: see `docs/design.md`.

## Quick start (example: Morphy's Opera Game, 1858)

Requires Node.js 18+. No packages to install.

```bash
node tools/setup.js --stockfish /path/to/stockfish   # creates config.json, builds the examples
# or by hand: cp config.example.json config.json
npm run example:practice                    # -> out/example-practice.html
npm run example:review                      # -> out/example-review.html
```

Open the HTML over a local web server (the in-page engine runs in a Web Worker, which browsers block on `file://`):
`cd out && python3 -m http.server 8000`, then open http://localhost:8000/example-practice.html.

## Your own games

| Step | Command | Output |
|---|---|---|
| 1. Import | `node tools/import-pgn.js my-games.pgn` | `data/games/<id>.json` (player side from `config.player.names`) |
| 2. Find moments | `node tools/find-moments.js --finder quiet-move data/games/*.json` | `moments.json` (candidates) |
| 3. Confirm | `node tools/confirm.js moments.json data/games/*.json` | `confirmed.json` (gap >= 2 pawns with the strong engine) |
| 4. Answer keys | write `keys.json` (by hand or with an LLM; see `docs/answer-key-format.md`) | puzzles |
| 5. Build | `node tools/build-practice.js keys.json --title "My games"` | `out/practice.html` |
| Review (optional) | `tools/eval-game.js`, `tools/threats.js`, `tools/build-review.js` | `out/review.html` |

Set `confirmEngine` in `config.json` to a native Stockfish for step 3 (much stronger than the bundled
Stockfish.js). Without it the bundled engine is used and its numbers can swing by 1-2 pawns.

Personal data (`data/`, `out/`, `config.json`) is ignored by git.

## Add a training type

Write `finders/<name>.js` exporting `{name, describe, async find(games, engine, opts)}` that returns moments in
the shared format (`docs/moment-format.md`), and register it in `finders/index.js`. The pages, grading and
build tools are shared. Ideas: `tactics` (forcing line wins material), `endgame` (few pieces + big gap),
`opening-trap` (first ~15 moves + big swing).

## Layout

```
finders/        moment finders (plug-ins); quiet-move.js
tools/          import-pgn, find-moments, confirm, eval-game, threats, build-practice, build-review
pages/practice  practice page (app.js, head.html, helpers.js)
pages/review    review page template
lib/            chess rules (chess-mini.js), node engine wrapper, SAN helpers, config loader
engine/         Stockfish.js 19 lite (GPLv3), used in node and inside the pages
assets/         cburnett pieces (GPLv2+)
examples/       Opera Game: PGN, key, notes, threats
docs/           design and data formats
```

## LLM feedback (optional)

The practice page asks Claude (through the hosting page's `claude.use('sample')` capability) to split the
written reasons into claims and to write a short summary. Code checks every claim against the board and the
engine; notes that name an unchecked move are dropped. Without that capability the page still grades the
move and lines with the engine.

## License

Bundles Stockfish.js (GPLv3) and the cburnett pieces (GPLv2+); see `NOTICE.md`. Intended license for this
repository: GPL-3.0-or-later (add the full license text before making the repository public).
