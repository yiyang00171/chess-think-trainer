# Working on chess-think-trainer

Read README.md and docs/design.md first. Data formats are in docs/.

## First-time setup on a new machine
If `config.json` is missing, set the machine up before anything else:
1. Ask the user for (a) the path to a native Stockfish binary, (b) an optional private-data archive (.tgz),
   (c) an optional personal notes file. Never guess these paths; never ask for passwords or tokens.
2. Run `node tools/setup.js --stockfish <path> [--data <archive>] [--notes <file>]` and show the [OK]/[WARN]/[FAIL] lines.
3. If it fails, fix the cause (ask before installing anything), then run it again.

## Rules
- Never invent chess facts. Every move, line, threat and eval in an answer key or page text must come from an
  engine run or be checked by code (lib/chess-lib.js, lib/san.js). Replay every line; check every arrow and
  every attacker/defender claim against the position.
- Moments: a finder proposes, a strong engine confirms (tools/confirm.js, gap >= config.confirm.minGap).
  The bundled Stockfish.js is weaker and swings with depth; never report its numbers as final for answer keys.
- Keep the repo generic: no player names, personal games, local paths or private notes in tracked files.
  Personal games, keys, built pages and private notes go in data/ and out/ (git-ignored). User-specific
  coaching preferences, if any, live in data/NOTES.md.
- Default output for a new game is a practice page; build a review page only when asked.
- New training type = a new finder in finders/ returning the shared moment format; register it in finders/index.js.

## Checks before committing
- `npm run example:practice` and `npm run example:review` build without errors.
- Open the built pages over a local web server (Web Workers fail on file://) and confirm the engine answers.
- Search tracked files for personal names or paths before pushing.
