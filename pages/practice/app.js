const PZ=__PZ__;
const PC=__PC__;
__CHESS__
const xy=s=>[s.charCodeAt(0)-97,8-+s[1]];
__HELPERS__
const $=id=>document.getElementById(id);const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const W=v=>50+50*(2/(1+Math.exp(-0.368208*v))-1);
const fmt=v=>v==null?'?':Math.abs(v)>=50?(v>0?'mate':'gets mated'):(v>0?'+':'')+v.toFixed(2);
const SQ=/^[a-h][1-8]$/;
let FLIP=false,idx=0,sel=null,V=null;
const store={get(){try{return JSON.parse(localStorage.getItem('tt_v2')||'{}')}catch(e){return {}}},set(o){try{localStorage.setItem('tt_v2',JSON.stringify(o))}catch(e){}}};
let SAVED=store.get();
const pz=()=>PZ[idx];const key=p=>p.game+'_'+p.p;
const plyLab=(ply,san,first)=>(ply%2?`${Math.ceil(ply/2)}.`:(first?`${Math.ceil(ply/2)}...`:''))+san;
// p0 = ply number of the position the line starts from (moves made so far)
const lineTxt=(p0,l)=>l.map((s,i)=>plyLab(p0+i+1,s,i===0)).join(' ');
const normSan=s=>String(s).replace(/[+#!?]/g,'');
// ---------- board ----------
function draw(fenStr,hl,arrows,sqs){const rows=fenStr.split(' ')[0].split('/');let h='';const P=(f,r)=>FLIP?[7-f,7-r]:[f,r];const xyd=s=>P(...xy(s));
 for(let r=0;r<8;r++)for(let f=0;f<8;f++)h+=`<rect x="${f*50}" y="${r*50}" width="50" height="50" style="fill:${(r+f)%2?'var(--dk)':'var(--lt)'}"/>`;
 for(const s of hl||[]){const[f,r]=xyd(s);h+=`<rect x="${f*50}" y="${r*50}" width="50" height="50" fill="#f5f682" opacity=".55"/>`}
 for(const s of sqs||[]){const[f,r]=xyd(s);h+=`<rect x="${f*50+3}" y="${r*50+3}" width="44" height="44" fill="none" stroke="#3a7bd5" stroke-width="5" rx="4"/>`}
 if(sel){const[f,r]=xyd(sel);h+=`<rect x="${f*50}" y="${r*50}" width="50" height="50" fill="#3a7bd5" opacity=".35"/>`}
 for(let f=0;f<8;f++)h+=`<text x="${f*50+47}" y="396" font-size="11" font-weight="700" text-anchor="end" style="fill:${f%2?'var(--dk)':'var(--lt)'}">${'abcdefgh'[FLIP?7-f:f]}</text>`;
 for(let r=0;r<8;r++)h+=`<text x="3" y="${r*50+13}" font-size="11" font-weight="700" style="fill:${r%2?'var(--lt)':'var(--dk)'}">${FLIP?r+1:8-r}</text>`;
 rows.forEach((row,r)=>{let f=0;for(const c of row){if(/\d/.test(c)){f+=+c;continue}const w=c===c.toUpperCase();const[df,dr]=P(f,r);h+=`<image href="${PC[(w?'w':'b')+c.toUpperCase()]}" x="${df*50}" y="${dr*50}" width="50" height="50"/>`;f++}});
 if(sel){const s=parseFen(fenStr);for(const t of targets(s,sel)){const[f,r]=xyd(t);h+=`<circle cx="${f*50+25}" cy="${r*50+25}" r="8" fill="rgba(0,0,0,.28)"/>`}}
 for(const a of arrows||[]){const[x0,y0]=xyd(a[0]),[x9,y9]=xyd(a[1]);const c=a[2]||'#2e9e57';const x1=x0*50+25,y1=y0*50+25,x2=x9*50+25,y2=y9*50+25,L=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/L,uy=(y2-y1)/L,ex=x2-ux*15,ey=y2-uy*15;
  h+=`<g opacity=".8" style="fill:${c};stroke:${c}"><line x1="${x1+ux*8}" y1="${y1+uy*8}" x2="${ex}" y2="${ey}" stroke-width="9" stroke-linecap="round"/><polygon stroke="none" points="${x2},${y2} ${ex-uy*13},${ey+ux*13} ${ex+uy*13},${ey-ux*13}"/></g>`}
 $('layer').innerHTML=h}
// play SAN list from fen; returns steps with labels
function playLine(fen0,sans,ply0){const steps=[{fen:fen0}];let s=parseFen(fen0);let bad=-1;
 for(let i=0;i<sans.length;i++){try{const r=move(s,normSan(sans[i]));const before=s;s=r.n;const san=sanOf(before,{from:r.from,to:r.to,n:r.n,promo:r.promo,castle:/^O-O/.test(normSan(sans[i]))?normSan(sans[i]):undefined});steps.push({fen:fen(s,1),from:r.from,to:r.to,san,uci:r.from+r.to+(r.promo?'q':''),lab:plyLab((ply0||0)+i+1,san,i===0)})}catch(e){bad=i;break}}return {steps,bad}}
function show(v){V=v;sel=null;renderV()}
function renderV(){if(!V)return;const st=V.steps[V.i];const atEnd=V.i===V.steps.length-1;
 draw(st.fen,st.from?[st.from,st.to]:(V.hl0||[]),atEnd?V.arrows:(V.arrowsAll||[]),atEnd?V.sq:[]);
 $('cap').textContent=(V.caption||'')+(V.steps.length>1?`  ·  ${V.i?st.lab:'start'} (${V.i}/${V.steps.length-1})`:'');
 $('bprev').disabled=V.i===0;$('bnext').disabled=atEnd}
$('bprev').onclick=()=>{if(V&&V.i>0){V.i--;renderV()}};$('bnext').onclick=()=>{if(V&&V.i<V.steps.length-1){V.i++;renderV()}};
function showPos(caption){const p=pz();show({steps:[{fen:p.fen,from:p.last.from,to:p.last.to}],i:0,arrows:[],sq:[],caption})}
function lineView(fen0,sans,ply0,caption,opt){const pl=playLine(fen0,sans,ply0);opt=opt||{};return {steps:pl.steps,i:opt.i!=null?Math.min(opt.i,pl.steps.length-1):pl.steps.length-1,arrows:opt.arrows||[],sq:opt.sq||[],caption}}
// ---------- engine (Stockfish 19 lite, GPLv3) ----------
const SFJS=__SFJS__;const SFWASM=__SFWASM__;
const SF={w:null,q:[],busy:false,ready:null,ls:[]};
function sfInit(){if(SF.ready)return SF.ready;SF.ready=new Promise((res,rej)=>{try{const b=atob(SFWASM);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 const wasm=URL.createObjectURL(new Blob([u],{type:'application/wasm'}));const js=URL.createObjectURL(new Blob([SFJS],{type:'text/javascript'}));
 const w=new Worker(js+'#'+encodeURIComponent(wasm));SF.w=w;w.onmessage=e=>{const l=String(e.data);for(const f of SF.ls.slice())f(l)};w.onerror=e=>rej(new Error('engine failed to start'));
 const t=setTimeout(()=>rej(new Error('engine timeout')),25000);const on=l=>{if(l==='uciok'){SF.ls=SF.ls.filter(x=>x!==on);clearTimeout(t);w.postMessage('setoption name Hash value 32');res()}};SF.ls.push(on);w.postMessage('uci')}catch(e){rej(e)}});SF.ready.catch(()=>{});return SF.ready}
// returns [{score (pawns, side to move), mate, pv:[uci]}] best first
function sfGo(fenStr,o){o=o||{};return sfInit().then(()=>new Promise(res=>{SF.q.push({fen:fenStr,depth:o.depth||12,multipv:o.multipv||1,moves:o.moves||null,res});pump()}))}
function pump(){if(SF.busy||!SF.q.length)return;SF.busy=true;const j=SF.q.shift();const info={};
 const on=l=>{if(l.startsWith('info')&&l.includes(' pv ')&&/ score /.test(l)){const m=l.match(/ multipv (\d+)/);const k=m?+m[1]:1;const sc=l.match(/score (cp|mate) (-?\d+)/);const pv=l.split(' pv ')[1].trim().split(/\s+/);
   info[k]={score:sc[1]==='cp'?+sc[2]/100:(+sc[2]>0?100-+sc[2]:-100-+sc[2]),mate:sc[1]==='mate'?+sc[2]:null,pv}}
  else if(l.startsWith('bestmove')){SF.ls=SF.ls.filter(x=>x!==on);SF.busy=false;j.res(Object.keys(info).sort((a,b)=>a-b).map(k=>info[k]));pump()}};
 SF.ls.push(on);SF.w.postMessage('setoption name MultiPV value '+j.multipv);SF.w.postMessage('position fen '+j.fen);SF.w.postMessage('go depth '+j.depth+(j.moves?' searchmoves '+j.moves.join(' '):''))}
function uciToSan(fenStr,uci){const s=parseFen(fenStr);const m=legalMove(s,uci.slice(0,2),uci.slice(2,4));if(!m)return null;return sanOf(s,m)}
function pvSan(fenStr,pv,max){const out=[];let f=fenStr;for(const u of pv.slice(0,max||8)){const san=uciToSan(f,u);if(!san)break;out.push(san);const s=parseFen(f);const m=legalMove(s,u.slice(0,2),u.slice(2,4));f=fen(m.n,1)}return out}
function sanToUci(fenStr,san){try{const r=move(parseFen(fenStr),normSan(san));return r.from+r.to+(r.promo?'q':'')}catch(e){return null}}
function flipTurn(fenStr){const p=fenStr.split(' ');p[1]=p[1]==='w'?'b':'w';p[3]='-';return p.join(' ')}
function inCheckFen(fenStr){const s=parseFen(fenStr);const w=s.turn==='w';const[kf,kr]=kingSq(s,w);return attacked(s,kf,kr,!w)}
const isWp=p=>p&&p===p.toUpperCase();const PN={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function canCap(s,f0,r0,f1,r1){const p=s.b[r0][f0];if(!p)return false;const t=p.toLowerCase();const df=f1-f0,dr=r1-r0;const w=isWp(p);
 if(t==='p')return Math.abs(df)===1&&dr===(w?-1:1);if(t==='n')return Math.abs(df)*Math.abs(dr)===2;if(t==='k')return Math.max(Math.abs(df),Math.abs(dr))===1;
 const st=df===0||dr===0,dg=Math.abs(df)===Math.abs(dr);if(t==='r'&&!st)return false;if(t==='b'&&!dg)return false;if(t==='q'&&!st&&!dg)return false;if(!df&&!dr)return false;
 const a=Math.sign(df),b=Math.sign(dr);let f=f0+a,r=r0+b;while(f!==f1||r!==r1){if(s.b[r][f])return false;f+=a;r+=b}return true}
function pieceName(s,q){const[f,r]=xy(q);const p=s.b[r][f];return p?(isWp(p)?'White ':'Black ')+PN[p.toLowerCase()]+' on '+q:'nothing on '+q}
// ---------- input ----------
let INP={lines:[[]],act:0,demo:[]};
function startPly(p){return p.p}
function boardInput(){const p=pz();const l=INP.lines[INP.act]||[];const pl=playLine(p.fen,l,p.p);const last=pl.steps[pl.steps.length-1];
 V={input:true,steps:[last],i:0,arrows:[],sq:[],caption:''};draw(last.fen,last.from?[last.from,last.to]:[p.last.from,p.last.to],[],[]);
 $('cap').textContent=l.length?`Line ${INP.act+1}: ${lineTxt(p.p,l)}`:`Tap a piece, then a square: moves go into line ${INP.act+1}`;$('bprev').disabled=true;$('bnext').disabled=true}
function sqOf(e){const r=$('board').getBoundingClientRect();let f=Math.floor((e.clientX-r.left)/r.width*8),rr=Math.floor((e.clientY-r.top)/r.height*8);if(f<0||f>7||rr<0||rr>7)return null;if(FLIP){f=7-f;rr=7-rr}return 'abcdefgh'[f]+(8-rr)}
$('board').addEventListener('click',e=>{if(!V||!V.input)return;const q=sqOf(e);if(!q)return;const p=pz();const l=INP.lines[INP.act];const f=playLine(p.fen,l,p.p).steps.pop().fen;const s=parseFen(f);
 if(sel){const m=legalMove(s,sel,q);if(m){l.push(sanOf(s,m));sel=null;syncRows();if(!$('imove').value.trim()&&INP.act===0)$('imove').value=plyLab(p.p+1,l[0],true);boardInput();return}}
 const[ff,rr]=xy(q);const pc=s.b[rr][ff];sel=(pc&&side(pc)===s.turn)?q:null;boardInput()});
function toks(t){return String(t||'').replace(/\d+\s*\.(\s*\.\.)?/g,' ').replace(/\.\.\./g,' ').replace(/[!?]+/g,'').replace(/0-0-0/g,'O-O-O').replace(/0-0/g,'O-O').split(/[\s,;]+/).filter(x=>x&&!/^(1-0|0-1|½|\*)$/.test(x))}
function renderRows(){const host=$('rows');host.innerHTML='';INP.lines.forEach((l,i)=>{const d=document.createElement('div');d.className='lrow'+(i===INP.act?' act':'');
 const lab=document.createElement('span');lab.textContent=`Line ${i+1}`;const inp=document.createElement('input');inp.type='text';inp.autocomplete='off';inp.placeholder=i===0?'e.g. 13.Bg4 Nxd4 14.Rh3 (start with your candidate move)':'another candidate or another reply';
 inp.value=l.length?lineTxt(pz().p,l):'';inp.onfocus=()=>{INP.act=i;document.querySelectorAll('.lrow').forEach((x,j)=>x.classList.toggle('act',j===i));boardInput()};
 inp.onchange=()=>{INP.lines[i]=toks(inp.value);INP.act=i;boardInput()};
 const dm=document.createElement('label');dm.className='wif';dm.title='Tick if this line shows a mistake on purpose, to demonstrate what happens';const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!INP.demo[i];cb.onchange=()=>{INP.demo[i]=cb.checked};dm.append(cb,document.createTextNode('what-if'));
 const x=document.createElement('button');x.textContent='✕';x.title='Remove line';x.onclick=()=>{INP.lines.splice(i,1);INP.demo.splice(i,1);if(!INP.lines.length)INP.lines=[[]];INP.act=0;renderRows();boardInput()};
 d.append(lab,inp,dm,x);host.appendChild(d)})}
function syncRows(){const ins=document.querySelectorAll('.lrow input[type=text]');INP.lines.forEach((l,i)=>{if(ins[i])ins[i].value=l.length?lineTxt(pz().p,l):''})}
$('breset').onclick=()=>{if($('rows')){INP.lines[INP.act]=[];sel=null;syncRows();boardInput()}else showPos('Puzzle position')};
// ---------- nav ----------
function nav(){const gs=[...new Set(PZ.map(p=>p.title.split(' · ')[0]))];
 $('nav').innerHTML=gs.map(g=>`<h4>${esc(g)}</h4>`+PZ.map((p,i)=>p.title.split(' · ')[0]===g?`<button data-i="${i}" class="${i===idx?'on':''}"><span class="st">${SAVED[key(p)]?'●':'○'}</span>${esc(p.title.split(' · ')[1])}</button>`:'').join('')).join('');
 $('nav').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>open(+b.dataset.i))}
function open(i){idx=i;const p=pz();FLIP=p.side==='b';INP={lines:[[]],act:0,demo:[]};sel=null;nav();sfInit();const sv=SAVED[key(p)];
 if(sv&&sv.R){renderResult(sv);return}
 const who=p.side==='w'?'White':'Black';
 $('panel').innerHTML=`<div class="card"><div class="kind">${esc(p.title)} · ${who} to move · last move ${esc(plyLab(p.p,p.last.san,true))}</div><h2>What would you play, and why?</h2><p>${esc(p.ctx)}</p>
 <p class="tip">Like a real game: find your opponent's ideas, list 2–3 candidates, and calculate the critical lines. Each line starts with one of your candidate moves. Tap the board to enter moves into the highlighted line.</p>
 <label for="imove">Your move</label><input type="text" id="imove" placeholder="${p.side==='w'?'e.g. Bg4':'e.g. ...Rc8'}" autocomplete="off">
 <label>Lines you calculated <small>(one row per line, both sides' moves. Tick <b>what-if</b> for a line that shows a mistake on purpose, to show what it leads to)</small></label><div id="rows"></div><button id="addl">＋ Add another line</button>
 <label for="ireason">Your reasons <small>(opponent's threats, your plan, why not the other candidates)</small></label><textarea id="ireason" placeholder="What does my opponent want? What are my candidates? What happens after each?"></textarea>
 <div class="err" id="ierr"></div><div class="bbar"><button class="pri" id="isub">Check my thinking</button><button id="ians">Show engine answer</button></div><p class="tip">Already worked on this one? "Show engine answer" skips the input and goes straight to the engine's moves, the threats and why, and the key ideas.</p></div>`;
 const pv=SAVED['prev:'+key(p)];if(pv){$('imove').value=pv.move||'';$('ireason').value=pv.reason||'';INP.lines=(pv.lines&&pv.lines.length?pv.lines:[[]]).map(x=>x.slice());INP.demo=(pv.demo||[]).slice();}
 $('ians').onclick=()=>renderAnswer(p);
 renderRows();boardInput();$('addl').onclick=()=>{if(INP.lines.length>=5)return;INP.lines.push([]);INP.act=INP.lines.length-1;renderRows();boardInput();document.querySelectorAll('.lrow input[type=text]')[INP.act].focus()};
 $('isub').onclick=submit}
// ---------- collect ----------
function collect(){const p=pz();$('ierr').textContent='';document.querySelectorAll('.lrow input[type=text]').forEach((inp,i)=>{INP.lines[i]=toks(inp.value)});
 let mt=toks($('imove').value)[0];if(!mt&&INP.lines[0].length)mt=INP.lines[0][0];
 if(!mt){$('ierr').textContent='Write your move first.';return null}
 let m;try{const s=parseFen(p.fen);const r=move(s,normSan(mt));m=sanOf(s,{from:r.from,to:r.to,n:r.n,promo:r.promo,castle:/^O-O/.test(normSan(mt))?normSan(mt):undefined})}catch(e){$('ierr').textContent=`"${mt}" isn't a legal move here. Check the piece letter and square (K Q R B N; pawns have no letter).`;return null}
 const afterMove=playLine(p.fen,[m],p.p).steps[1].fen;
 const lines=[];for(const l of INP.lines){if(!l.length)continue;let a=playLine(p.fen,l,p.p);let from='start';
  if(a.bad===0){const b=playLine(afterMove,l,p.p+1);if(b.bad!==0){a=b;from='after'}}
  const legal=a.steps.slice(1).map(s=>s.san);const full=from==='after'?[m,...legal]:legal;lines.push({raw:l,full,bad:a.bad>=0?l[a.bad]:null,demo:!!INP.demo[INP.lines.indexOf(l)]})}
 const reason=$('ireason').value.trim();if(reason.length<25){$('ierr').textContent='Write a few sentences of reasons: the reasoning is what gets checked.';return null}
 return {move:m,lines:lines.filter(x=>x.full.length),badLines:lines.filter(x=>x.bad),reason}}
// ---------- analysis (deterministic, engine) ----------
const D1=15,D2=11,THREAT=0.6;
function isMate(fenStr){if(!inCheckFen(fenStr))return false;const s=parseFen(fenStr);for(let r=0;r<8;r++)for(let f=0;f<8;f++){const pc=s.b[r][f];if(pc&&side(pc)===s.turn&&targets(s,'abcdefgh'[f]+(8-r)).length)return false}return true}
// A "what-if" line shows a mistake on purpose. Its first big mistake (drop > 5) is the demonstrated one and is not counted against you;
// the moves after it (the punishment) are still checked.
function markDemo(R,set){for(const L of R.lines){if(!(L.userDemo||set.has(L.i)))continue;L.demo=true;L.demoBy=L.userDemo?'you ticked what-if':'your reasons say so';if(L.dk>=0)L.plies[L.dk].demo=true}}
const counts=x=>!x.demo;
const VAL={p:1,n:3,b:3,r:5,q:9,k:0};
function material(fenStr,w){const s=parseFen(fenStr);let m=0;for(const row of s.b)for(const pc of row){if(!pc)continue;const v=VAL[pc.toLowerCase()];m+=isWp(pc)===w?v:-v}return m}
function guards(s,q,w){const[f1,r1]=xy(q);const o=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){const pc=s.b[r][f];if(!pc||isWp(pc)!==w||(f===f1&&r===r1))continue;if(canCap(s,f,r,f1,r1))o.push(PN[pc.toLowerCase()]+' on '+'abcdefgh'[f]+(8-r))}return o}
const andJoin=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
// Why is (or isn't) this opponent move a threat? Engine + board geometry only.
// What would the opponent gain from a second move in a row? (the follow-up their move threatens)
async function followUp(f1){if(inCheckFen(f1))return null;const f2=flipTurn(f1);if(inCheckFen(f2))return null;const r=await sfGo(f2,{depth:12,multipv:1});if(!r.length)return null;return {score:r[0].score,pv:pvSan(f2,r[0].pv,4),fen:f2}}
// A real threat: a capture or check that costs you at least 0.6, or a quiet move that threatens to win 2+ (if you ignored it) and costs you at least 1.
async function getThreats(p,bestEv){const out=[];if(inCheckFen(p.fen))return out;const nf=flipTurn(p.fen);if(inCheckFen(nf))return out;
 SF.w.postMessage('ucinewgame');const th=await sfGo(nf,{depth:D1-1,multipv:4});const base=-bestEv;
 for(const t of th){const san=uciToSan(nf,t.pv[0]);if(!san)continue;const gain=t.score-base;if(gain<THREAT)continue;const forcing=/[x+#]/.test(san);
  if(forcing){out.push({san,gain:+gain.toFixed(2),pv:pvSan(nf,t.pv,5)});continue}
  if(gain<1)continue;const f1=playLine(nf,[san],0).steps[1].fen;const fu=await followUp(f1);if(fu&&fu.score-t.score>=2)out.push({san,gain:+gain.toFixed(2),pv:pvSan(nf,t.pv,5)})}
 return out}
async function explainThreat(p,san,base){const nf=flipTurn(p.fen);const pl=playLine(nf,[san],p.p);if(pl.bad===0)return null;const st=pl.steps[1];const f1=st.fen;const s1=parseFen(f1);const w=p.side==='w';
 const opp=w?'Black':'White';const parts=[];const[tf,tr]=xy(st.to);{const s0=parseFen(nf);const[cf,cr]=xy(st.to);const cp=s0.b[cr][cf];if(cp&&isWp(cp)===w)parts.push(`${san} takes your ${PN[cp.toLowerCase()]} on ${st.to}.`)}
 const hits=[];for(let r=0;r<8;r++)for(let f=0;f<8;f++){const pc=s1.b[r][f];if(!pc||isWp(pc)!==w||pc.toLowerCase()==='k')continue;if(canCap(s1,tf,tr,f,r)){const q='abcdefgh'[f]+(8-r);const g=guards(s1,q,w).length;hits.push(`your ${PN[pc.toLowerCase()]} on ${q} (${g?`defended ${g===1?'once':g+' times'}`:'nothing defends it'})`)}}
 if(inCheckFen(f1))parts.push(`${san} gives check.`);
 if(hits.length)parts.push(`${san} attacks ${andJoin(hits)}.`);else if(!inCheckFen(f1))parts.push(`${san} attacks none of your pieces directly.`);
 const r=await sfGo(f1,{depth:13,multipv:1});if(!r.length)return {text:parts.join(' '),gain:null};
 const ev=r[0].score;const ans=pvSan(f1,r[0].pv,6);const loss=base-ev;
 const fu=await followUp(f1);const D=fu?fu.score+ev:null;
 if(fu&&fu.pv.length&&D>=1)parts.push(`If you ignored it, ${opp}'s next move would be ${fu.pv[0]} (${fu.pv.join(' ')}), ${Math.abs(D)>=50?'with a winning attack':`gaining about ${D.toFixed(1)} pawns`}.`);
 const g=guards(s1,st.to,w);if(g.length)parts.push(`Your ${andJoin(g)} can take on ${st.to}.`);
 const mat=ans.length?material(playLine(f1,ans,0).steps.slice(-1)[0].fen,w)-material(p.fen,w):0;
 if(loss<THREAT)parts.push(`So it is not a real threat yet: you can answer ${ans[0]} (${ans.slice(0,4).join(' ')}) and stay at ${fmt(ev)} (now ${fmt(base)}).`);
 else parts.push(`Your best answer is ${ans[0]} (${ans.slice(0,4).join(' ')}), and the engine then gives ${fmt(ev)} for you${mat<0?`; in that line you end up ${-mat} point${mat===-1?'':'s'} of material down`:''}.`);
 return {text:parts.join(' '),gain:+loss.toFixed(2),answer:ans,follow:fu&&fu.pv,view:{steps:playLine(nf,[san,...ans],p.p).steps,i:1,arrows:[[st.from,st.to,'#d64541']],sq:[],caption:`If you passed: ${opp} plays ${san}`}}}

function quality(drop){return drop<=2?'best':drop<=5?'good':drop<=15?'inaccurate':'mistake'}
async function analyse(p,a,prog){const R={facts:[]};let n=0;const step=t=>prog(t);
 step('Engine: looking at the position');await sfInit();SF.w.postMessage('ucinewgame');
 const top=await sfGo(p.fen,{depth:D1,multipv:4});const live=top.map(t=>({san:uciToSan(p.fen,t.pv[0]),ev:t.score,pv:pvSan(p.fen,t.pv,8)}));
 const liveBest=live[0].ev;const key=(p.cands||[]).slice().sort((x,y)=>y.ev-x.ev);const kc=key.find(c=>normSan(c.san)===normSan(a.move));
 if(kc){R.src='__KEYSOURCE__';R.best=key.map(c=>({san:c.san,ev:c.ev,pv:c.line}));R.move={san:a.move,ev:kc.ev,best:key[0].san,bestEv:key[0].ev}}
 else{R.src='live engine in this page (depth '+D1+')';R.best=live;const mu=sanToUci(p.fen,a.move);let myEv;const inTop=live.find(b=>b.san&&normSan(b.san)===normSan(a.move));
  if(inTop)myEv=inTop.ev;else{const r=await sfGo(p.fen,{depth:D1,moves:[mu]});myEv=r[0]?r[0].score:null}R.move={san:a.move,ev:myEv,best:live[0].san,bestEv:liveBest}}
 const drop=W(R.move.bestEv)-W(R.move.ev);R.move.drop=+drop.toFixed(1);R.move.q=quality(drop);const raw=R.move.bestEv-R.move.ev;if(raw>=3&&R.move.q!=='mistake')R.move.q='mistake';else if(raw>=1.5&&(R.move.q==='best'||R.move.q==='good'))R.move.q='inaccurate';const bestEv=liveBest;
 step('Engine: your opponent\'s best reply');
 const afterF=playLine(p.fen,[a.move],p.p).steps[1].fen;const rr=await sfGo(afterF,{depth:D1,multipv:2});
 R.reply=rr.length?{san:uciToSan(afterF,rr[0].pv[0]),pv:pvSan(afterF,rr[0].pv,7),ev:-rr[0].score}:null;
 step('Engine: what does your opponent threaten?');R.threats=[];try{R.threats=await getThreats(p,bestEv)}catch(e){}
 for(const t of R.threats.slice(0,2)){step(`Engine: why is ${t.san} a threat?`);try{t.why=await explainThreat(p,t.san,bestEv)}catch(e){}}
 R.lines=[];let li=0;
 for(const L of a.lines.slice(0,5)){li++;const rep={i:li,full:L.full,bad:L.bad,plies:[]};let f=p.fen;
  for(let k=0;k<L.full.length&&k<10;k++){step(`Engine: checking line ${li}, move ${k+1}`);const mine=(k%2===0);const r=await sfGo(f,{depth:D2,multipv:2});
   const bsan=r[0]?uciToSan(f,r[0].pv[0]):null;const bev=r[0]?r[0].score:0;const u=sanToUci(f,L.full[k]);let ev;const hit=r.find(x=>x.pv[0]===u);
   if(hit)ev=hit.score;else{const x=await sfGo(f,{depth:D2,moves:[u]});ev=x[0]?x[0].score:bev}
   let d=W(bev)-W(ev);let bs=bsan;if(k===0&&R.src.startsWith('answer')){const kc=(p.cands||[]).find(c=>normSan(c.san)===normSan(L.full[0]));if(kc){d=W(R.best[0].ev)-W(kc.ev);bs=R.best[0].san}}rep.plies.push({k,san:L.full[k],mine,best:bs,bestPv:r[0]?pvSan(f,r[0].pv,5):[],ev,bev,drop:+d.toFixed(1),q:quality(d),fen:f});
   f=playLine(f,[L.full[k]],0).steps[1].fen}
  rep.dk=rep.plies.findIndex(x=>x.drop>5);rep.mate=isMate(f);rep.userDemo=!!L.demo;const fe=await sfGo(f,{depth:D2});const sideNow=parseFen(f).turn;rep.endEv=fe[0]?(sideNow===p.side?fe[0].score:-fe[0].score):null;R.lines.push(rep)}
 return R}
// ---------- facts ----------
function buildFacts(p,a,R){const F=[];const add=(id,text,view,sans)=>F.push({id,text,view,sans:sans||[]});const P0=p.p;
 add('M',`Your move ${plyLab(P0+1,a.move,true)}: ${fmt(R.move.ev)} for you. Best is ${plyLab(P0+1,R.move.best,true)} (${fmt(R.move.bestEv)}). Verdict: ${R.move.q}. Source: ${R.src}.`,{line:[a.move],arrows:[]},[a.move,R.move.best]);
 R.best.forEach((b,i)=>b.san&&add('C'+(i+1),`Engine candidate ${i+1}: ${lineTxt(P0,b.pv)} (${fmt(b.ev)} for you).`,{line:b.pv,i:1},b.pv));
 if(R.reply)add('R',`After ${plyLab(P0+1,a.move,true)}, your opponent's best reply is ${plyLab(P0+2,R.reply.san,true)}. Engine line: ${lineTxt(P0,[a.move,...R.reply.pv])} (${fmt(R.reply.ev)} for you).`,{line:[a.move,...R.reply.pv],i:2},[a.move,...R.reply.pv]);
 if(R.threats.length)R.threats.forEach((t,i)=>add('T'+(i+1),`Real threat: if you passed, your opponent would play ${t.san}, ${t.gain>=50?'with a decisive (mating) attack':`about ${t.gain.toFixed(1)} pawns better for them than now`}. Line: ${t.pv.join(' ')}.`,{nullLine:t.pv},t.pv));
 else add('T0','No serious threat: even if you passed, your opponent has no move that wins anything clear.',{},[]);
 for(const L of R.lines){const opp=L.plies.filter(x=>!x.mine);const weak=opp.filter(x=>x.drop>5&&counts(x));const myBad=L.plies.filter(x=>x.mine&&x.drop>5&&counts(x));
  if(L.demo){const x=L.plies[L.dk];add(`L${L.i}d`,x?`Line ${L.i} is a what-if line (${L.demoBy}): it shows the mistake ${plyLab(P0+x.k+1,x.san,true)} on purpose (best there: ${plyLab(P0+x.k+1,x.best,true)}). Do not count it as an error. The line then ends ${L.mate?'in checkmate (confirmed on the board)':'at '+fmt(L.endEv)+' for you'}.`:`Line ${L.i} is marked what-if, but it contains no mistake.`,{line:L.full,i:x?x.k+1:L.full.length},L.full)}
  add('L'+L.i,`Your line ${L.i}: ${lineTxt(P0,L.full)}${L.bad?` (stopped at illegal move "${L.bad}")`:''}. End position: ${fmt(L.endEv)} for you. Opponent replies you assumed: ${opp.length?opp.map(x=>`${x.san} (${x.q}${x.drop>5?`; their best was ${x.best}`:''})`).join(', '):'none'}.`,{line:L.full,i:L.full.length},L.full.concat(opp.map(x=>x.best)));
  weak.forEach((x,j)=>add(`L${L.i}w${j+1}`,`In line ${L.i}, you assumed ${plyLab(P0+x.k+1,x.san,true)}, but your opponent's best there is ${plyLab(P0+x.k+1,x.best,true)} (${x.drop.toFixed(0)}% better for them). Engine line: ${x.bestPv.join(' ')}.`,{line:L.full.slice(0,x.k).concat(x.bestPv),i:x.k+1,red:L.full[x.k]&&{k:x.k}},[...L.full.slice(0,x.k+1),...x.bestPv]));
  myBad.forEach((x,j)=>add(`L${L.i}m${j+1}`,`In line ${L.i}, your move ${plyLab(P0+x.k+1,x.san,true)} is ${x.q}; the engine prefers ${plyLab(P0+x.k+1,x.best,true)}.`,{line:L.full.slice(0,x.k).concat(x.bestPv),i:x.k+1},[...L.full.slice(0,x.k+1),...x.bestPv]))}
 p.ideas.forEach(i=>add('K'+i.id,`Coach's key idea [${i.id}]: ${i.t}`,{idea:i.id},(i.line||[])));
 return F}
// ---------- Claude ----------
let SAMPLE;const sampleP=(window.claude&&claude.use)?claude.use('sample').then(s=>SAMPLE=s).catch(()=>SAMPLE=null):Promise.resolve(null);
const errMsg=e=>{const c=e&&e.code;return c==='not_granted'||c==='sampling_disabled'?'Written feedback needs permission to ask Claude.':c==='rate_limited'?'Too many requests right now; try again in a minute.':c==='invalid_json'?'The feedback came back garbled.':'Claude could not write feedback right now.'};
function pieceList(f){const s=parseFen(f);const o={w:[],b:[]};for(let r=0;r<8;r++)for(let c=0;c<8;c++){const pc=s.b[r][c];if(pc)o[side(pc)].push((pc.toUpperCase()==='P'?'':pc.toUpperCase())+'abcdefgh'[c]+(8-r))}return `White: ${o.w.join(', ')}\nBlack: ${o.b.join(', ')}`}
async function extractClaims(p,a){const s=await sampleP;if(!s)return null;
 const prompt=`Split a chess student's written reasons into separate claims. Do NOT judge them. Copy each claim's words exactly.
Position (${p.side==='w'?'White':'Black'} to move, the student plays ${p.side==='w'?'White':'Black'}). FEN: ${p.fen}
${pieceList(p.fen)}
Student's move: ${a.move}
Coach's key ideas: ${p.ideas.map(i=>`[${i.id}] ${i.t}`).join(' | ')}
Student's lines: ${a.lines.map((l,i)=>`[line ${i+1}] ${l.full.join(' ')}`).join(' | ')||'none'}
Student's reasons: """${a.reason.slice(0,2500)}"""
For each claim give:
- "quote": the exact words from the reasons (a short exact substring),
- "kind": "threat" (the opponent wants to play a move), "attack" (a piece attacks/defends/pins a square or piece), "line" (a sequence of moves), "plan" (a strategic idea), or "other",
- "moves": SAN moves the claim names, in order (empty if none),
- "after": SAN moves that must be played first, from the puzzle position, for the claim to apply (empty if it is about the current position or right after the student's move — then put the student's move first if needed),
- "from"/"to": squares for an "attack" claim (the attacking piece's square and the target square), else null,
- "idea": the coach key idea id this claim clearly expresses, else null.
Also list "whatIf": the line numbers the reasons say were included ON PURPOSE to show a mistake and its consequence (for example "line 3 shows the mate if Black goes wrong"), each with the exact supporting quote. Empty if none.
Return ONLY JSON: {"claims":[{"quote":"...","kind":"attack","moves":[],"after":["Be1"],"from":"e1","to":"g3","idea":null}],"whatIf":[{"line":3,"quote":"..."}]}`;
 const v=await s.json(prompt,{modelTier:'default'});const claims=Array.isArray(v&&v.claims)?v.claims.slice(0,10):[];const rn=normTxt(a.reason);const wi=(Array.isArray(v&&v.whatIf)?v.whatIf:[]).filter(w=>w&&Number.isInteger(w.line)&&w.quote&&rn.includes(normTxt(w.quote))).map(w=>w.line);return {claims,whatIf:wi}}
function normTxt(t){return String(t).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function verifyClaims(p,a,R,claims){const out=[];const reasonN=normTxt(a.reason);const tset=new Set(R.threats.map(t=>normSan(t.san)));
 for(const c of claims||[]){const q=String(c.quote||'').slice(0,300);if(!q||!reasonN.includes(normTxt(q)))continue;const o={quote:q,kind:c.kind,idea:null,status:'unchecked',why:''};
  const after=Array.isArray(c.after)?c.after.map(normSan):[];let f=p.fen;if(after.length){const pl=playLine(p.fen,after,p.p);if(pl.bad>=0){o.status='impossible';o.why=`"${after[pl.bad]}" is not a legal move there.`;out.push(o);continue}f=pl.steps[pl.steps.length-1].fen;o.after=after}
  const mv=Array.isArray(c.moves)?c.moves.map(normSan):[];
  if(c.kind==='attack'&&SQ.test(c.from||'')&&SQ.test(c.to||'')){const s=parseFen(f);const[f0,r0]=xy(c.from),[f1,r1]=xy(c.to);
   if(!s.b[r0][f0]){o.status='false';o.why=`There is no piece on ${c.from}${after.length?' after '+after.join(' '):''}.`}
   else{const ok=canCap(s,f0,r0,f1,r1);o.status=ok?'true':'false';o.why=ok?`Correct: the ${pieceName(s,c.from).replace(/^(White|Black) /,'').replace(/ on.*/,'')} on ${c.from} does reach ${c.to} (${pieceName(s,c.to)}).`:`The ${pieceName(s,c.from).replace(/ on.*/,'')} on ${c.from} does not reach ${c.to} in that position.`}
   o.view={fen:f,arrows:[[c.from,c.to,o.status==='true'?'#2e9e57':'#d64541']],after}}
  else if(c.kind==='threat'&&mv.length){const nf=after.length?f:flipTurn(p.fen);const pl=playLine(after.length?f:nf,[mv[0]],0);
   if(pl.bad===0){o.status='impossible';o.why=`${mv[0]} is not a legal move for your opponent there.`}
   else if(!after.length){const real=tset.has(normSan(pl.steps[1].san));o.status=real?'true':'weak';o.tsan=pl.steps[1].san;o.why=real?`Engine confirms ${pl.steps[1].san} is a real threat.`:`The engine doesn't see ${pl.steps[1].san} as a real threat right now${R.threats.length?`; the real threat is ${R.threats[0].san}`:'; your opponent has no move that wins anything clear'}.`;o.view={nullLine:[mv[0]],arrows:[[pl.steps[1].from,pl.steps[1].to,real?'#2e9e57':'#d99a1e']]}}
   else{o.status='unchecked';o.why='Checked for legality only.';o.view={fen:f,line:[mv[0]]}}}
  else if(c.kind==='line'&&mv.length){const pl=playLine(f,mv,0);if(pl.bad>=0){o.status='impossible';o.why=`"${mv[pl.bad]}" is not legal at that point in the line.`}else{o.status='legal';o.why='Legal; see the line reports for the engine verdict.';o.view={fen:f,line:mv}}}
  if(c.idea&&p.ideas.find(i=>i.id===c.idea))o.idea=c.idea;out.push(o)}
 return out}
function sanTokens(t){t=String(t);const out=(t.match(/\b(?:[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|O-O(?:-O)?)[+#]?/g)||[]).map(normSan);for(const m of t.matchAll(/\d+\s*\.(?:\.\.)?\s*([a-h][1-8](?:=[QRBN])?)/g))out.push(m[1]);for(const m of t.matchAll(/\.\.\.\s*([a-h][1-8])/g))out.push(m[1]);return out}
async function writeFeedback(p,a,R,F,CL){const s=await sampleP;if(!s)return null;
 const prompt=`You are a warm, honest chess coach for players rated about 1200. The reader is a non-native English speaker: short, simple sentences.
Grade the THINKING (move, calculated lines, reasons). Every chess statement you make must come from the VERIFIED FACTS below; cite fact ids. Never mention a move that is not written in the facts you cite. Do not invent threats: if fact T0 says there is no serious threat, do not tell the student they missed one.
VERIFIED FACTS (engine and code checked):
${F.map(f=>`${f.id}: ${f.text}`).join('\n')}
STUDENT'S CLAIMS, CHECKED:
${CL.length?CL.map((c,i)=>`Q${i+1} [${c.status}] "${c.quote}" — ${c.why||''}${c.idea?` (matches key idea ${c.idea})`:''}`).join('\n'):'(no checkable claims)'}
Student's reasons: """${a.reason.slice(0,2500)}"""
Write 3 to 6 points: what they saw well, what they missed, and wrong claims. Prefer the most useful ones. Points about the lines should use the L facts. If the student's move is good, say so plainly.
Return ONLY JSON: {"summary":"2 short sentences about the student's thinking process: one strength and one thing to work on","points":[{"kind":"good|partial|missed|wrong","text":"...","facts":["M","R"]}]}`;
 const v=await s.json(prompt,{modelTier:'default'});if(!v||!Array.isArray(v.points))return null;
 const ids=new Set(F.map(f=>f.id).concat(CL.map((c,i)=>'Q'+(i+1))));const credited=new Set(CL.filter(c=>c.idea).map(c=>c.idea));const kinds=['good','partial','missed','wrong'];const dropped=[];
 const pts=v.points.slice(0,7).map(t=>{const fids=(Array.isArray(t.facts)?t.facts:[]).map(String).filter(x=>ids.has(x));const text=String(t.text||'').slice(0,500);
  const allow=new Set();fids.forEach(id=>{const f=F.find(x=>x.id===id);if(f)f.sans.concat(sanTokens(f.text)).forEach(x=>allow.add(normSan(x)));const q=/^Q(\d+)$/.exec(id);if(q){const c=CL[+q[1]-1];if(c&&(['true','legal'].includes(c.status)||['wrong','partial'].includes(t.kind)))sanTokens(c.quote+' '+c.why).forEach(x=>allow.add(x))}});
  allow.add(normSan(a.move));const bad=sanTokens(text).filter(x=>!allow.has(x));
  const kind=kinds.includes(t.kind)?t.kind:'partial';const qst=id=>{const q=/^Q(\d+)$/.exec(id);return q&&CL[+q[1]-1]?CL[+q[1]-1].status:null};
  const missable=fids.some(id=>/^(T[1-9]|R|L\d+[wm]\d+|K)/.test(id)&&!(id[0]==='K'&&credited.has(id.slice(1))));
  const wrongable=fids.some(id=>['false','impossible','weak'].includes(qst(id))||/^L\d+[wm]\d+$/.test(id)||(id==='M'&&R.move.q!=='best'));
  if(!fids.length||bad.length||(kind==='missed'&&!missable)||(kind==='wrong'&&!wrongable)){dropped.push({text,bad,kind});return null}return {kind,text,facts:fids}}).filter(Boolean);
 const all=new Set([normSan(a.move)]);F.forEach(f=>f.sans.concat(sanTokens(f.text)).forEach(x=>all.add(normSan(x))));CL.forEach(c=>{if(['true','legal'].includes(c.status))sanTokens(c.quote).forEach(x=>all.add(x))});const sumBad=sanTokens(v.summary||'').filter(x=>!all.has(x));
 return {summary:sumBad.length?'':String(v.summary||'').slice(0,800),points:pts,dropped,sumBad}}
// ---------- scores (deterministic) ----------
function scores(p,a,R,CL){const sc={};sc.move={best:3,good:2,inaccurate:1,mistake:0}[R.move.q];
 if(!R.lines.length)sc.calc=0;else{let s=1;const opp=R.lines.flatMap(l=>l.plies.filter(x=>!x.mine&&counts(x))),my=R.lines.flatMap(l=>l.plies.filter(x=>x.mine).slice(1).filter(counts));const ok=arr=>!arr.length||arr.filter(x=>x.drop<=5).length/arr.length>=0.75;if(opp.length&&ok(opp)&&ok(my))s++;
  const sawReply=R.reply&&R.lines.some(l=>l.full[0]===a.move&&l.full[1]&&normSan(l.full[1])===normSan(R.reply.san));if(sawReply)s++;sc.calc=Math.min(3,s)}
 const tSans=R.threats.map(t=>normSan(t.san));const mention=x=>CL.some(c=>c.status==='true'&&c.kind==='threat'&&sanTokens(c.quote+' '+(c.why||'')).some(y=>y===x))||normTxt(a.reason).includes(normTxt(x));
 const replyInLines=R.reply&&R.lines.some(l=>l.full[1]&&normSan(l.full[1])===normSan(R.reply.san));if(R.threats.length){const hit=tSans.filter(mention).length;sc.opp=hit?3:((R.reply&&mention(normSan(R.reply.san)))||replyInLines?1:0)}
 else sc.opp=R.reply&&(mention(normSan(R.reply.san))||R.lines.some(l=>l.full[1]&&normSan(l.full[1])===normSan(R.reply.san)))?3:(R.lines.length?1:0);
 const ideas=new Set(CL.filter(c=>c.idea).map(c=>c.idea));sc.plan=p.ideas.length?Math.round(3*ideas.size/p.ideas.length):null;sc.ideas=[...ideas];return sc}
// ---------- submit ----------
let busy=false;
async function submit(){if(busy)return;const a=collect();if(!a)return;const p=pz();busy=true;$('isub').disabled=true;const prog=t=>{$('ierr').innerHTML='<span class="spin"></span>'+esc(t)};
 try{const R=await analyse(p,a,prog);let F=null;let CL=[],G=null,gerr='';let WI=new Set();markDemo(R,WI);F=buildFacts(p,a,R);
  prog('Claude is reading your reasons (10–60 s)…');
  try{const raw=await extractClaims(p,a);if(raw){WI=new Set(raw.whatIf);markDemo(R,WI);F=buildFacts(p,a,R);CL=verifyClaims(p,a,R,raw.claims)}for(const c of CL.filter(c=>c.kind==='threat'&&c.status==='weak'&&c.tsan).slice(0,2)){prog(`Engine: why isn't ${c.tsan} a threat yet?`);try{const x=await explainThreat(p,c.tsan,R.move.bestEv);if(x){c.why+=' Why: '+x.text;c.xview=x.view;const T=R.threats.find(t=>t.why&&t.why.answer&&t.why.answer.slice(1).some(m=>normSan(m)===normSan(c.tsan)));if(T){const k=T.why.answer.findIndex(m=>normSan(m)===normSan(c.tsan));c.why+=` But watch the ${T.san} threat: after your answer ${T.why.answer[0]}, ${c.tsan} comes (${T.why.answer.slice(0,k+1).join(' ')}). So ${c.tsan} is the follow-up idea, not the first threat.`}}}catch(e){}}prog('Claude is writing feedback from the checked facts…');G=await writeFeedback(p,a,R,F,CL);if(!G&&!SAMPLE)gerr='Written feedback is not available in this view; the engine check below is complete.'}catch(e){gerr=errMsg(e)}
  const att={a,R,F,CL,G,gerr,S:scores(p,a,R,CL),ts:Date.now()};SAVED[key(p)]=att;store.set(SAVED);renderResult(att)}
 catch(e){$('ierr').textContent='The engine could not run here: '+(e&&e.message||e)}finally{busy=false;const b=$('isub');if(b)b.disabled=false}}
// ---------- results ----------
const ICON={good:'✓',partial:'◐',missed:'✗',wrong:'✗',info:'●',true:'✓',false:'✗',impossible:'✗',weak:'◐',legal:'●',unchecked:'?'};
const KIND={true:'good',false:'wrong',impossible:'wrong',weak:'partial',legal:'info',unchecked:'info'};
const dots=n=>n==null?'<span class="tip">n/a</span>':`<span class="dots">${[0,1,2].map(i=>`<i class="${i<n?'f':''}"></i>`).join('')}</span>`;
function ideaView(p,id,col){const i=p.ideas.find(x=>x.id===id);if(!i)return null;const pl=playLine(p.fen,i.line||[],p.p);return {steps:pl.steps,i:pl.steps.length-1,arrows:(i.ar||[]).map(a=>[a[0],a[1],col||'#3a7bd5']),sq:i.sq||[],caption:'Key idea'}}
function factView(p,f){if(!f||!f.view)return null;const v=f.view;
 if(v.idea)return ideaView(p,v.idea);
 if(v.nullLine){const nf=flipTurn(p.fen);const pl=playLine(nf,v.nullLine,p.p);const s1=pl.steps[1];return {steps:pl.steps,i:1,arrows:s1?[[s1.from,s1.to,'#d64541']]:[],sq:[],caption:'If you passed'}}
 if(v.line){const pl=playLine(p.fen,v.line,p.p);const k=Math.min(v.i!=null?v.i:pl.steps.length-1,pl.steps.length-1);const cap=f.id==='M'?'Your move':f.id==='R'?'Best reply to your move':f.id[0]==='C'?'Engine candidate':f.id[0]==='L'?'Your line vs engine':'';return {steps:pl.steps,i:k,arrows:[],sq:[],caption:cap}}
 return null}
function claimView(p,c){if(!c.view)return null;if(c.view.nullLine){const nf=flipTurn(p.fen);const pl=playLine(nf,c.view.nullLine,p.p);return {steps:pl.steps,i:pl.steps.length-1,arrows:c.view.arrows||[],sq:[],caption:'If you passed'}}
 const pre=playLine(p.fen,c.view.after||[],p.p);const base=pre.steps;let steps=base;if(c.view.line){const pl=playLine(c.view.fen,c.view.line,p.p+(c.view.after||[]).length);steps=base.concat(pl.steps.slice(1))}
 return {steps,i:c.view.line?base.length:steps.length-1,arrows:c.view.arrows||[],sq:[],caption:'Your claim'}}
function lineReportView(p,L,k){const pl=playLine(p.fen,L.full,p.p);const x=L.plies[k];const arrows=[];if(x){const b=x.best&&move(parseFen(x.fen),normSan(x.best));const me=pl.steps[k+1];if(me)arrows.push([me.from,me.to,x.drop>5?'#d64541':'#2e9e57']);if(b&&x.drop>3)arrows.push([b.from,b.to,'#3a7bd5'])}
 return {steps:pl.steps,i:k,arrows:[],arrowsAll:arrows,sq:[],caption:`Line ${L.i}`}}
function renderResult(att){const p=pz();const {a,R,F,CL,G,S}=att;const P0=p.p;
 const VL={best:'Best (or equal to best)',good:'Good move',inaccurate:'Playable, but a step down',mistake:'Mistake'};
 const vcol={best:'var(--good)',good:'var(--good)',inaccurate:'var(--part)',mistake:'var(--bad)'}[R.move.q];
 const fv=id=>()=>factView(p,F.find(f=>f.id===id));
 const issues=L=>L.plies.filter(x=>x.drop>5&&counts(x));
 $('panel').innerHTML=`<div class="card"><div class="kind">${esc(p.title)}</div><h2>Your result</h2>
  <p><span class="chip" style="background:${vcol}">${esc(VL[R.move.q])}</span> &nbsp;<b>${esc(plyLab(P0+1,a.move,true))}</b> ${fmt(R.move.ev)}${normSan(R.move.best)!==normSan(a.move)?` · best <b>${esc(plyLab(P0+1,R.move.best,true))}</b> ${fmt(R.move.bestEv)}`:''} · game <b>${esc(plyLab(P0+1,p.gameMove,true))}</b></p>
  <div class="rub"><span>Move</span>${dots(S.move)}<span>Calculation</span>${dots(S.calc)}<span>Opponent's ideas</span>${dots(S.opp)}<span>Key ideas</span>${dots(S.plan)}</div>
  <div class="sec">Engine check</div><div id="eng"></div>
  <div class="sec">Your lines</div><div id="lns"></div>
  ${CL.some(c=>['true','false','impossible','weak'].includes(c.status))?'<div class="sec">Your claims</div><div id="cls"></div>':''}
  <div class="sec">Summary</div>${G&&G.summary?`<p>${esc(G.summary)}</p>`:(att.gerr?`<p class="tip">${esc(att.gerr)}</p>`:'')}
  <div class="sub2">What you did well</div><div id="good"></div><div class="sub2">What to improve</div><div id="imp"></div>
  <details><summary>More: engine candidates, key ideas, coach's notes, how scores work</summary><div class="sec">Engine candidates</div><div id="cands"></div><div class="sec">Coach's key ideas</div><div id="ideas"></div>${G&&G.points.length?'<div class="sec">Coach\'s notes</div><div id="pts"></div>':''}
  <p class="tip">Scores come from the engine check, not from Claude. Calculation: your lines are legal, use the opponent's strongest replies, and include the best reply to your move. Opponent's ideas: you named the real threat or the best reply. Key ideas: found in your reasons.</p><div class="prev">${esc(a.reason)}</div></details>
  <div class="bbar" style="margin-top:12px"><button id="again">↺ Try again</button><button class="pri" id="next">Next puzzle ▶</button></div></div>`;
 const mk=(host,list)=>{if(!host)return;host.innerHTML='';if(!list.length){const d=document.createElement('div');d.className='tip';d.textContent='—';host.appendChild(d)}
  list.forEach(it=>{const d=document.createElement('div');d.className='pt '+it.kind;const ic=document.createElement('span');ic.className='ic';ic.textContent=it.icon!=null?it.icon:ICON[it.kind];
  const tx=document.createElement('div');tx.textContent=it.text;if(it.sub){const sm=document.createElement('small');sm.textContent=it.sub;tx.appendChild(sm)}d.append(ic,tx);
  d.onclick=()=>{document.querySelectorAll('.pt.on').forEach(x=>x.classList.remove('on'));d.classList.add('on');const v=it.view&&it.view();if(v)show(v)};host.appendChild(d)})};
 // engine check: 2-3 rows
 const eng=[];if(R.reply)eng.push({kind:'info',icon:'↩',text:`Best reply to your move: ${plyLab(P0+2,R.reply.san,true)}  (${lineTxt(P0+1,R.reply.pv.slice(0,4))})`,view:fv('R')});
 const allowQ=R.reply&&R.move&&(R.move.q==='inaccurate'||R.move.q==='mistake')&&!/[x+#]/.test(R.reply.san);if(allowQ)eng.push({kind:'missed',icon:'⚠',text:`Threat your move allowed: ${plyLab(P0+2,R.reply.san,true)}`,sub:'A quiet move, not a capture or check. Tap to see the line.',view:fv('R')});
 if(R.threats.length)R.threats.slice(0,2).forEach((t,i)=>eng.push({kind:'partial',icon:'!',text:`Opponent's threat: ${t.san}`,sub:t.why?t.why.text:'Tap to see it as if it were their move',view:t.why&&t.why.view?()=>t.why.view:fv('T'+(i+1))}));
 else eng.push({kind:'info',icon:'·',text:'No serious threat from your opponent in this position.'});
 mk($('eng'),eng);
 // lines: one row per line + only the moves that matter
 const lns=[];for(const L of R.lines){const is=issues(L);
  if(L.demo){const x=L.plies[L.dk];const end=L.mate?'checkmate':fmt(L.endEv);
   lns.push({kind:x&&!is.length?'good':'partial',icon:'◆',text:`What-if line ${L.i}: ${lineTxt(P0,L.full)}  → ${end}`,
    sub:x?`${plyLab(P0+x.k+1,x.san,true)}? is the ${x.mine?'mistake by you':'opponent mistake'} you show on purpose (best: ${plyLab(P0+x.k+1,x.best,true)}). Not counted against you. ${is.length?`The follow-up has ${is.length} move${is.length>1?'s':''} to fix.`:'The follow-up holds up.'}${L.mate?' Checkmate confirmed on the board.':''}`:'Marked what-if, but no move in it is a mistake: every move holds up.',
    view:()=>lineReportView(p,L,x?x.k:L.full.length)});
   is.forEach(y=>{const lab=plyLab(P0+y.k+1,y.san,true);lns.push({kind:y.mine?'wrong':'missed',icon:'✗',text:`  ${lab}? Stronger: ${plyLab(P0+y.k+1,y.best,true)}`,view:()=>lineReportView(p,L,y.k)})});continue}
  lns.push({kind:is.length?'partial':'good',icon:is.length?String(is.length):'✓',text:`Line ${L.i}: ${lineTxt(P0,L.full)}  → ${L.mate?'checkmate':fmt(L.endEv)}${L.bad?`  (stops at illegal "${L.bad}")`:''}`,sub:is.length?`${is.length} move${is.length>1?'s':''} to fix`:'Every move holds up',view:()=>lineReportView(p,L,L.full.length)});
  is.forEach(x=>{const lab=plyLab(P0+x.k+1,x.san,true);lns.push({kind:x.mine?'wrong':'missed',icon:x.mine?'✗':'↯',text:x.mine?`  ${lab}? Better: ${plyLab(P0+x.k+1,x.best,true)}`:`  ${lab} isn't their best: ${plyLab(P0+x.k+1,x.best,true)}`,view:()=>lineReportView(p,L,x.k)})})}
 if(!R.lines.length)lns.push({kind:'missed',icon:'✗',text:'No line written: write the critical line, with your opponent\'s best replies.'});
 mk($('lns'),lns);
 mk($('cls'),CL.filter(c=>['true','false','impossible','weak'].includes(c.status)).map(c=>({kind:KIND[c.status],icon:ICON[c.status],text:`"${c.quote}"`,sub:c.why,view:()=>c.xview||claimView(p,c)})));
 // summary lists (deterministic)
 const good=[],imp=[];const best=R.move.best;
 if(['best','good'].includes(R.move.q))good.push({kind:'good',text:`${plyLab(P0+1,a.move,true)} is ${R.move.q==='best'?'the best move':'a good move'}.`,view:fv('M')});
 else imp.push({kind:R.move.q==='mistake'?'wrong':'partial',text:`Prefer ${plyLab(P0+1,best,true)} (${fmt(R.move.bestEv)} vs ${fmt(R.move.ev)}).`,view:fv('C1')});
 const allOpp=R.lines.flatMap(L=>L.plies.filter(x=>!x.mine&&counts(x)));const weakOpp=allOpp.filter(x=>x.drop>5);
 if(allOpp.length&&!weakOpp.length)good.push({kind:'good',text:'Your lines use your opponent\'s strongest replies.',view:R.lines[0]?()=>lineReportView(p,R.lines[0],R.lines[0].full.length):null});
 if(weakOpp.length){const x=weakOpp[0];const L=R.lines.find(l=>l.plies.includes(x));imp.push({kind:'missed',text:`Check the opponent's best reply, not the one you hope for: ${plyLab(P0+x.k+1,x.best,true)} instead of ${plyLab(P0+x.k+1,x.san,true)}.`,view:()=>lineReportView(p,L,x.k)})}
 const myBad=R.lines.flatMap(L=>L.plies.filter(x=>x.mine&&x.drop>5&&counts(x)).map(x=>[L,x]));
 if(myBad.length){const [L,x]=myBad[0];imp.push({kind:'wrong',text:`In your line, ${plyLab(P0+x.k+1,x.san,true)} lets the advantage slip: ${plyLab(P0+x.k+1,x.best,true)} was better.`,view:()=>lineReportView(p,L,x.k)})}
 R.lines.filter(L=>L.demo&&L.dk>=0&&!issues(L).length).slice(0,1).forEach(L=>{const x=L.plies[L.dk];good.push({kind:'good',text:`Your what-if line ${L.i} shows the danger correctly: after ${plyLab(P0+x.k+1,x.san,true)}?, the line ends ${L.mate?'in checkmate':'at '+fmt(L.endEv)+' for you'}.`,view:()=>lineReportView(p,L,L.full.length)})});
 const replySeen=R.reply&&(R.lines.some(l=>l.full[1]&&normSan(l.full[1])===normSan(R.reply.san))||normTxt(a.reason).includes(normTxt(R.reply.san)));
 if(R.reply)(replySeen?good:imp).push({kind:replySeen?'good':'missed',text:replySeen?`You saw the best reply ${plyLab(P0+2,R.reply.san,true)}.`:`Calculate the best reply ${plyLab(P0+2,R.reply.san,true)} before choosing.`,view:fv('R')});
 if(allowQ)imp.push({kind:'missed',text:`Before you move, ask what your move allows. Here the quiet reply ${R.reply.san} was the danger.`,view:fv('R')});
 if(R.threats.length)(S.opp>=3?good:imp).push({kind:S.opp>=3?'good':'missed',text:S.opp>=3?`You named the threat ${R.threats[0].san}.`:`Start by asking what your opponent threatens: ${R.threats[0].san}.`,view:fv('T1')});
 CL.filter(c=>c.status==='true').slice(0,2).forEach(c=>good.push({kind:'good',text:`Correct observation: "${c.quote}"`,view:()=>claimView(p,c)}));
 CL.filter(c=>['false','impossible'].includes(c.status)).slice(0,2).forEach(c=>imp.push({kind:'wrong',text:`Check this claim: "${c.quote}". ${c.why}`,view:()=>claimView(p,c)}));
 const missedIdea=p.ideas.find(i=>!S.ideas.includes(i.id));if(S.ideas.length)good.push({kind:'good',text:`You found the key idea: ${p.ideas.find(i=>i.id===S.ideas[0]).t}`,view:()=>ideaView(p,S.ideas[0])});
 if(missedIdea&&imp.length<4)imp.push({kind:'missed',text:`Key idea to learn: ${missedIdea.t}`,view:()=>ideaView(p,missedIdea.id)});
 mk($('good'),good.slice(0,4));mk($('imp'),imp.slice(0,4));
 mk($('cands'),R.best.slice(0,4).filter(b=>b.san).map((b,i)=>({kind:'info',icon:fmt(b.ev),text:lineTxt(P0,b.pv.slice(0,5)),sub:i===0?'Source: '+R.src:'',view:fv('C'+(i+1))})));
 mk($('ideas'),p.ideas.map(i=>({kind:S.ideas.includes(i.id)?'good':'info',icon:S.ideas.includes(i.id)?'✓':'●',text:i.t,view:()=>ideaView(p,i.id)})));
 if(G)mk($('pts'),G.points.slice(0,4).map(t=>({kind:t.kind,text:t.text,view:()=>{for(const id of t.facts){const q=/^Q(\d+)$/.exec(id);const v=q?(CL[+q[1]-1]&&claimView(p,CL[+q[1]-1])):factView(p,F.find(f=>f.id===id));if(v)return v}return null}})));
 $('again').onclick=()=>{SAVED['prev:'+key(p)]={move:a.move,reason:a.reason,lines:a.lines.map(l=>l.full),demo:a.lines.map(l=>!!l.demo)};delete SAVED[key(p)];store.set(SAVED);open(idx)};$('next').onclick=()=>open((idx+1)%PZ.length);
 nav();const first=($('lns').firstChild&&$('lns').firstChild.onclick)?$('lns').firstChild:$('eng').firstChild;if(first&&first.onclick)first.click();else showPos('Puzzle position')}
async function renderAnswer(p){if(busy)return;busy=true;const P0=p.p;const opp=p.side==='w'?'Black':'White';
 const C=(p.cands||[]).slice().sort((x,y)=>y.ev-x.ev);
 $('panel').innerHTML=`<div class="card"><div class="kind">${esc(p.title)}</div><h2>Engine answer</h2>
  <p>Best: <b>${esc(plyLab(P0+1,C[0].san,true))}</b> ${fmt(C[0].ev)} · game <b>${esc(plyLab(P0+1,p.gameMove,true))}</b>${(()=>{const g=C.find(c=>normSan(c.san)===normSan(p.gameMove));return g?' '+fmt(g.ev):''})()}</p>
  <div class="sec">Engine candidates</div><div id="cands"></div>
  <div class="sec">${opp}'s threats, and why</div><div id="thr"><p class="tip"><span class="spin"></span>Engine is checking what ${opp} threatens…</p></div>
  <div class="sec">Coach's key ideas</div><div id="ideas"></div>
  ${p.opp?`<p class="tip">${opp}'s plan: ${esc(p.opp)}</p>`:''}
  <div class="bbar" style="margin-top:12px"><button id="mine">✎ Try it myself</button><button class="pri" id="next">Next puzzle ▶</button></div></div>`;
 const mk=(host,list)=>{host.innerHTML='';list.forEach(it=>{const d=document.createElement('div');d.className='pt '+it.kind;const ic=document.createElement('span');ic.className='ic';ic.textContent=it.icon;const tx=document.createElement('div');tx.textContent=it.text;if(it.sub){const sm=document.createElement('small');sm.textContent=it.sub;tx.appendChild(sm)}d.append(ic,tx);d.onclick=()=>{document.querySelectorAll('.pt.on').forEach(x=>x.classList.remove('on'));d.classList.add('on');const v=it.view&&it.view();if(v)show(v)};host.appendChild(d)})};
 mk($('cands'),C.slice(0,4).map((c,i)=>({kind:'info',icon:fmt(c.ev),text:lineTxt(P0,(c.line||[c.san]).slice(0,5)),sub:[c.why,i===0?'Source: __KEYSOURCE__':''].filter(Boolean).join(' '),view:()=>{const pl=playLine(p.fen,c.line||[c.san],P0);return {steps:pl.steps,i:1,arrows:[],sq:[],caption:'Engine candidate'}}})));
 mk($('ideas'),p.ideas.map(i=>({kind:'info',icon:'●',text:i.t,view:()=>ideaView(p,i.id)})));
 $('mine').onclick=()=>{busy=false;open(idx)};$('next').onclick=()=>{busy=false;open((idx+1)%PZ.length)};
 $('cands').firstChild&&$('cands').firstChild.click();
 try{await sfInit();SF.w.postMessage('ucinewgame');const base=C[0].ev;const out=[];
  const ths=await getThreats(p,base);for(const t of ths.slice(0,2)){const x=await explainThreat(p,t.san,base);out.push({kind:'partial',icon:'!',text:`Threat: ${t.san}`,sub:x?x.text:'',view:()=>x&&x.view});t.x=x}
  if(!out.length)out.push({kind:'info',icon:'·',text:`No serious threat from ${opp} right now: no move wins anything clear even if you passed.`});
  if($('thr'))mk($('thr'),out)}catch(e){if($('thr'))$('thr').innerHTML='<p class="tip">The engine could not run here.</p>'}finally{busy=false}}
$('cnt').textContent=`${PZ.length} moments from ${new Set(PZ.map(p=>p.game)).size} games.`;nav();open(0);
