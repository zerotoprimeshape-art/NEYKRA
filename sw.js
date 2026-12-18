// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-bilanstory3';
var PORTEE = new URL(self.registration.scope).pathname;
var FICHIERS = ['./', 'index.html', 'style.css?v=bilanstory3', 'organisation.js?v=coherence1', 'communaute.js?v=story1', 'profil-partage.js?v=1', 'succes.js?v=ouverture3', 'aujourdhui.js?v=apercubilan1', 'bilan-story.js?v=scene3', 'app.js?v=bilanstory3', 'intro.js?v=precharge2', 'sons.js?v=bilanstory3','selecteur.js?v=roue-originale1', 'compact.js?v=validation2', 'guides.js?v=fluidite1', 'evolution.js?v=coherence1', 'photos.js?v=coherence1', 'recap.js?v=transparent1', 'messagerie.js?v=rappels7j1', 'connaissances.json?v=k2', 'nutrition.js?v=nutrition7', 'plan.js?v=precharge1', 'equiv.js?v=courses5', 'aliments.js?v=aliment11', 'vendor/lecture-code-barres.js?v=1', 'repas.js?v=coches1', 'recettes-partage.js?v=1', 'recettes.js?v=coherence1', 'tracking.js?v=coches1', 'physio.js?v=hygiene1', 'roadmap.js?v=nuances1', 'echauffement.js?v=ech1', 'envoi.js?v=env13', 'sous-titres.js?v=fr4', 'media.js?v=7j1', 'config.js?v=cfg2', 'manifest.webmanifest', 'icon.svg', 'images/logo-neykra.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V && x.indexOf('neykra-') === 0; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(PORTEE)) return;
  // Les URL portant un code d'accès ou une autre donnée de navigation restent hors du cache.
  if (u.search && !/^\?v=[a-z0-9._-]+$/i.test(u.search)) return;
  /* Fichiers versionnés (?v=…) : cache d'abord. Autres : réseau, mais 3 s maximum avant de servir le cache. */
  var versionne = /[?&]v=/.test(u.search);
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(e.request).then(function (m) {
      if (versionne && m) return m;
      var reseau = fetch(e.request).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; });
      if (!m) return reseau;
      return Promise.race([reseau, new Promise(function (ok) { setTimeout(function () { ok(m); }, 3000); })]).catch(function () { return m; });
    });
  }));
});
