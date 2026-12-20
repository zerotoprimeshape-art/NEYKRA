/* NEYKRA — guides par onglet : un petit guide pour chaque écran, ouvert la première fois puis à la demande (bouton ?).
   L'état (guides déjà vus, option « ne plus afficher à l'ouverture ») est conservé côté serveur, par client : action guide_etat.
   Le parcours d’essai conserve ses propres guides sur l’appareil. */
(function () {
  'use strict';
  if (window.NK_GUIDES) return;
  window.NK_GUIDES = true;

  var G = {
    aujourdhui: { i: '🏠', t: 'Ton accueil', p: [
      'Les pastilles À faire, En cours et Fait signalent tes tâches. Les raccourcis restent disponibles pendant la mise à jour.',
      'Touche une tâche pour ouvrir la section correspondante.',
      'Touche ta tuile Score pour ouvrir Mes récompenses : score général, accomplissements et progression Training sont visibles séparément.',
      'Les 30 grades Training vont du bronze au diamant, avec cinq A empilés puis une étoile par niveau. L’étoile Diamant exige 12 375 points, au moins 12 mois et les objectifs annuels de régularité, d’échauffement et de progression.',
      'Les défis lancés par ton coach apparaissent ici.'] },
    logbook: { i: '🏋️', t: 'Ton logbook', p: [
      'Choisis ta séance. La loupe à droite affiche tous ses exercices et permet d’en ouvrir un directement.',
      'Les boutons d’échauffement haut et bas ouvrent les vidéos disponibles. Coche ton échauffement lorsqu’il est réalisé.',
      'Sous la photo, ouvre la vidéo d’exécution si elle est disponible. Note tes repères dans « Réglages et consignes » ou dans « Tes remarques sur cet exercice ».',
      'Ouvre une série, saisis tes répétitions et ta charge, puis touche « Série terminée ». Le chrono se lance entre les séries si un repos est prévu. Le bouton ⏱ à droite permet aussi de choisir une durée.',
      'Tu peux envoyer une vidéo à ton coach depuis une série. Retrouve sa réponse dans Corrections et tes performances par exercice dans Évolution.',
      'Touche « Terminer ma séance » pour découvrir les accomplissements et les points. Les quatre principaux sont animés ; le détail permet de voir tous les insignes en grand et de glisser entre eux.',
      'Tu peux passer les animations, y compris les changements de grade, sans perdre les points. Rejoue-les dans Mes récompenses → Mes fins de séance.'] },
    evolution: { i: '📈', t: 'Ton évolution', p: [
      'Suis l’évolution de tes charges et de tes performances dans le temps.',
      'Compare tes séances pour voir où tu progresses.'] },
    medias: { i: '🎥', t: 'Tes corrections', p: [
      'Retrouve ici les vidéos de correction de ton coach.',
      'Regarde-les avant ta prochaine séance sur l’exercice concerné.'] },
    repas: { i: '🍽️', t: 'Tes repas', p: [
      'Le contour blanc signale aujourd’hui ; le fond bleu, le jour sélectionné. Choisis ton jour, puis touche « Ajouter un aliment ». Les récents sont affichés à l’ouverture. Tu peux aussi chercher par nom ou ouvrir tes Favoris.',
      'Tu peux aussi choisir une recette dans la liste pour gagner du temps.',
      'Tes apports et les moyennes de la semaine se calculent automatiquement.',
      'Quand tu as fini, coche « Valider mes repas ».'] },
    plan: { i: '🗓️', t: 'Ton plan', p: [
      'C’est le plan alimentaire préparé par ton coach pour toi. Le contour blanc signale aujourd’hui ; le fond bleu, le jour sélectionné.',
      'Il sert de repère : ajuste tes repas pour t’en approcher.',
      'Ton coach le modifie selon tes résultats et ton ressenti.'] },
    tracking: { i: '📊', t: 'Ton tracking', p: [
      'Choisis le jour avec les pastilles en haut, puis renseigne tes données : poids, sommeil, ressentis, pas…',
      'Après chaque indicateur essentiel ou note de ressenti renseigné, le champ suivant est mis en évidence sans zoom. Les données déjà saisies restent modifiables.',
      'Coche « J’ai fini mon tracking » quand tu as terminé. Tu peux décocher pour corriger.'] },
    roadmap: { i: '🧭', t: 'Ta roadmap', p: [
      'Ta roadmap résume ton parcours, par catégories de couleur.',
      'Touche une carte pour voir le détail.'] },
    photos: { i: '📸', t: 'Tes photos', p: [
      'Prends tes photos de suivi dans les mêmes conditions : même lieu, même lumière, mêmes poses.',
      'Elles servent à mesurer ta transformation, avec ton poids et tes mensurations.'] },
    bilan: { i: '📝', t: 'Ton bilan', p: [
      'Chaque samedi, remplis ton bilan de la semaine.',
      'Réponds honnêtement : un écart noté vaut mieux qu’un écart caché.',
      'Ton coach prépare ensuite ta semaine suivante.'] },
    messages: { i: '💬', t: 'Tes messages', p: [
      'Retrouve ici les messages du jour et les rappels, par exemple pour ton bilan.',
      'Pour écrire à ton coach, utilise WhatsApp.'] },
    communaute: { i: '👥', t: 'Ma communauté', p: [
      'Choisis un pseudo : il remplace ton nom pour les autres membres.',
      'Ton score et ton rang peuvent y être affichés.',
      'Tu peux ajouter une présentation et un album de 3 photos.',
      'Tu décides de ce que tu partages.'] },
    organisation: { i: '📋', t: 'Ton organisation', p: [
      'Deux espaces : Organisation (tâches, notes, Ma liste d’achat) et Compétition (préparation, à emporter, inscriptions, dépenses, échéances, notes).',
      'Choisis une rubrique, ajoute un élément avec le bouton prévu, puis coche-le quand c’est fait.',
      'Touche Actualiser pour recharger.'] },
    physio: { i: '🩺', t: 'Ta physio', p: [
      'Renseigne tes mesures du jour, puis coche « J’ai fini ma physio ».',
      'Ce suivi est déclaratif : il garde une trace de ce que tu notes.',
      'Une valeur qui t’inquiète : parles-en à un professionnel de santé.'] }
  };

  var etat = null;          /* { off: bool, vus: {cle:true} } — chargé depuis le serveur */
  var chargement = false, essais = 0, cleActive = '', ouvert = false, timer = 0, tSave = 0;
  var btn = null, feuille = null;

  var css = document.createElement('style');
  css.textContent =
    '#nk-gb{position:fixed;z-index:9990;width:38px;height:38px;border-radius:50%;border:1px solid #2a2f35;background:rgba(11,12,13,.88);color:#8fbdff;font:800 17px Manrope,system-ui,sans-serif;display:none;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}' +
    '#nk-gb.on{display:flex}' +
    '#nk-gf{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100001;display:none;background:rgba(0,0,0,.62)}' +
    '#nk-gf.on{display:block}' +
    '#nk-gf .gf-c{position:absolute;left:0;right:0;bottom:0;max-height:82vh;overflow:auto;background:#15171a;border-top:1px solid #2a2d33;border-radius:18px 18px 0 0;padding:20px 20px calc(env(safe-area-inset-bottom) + 18px);font-family:Manrope,system-ui,sans-serif;color:#fff;transform:translateY(100%);transition:transform .25s cubic-bezier(.2,.8,.2,1)}' +
    '#nk-gf.on .gf-c{transform:none}' +
    '#nk-gf h2{margin:0 0 12px;font-size:20px;font-weight:800}' +
    '#nk-gf ul{margin:0 0 14px;padding:0;list-style:none}' +
    '#nk-gf li{position:relative;padding:8px 0 8px 22px;font-size:15px;line-height:1.45;color:#d8dbe0;border-bottom:1px solid #20242a}' +
    '#nk-gf li:last-child{border-bottom:0}' +
    '#nk-gf li::before{content:"";position:absolute;left:2px;top:15px;width:8px;height:8px;border-radius:50%;background:#0770F9}' +
    '#nk-gf label{display:flex;gap:10px;align-items:center;min-height:44px;font-size:14px;color:#9aa0a6}' +
    '#nk-gf label input{width:22px;height:22px;accent-color:#0770F9;flex:none}' +
    '#nk-gf button.gf-ok{width:100%;min-height:50px;border:0;border-radius:14px;background:#0770F9;color:#fff;font:800 16px Manrope,system-ui,sans-serif;margin-top:6px}';
  document.head.appendChild(css);

  function api(corps) { return window.nkApi ? window.nkApi(corps) : Promise.reject({ err: 'API' }); }

  function cleCourante() {
    var b = document.querySelector('#tabs button.on');
    return b && b.dataset ? String(b.dataset.t || '') : '';
  }

  function etatActuel() { return window.NK_AVENTURE?.guides() || etat; }

  function sauver(choix) {
    if (choix !== etat) {
      if (choix === window.NK_AVENTURE?.guides()) window.NK_AVENTURE.sauver();
      return;
    }
    clearTimeout(tSave);
    tSave = setTimeout(function () {
      if (!etat) return;
      api({ a: 'guide_etat', op: 'sauver', etat: { off: etat.off === true, vus: etat.vus || {} } }).catch(function () {});
    }, 500);
  }

  function charger() {
    if (etat || chargement || !window.nkApi) return;
    chargement = true;
    api({ a: 'guide_etat', op: 'lire' }).then(function (j) {
      chargement = false;
      var e = j && j.etat;
      etat = { off: !!(e && e.off === true), vus: (e && e.vus && typeof e.vus === 'object') ? e.vus : {} };
      majBouton(); autoOuvrir();
    }).catch(function () {
      chargement = false;
      if (++essais < 4) setTimeout(charger, 4000 * essais);
    });
  }

  function placerBouton() {
    if (!btn) return;
    var s = document.getElementById('nk-snd'), r = s ? s.getBoundingClientRect() : null;
    if (r && r.width) { btn.style.right = Math.max(8, innerWidth - r.right) + 'px'; btn.style.bottom = Math.max(8, innerHeight - r.top + 8) + 'px'; btn.style.left = 'auto'; btn.style.top = 'auto'; }
    else { btn.style.right = '12px'; btn.style.bottom = '150px'; }
  }

  function majBouton() {
    if (!btn) {
      btn = document.createElement('button'); btn.id = 'nk-gb'; btn.type = 'button'; btn.textContent = '?'; btn.setAttribute('aria-label', 'Guide de cet écran');
      btn.addEventListener('click', function () { ouvrir(cleActive, false); });
      document.body.appendChild(btn);
    }
    var occupe = !!(document.getElementById('nk-splash') || document.getElementById('nk-tuto') || document.getElementById('nk-easter'));
    btn.classList.toggle('on', !!G[cleActive] && !occupe && !ouvert);
    placerBouton();
  }

  function ouvrir(cle, auto) {
    var g = G[cle]; if (!g || ouvert) return;
    ouvert = true;
    if (!feuille) {
      feuille = document.createElement('div'); feuille.id = 'nk-gf';
      feuille.addEventListener('click', function (e) { if (e.target === feuille) fermer(); });
      document.body.appendChild(feuille);
    }
    var choix = etatActuel();
    if (!choix) choix = etat = { off:false, vus:{} };
    var off = choix.off;
    feuille.innerHTML = '<div class="gf-c" role="dialog" aria-modal="true"><h2></h2><ul></ul>' +
      '<label><input type="checkbox" class="gf-off"> Ne plus afficher les guides à l’ouverture des écrans</label>' +
      '<button type="button" class="gf-ok">Compris</button></div>';
    feuille.querySelector('h2').textContent = g.i + ' ' + g.t;
    var ul = feuille.querySelector('ul');
    g.p.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
    var ck = feuille.querySelector('.gf-off'); ck.checked = off;
    ck.addEventListener('change', function () { choix.off = ck.checked; sauver(choix); });
    feuille.querySelector('.gf-ok').addEventListener('click', fermer);
    feuille.classList.add('on');
    if (btn) btn.classList.remove('on');
    if (choix.vus[cle] !== true) { choix.vus[cle] = true; sauver(choix); }
    try { if (window.NK_SON && window.NK_SON.jouer) window.NK_SON.jouer('ouvreSel', true); } catch (e) {}
  }

  function fermer() {
    if (!ouvert) return;
    ouvert = false;
    if (feuille) feuille.classList.remove('on');
    majBouton();
  }

  function autoOuvrir() {
    clearTimeout(timer);
    var choix = etatActuel();
    if (!choix || choix.off || ouvert) return;
    var cle = cleActive;
    if (!G[cle] || choix.vus[cle] === true) return;
    timer = setTimeout(function () {
      var courant = etatActuel();
      if (cle !== cleCourante() || ouvert || !courant || courant.off || courant.vus[cle] === true) return;
      if (document.getElementById('nk-splash') || document.getElementById('nk-tuto') || document.getElementById('nk-easter')) { autoOuvrir(); return; }
      ouvrir(cle, true);
    }, 900);
  }

  function changement() {
    var c = cleCourante();
    if (c === cleActive) { majBouton(); return; }
    cleActive = c; fermerSansSon(); majBouton(); autoOuvrir();
  }
  function fermerSansSon() { if (ouvert) { ouvert = false; if (feuille) feuille.classList.remove('on'); } }

  function init() {
    var nav = document.getElementById('tabs');
    if (!nav) { setTimeout(init, 500); return; }
    new MutationObserver(changement).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
    nav.addEventListener('click', function () { setTimeout(changement, 50); });
    window.addEventListener('resize', placerBouton);
    window.addEventListener('nk-aventure', function () { fermerSansSon(); majBouton(); autoOuvrir(); });
    cleActive = cleCourante();
    majBouton(); charger();
    setInterval(function () { if (!etat) charger(); majBouton(); if (etatActuel()) autoOuvrir(); }, 2500);
  }
  window.nkGuideOuvrir = function () { ouvrir(cleCourante(), false); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
