import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('dist/vendor', {recursive:true});
await build({entryPoints:['src/app.js'],bundle:true,format:'esm',target:['es2022'],outfile:'dist/app.js',external:['./world.js'],minify:true,legalComments:'eof',sourcemap:false});
copyFileSync('src/styles.css','dist/styles.css');
for (const name of ['v3-visuals.css','adventure.css','missions.css','town.css']) copyFileSync('src/'+name,'dist/'+name);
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
writeFileSync('dist/sw.js', `const CACHE='american-day-${version}';
const FILES=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('american-day-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
async function audioResponse(request,cache){
 const stored=await cache.match(request.url);
 if(!stored)return null;
 const range=request.headers.get('range');
 if(!range)return stored;
 const match=/^bytes=(\\d*)-(\\d*)$/.exec(range);
 if(!match||(!match[1]&&!match[2]))return null;
 const bytes=await stored.arrayBuffer(),size=bytes.byteLength;
 let start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 let end=match[1]&&match[2]?Number(match[2]):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 end=Math.min(end,size-1);
 const headers=new Headers(stored.headers);
 headers.set('Content-Range','bytes '+start+'-'+end+'/'+size);
 headers.set('Content-Length',String(end-start+1));
 headers.set('Accept-Ranges','bytes');
 headers.delete('Content-Encoding');
 return new Response(bytes.slice(start,end+1),{status:206,headers});
}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(url.pathname.startsWith('/audio/')&&url.pathname.endsWith('.mp3')){
   const audio=await audioResponse(request,cache);if(audio)return audio;
  }
  try{
   const response=await fetch(request);
   if(response.status===200&&!request.headers.has('range'))event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
   return response;
  }catch{
   return await cache.match(request)||(request.mode==='navigate'?await cache.match('/index.html'):null)||Response.error();
  }
 })());
});
`);
console.log('Built American Day static experience: '+files.length+' files, local assets and offline cache.');
