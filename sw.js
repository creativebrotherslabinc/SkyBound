// Lana's Skies: keeps the game and visited maps on the phone
const APP='skies-app-v1',MAP='skies-map-v1',MAX=900;
const CORE=['./','https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function save(name,req,res){if(!res.ok)return;const c=await caches.open(name);await c.put(req,res);if(name==MAP){const k=await c.keys();for(let i=0;i<k.length-MAX;i++)await c.delete(k[i])}}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
const own=u.origin==location.origin,lib=/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host),index=u.host=='tiles.openfreemap.org'&&u.pathname=='/planet',map=u.host=='tiles.openfreemap.org'||u.pathname.startsWith('/elevation-tiles-prod/');
if(!own&&!lib&&!map)return;
const name=map?MAP:APP,get=()=>fetch(r).then(async res=>{await save(name,r,res.clone()).catch(()=>{});return res});
const net=own||index?get():null;
e.respondWith((async()=>{const hit=await caches.match(r);
if(own||index){ // newest first, saved copy if the network takes over 4 s or fails
if(!hit)return net;return Promise.race([net.then(res=>res.ok?res:hit).catch(()=>hit),new Promise(ok=>setTimeout(()=>ok(hit),4000))])}
return hit||get()})());
if(own||index)e.waitUntil(net.catch(()=>{}));});
