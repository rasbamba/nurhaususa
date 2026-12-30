const cacheName='nur-shell-2'
const shell=['./','index.html','app.js','style.css','icons.js','scene.svg','naskh.ttf','nunito.ttf','quran.json','prompts.json','manifest.webmanifest','nur-192.png','nur-512.png','nur-180.png']
const urls=new Set(shell.map(x=>new URL(x,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('nur-shell-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!urls.has(req.url)||req.headers.has('Range'))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const response=await fetch(req)
   if(response.ok)await cache.put(req,response.clone()).catch(()=>{})
   return response
  }catch{return (await cache.match(req))||Response.error()}
 })())
})
