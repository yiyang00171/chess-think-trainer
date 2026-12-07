#!/usr/bin/env node
// Run a finder over game JSON files.
// usage: node tools/find-moments.js --finder quiet-move data/games/*.json [--out moments.json]
const fs=require('fs');const cfgm=require('../lib/config.js');const cfg=cfgm.load();const Engine=require('../lib/engine-node.js');const F=require('../finders/index.js');
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const name=opt('--finder')||'quiet-move';const finder=F[name];if(!finder){console.error('unknown finder '+name+'; available: '+Object.keys(F).join(', '));process.exit(1)}
const files=args.filter((a,i)=>!a.startsWith('--')&&!['--finder','--out'].includes(args[i-1]));
(async()=>{const e=new Engine(cfg.engine);await e.init();const games=files.map(f=>JSON.parse(fs.readFileSync(f,'utf8')));
 const out=await finder.find(games,e,{...(cfg.finders[name]||{}),log:m=>console.error(m)});out.forEach(m=>m.finder=name);
 const o=opt('--out')||'moments.json';fs.writeFileSync(o,JSON.stringify(out,null,1));
 for(const m of out)console.log(m.id,(m.mover==='w'?m.move+'.':m.move+'...')+m.played,'gap',m.gap,m.types.join(','));
 console.error(out.length+' candidate moments written to '+o+'. Next: confirm them with a strong engine (tools/confirm.js).');e.quit()})();
