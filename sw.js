// Only caches the app's own static files, not third-party map or location requests.
const CACHE = 'hiyoshi-meshi-20270101-v5';
const ASSETS = [
  "./",
  "./index.html",
  "./about.html",
  "./manifest.webmanifest",
  "./pwa.js",
  "./store-hours.js",
  "./coupon-data.js",
  "./coupon-rules.js",
  "./ramen-photos.js",
  "./images/restaurants/ramen-ai.webp",
  "./vector-data.js",
  "./Vector-LICENSE.txt",
  "./shops.js",
  "./Leaflet-LICENSE.txt",
  "./app.js",
  "./leaflet.js",
  "./vector-map.js",
  "./leaflet.css",
  "./bearing.js",
  "./images/marker-icon-2x.png",
  "./images/layers-2x.png",
  "./images/marker-icon.png",
  "./images/layers.png",
  "./images/marker-shadow.png",
  "./tiles/14548-6459.pbf",
  "./tiles/14546-6459.pbf",
  "./tiles/14548-6458.pbf",
  "./tiles/14547-6459.pbf",
  "./tiles/14546-6458.pbf",
  "./tiles/14547-6458.pbf",
  "./icons/brand-logo.png",
  "./icons/brand-app-180.png",
  "./icons/brand-app-512.png",
  "./icons/brand-app-192.png",
  "./images/food/curry.webp",
  "./images/food/korean.webp",
  "./images/food/chinese.webp",
  "./images/food/burger.webp",
  "./images/food/ramen.webp",
  "./images/food/asian.webp",
  "./images/food/okonomiyaki.webp",
  "./images/food/tonkatsu.webp",
  "./images/food/donburi.webp",
  "./images/food/teishoku.webp",
  "./images/food/cafe.webp",
  "./images/food/sushi.webp",
  "./images/food/yakiniku.webp",
  "./images/food/western.webp",
  "./images/food/soba.webp",
  "./images/food/pasta.webp"
];
self.addEventListener('install', event => {
 event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hiyoshi-meshi-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
 const req=event.request, url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 if(!ASSETS.some(path=>new URL(path,scope).pathname===url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try {
   const response = await fetch(req);
   if(response.ok) { await cache.put(req,response.clone()); return response; }
   const cached = await cache.match(req,{ignoreSearch:true});
   return cached || response;
  } catch(e) {
   return (await cache.match(req,{ignoreSearch:true})) || (req.mode==='navigate' ? await cache.match('./index.html') : Response.error());
  }
 })());
});
