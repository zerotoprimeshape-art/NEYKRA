// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-v53';
var FICHIERS = ['./', 'index.html', 'style.css?v=nav1', 'app.js?v=chr1', 'evolution.js?v=evo1', 'photos.js?v=ph8', 'plan.js?v=sup4', 'equiv.js?v=eq1', 'repas.js?v=repas9', 'recettes.js?v=rcp3', 'tracking.js?v=trk2', 'roadmap.js?v=rm7', 'echauffement.js?v=ech1', 'envoi.js?v=env6', 'media.js?v=med8', 'config.js', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-v52';
var FICHIERS = ['./', 'index.html', 'style.css?v=nav1', 'app.js?v=chr1', 'evolution.js?v=evo1', 'photos.js?v=ph7', 'plan.js?v=sup4', 'equiv.js?v=eq1', 'repas.js?v=repas9', 'recettes.js?v=rcp3', 'tracking.js?v=trk2', 'roadmap.js?v=rm7', 'echauffement.js?v=ech1', 'envoi.js?v=env6', 'media.js?v=med8', 'config.js', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
