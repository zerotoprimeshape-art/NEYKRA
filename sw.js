// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-tracking6';
var FICHIERS = ['./', 'index.html', 'style.css?v=accueil1', 'organisation.js?v=tracking6', 'communaute.js?v=1', 'aujourdhui.js?v=accueil1', 'app.js?v=lot19', 'evolution.js?v=evo3', 'photos.js?v=photos2', 'recap.js?v=rc1', 'messagerie.js?v=msg9', 'connaissances.json?v=k2', 'nutrition.js?v=nutrition3', 'plan.js?v=nutrition3', 'equiv.js?v=courses5', 'aliments.js?v=aliment4', 'vendor/lecture-code-barres.js?v=1', 'repas.js?v=tracking6', 'recettes-partage.js?v=1', 'recettes.js?v=tracking6', 'tracking.js?v=tracking6', 'roadmap.js?v=tracking6', 'echauffement.js?v=ech1', 'envoi.js?v=env11', 'media.js?v=med13', 'config.js?v=cfg2', 'manifest.webmanifest', 'icon.svg', 'images/logo-neykra.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (x) { x.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); }));
});
