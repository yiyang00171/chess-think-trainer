#!/usr/bin/env node
// Threat check for each review moment, same method as the practice page:
//  - "If you passed": opponent moves that gain >= 0.6 (captures/checks), or quiet moves that cost >= 1
//    AND threaten to win >= 2 more if ignored (follow-up test = the opponent moves twice).
//  - Each: what it attacks (board geometry), the follow-up it threatens, the best answer (engine).
//  - What the game move allowed: the best reply, when the game move lost >= 1.5.
// usage: node tools/threats.js game.json notes.json [--out threats.json]
const fs=require('fs');const cfg=require('../lib/config.js').load();const Eng=require('../lib/engine-node.js');
const env=require('../lib/san.js');
const {parseFen,move,fen,xy,legalMove,sanOf,kingSq,attacked,isW}=env;
const PN={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
const DEPTH=16,FDEPTH=14,THREAT=0.6;
function canCap(s,f0,r0,f1,r1){const p=s.b[r0][f0];if(!p)return false;const t=p.toLowerCase();const df=f1-f0,dr=r1-r0;const w=isW(p);
 if(t==='p')return Math.abs(df)===1&&dr===(w?-1:1);if(t==='n')return Math.abs(df)*Math.abs(dr)===2;if(t==='k')return Math.max(Math.abs(df),Math.abs(dr))===1;
 const st=df===0||dr===0,dg=Math.abs(df)===Math.abs(dr);if(t==='r'&&!st)return false;if(t==='b'&&!dg)return false;if(t==='q'&&!st&&!dg)return false;if(!df&&!dr)return false;
 const a=Math.sign(df),b=Math.sign(dr);let f=f0+a,r=r0+b;while(f!==f1||r!==r1){if(s.b[r][f])return false;f+=a;r+=b}return true}
const inCheckFen=f=>{const s=parseFen(f);const w=s.turn==='w';const[kf,kr]=kingSq(s,w);return attacked(s,kf,kr,!w)};
const flipTurn=f=>{const p=f.split(' ');p[1]=p[1]==='w'?'b':'w';p[3]='-';return p.join(' ')};
const uciToSan=(f,u)=>{const s=parseFen(f);const m=legalMove(s,u.slice(0,2),u.slice(2,4));return m?sanOf(s,m):null};
function pvSan(f,pv,max){const o=[];for(const u of pv.slice(0,max||8)){const san=uciToSan(f,u);if(!san)break;o.push(san);f=fen(move(parseFen(f),san).n,1)}return o}
const after=(f,sans)=>{let s=parseFen(f);for(const m of sans)s=move(s,m).n;return fen(s,1)};
function material(f,w){const s=parseFen(f);let m=0;for(const row of s.b)for(const pc of row){if(!pc)continue;const v=VAL[pc.toLowerCase()];m+=isW(pc)===w?v:-v}return m}
function guards(s,q,w){const[f1,r1]=xy(q);const o=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){const pc=s.b[r][f];if(!pc||isW(pc)!==w||(f===f1&&r===r1))continue;if(canCap(s,f,r,f1,r1))o.push(PN[pc.toLowerCase()]+' on '+'abcdefgh'[f]+(8-r))}return o}
const andJoin=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const fmt=v=>v==null?'?':Math.abs(v)>=50?(v>0?'mate for you':'mate against you'):(v>0?'+':'')+v.toFixed(2);
let E;const go=async(f,o)=>{E.fresh();return E.go(f,o)};
async function followUp(f1){if(inCheckFen(f1))return null;const f2=flipTurn(f1);if(inCheckFen(f2))return null;const r=await go(f2,{depth:FDEPTH});return r.length?{score:r[0].score,pv:pvSan(f2,r[0].pv,4)}:null}
async function explain(fen0,san,base,you){const nf=flipTurn(fen0);const w=parseFen(fen0).turn==='w';const opp=w?'Black':'White';
 const s0=parseFen(nf);const r0=move(s0,san);const f1=fen(r0.n,1);const s1=r0.n;const parts=[];const[tf,tr]=xy(r0.to);
 {const[cf,cr]=xy(r0.to);const cp=s0.b[cr][cf];if(cp&&isW(cp)===w)parts.push(`${san} takes ${you} ${PN[cp.toLowerCase()]} on ${r0.to}.`)}
 const hits=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){const pc=s1.b[r][f];if(!pc||isW(pc)!==w||pc.toLowerCase()==='k')continue;if(canCap(s1,tf,tr,f,r)){const q='abcdefgh'[f]+(8-r);const g=guards(s1,q,w).length;hits.push(`${you} ${PN[pc.toLowerCase()]} on ${q} (${g?`defended ${g===1?'once':g+' times'}`:'nothing defends it'})`)}}
 if(inCheckFen(f1))parts.push(`${san} gives check.`);
 if(hits.length)parts.push(`${san} attacks ${andJoin(hits)}.`);else if(!inCheckFen(f1)&&!parts.length)parts.push(`${san} attacks no piece directly.`);
 const r=await go(f1,{depth:DEPTH});if(!r.length)return null;const ev=r[0].score;const ans=pvSan(f1,r[0].pv,6);
 const fu=await followUp(f1);const D=fu?fu.score+ev:null;
 if(fu&&fu.pv.length&&D>=1)parts.push(`If it were ignored, ${opp}'s next move would be ${fu.pv[0]} (${fu.pv.join(' ')}), ${Math.abs(D)>=50?'with a winning attack':`gaining about ${D.toFixed(1)} pawns`}.`);
 const g=guards(s1,r0.to,w);if(g.length)parts.push(`${you[0].toUpperCase()+you.slice(1)} ${andJoin(g)} can take on ${r0.to}.`);
 const mat=ans.length?material(after(f1,ans),w)-material(fen0,w):0;
 parts.push(`Best answer: ${ans[0]} (${ans.slice(0,4).join(' ')}); the engine then gives ${fmt(ev)} for ${w?'White':'Black'}${mat<0?`, who ends up ${-mat} point${mat===-1?'':'s'} of material down in that line`:''}.`);
 return {san,text:parts.join(' '),fen:nf,line:[san,...ans]}}
async function threatsAt(fen0,you){if(inCheckFen(fen0))return {skip:'in check'};const nf=flipTurn(fen0);if(inCheckFen(nf))return {skip:'opponent in check'};
 const b=await go(fen0,{depth:DEPTH});const base=b[0].score;
 const th=await go(nf,{depth:DEPTH-1,multipv:4});const out=[];
 for(const t of th){const san=uciToSan(nf,t.pv[0]);if(!san)continue;const gain=t.score+base;if(gain<THREAT)continue;const forcing=/[x+#]/.test(san);
  if(!forcing){if(gain<1)continue;const fu=await followUp(after(nf,[san]));if(!fu||fu.score-t.score<2)continue}
  out.push(await explain(fen0,san,base,you));if(out.length>=2)break}
 return {base,items:out.filter(Boolean)}}
(async()=>{const args=process.argv.slice(2);const oi=args.indexOf('--out');const out=oi>=0?args[oi+1]:'threats.json';const [gf,nf]=args.filter((a,i)=>!a.startsWith('--')&&args[i-1]!=='--out');
 E=new Eng(cfg.engine);await E.init();const D=JSON.parse(fs.readFileSync(gf,'utf8')).D;const M=JSON.parse(fs.readFileSync(nf,'utf8'));
 const plies=[...new Set(M.map(m=>m.ply))].sort((a,b)=>a-b);const THR={};
 for(const p of plies){const f0=D[p].fen;const w=parseFen(f0).turn==='w';const you=w?"White's":"Black's";
  const T=await threatsAt(f0,you);T.side=w?'w':'b';
  if(D[p+1]){const played=D[p+1].san;const f1=D[p+1].fen;const r=await go(f1,{depth:DEPTH});const evMover=r.length?-r[0].score:null;
   const loss=T.base!=null&&evMover!=null?T.base-evMover:0;
   if(r.length&&loss>=1.5){const rep=pvSan(f1,r[0].pv,6);const quiet=!/[x+#]/.test(rep[0]||'x');
    T.allowed={played,san:rep[0],quiet,loss:+loss.toFixed(2),line:[played,...rep],text:`The game move ${played} allowed ${rep[0]}${quiet?', a quiet move, not a capture or check':''}: ${rep.slice(0,5).join(' ')}. That costs about ${loss>=50?'the game':loss.toFixed(1)+' pawns'} compared with the best move.`}}}
  THR[p]=T;console.error(p,(T.items||[]).map(i=>i.san).join(',')||'-',T.allowed?'allowed '+T.allowed.san:'')}
 fs.writeFileSync(out,JSON.stringify(THR));E.quit()})();
