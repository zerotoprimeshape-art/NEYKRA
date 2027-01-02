// Cache de l'enveloppe de l'application (jamais des données client).
var V = 'neykra-menus1-depart1-lmv2-retour1-clicfin1-plats2-rec08a-phalign1-first6-rangsfix1-guide2027a-suivi21a-recspeed1-actcards2-progression22a-premiumv3-polish21c-premiumv3-05b-premiumv3-07b-premiumv3-08a-premiumv3-09a-premiumv3-cosmos1-premiumv3-indicsync1-premiumv3-lotA1-premiumv3-lotB1-premiumv3-lotC1-premiumv3-lotD1-premiumv3-terrainm1-premiumv3-cap50a-premiumv3-lot1a-premiumv3-lot2a-premiumv3-dec1a-ui41-ui42-ui43-ui44-ui45-ui46-ui47-ui48-ui49-ui50-ui51-ui52-ui53-ui54-ui55-ui56-ui57-ui64-ui65-ui66-ui67-modeles1-accueil1-bulles1-pct1-libre-calme-flamme2-vite-rapide-cocher-banque-total-photo-valeurs-zoom-fluide-chef-recette-directe-cru-dabord-file-recettes-saisie-surlignee-pave-pas-elastiques-b-classement-decathlon-t1-vv-tuto-lisible-decscience1-suivi24a-echhaut1-apports1-part1-flux1-lx3-rpc1-ph2-fast3-sommeil4-gest1-nav4-nav7-cal1-soir1-tap2-suivi5-rc1-lexique-positions-gras-vit-min-dep-cardio-fin-mindset-chim1-repas6-ciel1-gch1-fl58-h15-sem1-commun1-s0prive2-fiches1-chsv2-astral2-op1-astral3-phfast1-gpref1-accvideo1-accueil2-mes2-ruban1-unites1-ms1-pr1-actphoto1-pr2-ms3-sports1-flux2-temps1-posing1-repos3-jalons2-retry1-save1-regl1-bips2-fin2-details1-chrono3-galerie5-rang1-jour1-grade2-actjour1-story1-reperes1-navdocs1-trackstable1-progression1-guideact1-azurf1-alex2-fav3-parts3-jour4-repas1-astral1-apports2-eq1-ideas1-logexo1-sem2';
var BUILD = 'premiumv3-suivi24a-echhaut1-apports1-part1-flux1-lx3-rpc1-ph2-fast3-sommeil4-gest1-nav4-nav7-cal1-soir1-tap2-suivi5-rc1-chim1-repas6-ciel1-gch1-fl58-h15-sem1-commun1-s0prive2-fiches1-chsv2-astral2-op1-astral3-phfast1-gpref1-accvideo1-accueil2-mes2-ruban1-unites1-ms1-pr1-actphoto1-pr2-ms3-sports1-flux2-temps1-posing1-repos3-jalons2-retry1-save1-regl1-bips2-fin2-details1-chrono3-galerie5-rang1-jour1-grade2-actjour1-story1-reperes1-navdocs1-trackstable1-progression1-guideact1-azurf1-alex2-fav3-retour1-lmv2-depart1-menus1-parts3-jour4-repas1-astral1-apports2-eq1-ideas1-logexo1-sem2';
var PORTEE = new URL(self.registration.scope).pathname;
var FICHIERS = ['images/posing/front.webp?v=2','images/posing/side.webp?v=2','images/posing/back.webp?v=2','images/posing/lats.webp?v=2','images/posing/chest.webp?v=2','images/posing/triceps.webp?v=2','images/posing/most.webp?v=2','images/posing/doublefront.webp?v=2','images/posing/backlats.webp?v=2','images/posing/abs.webp?v=2','images/posing/hips.webp?v=2','images/posing/doubleback.webp?v=2', 'images/activites.webp?v=1', 'compte-prive.js?v=pr2-ms3-sports1-flux2', 'ruban-f-v1.webp', 'ruban-h-v1.webp', 'elastiques.js?v=3-commun1', 'lexique.js?v=3-commun1-pr1', 'guide-fixe.js?v=1-commun1', 'training-grade.js?v=rangs1-commun1', 'training-data.js?v=tv15a-commun1', 'training-live.js?v=rangs1-commun1-pr1-fin2-details1-rang1', 'training.css?v=tv17a-commun1', 'neykra-blanc.png', './', 'index.html', 'style.css?v=lot2ahgr5-saisie-surlignee-elastiques-lex-ciel1-commun1-posing1-jalons2-trackstable1-progression1-guideact1', 'apparence.js?v=4', 'theme-v3.js?v=premiumv3-terrainm1-commun1-pr1', 'communaute.js?v=ui41co-commun1', 'capacite.js?v=lot2a-commun1-rang1', 'rgpd.js?v=ui45-commun1-pr2-ms3', 'succes.js?v=cap51a-commun1-chsv2-pr1-rang1', 'reprise.js?v=lot21a-commun1', 'autonomie.js?v=ui44-commun1', 'aujourdhui.js?v=ui46mem-vite-commun1-accvideo1-mes2-pr1-rang1', 'bilan-story.js?v=ux-ne4-commun1', 'confort.js?v=lot29br4-saisie-surlignee-part1-commun1-pr1', 'training-progression.js?v=ui36a-elastiques-b-classement-decathlon-vv-commun1', 'reglages.js?v=lot4a-classement-decathlon-commun1-rg1', 'accomplissements.js?v=lot7a-commun1', 'bilan-evenements.js?v=lot29h-commun1', 'synchronisation.js?v=cap50a-libre-commun1-flux2', 'brouillons.js?v=lot1a-commun1-pr1-flux2', 'app.js?v=ui42mem-libre-calme-vite-elastiques-classement-decathlon-t1-vv-suivi24a-lex-flux1-instant3-sommeil4-gest1-nav4-nav7-cal1-soir1-tap2-suivi5-rc1-chim1-fl58-h15-sem1-commun1-chsv2-op1-astral3-phfast1-gpref1-mes2-ruban1-ms1-pr1-pr2-ms3-flux2-posing1-repos3-fin2-details1-galerie5-rang1-story1-clicfin1-navdocs1-progression1-azurf1-alex2-fav3-retour1-depart1-logexo1', 'intro.js?v=ui41inkhf-commun1-pr1', 'easter.js?v=rangs1-commun1', 'sons.js?v=ui41so-commun1-pr1-repos3-bips3-depart1', 'animations-seance.js?v=tv4-commun1-pr1-fin2', 'selecteur.js?v=seances1-saisie-surlignee-pave-pas-commun1-sports1', 'compact.js?v=ui42cohe-part1-commun1', 'guide-training-express-data.js?v=ui38a-commun1', 'guide-training.js?v=lot1a-commun1', 'guide-repas.js?v=lot1a33-libre-recette-directe-file-recettes-commun1-plats2', 'guide-chimie.js?v=gch1-commun1-gpref1', 'guides.js?v=cap50ahgr-gch1-commun1-gpref1-accvideo1-mes2', 'mensuel.js', 'evolution.js?v=coherence1-commun1', 'photos.js?v=ui68ph-recette-directe-soir1-commun1-s0prive2-phfast1-mes2-ruban1-pr1-posing1-jalons2-retry1-save1-galerie5-rang1', 'recap.js?v=lot29h-elastiques-commun1-story1', 'tutoriel-bilan.js?v=ui43-commun1-accvideo1-accueil2', 'visuels-savoir.js?v=decscience1-cafe8-positions-gras-vit-min-dep-cardio-fin-commun1', 'decouvrir.js?v=decscience1-cat-lignes-modules-flux1-nav7-suivi5-rc1-commun1-pr1', 'mindset.js?v=2-nav7-suivi5-rc1-commun1-ms1-pr1-ms3', 'messagerie.js?v=dec1akhk3-cat-commun1-pr1','boite.js?v=b14-commun1', 'nutrition.js?v=nutrition7-commun1-menus1-apports2-eq1', 'plan.js?v=ui42pl-nav4-commun1-pr1-menus1', 'courses.js?v=lot1a-commun1', 'equiv.js?v=lot29a-commun1', 'portions.js?v=lot16a-commun1', 'aliments.js?v=lot26a-banque-serveur-cru-dabord-part1-instant3-commun1', 'vendor/lecture-code-barres.js?v=1', 'repas-securite.js?v=lot16a-libre-commun1', 'repas-jour.js?v=1-apports2-eq1-ideas1-sem2', 'repas.js?v=lot1a33-libre-recette-directe-file-recettes-suivi24a-apports1-part1-rpc1-ph2-fast3-instant3-nav4-suivi5-rc1-repas6-commun1-unites1-pr1-flux2-plats2-menus1-parts3-jourrepas1-eq1', 'recettes-partage.js?v=rec03a-unepage-chef-recette-directe-commun1', 'recette-import.js?v=lot12a-cocher-poids-photo-commun1', 'recette-images.js?v=lot13a-commun1', 'cuisine.js?v=rec07a-commun1', 'recettes-visuels.js?v=rec08a-commun1-plats2-parts3', 'recettes.js?v=recspeed1-cocher-banque-total-photo-zoom-fluide-chef-cru-dabord-part1-instant3-gest1-commun1-plats2-parts3', 'maladie.js?v=lot1ap3-commun1-grade2-trackstable1', 'tracking-activite-v3.js?v=premiumv3-flamme1-commun1-flux2', 'tracking.js?v=ui41tr33-libre-calme-rapide-saisie-surlignee-pave-pas-sommeil4-nav4-nav7-suivi5-rc1-commun1-flux2-progression1', 'physio.js?v=ui41ph-gest1-nav4-chim1-gch1-commun1-fiches1-astral2-op1-astral3-gpref1-pr1-reperes1-navdocs1-azurf1-alex2-fav3-lmv2', 'parcours-story.js?v=lot86b-commun1-mes2', 'regularite.js?v=premiumv3-lotB1-cal1-commun1-pr1-progression1', 'mensuel.js?v=premiumv3-05bk-commun1', 'indicateurs-v3.js?v=premiumv3-source21b-commun1-jour1-actjour1', 'indicateurs-ui-v3.js?v=lot1arnr33-flamme-vite-sommeil4-commun1-jour1-actjour1', 'roadmap.js?v=ui42pct-commun1-mes2-actphoto1-sports1-flux2-temps1-progression1-guideact1-azurf1-alex2-fav3', 'echauffement.js?v=ech2-commun1', 'envoi.js?v=lot2a-commun1', 'sous-titres.js?v=fr4-commun1', 'media.js?v=premiumv3-flamme1-commun1-pr1', 'config.js?v=cfg2-commun1', 'manifest.webmanifest', 'icon.svg', 'images/logo-neykra.png', 'release-v3.js?v=lot1a-commun1-flux2-temps1', 'qa/guide-tracking.html?v=premiumv3-flamme1', 'connaissances.json?v=k4', 'images/accueil-cosmos-etoiles.webp?v=1', 'images/accueil-aurore-etoiles.webp?v=1'];
var FACULTATIFS = ['images/modeles/h-face.webp?v=1', 'images/modeles/h-dos.webp?v=1', 'images/modeles/h-profil.webp?v=1', 'images/modeles/h-bras.webp?v=1', 'images/modeles/f-face.webp?v=1', 'images/modeles/f-dos.webp?v=1', 'images/modeles/f-profil.webp?v=1', 'images/modeles/f-bras.webp?v=1', 'guide-training-thumbs.webp', 'insignes-hd.webp', 'acier-quatre.mp3', 'heritage.mp3', 'guide-training-express-v2.mp3', 'guide-repas-voix-v5.mp3', 'guide-chimie-v1.mp3', 'qa/guide-tracking-v5.mp3', 'startup/1125x2436.png?v=2', 'startup/1170x2532.png?v=2', 'startup/1179x2556.png?v=2', 'startup/1206x2622.png?v=2', 'startup/1242x2208.png?v=2', 'startup/1242x2688.png?v=2', 'startup/1284x2778.png?v=2', 'startup/1290x2796.png?v=2', 'startup/1320x2868.png?v=2', 'startup/640x1136.png?v=2', 'startup/750x1334.png?v=2', 'startup/828x1792.png?v=2'];
// Seules les ressources statiques déclarées sont éligibles au cache runtime.
var ORIGINE = new URL(self.registration.scope);
var STATIQUES = new Set(FICHIERS.concat(FACULTATIFS, ['images/accueil-premium-v3.webp?v=07b','images/accueil-cosmos-nebuleuse.webp?v=1','images/accueil-cosmos-etoiles.webp?v=1','images/accueil-aurore-amethyste.webp?v=1','images/accueil-aurore-etoiles.webp?v=1','icon.svg?v=2','icon-180.png?v=2','qa/client.html']).flatMap(function(f){
  var u = new URL(f, ORIGINE); return [u.pathname, u.pathname + u.search];
}));
function cachePublic(r) {
  return r && r.ok && !r.redirected && r.status !== 206 &&
    !/(?:^|,)\s*(?:private|no-store|no-cache)(?:\s*[=,]|\s*$)/i.test(r.headers.get('Cache-Control') || '') &&
    !(r.headers.get('Vary') || '').split(',').some(function(v){return /^(?:\*|cookie|authorization)$/i.test(v.trim());});
}
// Une version incohérente (HTML encore ancien sur un CDN) ne doit pas prendre le contrôle.
function estNotrePage(r) {
  return r.clone().text().then(function (h) {
    return h.indexOf('<meta name="neykra-build" content="' + BUILD + '">') !== -1;
  });
}
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(async function (c) {
    await c.addAll(FICHIERS.map(function (f) { return new Request(f, { cache: 'reload', credentials: 'omit', referrerPolicy: 'no-referrer' }); }));
    var pages = await Promise.all(['./', 'index.html'].map(function (f) { return c.match(f).then(estNotrePage); }));
    if (!pages.every(Boolean)) throw new Error('Enveloppe de version incomplète');
    if(!self.registration.active)await self.skipWaiting();
  }).catch(async function (err) {
    await caches.delete(V);
    throw err;
  }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== V && x.indexOf('neykra-') === 0; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if(e.data==='NK_IDLE_ACTIVATE'&&e.source){
    e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(all){
      const windows=all.filter(w=>w.url.startsWith(self.registration.scope));
      if(windows.length===1&&windows[0].id===e.source.id)return self.skipWaiting();
    }));
  }
  if (e.data === 'NK_BUILD' && e.ports[0]) e.ports[0].postMessage(BUILD);
});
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
      // Une ouverture/réouverture en ligne doit utiliser le réseau, pas l'ancien HTML.
      // Garder uniquement la page correspondant au worker actif comme repli hors ligne.
      if(e.request.mode==='navigate' && !u.search && (u.pathname===PORTEE||u.pathname===PORTEE+'index.html')){
        var navigation = fetch(e.request,{cache:'no-store'}).then(async function(r){
          if(!r.ok && m) return m;
          if(cachePublic(r) && await estNotrePage(r)) await c.put(e.request,r.clone()).catch(function(){});
          return r;
        });
        if(!m) return navigation;
        return Promise.race([navigation,new Promise(function(ok){setTimeout(function(){ok(m);},4000);})]).catch(function(){return m;});
      }
      var reseau = fetch(e.request).then(function (r) { if (cachePublic(r)) return c.put(e.request, r.clone()).catch(function(){}).then(function(){return r;}); return r; });
      if (!m) return reseau;
      return Promise.race([reseau, new Promise(function (ok) { setTimeout(function () { ok(m); }, 3000); })]).catch(function () { return m; });
    });
  }));
});
