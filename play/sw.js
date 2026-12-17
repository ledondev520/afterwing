// Only this game's exact same-origin files belong to this worker.
const prefix='afterwing-static-'+self.registration.scope;
const cacheKey=prefix+'-5';
const files=['./','./index.html','./wing.svg','./style.css','./app.mjs','./race.mjs',
  './art.mjs','./display.mjs','./format.mjs','./coach.mjs','./audio.mjs'];
const urls=files.map(path=>new URL(path,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheKey).then(c=>c.addAll(urls))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k.startsWith(prefix+'-') && k!==cacheKey) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  url.search='';
  if(e.request.method!=='GET' || !urls.includes(url.href)) return;
  e.respondWith(caches.open(cacheKey).then(c=>c.match(url.href)).then(r=>r || fetch(e.request)));
});
