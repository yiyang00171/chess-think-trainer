// SAN helpers for node: UCI -> SAN, PV -> SAN list, checkmate test. Shares code with the pages.
const fs=require('fs');const strip=s=>s.replace(/if\(typeof module[^\n]*\n?/,'');
const env=new Function(strip(fs.readFileSync(__dirname+'/chess-mini.js','utf8'))+`
const xy=s=>[s.charCodeAt(0)-97,8-+s[1]];
`+fs.readFileSync(__dirname+'/../pages/practice/helpers.js','utf8')+`
function isMate(f){const s=parseFen(f);const w=s.turn==='w';const[kf,kr]=kingSq(s,w);if(!attacked(s,kf,kr,!w))return false;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=s.b[r][c];if(p&&side(p)===s.turn&&targets(s,'abcdefgh'[c]+(8-r)).length)return false}return true}
return {parseFen,move,fen,xy,legalMove,sanOf,kingSq,attacked,isW,side,isMate};`)();
const uciToSan=(f,u)=>{const s=env.parseFen(f);const m=env.legalMove(s,u.slice(0,2),u.slice(2,4));return m?env.sanOf(s,m):null};
function pvSan(f,pv,max){const o=[];for(const u of pv.slice(0,max||8)){const san=uciToSan(f,u);if(!san)break;o.push(san);f=env.fen(env.move(env.parseFen(f),san).n,1)}return o}
module.exports={...env,uciToSan,pvSan};
