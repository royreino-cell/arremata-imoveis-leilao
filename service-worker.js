var CACHE='arremata-v1';
var ARQUIVOS=['./','index.html','style.css','app.js','dados.js','manifest.json'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ARQUIVOS);}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}));});
self.addEventListener('fetch',function(e){
  e.respondWith(fetch(e.request).then(function(r){
    var copia=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,copia);});return r;
  }).catch(function(){return caches.match(e.request);}));
});
