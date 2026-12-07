#!/usr/bin/env node
// First-time setup on a new machine. Safe to run again: it never overwrites config.json or data/ files.
// usage: node tools/setup.js [--stockfish <path to native stockfish>] [--data <private-data .tgz>] [--notes <notes .md>]
//   --stockfish  writes confirmEngine into config.json (strong engine for tools/confirm.js)
//   --data       extracts a private data archive (games, keys) into data/  (needs `tar`, built into Windows 10+, macOS, Linux)
//   --notes      copies your personal coaching notes to data/NOTES.md
// Then it builds the example pages to prove everything works.
const fs=require('fs'),path=require('path'),cp=require('child_process');const root=path.join(__dirname,'..');
const args=process.argv.slice(2);const opt=k=>{const i=args.indexOf(k);return i>=0?args[i+1]:null};
const ok=m=>console.log('[OK]   '+m),warn=m=>console.log('[WARN] '+m),fail=m=>{console.log('[FAIL] '+m);process.exitCode=1};
const major=+process.versions.node.split('.')[0];major>=18?ok('Node.js '+process.versions.node):fail('Node.js 18+ needed, found '+process.versions.node);
// config.json
const cfgPath=path.join(root,'config.json');let cfg;
if(fs.existsSync(cfgPath)){cfg=JSON.parse(fs.readFileSync(cfgPath,'utf8'));ok('config.json exists (kept)')}else{cfg=JSON.parse(fs.readFileSync(path.join(root,'config.example.json'),'utf8'));ok('config.json created from config.example.json')}
const sf=opt('--stockfish');
if(sf){if(fs.existsSync(sf)){cfg.confirmEngine={command:sf.replace(/\\/g,'/'),args:[],hash:256};ok('confirmEngine = '+sf)}else fail('stockfish not found at '+sf)}
else if(!cfg.confirmEngine)warn('no --stockfish given: tools/confirm.js will use the weaker bundled engine');
fs.writeFileSync(cfgPath,JSON.stringify(cfg,null,2));
// data/
const dataDir=path.join(root,cfg.dataDir||'data');fs.mkdirSync(dataDir,{recursive:true});
const arc=opt('--data');
if(arc){if(!fs.existsSync(arc))fail('data archive not found: '+arc);else{
 // the archive holds a top-level data/ folder; extract into the repo root without overwriting existing files
 // run tar from the archive's folder with a bare file name: GNU tar (e.g. Git for Windows) reads "C:\..." as a remote host
 const r=cp.spawnSync('tar',['-xzkf',path.basename(arc),'-C',root],{cwd:path.dirname(path.resolve(arc)),encoding:'utf8'});
 r.status===0?ok('private data extracted into '+dataDir):warn('tar reported: '+(r.stderr||'').trim().split('\n').slice(-1)[0]+' (existing files were kept)')}}
const notes=opt('--notes');const nd=path.join(dataDir,'NOTES.md');
if(notes){if(!fs.existsSync(notes))fail('notes file not found: '+notes);else if(fs.existsSync(nd))ok('data/NOTES.md exists (kept)');else{fs.copyFileSync(notes,nd);ok('notes copied to data/NOTES.md')}}
// git hygiene: personal files must stay ignored
const st=cp.spawnSync('git',['status','--porcelain'],{cwd:root,encoding:'utf8'});
if(st.status===0){const bad=st.stdout.split('\n').filter(l=>/(^|\s)(data\/|out\/|config\.json)/.test(l));bad.length?fail('git would track personal files: '+bad.join(', ')):ok('git status clean of personal files')}
// smoke test: build the examples
for(const s of ['example:practice','example:review']){const r=cp.spawnSync(process.platform==='win32'?'npm.cmd':'npm',['run','-s',s],{cwd:root,encoding:'utf8',shell:process.platform==='win32'});
 r.status===0?ok(s+' built: '+(r.stdout||'').trim().split('\n').pop()):fail(s+' failed: '+((r.stderr||r.stdout||'').trim().split('\n').slice(-2).join(' ')))}
console.log(process.exitCode?'\nSetup finished with problems (see [FAIL] lines).':'\nSetup done. Serve out/ with a local web server to open the pages (e.g. `npx http-server out` or `python -m http.server` inside out/).');
