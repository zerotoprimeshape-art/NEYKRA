// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-lot22';
var FICHIERS = ['./', 'index.html', 'style.css?v=lot19', 'organisation.js?v=lot20', 'communaute.js?v=lot21', 'aujourdhui.js?v=lot20', 'app.js?v=lot20', 'evolution.js?v=evo3', 'photos.js?v=lot19', 'recap.js?v=rc1', 'savoir-carte.js?v=lot22', 'messagerie.js?v=lot22', 'connaissances.json?v=lot22', 'nutrition.js?v=nut1', 'plan.js?v=sup7', 'equiv.js?v=eq2', 'aliments.js?v=ali1', 'repas.js?v=lot19', 'recettes-partage.js?v=lot21', 'recettes.js?v=rcp6', 'tracking.js?v=lot19', 'roadmap.js?v=rm17', 'echauffement.js?v=ech1', 'envoi.js?v=env11', 'media.js?v=med13', 'config.js?v=cfg2', 'manifest.webmanifest', 'icon.svg'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
