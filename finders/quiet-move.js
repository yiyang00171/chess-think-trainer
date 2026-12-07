// Finder: quiet-move
// Finds positions where the best move beats the played move by a large margin and the difference comes
// from a QUIET idea (no capture race): a missed quiet resource, or a quiet threat the played move allowed.
// Input: games [{id, side?, D:[{fen},{san,from,to,fen},...]}]. Output: moments (see docs/moment-format.md).
const X=require('../lib/chess-lib.js');
module.exports={name:'quiet-move',
 describe:'Quiet positional threats and resources (not tactics)',
 async find(games,e,opts){const OPT=Object.assign({screenDepth:12,deepDepth:18,screenGap:1.8,gap:3,decided:6,quietPlies:3,bestPlies:2,material:2,startPly:12},opts||{});
 const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
 const mat=(fen,side)=>{const s=X.parseFen(fen);let m=0;for(const r of s.b)for(const p of r)if(p){const w=p===p.toUpperCase();m+=(w===(side==='w')?1:-1)*VAL[p.toLowerCase()]}return m};
 function walk(fen,pv,n){const side=X.parseFen(fen).turn;let f=fen;const mg=[],mv=[];for(const u of pv.slice(0,n)){const s=X.parseFen(f);const m=X.legal(s).find(x=>x.from===u.slice(0,2)&&x.to===u.slice(2,4));if(!m)break;const t=X.xy(u.slice(2,4));const cap=!!s.b[t[1]][t[0]]||(m.p.toLowerCase()==='p'&&u[0]!==u[2]);f=X.fen(m.n,1);mv.push({u,cap,chk:X.inCheck(m.n)});mg.push(mat(f,side)-mat(fen,side))}return {mg,mv}}
 const calm=(w,n)=>w.mg.slice(0,n).every(x=>Math.abs(x)<OPT.material);
 
 const out=[];
 for(const g of games){const id=g.id;const D=g.D;e.send('ucinewgame');
  for(let p=OPT.startPly;p<D.length-1;p++){const fen=D[p].fen;const mover=X.parseFen(fen).turn;
   const pu=D[p+1].from+D[p+1].to;const after=D[p+1].fen;
   // pass 1: cheap screen
   const s1=(await e.go(fen,{depth:OPT.screenDepth}))[0];const s2=(await e.go(fen,{depth:OPT.screenDepth,moves:[pu]}))[0];if(!s1||!s2)continue;
   if(s1.score-s2.score<OPT.screenGap)continue;if(Math.abs(s1.score)>OPT.decided&&Math.abs(s2.score)>OPT.decided)continue;
   // pass 2: deeper, played move searched from the same root so both numbers come from the same search
   e.send('ucinewgame');const best0=(await e.go(fen,{depth:OPT.deepDepth}))[0];if(!best0||best0.pv[0]===pu)continue;e.send('ucinewgame');const pair=await e.go(fen,{depth:OPT.deepDepth,multipv:2,moves:[best0.pv[0],pu]});
   const best=pair.find(x=>x.pv[0]===best0.pv[0])||best0;const pl=pair.find(x=>x.pv[0]===pu);e.send('ucinewgame');const rr=(await e.go(after,{depth:OPT.deepDepth-2}))[0];if(!pl||!rr)continue;
   const e1=best.score,ea=pl.score;const sgap=s1.score-s2.score;if(false)console.error('DBG',id,p,e1,ea,best.pv.slice(0,4),rr.pv.slice(0,4));if(Math.abs(e1)>OPT.decided&&Math.abs(ea)>OPT.decided)continue;const gap=e1-ea;if(Math.max(gap,sgap)<OPT.gap||best.pv[0]===pu)continue;
   const bw=walk(fen,best.pv,4),pw=walk(after,rr.pv,4);
   const bestQuiet=!bw.mv[0].cap&&!bw.mv[0].chk;const punQuiet=pw.mv[0]&&!pw.mv[0].cap&&!pw.mv[0].chk;
   const types=[];
   // A: missed quiet resource: best move quiet, wins nothing at once, and the miss is not just a tactic the opponent cashes in
   if(bestQuiet&&calm(bw,OPT.bestPlies)&&pw.mg.slice(0,3).every(x=>x<3))types.push('quiet-resource');
   // B: allowed quiet threat: the punishing move is quiet and wins no material for 3 plies; the fix is not a simple material grab
   if(calm(pw,OPT.quietPlies)&&calm(bw,OPT.bestPlies))types.push('quiet-threat');
   const keyQuiet=pw.mv.map((m,i)=>({m,i})).find(x=>x.i%2===0&&!x.m.cap&&!x.m.chk);
   if(types.length)out.push({id,p,move:Math.floor(p/2)+1,mover,byPlayer:g.side?mover===g.side:null,played:D[p+1].san,e1:+e1.toFixed(2),ea:+ea.toFixed(2),gap:+gap.toFixed(2),best:best.pv.slice(0,8),punish:rr.pv.slice(0,8),types,keyThreat:keyQuiet?keyQuiet.m.u:null,fen,after})}
  if(opts&&opts.log)opts.log(id+' done')}
 return out}};
