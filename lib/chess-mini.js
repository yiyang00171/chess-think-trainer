// Minimal SAN replayer: board as 8x8 array, rank 8 first.
function parseFen(fen){const [p,t,c,e]=fen.split(' ');const b=[];for(const r of p.split('/')){const row=[];for(const ch of r){if(/\d/.test(ch))for(let i=0;i<+ch;i++)row.push(null);else row.push(ch)}b.push(row)}return {b,turn:t,castle:c==='-'?'':c,ep:e==='-'?null:e,half:0,full:1}}
const START='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const sq=(f,r)=>String.fromCharCode(97+f)+(8-r);
const at=(s,f,r)=>(f<0||f>7||r<0||r>7)?undefined:s.b[r][f];
const isW=p=>p&&p===p.toUpperCase();
function attacked(s,f,r,byWhite){
  for(let rr=0;rr<8;rr++)for(let ff=0;ff<8;ff++){const p=s.b[rr][ff];if(!p||isW(p)!==byWhite)continue;
    if(canReach(s,ff,rr,f,r,true))return true}
  return false}
function canReach(s,f0,r0,f1,r1,attackOnly){
  const p=s.b[r0][f0];const t=p.toLowerCase();const df=f1-f0,dr=r1-r0;const w=isW(p);
  const tgt=s.b[r1][f1];
  if(t==='p'){const dir=w?-1:1;
    if(Math.abs(df)===1&&dr===dir)return attackOnly||(tgt&&isW(tgt)!==w)||(s.ep===sq(f1,r1));
    if(attackOnly)return false;
    if(df===0&&dr===dir&&!tgt)return true;
    if(df===0&&dr===2*dir&&!tgt&&!s.b[r0+dir][f0]&&r0===(w?6:1))return true;return false}
  if(t==='n')return (Math.abs(df)*Math.abs(dr)===2);
  if(t==='k')return Math.max(Math.abs(df),Math.abs(dr))===1;
  const straight=df===0||dr===0, diag=Math.abs(df)===Math.abs(dr);
  if(t==='r'&&!straight)return false;if(t==='b'&&!diag)return false;if(t==='q'&&!straight&&!diag)return false;
  if(df===0&&dr===0)return false;
  const sf=Math.sign(df),sr=Math.sign(dr);let f=f0+sf,r=r0+sr;
  while(f!==f1||r!==r1){if(s.b[r][f])return false;f+=sf;r+=sr}return true}
function clone(s){return {b:s.b.map(r=>r.slice()),turn:s.turn,castle:s.castle,ep:s.ep}}
function kingSq(s,w){for(let r=0;r<8;r++)for(let f=0;f<8;f++)if(s.b[r][f]===(w?'K':'k'))return [f,r]}
function applyRaw(s,f0,r0,f1,r1,promo){const n=clone(s);const p=n.b[r0][f0];const w=isW(p);
  if(p.toLowerCase()==='p'&&f0!==f1&&!n.b[r1][f1])n.b[r0][f1]=null; // ep
  n.b[r1][f1]=promo?(w?promo.toUpperCase():promo.toLowerCase()):p;n.b[r0][f0]=null;
  n.ep=(p.toLowerCase()==='p'&&Math.abs(r1-r0)===2)?sq(f0,(r0+r1)/2):null;
  if(p==='K')n.castle=n.castle.replace(/[KQ]/g,'');if(p==='k')n.castle=n.castle.replace(/[kq]/g,'');
  for(const [c,f,r] of [['K',7,7],['Q',0,7],['k',7,0],['q',0,0]])if((f0===f&&r0===r)||(f1===f&&r1===r))n.castle=n.castle.replace(c,'');
  n.turn=w?'b':'w';return n}
function move(s,san){const w=s.turn==='w';san=san.replace(/[+#!?]/g,'');
  if(san==='O-O'||san==='O-O-O'){const r=w?7:0;const k=san==='O-O';let n=clone(s);
    n.b[r][4]=null;n.b[r][k?6:2]=w?'K':'k';n.b[r][k?7:0]=null;n.b[r][k?5:3]=w?'R':'r';
    n.castle=n.castle.replace(w?/[KQ]/g:/[kq]/g,'');n.ep=null;n.turn=w?'b':'w';return {n,from:sq(4,r),to:sq(k?6:2,r)}}
  const m=san.match(/^([NBRQK])?([a-h])?([1-8])?x?([a-h])([1-8])(=?([NBRQ]))?$/);if(!m)throw 'bad san '+san;
  const piece=(m[1]||'P');const f1=m[4].charCodeAt(0)-97,r1=8-+m[5];const cands=[];
  for(let r=0;r<8;r++)for(let f=0;f<8;f++){const p=s.b[r][f];if(!p||isW(p)!==w||p.toUpperCase()!==piece)continue;
    if(m[2]&&f!==m[2].charCodeAt(0)-97)continue;if(m[3]&&r!==8-+m[3])continue;
    if(!canReach(s,f,r,f1,r1,false))continue;const t=s.b[r1][f1];if(t&&isW(t)===w)continue;
    const n=applyRaw(s,f,r,f1,r1,m[7]);const [kf,kr]=kingSq(n,w);if(attacked(n,kf,kr,!w))continue;cands.push({n,from:sq(f,r),to:sq(f1,r1)})}
  if(cands.length!==1)throw `ambiguous/illegal ${san}: ${cands.length}`;return cands[0]}
function fen(s,full){let o=s.b.map(r=>{let x='',e=0;for(const p of r){if(!p)e++;else{if(e)x+=e;e=0;x+=p}}if(e)x+=e;return x}).join('/');
  return `${o} ${s.turn} ${s.castle||'-'} ${s.ep||'-'} 0 ${full}`}
if(typeof module!=='undefined')module.exports={parseFen,move,fen,START};
