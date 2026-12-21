// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-rec08a-phalign1-first6-rangsfix1-guide2027a-suivi21a-recspeed1-actcards2-progression22a-premiumv3-polish21c-premiumv3-05b-premiumv3-07b-premiumv3-08a-premiumv3-09a-premiumv3-cosmos1-premiumv3-indicsync1-premiumv3-lotA1-premiumv3-lotB1-premiumv3-lotC1-premiumv3-lotD1';
var PORTEE = new URL(self.registration.scope).pathname;
var FICHIERS = ['training-grade.js?v=rangs1','training-data.js?v=tv15a','training-live.js?v=rangs1','training.css?v=tv17a','guide-training-thumbs.webp','insignes-hd.webp','neykra-blanc.png','acier-quatre.mp3','heritage.mp3','./', 'index.html', 'style.css?v=premiumv3-lotD1', 'theme-v3.js?v=premiumv3-cosmos1', 'organisation.js?v=organisation-feu1', 'communaute.js?v=rangsfix1', 'succes.js?v=rangsfix1', 'reprise.js?v=lot21a', 'autonomie.js?v=lot27a', 'aujourdhui.js?v=premiumv3-indicsync1', 'bilan-story.js?v=ux-ne4', 'confort.js?v=lot29b', 'training-progression.js?v=ui36a', 'reglages.js?v=lot4a', 'accomplissements.js?v=lot7a', 'bilan-evenements.js?v=lot29h', 'synchronisation.js?v=lot25a', 'brouillons.js?v=lot26a', 'app.js?v=premiumv3-lotD1', 'intro.js?v=premiumv3-lotC1', 'easter.js?v=rangs1', 'sons.js?v=premiumv3-polish21c','animations-seance.js?v=tv4','selecteur.js?v=seances1', 'compact.js?v=ui31a', 'guide-training-express-data.js?v=ui38a','guide-training-express-v2.mp3','guide-training.js?v=premiumv3-lotC1', 'guide-repas.js?v=premiumv3-lotD1','guide-repas-voix-v5.mp3','guides.js?v=premiumv3-lotD1','qa/guide-tracking.html?v=premiumv3-lotD1','qa/guide-tracking-v5.mp3','mensuel.js', 'evolution.js?v=coherence1', 'photos.js?v=phalign1', 'recap.js?v=lot29h', 'tutoriel-bilan.js?v=premiumv3-lotC1', 'messagerie.js?v=premiumv3-polish21c', 'connaissances.json?v=k2', 'nutrition.js?v=nutrition7', 'plan.js?v=premiumv3-lotD1', 'courses.js?v=lot29a', 'equiv.js?v=lot29a', 'portions.js?v=lot16a', 'aliments.js?v=lot26a', 'vendor/lecture-code-barres.js?v=1', 'repas-securite.js?v=lot16a', 'repas.js?v=premiumv3-lotD1', 'recettes-partage.js?v=rec03a', 'recette-import.js?v=lot12a', 'recette-images.js?v=lot13a', 'cuisine.js?v=rec07a', 'recettes-visuels.js?v=rec08a','recettes.js?v=recspeed1', 'maladie.js?v=premiumv3-fix21a', 'tracking-activite-v3.js?v=premiumv3-lotA1','tracking.js?v=premiumv3-lotA1', 'physio.js?v=lot29a', 'parcours-story.js?v=lot86b', 'regularite.js?v=premiumv3-lotB1', 'mensuel.js?v=premiumv3-05b', 'indicateurs-v3.js?v=premiumv3-source21b', 'indicateurs-ui-v3.js?v=premiumv3-indicsync1', 'roadmap.js?v=premiumv3-lotB1', 'echauffement.js?v=ech1', 'envoi.js?v=tv4', 'sous-titres.js?v=fr4', 'media.js?v=tv4', 'config.js?v=cfg2', 'manifest.webmanifest', 'icon.svg', 'images/logo-neykra.png', 'startup/1125x2436.png?v=2', 'startup/1170x2532.png?v=2', 'startup/1179x2556.png?v=2', 'startup/1206x2622.png?v=2', 'startup/1242x2208.png?v=2', 'startup/1242x2688.png?v=2', 'startup/1284x2778.png?v=2', 'startup/1290x2796.png?v=2', 'startup/1320x2868.png?v=2', 'startup/640x1136.png?v=2', 'startup/750x1334.png?v=2', 'startup/828x1792.png?v=2'];
// Seules les ressources statiques déclarées sont éligibles au cache runtime.
var ORIGINE = new URL(self.registration.scope);
var STATIQUES = new Set(FICHIERS.concat(['images/accueil-premium-v3.webp?v=07b','images/accueil-cosmos-nebuleuse.webp?v=1','images/accueil-cosmos-etoiles.webp?v=1','images/accueil-aurore-amethyste.webp?v=1','images/accueil-aurore-etoiles.webp?v=1','icon.svg?v=2','icon-180.png?v=2','qa/client.html']).flatMap(function(f){
  var u = new URL(f, ORIGINE); return [u.pathname, u.pathname + u.search];
}));
function cachePublic(r) {
  return r && r.ok && !r.redirected && r.status !== 206 &&
    !/(?:^|,)\s*(?:private|no-store|no-cache)(?:\s*[=,]|\s*$)/i.test(r.headers.get('Cache-Control') || '') &&
    !(r.headers.get('Vary') || '').split(',').some(function(v){return /^(?:\*|cookie|authorization)$/i.test(v.trim());});
}
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V && x.indexOf('neykra-') === 0; }).map(function (x) { return caches.delete(x); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(PORTEE)) return;
  // Le portail coach et ses scripts de sécurité ne doivent jamais reprendre une version obsolète du cache.
  if (/\/(coach\.html|coach\.js|coach-pin-[^/]+\.js|video-coach\.js|gestion-coach\.js|securite-coach\.js|coach-rappels\.js)$/.test(u.pathname)) { e.respondWith(fetch(e.request,{cache:'no-store'})); return; }
  // Lecture en streaming : ne jamais mettre en cache une réponse partielle (Range/206)
  // ni télécharger les médias lors de l'installation de la PWA.
  if (e.request.destination === 'video' || e.request.headers.has('range') || /\/videos\//.test(u.pathname)) return;
  // Les URL portant un code d'accès ou une autre donnée de navigation restent hors du cache.
  if (u.search && !/^\?v=[a-z0-9._-]+$/i.test(u.search)) return;
  if (!STATIQUES.has(u.pathname + u.search) || e.request.headers.has('authorization')) return;
  /* Fichiers versionnés (?v=…) : cache d'abord. Autres : réseau, mais 3 s maximum avant de servir le cache. */
  var versionne = /[?&]v=/.test(u.search);
  e.respondWith(caches.open(V).then(function (c) {
    return c.match(e.request).then(function (m) {
      if (versionne && m) return m;
      if(e.request.mode==='navigate' && m && !u.search && (u.pathname===PORTEE||u.pathname===PORTEE+'index.html')){
        e.waitUntil(fetch(e.request).then(function(r){if(cachePublic(r))return c.put(e.request,r.clone()).catch(function(){});}).catch(function(){}));return m;
      }
      var reseau = fetch(e.request).then(function (r) { if (cachePublic(r)) return c.put(e.request, r.clone()).catch(function(){}).then(function(){return r;}); return r; });
      if (!m) return reseau;
      return Promise.race([reseau, new Promise(function (ok) { setTimeout(function () { ok(m); }, 3000); })]).catch(function () { return m; });
    });
  }));
});









