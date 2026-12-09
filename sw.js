// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-v26';
var FICHIERS = ['./', 'index.html', 'style.css?v=rm1', 'app.js?v=hist1', 'plan.js?v=sup3', 'repas.js?v=repas3', 'tracking.js?v=trk1', 'roadmap.js?v=rm1', 'echauffement.js?v=ech1', 'envoi.js?v=env5', 'media.js?v=med6', 'config.js', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
