# Design (summary)

Full design doc with diagrams: "chess-think-trainer: Tech Design" (Claude Doc, shared separately).

1. **Moments come from a finder, confirmed by a strong engine.** A finder (`finders/`) screens every position
   with the bundled engine and keeps candidates of its training type. `tools/confirm.js` re-checks them with a
   stronger engine; only moments with a 2+ pawn gap stay.
2. **Answer keys are engine numbers plus code-checked facts.** Every line is replayed and every board claim is
   checked by code before it reaches a page.
3. **Pages are self-contained.** Each page inlines Stockfish.js lite, the pieces and the data (~2.6 MB), so it
   works offline and can be shared as one file or link.
4. **Grading is grounded.** The in-page engine judges the move, each line ply and the threats
   ("if you passed" plus a follow-up test for quiet threats). An LLM only splits the written reasons into
   claims (code verifies them) and writes a summary that may cite only checked facts.
5. **Training types are plug-ins.** Pages, grading and build tools are shared; a new type is one finder file.
