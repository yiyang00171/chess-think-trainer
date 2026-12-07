#!/usr/bin/env node
// Build a practice page (one self-contained HTML file) from an answer-key file.
// usage: node tools/build-practice.js keys.json [--out out/practice.html] [--title "..."] [--intro "..."]
// keys.json: an array of puzzles (docs/answer-key-format.md). Engine and pieces are inlined (~2.6 MB).
const fs=require('fs'),path=require('path');const C=require('../lib/config.js');const cfg=C.load();const R0=C.root;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const keys=args.find((a,i)=>!a.startsWith('--')&&!['--out','--title','--intro'].includes(args[i-1]));if(!keys){console.error('usage: node tools/build-practice.js keys.json [--out file] [--title t] [--intro t]');process.exit(1)}
const rd=f=>fs.readFileSync(path.join(R0,f),'utf8');const strip=s=>s.replace(/if\(typeof module[^\n]*\n?/,'');
const PZ=JSON.parse(fs.readFileSync(keys,'utf8'));if(!Array.isArray(PZ)||!PZ.length)throw new Error('keys file must be a non-empty array');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const R={PZ:JSON.stringify(PZ).replace(/</g,'\\u003c'),PC:rd('assets/pieces.json'),CHESS:strip(rd('lib/chess-mini.js')),HELPERS:rd('pages/practice/helpers.js'),KEYSOURCE:cfg.page.keySource,
 SFJS:JSON.stringify(rd('engine/stockfish-19-lite-single.js')).replace(/</g,'\\u003c'),SFWASM:JSON.stringify(fs.readFileSync(path.join(R0,'engine/stockfish-19-lite-single.wasm')).toString('base64'))};
let app=rd('pages/practice/app.js');for(const[k,v]of Object.entries(R))app=app.split('__'+k+'__').join(v);
const left=app.match(/__[A-Z]{2,}__/);if(left)throw new Error('unfilled '+left[0]);new Function(app);
const H={TITLE:esc(opt('--title')||cfg.page.title),INTRO:esc(opt('--intro')||cfg.page.intro),FOOTERKEY:esc(cfg.page.footerKey)};
let hd=rd('pages/practice/head.html');for(const[k,v]of Object.entries(H))hd=hd.split('__'+k+'__').join(v);
const out=opt('--out')||path.join(R0,'out','practice.html');fs.mkdirSync(path.dirname(out),{recursive:true});
const t=hd+'\n{\n'+app+'\n}\n</script></body></html>';fs.writeFileSync(out,t);console.log('built',out,(t.length/1e6).toFixed(2),'MB,',PZ.length,'puzzles')
