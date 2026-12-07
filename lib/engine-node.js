// UCI engine wrapper for node. Works with any UCI engine: the bundled Stockfish.js (default)
// or a native binary such as stockfish.exe (set "engine" / "confirmEngine" in config.json).
const {spawn}=require('child_process');const path=require('path');
class Engine{
 constructor(spec){spec=spec||{};const root=path.join(__dirname,'..');
  const cmd=spec.command||'node';const args=spec.args||[path.join(root,'engine','stockfish-19-lite-single.js')];
  this.p=spawn(cmd,args.map(a=>a.replace('{root}',root)));this.hash=spec.hash||64;this.buf='';this.ls=[];
  this.p.stdout.on('data',d=>{this.buf+=d;let i;while((i=this.buf.indexOf('\n'))>=0){const l=this.buf.slice(0,i).trim();this.buf=this.buf.slice(i+1);for(const f of this.ls.slice())f(l)}})}
 send(c){this.p.stdin.write(c+'\n')}
 init(){return new Promise(r=>{const on=l=>{if(l==='uciok'){this.ls=this.ls.filter(x=>x!==on);this.send('setoption name Hash value '+this.hash);r()}};this.ls.push(on);this.send('uci')})}
 // returns [{score (pawns, side to move; mate = ±(100-n)), pv:[uci]}], best first
 go(fen,{depth=13,multipv=1,moves=null}={}){return new Promise(r=>{const info={};const on=l=>{if(l.startsWith('info')&&l.includes(' pv ')&&/ score /.test(l)){const m=l.match(/ multipv (\d+)/);const k=m?+m[1]:1;const sc=l.match(/score (cp|mate) (-?\d+)/);info[k]={score:sc[1]==='cp'?+sc[2]/100:(+sc[2]>0?100-+sc[2]:-100-+sc[2]),pv:l.split(' pv ')[1].trim().split(/\s+/)}}else if(l.startsWith('bestmove')){this.ls=this.ls.filter(x=>x!==on);r(Object.keys(info).sort((a,b)=>a-b).map(k=>info[k]))}};this.ls.push(on);this.send('setoption name MultiPV value '+multipv);this.send('position fen '+fen);this.send('go depth '+depth+(moves?' searchmoves '+moves.join(' '):''))})}
 fresh(){this.send('ucinewgame')}
 quit(){this.send('quit')}}
module.exports=Engine;
