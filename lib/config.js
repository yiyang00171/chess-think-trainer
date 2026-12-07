// Loads config.json (falls back to config.example.json) and fills in defaults.
const fs=require('fs');const path=require('path');const root=path.join(__dirname,'..');
const DEFAULTS={
 player:{names:[],label:'You'},
 engine:{command:'node',args:['{root}/engine/stockfish-19-lite-single.js'],hash:64},
 confirmEngine:null,
 finders:{'quiet-move':{screenDepth:12,deepDepth:18,screenGap:1.8,gap:3,decided:6,quietPlies:3,bestPlies:2,material:2,startPly:12}},
 confirm:{depth:20,minGap:2},
 page:{title:'Think it through',intro:'Write your move, the lines you calculated and your reasons. The engine checks your move, every line and every claim in your reasons; then you walk through it on the board.',keySource:'answer key (strong engine, depth 18-20)',footerKey:'Answer keys: a strong Stockfish run (depth 18-20).'},
 dataDir:'data'};
function merge(a,b){if(b===undefined||b===null)return a;if(typeof a!=='object'||Array.isArray(a)||a===null)return b;const o={...a};for(const k of Object.keys(b))o[k]=merge(a[k],b[k]);return o}
function load(file){const f=file||[path.join(root,'config.json'),path.join(root,'config.example.json')].find(p=>fs.existsSync(p));const user=f?JSON.parse(fs.readFileSync(f,'utf8')):{};return merge(DEFAULTS,user)}
module.exports={load,root};
