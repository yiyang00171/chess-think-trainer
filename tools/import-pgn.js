#!/usr/bin/env node
// Import one or more games from a PGN file into game JSON files.
// usage: node tools/import-pgn.js games.pgn [--side w|b] [--out data/games]
//   --side: whose games these are (w or b). If omitted, it is guessed from config.player.names
//   matched against the White/Black headers; otherwise left empty (both sides treated alike).
const fs=require('fs'),path=require('path');const X=require('../lib/chess-lib.js');const cfg=require('../lib/config.js').load();
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const file=args.find(a=>!a.startsWith('--')&&a!==opt('--side')&&a!==opt('--out'));if(!file){console.error('usage: node tools/import-pgn.js games.pgn [--side w|b] [--out dir]');process.exit(1)}
const outDir=opt('--out')||path.join(require('../lib/config.js').root,cfg.dataDir,'games');fs.mkdirSync(outDir,{recursive:true});
const text=fs.readFileSync(file,'utf8').replace(/\r/g,'');
const games=text.split(/\n(?=\[Event )/).filter(t=>t.trim());
const slug=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
for(const g of games){const H={};g.replace(/\[(\w+)\s+"([^"]*)"\]/g,(_,k,v)=>{H[k]=v});
 let body=g.replace(/\[[^\]]*\]/g,' ').replace(/\{[^}]*\}/g,' ').replace(/;[^\n]*/g,' ');
 while(/\([^()]*\)/.test(body))body=body.replace(/\([^()]*\)/g,' ');
 const toks=body.replace(/\$\d+/g,' ').replace(/\d+\.(\.\.)?/g,' ').split(/\s+/).filter(t=>t&&!/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t));
 const start=H.FEN||X.START;let s=X.parseFen(start);const D=[{fen:X.fen(s,1)}];
 for(const t of toks){const san=t.replace(/[!?]+$/,'');let r;try{r=X.move(s,san)}catch(e){throw new Error(`Illegal or ambiguous move "${t}" after ${D.length-1} half-moves in ${H.White} vs ${H.Black}`)}
  s=r.n;D.push({san:r.san||san,from:r.from,to:r.to,fen:X.fen(s,1)})}
 let side=opt('--side');const names=(cfg.player.names||[]).map(n=>n.toLowerCase());
 if(!side&&names.length){if(names.some(n=>(H.White||'').toLowerCase().includes(n)))side='w';else if(names.some(n=>(H.Black||'').toLowerCase().includes(n)))side='b'}
 const id=slug(`${H.Date||''}-${H.White||'white'}-${H.Black||'black'}`);
 const rec={id,white:H.White||'',black:H.Black||'',event:H.Event||'',date:H.Date||'',result:H.Result||'',side:side||null,D};
 fs.writeFileSync(path.join(outDir,id+'.json'),JSON.stringify(rec));console.log(path.join(outDir,id+'.json'),D.length-1,'half-moves',side?'player side '+side:'no player side')}
