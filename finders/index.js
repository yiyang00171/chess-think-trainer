// Registry of moment finders. To add a training type, write finders/<name>.js exporting
// {name, describe, async find(games, engine, opts)} that returns moments in the shared format
// (docs/moment-format.md), and add it here.
module.exports={'quiet-move':require('./quiet-move.js')};
