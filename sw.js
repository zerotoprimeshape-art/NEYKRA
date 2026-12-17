// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-accueil-logbook-repas1';
var FICHIERS = ['./', 'index.html', 'style.css?v=logbook7', 'organisation.js?v=comp18', 'communaute.js?v=5', 'succes.js?v=sc18', 'aujourdhui.js?v=accueil15', 'app.js?v=logbook7', 'intro.js?v=intro18', 'sons.js?v=son22','selecteur.js?v=sel6', 'compact.js?v=cmp3', 'guides.js?v=gui2', 'evolution.js?v=evo3', 'photos.js?v=photos11', 'recap.js?v=rc1', 'messagerie.js?v=msg18', 'connaissances.json?v=k2', 'nutrition.js?v=nutrition7', 'plan.js?v=plan6', 'equiv.js?v=courses5', 'aliments.js?v=aliment10', 'vendor/lecture-code-barres.js?v=1', 'repas.js?v=jour8', 'recettes-partage.js?v=1', 'recettes.js?v=favoris1', 'tracking.js?v=valid12', 'physio.js?v=jour-hebdo1', 'roadmap.js?v=roadmap14', 'echauffement.js?v=ech1', 'envoi.js?v=env13', 'media.js?v=med14', 'config.js?v=cfg2', 'manifest.webmanifest', 'icon.svg', 'images/logo-neykra.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  /* Fichiers versionnés (?v=…) : cache d'abord. Autres : réseau, mais 3 s maximum avant de servir le cache. */
  var versionne = /[?&]v=/.test(u.search);
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(e.request).then(function (m) {
      var reseau = fetch(e.request).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; });
      if (versionne && m) { reseau.catch(function () {}); return m; }
      if (!m) return reseau;
      return Promise.race([reseau, new Promise(function (ok) { setTimeout(function () { ok(m); }, 3000); })]).catch(function () { return m; });
    });
  }));
});
