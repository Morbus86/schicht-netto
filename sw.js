// Service Worker v6 – Netzwerk-first für die Seite (online immer frisch), Cache-Fallback offline.
const CACHE="schicht-netto-v10";
const ASSETS=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;const req=e.request;
  const html=req.mode==="navigate"||(req.headers.get("accept")||"").includes("text/html");
  if(html){e.respondWith(fetch(req).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put("./index.html",c));return res;}).catch(()=>caches.match("./index.html")));}
  else{e.respondWith(caches.match(req).then(h=>h||fetch(req)));}});
