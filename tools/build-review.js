#!/usr/bin/env node
// Build a review page: game replay, eval graph, moment notes with threat checks, engine on the board.
// usage: node tools/build-review.js data/games/<id>.json notes.json [--threats threats.json] [--out out/review.html]
// The game file needs evals (tools/eval-game.js). notes.json: docs/review-notes-format.md.
const fs=require('fs'),path=require('path');const C=require('../lib/config.js');const cfg=C.load();const R0=C.root;
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const [gf,nf]=args.filter((a,i)=>!a.startsWith('--')&&!['--threats','--out','--title'].includes(args[i-1]));
if(!gf||!nf){console.error('usage: node tools/build-review.js game.json notes.json [--threats t.json] [--out file]');process.exit(1)}
const rd=f=>fs.readFileSync(path.join(R0,f),'utf8');const strip=s=>s.replace(/if\(typeof module[^\n]*\n?/,'');const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
const g=JSON.parse(fs.readFileSync(gf,'utf8'));if(g.D.length>1&&g.D[1].ev===undefined)throw new Error('the game has no evals yet: run tools/eval-game.js first');
const M=JSON.parse(fs.readFileSync(nf,'utf8'));const thr=opt('--threats');
const flip=g.side==='b';const title=opt('--title')||`${g.white||'White'} vs ${g.black||'Black'}`;
const sub=[g.event,g.date,g.result].filter(Boolean).map(esc).join(' · ');
const R={CHESS:strip(rd('lib/chess-mini.js')),PC:rd('assets/pieces.json'),DATA:JSON.stringify(g.D).replace(/</g,'\\u003c'),
 NOTES:'const M='+JSON.stringify(M).replace(/</g,'\\u003c')+';',NAR:'const NAR=[];',WIF:'const WIF=[];',WHY:'const WHY={};',PLANS:'const PLAN=[];const VIZ=[];',
 THR:thr?'const THR='+fs.readFileSync(thr,'utf8')+';':'const THR={};',THINK:rd('pages/review/think.js'),
 HEAD:`<header><h1>${esc(title)}</h1><p class="sub">${sub}</p></header>`,
 P:`{flip:${flip},n:'You',pos:'Your',subj:'You',lc:'you',game:'the game',found:'',gameover:'Game over.',decnote:w=>''}`,
 TITLE:esc(title+' review'),TOPNAME:esc(g.black||'Black'),BOTNAME:esc(g.white||'White'),RESULT:esc(g.result||''),DECTITLE:'',PLAYERPOS:'the',
 EXTRACSS:'#pwif,#wifh,#tabsWif{display:none!important}',NARN:'0',WIFN:'0',PLANN:'0',VIZN:'0',
 EVALSOURCE:esc(cfg.page.footerKey),FINDERNOTE:'best move 2+ pawns better than the game move, confirmed by a strong engine'};
let t=rd('pages/review/template.html');for(const[k,v]of Object.entries(R))t=t.split('__'+k+'__').join(v);
const left=t.replace('__SFJS__','').replace('__SFWASM__','').match(/__[A-Z]{2,}__/g);if(left)throw new Error('unfilled '+[...new Set(left)]);
t=t.replace('__SFJS__',()=>JSON.stringify(rd('engine/stockfish-19-lite-single.js')).replace(/</g,'\\u003c')).replace('__SFWASM__',()=>JSON.stringify(fs.readFileSync(path.join(R0,'engine/stockfish-19-lite-single.wasm')).toString('base64')));
new Function(t.split('<script>').pop().split('</script>')[0]);
const out=opt('--out')||path.join(R0,'out','review.html');fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,t);console.log('built',out,(t.length/1e6).toFixed(2),'MB')
