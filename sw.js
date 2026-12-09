/* ECAM : cache limité à la page hors ligne, jamais aux comptes ni aux justificatifs. */
const CACHE='ecam-fininc-offline-v548-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.add('./offline.html')).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&k.startsWith('ecam-fininc-offline-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.mode!=='navigate'||e.request.method!=='GET'||u.origin!==self.location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match('./offline.html')));
});
