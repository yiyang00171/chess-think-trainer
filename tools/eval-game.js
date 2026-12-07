#!/usr/bin/env node
// Add a per-move eval (White's view, pawns) and a mark to a game JSON, for the review page's graph and move list.
// usage: node tools/eval-game.js data/games/<id>.json [--depth 14]   (writes the file in place)
const fs=require('fs');const cfg=require('../lib/config.js').load();const Engine=require('../lib/engine-node.js');
const args=process.argv.slice(2);const di=args.indexOf('--depth');const depth=di>=0?+args[di+1]:14;const f=args.find((a,i)=>!a.startsWith('--')&&args[i-1]!=='--depth');
(async()=>{const g=JSON.parse(fs.readFileSync(f,'utf8'));const e=new Engine(cfg.engine);await e.init();e.fresh();let prev=null;
 for(let p=0;p<g.D.length;p++){const fen=g.D[p].fen;const r=(await e.go(fen,{depth}))[0];const w=fen.split(' ')[1]==='w';const ev=r?(w?r.score:-r.score):(prev||0);
  if(p>0){g.D[p].ev=+ev.toFixed(2);const mover=w?'b':'w';const drop=prev==null?0:(mover==='w'?prev-ev:ev-prev);g.D[p].mk=drop>=3?'??':drop>=1.5?'?':drop>=0.7?'?!':''}prev=ev;process.stderr.write('.')}
 fs.writeFileSync(f,JSON.stringify(g));console.error('\nevals written to '+f);e.quit()})();
