import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('dist/vendor', {recursive:true});
await build({entryPoints:['src/app.js'],bundle:true,format:'esm',target:['es2022'],outfile:'dist/app.js',external:['./world.js'],minify:true,legalComments:'eof',sourcemap:false});
copyFileSync('src/styles.css','dist/styles.css');
copyFileSync('src/index.html','dist/index.html');
copyFileSync('src/world.js','dist/world.js');
for(const name of ['three.module.js','three.core.js']) copyFileSync('node_modules/three/build/'+name,'dist/vendor/'+name);
for(const [pkg,name] of [['three','three'],['motion','motion'],['canvas-confetti','canvas-confetti'],['lucide','lucide']]) {
  for (const fn of ['LICENSE','LICENSE.md','LICENSE.txt']) {
    try {copyFileSync('node_modules/'+pkg+'/'+fn,'dist/vendor/'+name+'-LICENSE.txt');break;} catch {}
  }
}
const files=[];
function scan(dir) {for(const f of readdirSync(dir,{withFileTypes:true})){ const p=dir+'/'+f.name; if(f.isDirectory()) scan(p); else if(!['sw.js'].includes(f.name)) files.push('/'+p.slice(5)); }}
scan('dist');
files.sort();
const digest=createHash('sha256');
for(const file of files){digest.update(file);digest.update(readFileSync('dist'+file));}
const version=digest.digest('hex').slice(0,16);
writeFileSync('dist/sw.js',`const CACHE='american-day-${version}';const FILES=${JSON.stringify(files)};self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('american-day-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||(e.request.mode==='navigate'?caches.match('/index.html'):Response.error()))))});`);
console.log('Built American Day static experience: '+files.length+' files, local assets and offline cache.');
