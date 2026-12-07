const fs=require('fs');const src=fs.readFileSync(__dirname+'/chess-mini.js','utf8').replace(/if\(typeof module[^\n]*\n?/,'');
const L=new Function(src+';return {parseFen,move,fen,START,canReach,attacked,applyRaw,kingSq,isW};')();
const xy=q=>[q.charCodeAt(0)-97,8-+q[1]];const sq=(f,r)=>'abcdefgh'[f]+(8-r);
function legal(s){const out=[];const w=s.turn==='w';for(let r0=0;r0<8;r0++)for(let f0=0;f0<8;f0++){const p=s.b[r0][f0];if(!p||L.isW(p)!==w)continue;
 for(let r1=0;r1<8;r1++)for(let f1=0;f1<8;f1++){const t=s.b[r1][f1];if(t&&L.isW(t)===w)continue;if(!L.canReach(s,f0,r0,f1,r1,false))continue;
  const n=L.applyRaw(s,f0,r0,f1,r1,(p.toLowerCase()==='p'&&(r1===0||r1===7))?'Q':undefined);const[kf,kr]=L.kingSq(n,w);if(L.attacked(n,kf,kr,!w))continue;out.push({from:sq(f0,r0),to:sq(f1,r1),p,n})}}return out}
const inCheck=s=>{const w=s.turn==='w';const[kf,kr]=L.kingSq(s,w);return L.attacked(s,kf,kr,!w)};
const mate=s=>inCheck(s)&&legal(s).length===0;
const sqAtt=(s,q,byWhite)=>{const[f,r]=xy(q);return L.attacked(s,f,r,byWhite)};
function play(f,line){let s=L.parseFen(f);for(const m of line)s=L.move(s,m).n;return s}
module.exports=Object.assign({},L,{legal,inCheck,mate,sqAtt,play,xy,sq});
