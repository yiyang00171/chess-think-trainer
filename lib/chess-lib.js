const fs=require('fs');const src=fs.readFileSync(__dirname+'/chess-mini.js','utf8').replace(/if\(typeof module[^\n]*\n?/,'');
const L=new Function(src+';return {parseFen,move,fen,START,canReach,attacked,applyRaw,kingSq,isW};')();
const xy=q=>[q.charCodeAt(0)-97,8-+q[1]];const sq=(f,r)=>'abcdefgh'[f]+(8-r);
function legal(s){const out=[];const w=s.turn==='w';for(let r0=0;r0<8;r0++)for(let f0=0;f0<8;f0++){const p=s.b[r0][f0];if(!p||L.isW(p)!==w)continue;
 for(let r1=0;r1<8;r1++)for(let f1=0;f1<8;f1++){const t=s.b[r1][f1];if(t&&L.isW(t)===w)continue;if(!L.canReach(s,f0,r0,f1,r1,false))continue;
  const n=L.applyRaw(s,f0,r0,f1,r1,(p.toLowerCase()==='p'&&(r1===0||r1===7))?'Q':undefined);const[kf,kr]=L.kingSq(n,w);if(L.attacked(n,kf,kr,!w))continue;out.push({from:sq(f0,r0),to:sq(f1,r1),p,n})}}
 // castling (canReach covers normal moves only): right kept, king and rook home, squares between empty,
 // king not in check and not passing through or landing on an attacked square. from/to as in UCI (e1g1, e1c1).
 const r=w?7:0,K=w?'K':'k',R=w?'R':'r';
 if(s.b[r][4]===K&&!L.attacked(s,4,r,!w))for(const[c,rf,empty,path,kt]of[[w?'K':'k',7,[5,6],[5,6],6],[w?'Q':'q',0,[1,2,3],[3,2],2]]){
  if(!(s.castle||'').includes(c)||s.b[r][rf]!==R||empty.some(f=>s.b[r][f])||path.some(f=>L.attacked(s,f,r,!w)))continue;
  out.push({from:sq(4,r),to:sq(kt,r),p:K,n:L.move(s,kt===6?'O-O':'O-O-O').n,castle:true})}
 return out}
const inCheck=s=>{const w=s.turn==='w';const[kf,kr]=L.kingSq(s,w);return L.attacked(s,kf,kr,!w)};
const mate=s=>inCheck(s)&&legal(s).length===0;
const sqAtt=(s,q,byWhite)=>{const[f,r]=xy(q);return L.attacked(s,f,r,byWhite)};
function play(f,line){let s=L.parseFen(f);for(const m of line)s=L.move(s,m).n;return s}
module.exports=Object.assign({},L,{legal,inCheck,mate,sqAtt,play,xy,sq});
