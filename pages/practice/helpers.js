const side=p=>p?(isW(p)?'w':'b'):null;
function legalMove(s,from,to){const[f0,r0]=xy(from),[f1,r1]=xy(to);const p=s.b[r0][f0];if(!p||side(p)!==s.turn)return null;const w=s.turn==='w';
 const t=s.b[r1][f1];if(t&&side(t)===s.turn)return null;
 if(p.toLowerCase()==='k'&&from===(w?'e1':'e8')&&(to===(w?'g1':'g8')||to===(w?'c1':'c8'))){try{const k=to[0]==='g'?'O-O':'O-O-O';if(!s.castle.includes(w?(k==='O-O'?'K':'Q'):(k==='O-O'?'k':'q')))return null;
   const[kf,kr]=kingSq(s,w);if(attacked(s,kf,kr,!w))return null;const mid=to[0]==='g'?5:3;if(attacked(s,mid,kr,!w))return null;if(s.b[kr][mid]||s.b[kr][to[0]==='g'?6:2]||(to[0]==='c'&&s.b[kr][1]))return null;
   const r=move(s,k);return {n:r.n,from,to,castle:k}}catch(e){return null}}
 if(!canReach(s,f0,r0,f1,r1,false))return null;const promo=(p.toLowerCase()==='p'&&(r1===0||r1===7))?'Q':undefined;const n=applyRaw(s,f0,r0,f1,r1,promo);
 const[kf,kr]=kingSq(n,w);if(attacked(n,kf,kr,!w))return null;return {n,from,to,promo}}
function targets(s,from){const o=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){const q='abcdefgh'[f]+(8-r);if(legalMove(s,from,q))o.push(q)}return o}
function sanOf(s,mv){if(mv.castle)return mv.castle;const[f0,r0]=xy(mv.from),[f1,r1]=xy(mv.to);const p=s.b[r0][f0];const P=p.toUpperCase();const cap=!!s.b[r1][f1]||(P==='P'&&f0!==f1);
 let san='';if(P==='P')san=(cap?mv.from[0]+'x':'')+mv.to+(mv.promo?'=Q':'');
 else{let amb=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){if((f===f0&&r===r0)||s.b[r][f]!==p)continue;if(legalMove(s,'abcdefgh'[f]+(8-r),mv.to))amb.push([f,r])}
  let dis='';if(amb.length){dis=amb.some(([f])=>f===f0)?(amb.some(([,r])=>r===r0)?mv.from:mv.from[1]):mv.from[0]}san=P+dis+(cap?'x':'')+mv.to}
 const w=s.turn==='w';const[kf,kr]=kingSq(mv.n,!w);if(attacked(mv.n,kf,kr,w))san+=(typeof isMate==='function'&&isMate(fen(mv.n,1)))?'#':'+';return san}
