// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-sante67';
var FICHIERS = ['./', 'index.html', 'style.css?v=net4', 'organisation.js?v=comp6', 'communaute.js?v=4', 'succes.js?v=sc17', 'aujourdhui.js?v=accueil12', 'app.js?v=san18', 'intro.js?v=intro16', 'sons.js?v=son15', 'evolution.js?v=evo3', 'photos.js?v=photos11', 'recap.js?v=rc1', 'messagerie.js?v=msg16', 'connaissances.json?v=k2', 'nutrition.js?v=nutrition7', 'plan.js?v=nutrition5', 'equiv.js?v=courses5', 'aliments.js?v=aliment5', 'vendor/lecture-code-barres.js?v=1', 'repas.js?v=jour2', 'recettes-partage.js?v=1', 'recettes.js?v=tracking7', 'tracking.js?v=valid6', 'physio.js?v=valid7', 'roadmap.js?v=roadmap10', 'echauffement.js?v=ech1', 'envoi.js?v=env13', 'media.js?v=med14', 'config.js?v=cfg2', 'manifest.webmanifest', 'icon.svg', 'images/logo-neykra.png'];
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
