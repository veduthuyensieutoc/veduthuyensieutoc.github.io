const CACHE='lamour-static-v1'
const safe=['/lamour-192.png','/lamour-512.png','/lamour-180.png','/install-qr.png','/style.css']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE)
 await Promise.allSettled(safe.map(url=>c.add(url)))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('lamour-static-')&&key!==CACHE)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin)return
 if(r.mode==='navigate'){
  e.respondWith(fetch(r).catch(()=>new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>L’Amour Cruise</title><body style="background:#0c3540;color:white;font:17px/1.6 system-ui;padding:12vh 8%"><img width="82" src="/lamour-192.png" alt=""><h1>L’Amour Cruise</h1><p>Bạn đang ngoại tuyến. Kết nối Internet để xem giá, đặt vé hoặc gửi tin.</p><p>Reconnect to check rates, book or chat.</p><a style="color:#efcb90" href="/">Thử lại · Retry ↗</a>',{headers:{'Content-Type':'text/html;charset=utf-8'}})))
  return
 }
 if(!safe.includes(u.pathname)&&!/^\/la\d+\.jpg$/.test(u.pathname))return
 const refresh=caches.open(CACHE).then(async c=>{const res=await fetch(r);if(res.ok)await c.put(r,res.clone());return res})
 e.waitUntil(refresh.catch(()=>{}))
 e.respondWith(caches.match(r).then(hit=>hit||refresh))
})
