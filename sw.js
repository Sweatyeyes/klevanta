// Клеванты — сервис-воркер: игра ставится на телефон как приложение и запускается без сети (вместе с музыкой).
// Сначала сеть (обновления приходят сразу); если сеть не ответила за 4 с, а копия есть — сразу копия (сеть докачает её в фоне). При изменении файла — поменять версию V.
const V='klevanty-v284',FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','logo-splash.jpg','dz-tanai.js','dz-ad.js','dz-push.js','dz-ad-logo.js','dz-push-logo.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname==='/flags'||u.pathname.startsWith('/auth/'))return; /* v513: API не из кэша SW */
 const rng=r.headers.has('range');
 const net=fetch(r).then(res=>{if(res.ok&&res.status===200&&!rng){const c=res.clone();caches.open(V).then(ca=>ca.put(r,c))}return res});
 const cached=()=>caches.match(r.url,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):undefined));
 e.respondWith(new Promise(ok=>{let done=false;const fin=v=>{if(!done&&v){done=true;ok(v)}};
  net.then(fin).catch(()=>cached().then(m=>{fin(m);if(!done)ok(Response.error())}));
  setTimeout(()=>cached().then(fin),4000)}))});
