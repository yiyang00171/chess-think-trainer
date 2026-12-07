#!/usr/bin/env node
// Confirm candidate moments with a stronger engine (config.confirmEngine, e.g. native Stockfish).
// Keeps a moment only if best minus played >= config.confirm.minGap pawns at config.confirm.depth.
// usage: node tools/confirm.js moments.json data/games/*.json [--out confirmed.json]
// No native engine? Confirm with any strong engine you have (for example the chess-engines MCP server)
// and write the numbers into the same fields: confirmed:{best, bestEv, playedEv, gap, depth}.
const fs=require('fs');const cfg=require('../lib/config.js').load();const Engine=require('../lib/engine-node.js');const X=require('../lib/chess-lib.js');
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const [mf,...gf]=args.filter((a,i)=>!a.startsWith('--')&&args[i-1]!=='--out');
(async()=>{const M=JSON.parse(fs.readFileSync(mf,'utf8'));const G={};for(const f of gf){const g=JSON.parse(fs.readFileSync(f,'utf8'));G[g.id]=g}
 const e=new Engine(cfg.confirmEngine||cfg.engine);await e.init();const depth=cfg.confirm.depth,min=cfg.confirm.minGap;const keep=[];
 if(!cfg.confirmEngine)console.error('note: no confirmEngine in config; using the default engine (weaker, numbers may swing)');
 for(const m of M){const g=G[m.id];if(!g){console.error('no game for',m.id);continue}const before=g.D[m.p].fen,after=g.D[m.p+1].fen;
  e.fresh();const b=(await e.go(before,{depth}))[0];e.fresh();const a=(await e.go(after,{depth}))[0];if(!b||!a)continue;
  const playedEv=-a.score,gap=+(b.score-playedEv).toFixed(2);const bestSan=require('../lib/san.js').uciToSan(before,b.pv[0]);
  m.confirmed={best:bestSan||b.pv[0],bestEv:b.score,playedEv:+playedEv.toFixed(2),gap,depth};
  console.log(m.id,m.played,'best',m.confirmed.best,b.score,'played',m.confirmed.playedEv,'gap',gap,gap>=min?'KEEP':'drop');if(gap>=min)keep.push(m)}
 fs.writeFileSync(opt('--out')||'confirmed.json',JSON.stringify(keep,null,1));e.quit()})();
