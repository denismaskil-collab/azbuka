const C='abc-v11',AC='abc-audio';
const FILES=['./','index.html','manifest.json','icon-192.png','icon-512.png'];
const FONT_HOSTS=['fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==AC).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url),own=u.origin===location.origin,font=FONT_HOSTS.includes(u.hostname);
  if(own&&u.pathname.includes('/audio/')){
    e.respondWith((async()=>{
      const hit=await caches.match(u.href);if(hit)return hit;
      try{const res=await fetch(u.href);if(res.ok){const cp=res.clone();caches.open(AC).then(c=>c.put(u.href,cp))}return res}catch(x){return Response.error()}
    })());
    return;
  }
  if(own){
    e.respondWith(fetch(req,{cache:'no-cache'}).then(res=>{
      if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}
      return res;
    }).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==='navigate'?caches.match('index.html'):Response.error()))));
  }else if(font){
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{
      if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}
      return res;
    })));
  }
});
