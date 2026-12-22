"use strict";
const CACHE = "eigenraum-shell-v4-1-online";
const SHELL = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith("eigenraum-shell-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request=event.request, url=new URL(request.url);
  if(request.method!=="GET"||url.origin!==self.location.origin)return;
  if(request.mode==="navigate"){
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const response = await fetch(new Request(new URL("./index.html", self.registration.scope), {
          cache: "no-store",
          signal: controller.signal
        }));
        if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
          try { await cache.put("./index.html", response.clone()); } catch {}
          return response;
        }
        return await cache.match("./index.html") || response;
      } catch {
        return await cache.match("./index.html") || Response.error();
      } finally {
        clearTimeout(timeout);
      }
    })());
    return;
  }
  if(SHELL.some(resource=>new URL(resource,self.location.href).href===url.href)){
    event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
  }
});
