(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LS = {
    g: function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    s: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  /* ---------- Jeton (lien personnel …/#k=xxxx) ---------- */
  // Le jeton est lu dans l'adresse (?k= ou #k=), mémorisé sur le téléphone et conservé dans l'adresse
  // (sur iPhone, l'icône d'écran d'accueil ne partage pas toujours la mémoire de Safari).
  var m = /[?#&]k=([A-Za-z0-9]{32,})/.exec(location.search + location.hash);
  if (m) { LS.s('nk_token', m[1]); try { history.replaceState(null, '', location.pathname + '#k=' + m[1]); } catch (e) {} }
  var TOKEN = LS.g('nk_token', '');

  var S = { vid: -1, tab: 'logbook', etat: null, data: null, s: null, e: 0, histo: null, cache: null,
    scope: '', reprise: null, verifie: false, revision: 0, attente: new Map() };

  async function ouvrirStockage() {
    var hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(TOKEN));
    S.scope = 'nk_log14:' + Array.from(new Uint8Array(hash), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    S.cache = LS.g(S.scope + ':cache', null);
    S.reprise = LS.g(S.scope + ':reprise', null);
    CORR.liste = LS.g(S.scope + ':corr', null);
    lireAttente();
    charger(false);
  }

  /* ---------- Réseau ---------- */
  function api(body, signal) {
    if (!window.NEKRA_API) return Promise.reject({ err: 'CONFIG' });
    body.k = TOKEN;
    return fetch(window.NEKRA_API, { method: 'POST', body: JSON.stringify(body), signal: signal, cache: body.a === 'ma_communaute' ? 'no-store' : 'default', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw j; return j; });
  }
  function setSync(t, ko) { var el = $('#sync'); el.textContent = t; el.className = 'sync' + (ko ? ' ko' : ''); }
  function toast(t) { var el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }

  /* ---------- Saisies locales par compte, semaine et cellule ---------- */
  function cleCellule(p) { return [p.sem, p.s, p.e, p.n, p.c].join(':'); }
  function cleLocale(k) { return S.scope + ':p:' + k; }
  function lireAttente() {
    var prefixe = cleLocale('');
    try {
      var nouveaux = new Map();
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (!k || !k.startsWith(prefixe)) continue;
        var p = LS.g(k, null);
        if (p) nouveaux.set(k.slice(prefixe.length), p);
      }
      S.attente.forEach(function (p, k) { if (p.memoire) nouveaux.set(k, p); });
      S.attente = nouveaux;
    } catch (e) {}
  }
  function sauverPosition(ex, n) {
    var sem = S.data && S.data.semaine;
    if (!sem || !ex) return;
    if (n == null) n = S.reprise && S.reprise.sem === sem && S.reprise.s === S.s && S.reprise.e === ex.e ? S.reprise.n : 0;
    S.reprise = { sem: sem, s: S.s, e: ex.e, nom: ex.nom, n: n };
    LS.s(S.scope + ':reprise', S.reprise);
  }
  function retrouverExercice(bloc, cible) {
    return bloc && bloc.exos.find(function (ex) { return ex.e === cible.e && ex.nom === cible.nom; });
  }
  function appliquerAttente(c) {
    S.attente.forEach(function (p) {
      if (p.sem !== c.semaine) return;
      var ex = retrouverExercice(c.donnees[p.s], p);
      if (!ex) return;
      if (p.c === 'rem') { ex.remarque = String(p.v); return; }
      var serie = ex.series[p.n];
      if (serie) serie[p.c] = p.v === '' ? null : p.v;
    });
  }
  function saisiesHorsSemaine() {
    if (!S.etat) return [];
    return Array.from(S.attente.values()).filter(function (p) {
      return p.sem !== S.etat.semaine || !retrouverExercice(S.cache.donnees[p.s], p);
    });
  }
  function brouillonsHtml() {
    var anciens = saisiesHorsSemaine();
    if (!anciens.length) return '';
    return '<details class="card"><summary>Saisies conservées sur cet appareil (' + anciens.length + ')</summary><p class="lib">Semaine ou exercice modifié. Ces valeurs sont disponibles ici.</p>' +
      anciens.map(function (p) {
        return '<div class="lib">' + esc(p.sem) + ' · ' + esc(p.nom) + ' · ' + (p.c === 'rem' ? 'Remarque' :
          'Série ' + (p.n + 1) + ' · ' + (p.c === 'kg' ? 'Charge' : 'Répétitions')) + ' · ' + esc(p.v === '' ? 'Valeur effacée' : p.v) + '</div>';
      }).join('') + '</details>';
  }
  function etatsSeries() {
    if (!S.data || S.tab !== 'logbook') return;
    var ex = S.data.exos[S.e];
    if (!ex) return;
    $('#vue').querySelectorAll('[data-lb-statut]').forEach(function (el) {
      var n = +el.dataset.lbStatut, serie = ex.series[n];
      if (!serie) return;
      var a = ['reps', 'kg'].map(function (c) { return S.attente.get(cleCellule({ sem: S.data.semaine, s: S.s, e: ex.e, n: n, c: c })); }).filter(Boolean);
      var etat = a.some(function (p) { return p.echec; }) ? 'echec' : a.length ? 'attente' :
        (serie.reps != null || serie.kg != null) ? 'ok' : '';
      el.querySelector('span').textContent = { echec: 'Échec de synchronisation', attente: 'En attente de synchronisation', ok: 'Série synchronisée', '': '' }[etat];
      el.dataset.etat = etat;
      el.querySelector('button').hidden = etat !== 'echec';
    });
  }
  function afficherSynchronisation() {
    var nb = S.attente.size;
    if (nb) setSync(nb + (nb === 1 ? ' saisie en attente' : ' saisies en attente'), Array.from(S.attente.values()).some(function (p) { return p.echec; }));
    else if (S.verifie) setSync('À jour ✓');
    etatsSeries();
  }
  function enPause() { return !(S.etat && S.etat.semaine); }
  var delaiEnvoi, enCours = false;
  function sauver(cells, immediat) {
    if (enPause()) return;
    S.revision++;
    var ex = S.data.exos[S.e];
    cells.forEach(function (x) {
      var p = Object.assign({ sem: S.data.semaine, s: S.s, nom: ex.nom,
        revision: crypto.randomUUID ? crypto.randomUUID() : String(Math.random()), echec: false }, x);
      var k = cleCellule(p);
      if (!LS.s(cleLocale(k), p)) {
        p.memoire = true;
        toast('Stockage local indisponible. Garde l’application ouverte jusqu’à la synchronisation.');
      }
      S.attente.set(k, p);
    });
    afficherSynchronisation();
    clearTimeout(delaiEnvoi);
    if (immediat) vider();
    else delaiEnvoi = setTimeout(vider, 650);
  }
  async function vider() {
    if (enCours || !S.verifie || !navigator.onLine || enPause()) return;
    enCours = true;
    async function synchroniser() {
      lireAttente();
      var a = Array.from(S.attente.values()).filter(function (p) {
        return S.cache && p.sem === S.etat.semaine && retrouverExercice(S.cache.donnees[p.s], p);
      });
      if (!a.length) return;
      appliquerAttente(S.cache);
      var premier = a[0], groupe = a.filter(function (p) { return p.s === premier.s; });
      var relancer = false, ctl = new AbortController();
      var timeout = setTimeout(function () { ctl.abort(); }, 18000);
      try {
        var j = await api({ a: 'ecrire', sem: premier.sem, s: premier.s, cells: groupe.map(function (p) {
          return { e: p.e, n: p.n, c: p.c, v: p.v };
        }) }, ctl.signal);
        if (j.ecrit !== groupe.length) throw { err: 'ECRITURE' };
        relancer = true;
      } catch (e) {
        if (e && (e.err === 'SEMAINE' || e.err === 'PAUSE')) { S.verifie = false; charger(false); }
      } finally { clearTimeout(timeout); }
      lireAttente();
      S.revision++;
      groupe.forEach(function (p) {
        var k = cleCellule(p), courante = S.attente.get(k);
        if (!courante || courante.revision !== p.revision) return;
        if (relancer) {
          try { localStorage.removeItem(cleLocale(k)); } catch (e) {}
          S.attente.delete(k);
        } else {
          courante.echec = true;
          if (LS.s(cleLocale(k), courante)) delete courante.memoire;
        }
      });
      if (relancer && S.cache && S.cache.semaine === premier.sem) LS.s(S.scope + ':cache', S.cache);
      return relancer && S.attente.size > 0;
    }
    var relancer = false;
    try {
      relancer = await (navigator.locks ? navigator.locks.request(S.scope + ':envoi', synchroniser) : synchroniser());
    } finally { enCours = false; afficherSynchronisation(); }
    if (relancer) vider();
  }
  window.addEventListener('online', function () { if (S.scope) charger(false); });
  window.addEventListener('storage', function (e) {
    if (!S.scope || !e.key || !e.key.startsWith(cleLocale(''))) return;
    lireAttente(); afficherSynchronisation();
  });

  /* ---------- Chargement ---------- */
  function montrerCache() {
    var c = S.cache;
    appliquerAttente(c);
    S.etat = { semaine: c.semaine, seances: c.seances };
    if (S.s != null && !c.donnees[S.s]) { S.s = null; S.e = 0; }
    S.data = S.s != null ? c.donnees[S.s] : null;
    $('#sem').textContent = c.semaine || '—';
    rendre();
  }
  var lecture = false;
  function charger(reset) {
    if (!TOKEN) {
      $('#vue').innerHTML = '<h1>Bienvenue</h1><div class="card"><p class="notes">Ouvre ton lien personnel NEYKRA, ou colle ici ton code personnel :</p>' +
        '<label class="f"><input id="code" type="text" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Code personnel"></label>' +
        '<button class="p" id="codeok" style="width:100%;margin-top:10px">Valider</button></div>';
      $('#codeok').onclick = function () {
        var c = $('#code').value.replace(/[^A-Za-z0-9]/g, '');
        if (c.length < 32) { toast('Code incomplet.'); return; }
        LS.s('nk_token', c); TOKEN = c; ouvrirStockage().catch(function () { setSync('Stockage indisponible', true); });
      };
      return;
    }
    if (!S.scope || lecture) return;
    if (S.cache && !S.etat && !reset) montrerCache();
    if (!S.etat) setSync('Mise à jour…');
    lecture = true;
    var avant = S.cache ? JSON.stringify(S.cache) : '', revision = S.revision;
    api({ a: 'tout' }).then(function (j) {
      S.verifie = true;
      if (j.semaine === (S.etat && S.etat.semaine) && revision !== S.revision) { vider(); return; }
      var c = { semaine: j.semaine, seances: j.seances, donnees: j.donnees };
      lireAttente();
      appliquerAttente(c);
      if ((S.etat && S.etat.semaine !== c.semaine) || (S.s != null && !c.donnees[S.s])) { S.s = null; S.e = 0; }
      S.cache = c; LS.s(S.scope + ':cache', c);
      S.etat = { semaine: c.semaine, seances: c.seances };
      S.data = S.s != null ? c.donnees[S.s] : null;
      $('#sem').textContent = c.semaine || '—';
      afficherSynchronisation();
      vider();
      chargerHisto().then(majHisto).catch(function () {});
      signalerBilan();
      var ae = document.activeElement;
      var saisie = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
      if (!avant || (JSON.stringify(c) !== avant && !saisie) || !S.data && S.tab === 'logbook') rendre();
    }).catch(function (e) {
      S.verifie = false;
      setSync(e && e.err === 'ACCES' ? 'Lien invalide' : 'Hors ligne', true);
      if (e && e.err === 'ACCES') $('#vue').innerHTML = '<div class="vide">Ce lien n’est plus valide. Demande un nouveau lien à ton coach.</div>';
      else if (!S.etat) $('#vue').innerHTML = '<div class="vide">Séance indisponible hors ligne sur cet appareil.</div>';
    }).finally(function () { lecture = false; });
  }
  function choisirSeance(i) {
    S.s = i; S.data = S.cache.donnees[i]; S.e = 0; sauverPosition(S.data.exos[0]); S.vid = -1; S.tab = 'logbook'; rendre();
  }

  /* ---------- Rendu ---------- */
  function rendre() {
    var v = $('#vue'); v.setAttribute('data-tab', S.tab);
    document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === S.tab); });
    var ongletOn = document.querySelector('#tabs button.on'); if (ongletOn && ongletOn.scrollIntoView) { try { ongletOn.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
    if (!S.etat) { if (TOKEN) v.innerHTML = '<div class="vide">Chargement…</div>'; return; }
    if (S.tab === 'communaute') return window.NK_COMMUNAUTE.ouvrir(v, api, esc);
    if (S.tab === 'organisation') return window.NK_ORGANISATION.ouvrir(v, api, esc);
    if (S.tab === 'bilan') return rendreBilan(v);
    if (S.tab === 'medias') return window.rendreMedias ? window.rendreMedias(v, api, esc) : rendreAcademie(v);
    if (S.tab === 'plan') return window.rendrePlan ? window.rendrePlan(v, api, esc) : null;
    if (S.tab === 'repas') return window.rendreRepas ? window.rendreRepas(v, api, esc) : null;
    if (S.tab === 'tracking') return window.rendreTracking ? window.rendreTracking(v, api, esc) : null;
    if (S.tab === 'messages') return window.rendreMessagerie ? window.rendreMessagerie(v, api, esc, { naviguer: ouvrirOnglet, videoBilan: ytId(window.NK_VIDEO_BILAN || '') }) : null;
    if (S.tab === 'roadmap') return window.rendreRoadmap ? window.rendreRoadmap(v, api, esc) : null;
    if (S.tab === 'evolution') return window.rendreEvolution ? window.rendreEvolution(v, api, esc, S.scope, S.s) : null;
    if (S.tab === 'photos') return window.rendrePhotos ? window.rendrePhotos(v, api, esc) : null;
    if (S.s == null || !S.data) return rendreChoix(v);
    if (S.tab === 'seance') return rendreSeance(v);
    rendreExo(v);
  }

  function rendreChoix(v) {
    var h = (enPause() ? '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>' : '') + '<h1>Choisis ta séance</h1>' + (enPause() ? '' : '<h2>Semaine ' + esc(S.etat.semaine) + '</h2>') + '<div class="seances">';
    var re = S.reprise, bloc = re && S.cache.donnees[re.s], ex = re && re.sem === S.etat.semaine && retrouverExercice(bloc, re);
    if (ex) h += '<button id="lb-reprendre" class="p">Reprendre ma séance<small>' + esc(bloc.titre || 'Séance ' + (re.s + 1)) + ' · ' + esc(ex.nom) + ' · Série ' + (re.n + 1) + '</small></button>';
    S.etat.seances.forEach(function (x) { h += '<button data-s="' + x.i + '">' + esc(x.titre || 'Séance ' + (x.i + 1)) + '<small>' + x.nbExo + ' exercices</small></button>'; });
    v.innerHTML = h + '</div>' + brouillonsHtml();
    var reprendre = $('#lb-reprendre');
    if (reprendre) reprendre.onclick = function () {
      S.s = re.s; S.data = bloc; S.e = bloc.exos.indexOf(ex); S.tab = 'logbook';
      rendre();
      var serie = v.querySelector('[data-lb-statut="' + Math.min(re.n, ex.series.length - 1) + '"]');
      if (serie) serie.closest('.card').scrollIntoView({ block: 'center' });
    };
    v.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { choisirSeance(+b.dataset.s); }; });
  }

  function fait(x) { return x.reps != null; }

  function ytId(u) {
    var r = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/.exec(u || '');
    return r ? r[1] : '';
  }
  // Une entrée par vidéo : titre, video (lien YouTube), et consigne facultative.
  var videosAcademie = [];

  function rendreAcademie(v) {
    var videos = videosAcademie.filter(function (video) { return ytId(video.video); });
    v.innerHTML = '<h1>Académie NEYKRA</h1>' + (videos.length ? videos.map(function (video, i) {
      return '<details class="card" data-academie="' + i + '"><summary>' + esc(video.titre) +
        '</summary>' + (video.consigne ? '<p class="notes">' + esc(video.consigne) + '</p>' : '') +
        '<div data-lecteur></div></details>';
    }).join('') : '<p class="notes">Les premières vidéos seront bientôt disponibles.</p>');
    v.querySelectorAll('[data-academie]').forEach(function (fiche) {
      fiche.addEventListener('toggle', function () {
        var video = videos[Number(fiche.dataset.academie)];
        fiche.querySelector('[data-lecteur]').innerHTML = fiche.open ? videoHtml(video.video, ytId(video.video)) : '';
      });
    });
  }

  function videoHtml(url, id) {
    var h = '';
    if (id) h += '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?rel=0&playsinline=1" title="Vidéo d’exécution" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000"></iframe>';
    h += '<p><a href="' + esc(url) + '" target="_blank" rel="noopener" style="color:var(--acc)">Ouvrir la vidéo dans YouTube</a></p>';
    return h;
  }

  // Une routine par entrée : titre, video (lien YouTube) et consigne facultative. Les liens se règlent dans echauffement.js.
  var echauffements = window.NEYKRA_ECHAUFFEMENTS || [
    { titre: 'Haut du corps', video: '', consigne: '' },
    { titre: 'Bas du corps', video: '', consigne: '' },
    { titre: 'Montée en gamme', video: '', consigne: '' }
  ];

  function echauffementHtml() {
    return '<label class="log-choix"><span>Échauffement</span><select id="log-echauffement"><option value="">Choisir un échauffement…</option>' +
      echauffements.map(function (routine, i) { return '<option value="' + i + '">' + esc(routine.titre) + '</option>'; }).join('') +
      '</select></label><div id="echauffement-video"></div>';
  }

  function connecterEchauffement(v) {
    var choix = v.querySelector('#log-echauffement'), zone = v.querySelector('#echauffement-video');
    choix.onchange = function () {
      var routine = choix.value === '' ? null : echauffements[+choix.value];
      if (!routine) { zone.innerHTML = ''; return; }
      var id = ytId(routine.video);
      zone.innerHTML = (routine.consigne ? '<p class="notes">' + esc(routine.consigne) + '</p>' : '') +
        (id ? videoHtml(routine.video, id) : '<p class="notes">Vidéo à venir.</p>');
    };
  }

  function progressionSeance(seance) {
    var series = seance.exos.flatMap(function (exercice) { return exercice.series; });
    return series.length ? Math.round(series.filter(fait).length / series.length * 100) : 0;
  }

  var illustrationsExercice = new Map();

  function afficherIllustrationExercice(v, ex) {
    var image = v.querySelector('#illustration-exercice');
    var cle = [S.data.semaine, S.s, ex.e, ex.nom].join('|');
    var chargement = illustrationsExercice.get(cle);
    if (!chargement) {
      chargement = api({ a: 'illustration_exercice', s: S.s, e: ex.e }).catch(function () {
        illustrationsExercice.delete(cle);
        return null;
      });
      if (illustrationsExercice.size >= 8) illustrationsExercice.delete(illustrationsExercice.keys().next().value);
      illustrationsExercice.set(cle, chargement);
    }
    chargement.then(function (reponse) {
      if (!image.isConnected || !reponse ||
          !/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(reponse.image)) return;
      image.onload = function () { image.hidden = false; };
      image.src = reponse.image;
    });
  }

  /* Corrections du coach pour l'exercice affiché : vidéos envoyées depuis le logbook, rapprochées par nom d'exercice (donc visibles aussi la semaine suivante). */
  var CORR = { t: 0, liste: null, charge: null };
  function normNom(x) { return String(x || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function jourCourt(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
  function afficherCorrection(v, ex) {
    var zone = v.querySelector('#corr-ex');
    if (!zone || !window.NK_CORR) return;
    function dessiner() {
      if (!zone.isConnected) return;
      var l = (CORR.liste || []).filter(function (x) { return x.corr && x.exo && normNom(x.exo) === normNom(ex.nom); });
      if (!l.length) { zone.innerHTML = ''; return; }
      var neuf = l.some(function (x) { return !x.vue; });
      var h = '<details' + (zone.dataset.ouvert === '1' ? ' open' : '') + '><summary>🎥 Correction du coach' + (neuf ? ' <span class="corr-new">nouveau</span>' : '') + '</summary>';
      l.forEach(function (x) {
        h += '<div class="card"><div class="lib">' + (x.serie ? 'Série ' + x.serie + ' · ' : '') + esc(jourCourt(x.date)) + '</div>' + window.NK_CORR.blocHtml(x, esc) +
          '<button class="' + (x.vue ? 's' : 'p') + '" style="width:100%;margin-top:8px" data-lire="' + esc(x.corr) + '" data-src="' + esc(x.id) + '">' + (x.vue ? '✓ ' : '') + 'Voir la vidéo de correction</button></div>';
      });
      zone.innerHTML = h + '</details>';
      var d = zone.querySelector('details');
      d.addEventListener('toggle', function () { zone.dataset.ouvert = d.open ? '1' : '0'; });
      zone.querySelectorAll('[data-lire]').forEach(function (b) { b.onclick = function () { window.NK_CORR.lire(b.dataset.lire, b.dataset.src, esc, api); }; });
    }
    dessiner();
    if (CORR.charge) { CORR.charge.then(dessiner); return; }
    if (Date.now() - CORR.t < 45000) return;
    CORR.charge = window.NK_CORR.liste(api).then(function (l) {
      CORR.liste = l; CORR.t = Date.now(); CORR.charge = null;
      LS.s(S.scope + ':corr', l.filter(function (x) { return x.corr; }));
      dessiner();
    }).catch(function () { CORR.charge = null; });
  }

  function rendreExo(v) {
    var D = S.data, ex = D.exos[S.e]; if (!ex) { S.e = 0; ex = D.exos[0]; }
    if (!ex) return rendreChoix(v);
    var h = '<div class="row"><label class="log-choix grow"><span>Séance</span><select id="log-seance">' +
      S.etat.seances.map(function (seance) {
        return '<option value="' + seance.i + '"' + (+seance.i === S.s ? ' selected' : '') + '>' +
          esc(seance.titre || 'Séance ' + (+seance.i + 1)) + '</option>';
      }).join('') + '</select></label></div>';
    h += echauffementHtml();
    h += '<label class="log-choix"><span>Exercice prévu</span><select id="log-exercice">' +
      D.exos.map(function (item, i) {
        return '<option value="' + i + '"' + (i === S.e ? ' selected' : '') + '>' +
          (i + 1) + '. ' + esc(item.nom) + '</option>';
      }).join('') + '</select></label>';
    h += '<div class="prog" aria-label="Progression des séries"><i style="width:' + progressionSeance(D) + '%"></i></div>';
    if (enPause()) h += '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>';
    h += '<h1>' + esc(ex.nom) + '</h1>';
    h += '<img hidden id="illustration-exercice" alt="Illustration de ' + esc(ex.nom) + '" style="width:100%;max-height:240px;object-fit:contain;border-radius:12px;margin:0 0 12px">';
    h += '<div class="tags">' + (ex.muscle ? '<span class="tag">' + esc(ex.muscle) + '</span>' : '') + (ex.variante ? '<span class="tag">' + esc(ex.variante) + '</span>' : '') + '</div>';
    var yid = ytId(ex.video);
    if (ex.video) {
      h += '<details id="vid"' + (S.vid === ex.e ? ' open' : '') + '><summary>▶ Vidéo d’exécution</summary><div id="vid-b">' +
        (S.vid === ex.e ? videoHtml(ex.video, yid) : '') + '</div></details>';
    }
    if (ex.notes) h += '<details><summary>Réglages et consignes</summary><div class="notes">' + esc(ex.notes) + '</div></details>';
    h += '<div id="corr-ex"></div>';
    if (ex.historique) h += '<div class="lib">Semaine précédente : ' + esc(ex.historique) + '</div>';
    h += '<div class="card" style="padding:10px 12px"><div class="lib" style="margin-bottom:6px">Chrono de repos</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px">' +
      [[30, '30 s'], [60, '1 min'], [90, '1 min 30'], [150, '2 min 30'], [180, '3 min'], [300, '5 min']].map(function (c) { return '<button class="s" style="min-height:44px" data-cr="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div></div>';
    ex.series.forEach(function (x, n) {
      h += '<div class="card"><div class="serie' + (fait(x) ? ' ok' : '') + '"><div class="n">' + x.n + '</div>' +
        '<label class="f"><span>Reps</span><input inputmode="numeric" type="number" min="0" max="200" data-n="' + n + '" data-c="reps" value="' + (x.reps == null ? '' : x.reps) + '"></label>' +
        '<label class="f"><span>Poids (kg)</span><input inputmode="decimal" type="number" step="any" min="0" max="1000" data-n="' + n + '" data-c="kg" value="' + (x.kg == null ? '' : x.kg) + '"></label>' +
        '<div class="info">Objectif <b>' + esc(x.cible || '—') + '</b> · ' + esc(x.rir || '') + ' · repos ' + esc(x.repos || '—') + (x.indic ? '<br>' + esc(x.indic) : '') + '<div class="lib" data-hs="' + n + '"></div></div></div>' +
        '<div class="lb-statut" data-lb-statut="' + n + '"><span role="status"></span><button class="s" data-lb-reessayer hidden>Réessayer</button></div>' +
        '<button class="p" style="width:100%" data-ok="' + n + '">' + (fait(x) ? 'Série enregistrée · relancer le repos' : 'Série terminée') + '</button><button class="s" style="width:100%;margin-top:8px" data-film="' + n + '">Envoyer une vidéo à mon coach</button></div>';
    });
    h += '<details id="hx"><summary>Historique de cet exercice</summary><div id="hx-b" style="padding:4px 0"></div></details>';
    h += '<label class="f"><textarea id="rem" maxlength="1000" placeholder="Tes remarques sur cet exercice">' + esc(ex.remarque) + '</textarea></label>';
    h += '<div class="nav"><button class="s" id="prec"' + (S.e === 0 ? ' disabled' : '') + '>← Précédent</button><button class="p" id="suiv">' + (S.e >= D.exos.length - 1 ? 'Terminer' : 'Suivant →') + '</button></div>';
    v.innerHTML = h + brouillonsHtml();
    etatsSeries();
    v.querySelectorAll('[data-lb-reessayer]').forEach(function (b) { b.onclick = function () {
      if (navigator.onLine && S.verifie) vider(); else charger(false);
    }; });

    remplirHisto(v, ex);
    connecterEchauffement(v);
    v.querySelectorAll('[data-cr]').forEach(function (b) { b.onclick = function () { chrono(b.dataset.cr + 's'); }; });
    afficherIllustrationExercice(v, ex);
    afficherCorrection(v, ex);
    $('#log-seance').onchange = function () { choisirSeance(+this.value); scrollTo(0, 0); };
    $('#log-exercice').onchange = function () {
      S.e = +this.value; sauverPosition(D.exos[S.e]); S.vid = -1; rendre(); scrollTo(0, 0);
    };
    var vd = $('#vid');
    if (vd) vd.addEventListener('toggle', function () {
      S.vid = vd.open ? ex.e : -1;
      if (vd.open && !$('#vid-b').firstChild) $('#vid-b').innerHTML = videoHtml(ex.video, yid);
    });
    if (enPause()) v.querySelectorAll('input,textarea,[data-ok]').forEach(function (x) { x.disabled = true; });
    v.querySelectorAll('input[data-n]').forEach(function (inp) {
      inp.oninput = function () {
        if (inp.validity.badInput || inp.validity.rangeUnderflow || inp.validity.rangeOverflow) return;
        var n = +inp.dataset.n, c = inp.dataset.c, val = inp.value === '' ? '' : inp.valueAsNumber;
        if (val !== '' && !Number.isFinite(val)) return;
        sauverPosition(ex, n);
        ex.series[n][c] = val === '' ? null : val;
        sauver([{ e: ex.e, n: n, c: c, v: val }]);
      };
    });
    v.querySelectorAll('[data-ok]').forEach(function (b) {
      b.onclick = function () {
        var n = +b.dataset.ok, x = ex.series[n];
        var r = v.querySelector('[data-n="' + n + '"][data-c="reps"]').value, k = v.querySelector('[data-n="' + n + '"][data-c="kg"]').value;
        if (r === '') { toast('Renseigne les répétitions.'); return; }
        if (+r < 0 || +r > 200 || +k < 0 || +k > 1000) { toast('Vérifie les répétitions et la charge.'); return; }
        sauverPosition(ex, n);
        x.reps = parseFloat(r); x.kg = k === '' ? null : parseFloat(k); marquerTemps();
        sauver([{ e: ex.e, n: n, c: 'reps', v: x.reps }, { e: ex.e, n: n, c: 'kg', v: k === '' ? '' : x.kg }], true);
        if (n < ex.series.length - 1) chrono(x.repos);
        // Mise à jour sur place (sans recharger l'écran, pour ne pas relancer la vidéo)
        b.parentNode.querySelector('.serie').classList.add('ok');
        b.textContent = 'Série enregistrée · relancer le repos';
        var pg = document.querySelector('.prog i');
        if (pg) pg.style.width = progressionSeance(D) + '%';
      };
    });
    v.querySelectorAll('[data-film]').forEach(function (b) {
      b.onclick = function () {
        var n = +b.dataset.film, x = ex.series[n];
        if (!window.envoyerVideo) { toast('Envoi vidéo indisponible. Recharge l’application.'); return; }
        var sc = S.etat.seances.filter(function (q) { return +q.i === S.s; })[0] || {};
        window.envoyerVideo({
          api: api,
          info: function () { return { exo: ex.nom, seance: sc.titre || D.titre || 'Séance ' + (S.s + 1), serie: x.n, kg: x.kg == null ? '' : x.kg, reps: x.reps == null ? '' : x.reps, cible: x.cible || '', rir: x.rir || '', remarque: ex.remarque || '' }; },
          maj: function (kg, reps) {
            var ch = [];
            if (reps !== '' && reps != null && parseFloat(reps) !== x.reps) { x.reps = parseFloat(reps); ch.push({ e: ex.e, n: n, c: 'reps', v: x.reps }); var i1 = v.querySelector('[data-n="' + n + '"][data-c="reps"]'); if (i1) i1.value = x.reps; }
            if (kg !== '' && kg != null && parseFloat(kg) !== x.kg) { x.kg = parseFloat(kg); ch.push({ e: ex.e, n: n, c: 'kg', v: x.kg }); var i2 = v.querySelector('[data-n="' + n + '"][data-c="kg"]'); if (i2) i2.value = x.kg; }
            if (ch.length && S.data === D && D.exos[S.e] === ex) { sauverPosition(ex, n); sauver(ch, true); }
          },
          fin: function () { toast('Vidéo envoyée à ton coach.'); }
        });
      };
    });
    $('#rem').oninput = function () { ex.remarque = this.value; sauverPosition(ex); sauver([{ e: ex.e, c: 'rem', v: this.value }]); };
    $('#prec').onclick = function () { S.e--; sauverPosition(D.exos[S.e]); rendre(); scrollTo(0, 0); };
    $('#suiv').onclick = function () {
      if (S.e >= D.exos.length - 1) { S.tab = 'seance'; rendre(); } else { S.e++; sauverPosition(D.exos[S.e]); rendre(); scrollTo(0, 0); }
    };
  }

  /* ---------- Récap de séance partageable ---------- */
  // Heure de la première et de la dernière série validées : sert à calculer la durée de la séance.
  function marquerTemps() {
    var k = (S.data && S.data.semaine) + '|' + S.s, t = LS.g(S.scope + ':tm', null), n = Date.now();
    if (!t || t.k !== k || n - t.t1 > 4 * 3600000) t = { k: k, t0: n };
    t.t1 = n; LS.s(S.scope + ':tm', t);
  }
  function donneesRecap() {
    var D = S.data, seances = (S.etat && S.etat.seances) || [], idx = -1, i, exos = [];
    for (i = 0; i < seances.length; i++) if (+seances[i].i === S.s) idx = i;
    D.exos.forEach(function (ex) {
      var fs = ex.series.filter(fait).map(function (x) { return { reps: x.reps, kg: x.kg }; });
      if (!fs.length) return;
      var L = histoExo(ex), p = L && L.length ? L[L.length - 1] : null, prev = null;
      if (p && p.v) { prev = 0; for (var n = 0; n < 6; n++) { var r = parseFloat(p.v[2 * n]), k = parseFloat(p.v[2 * n + 1]); if (isFinite(r) && isFinite(k)) prev += r * k; } if (!(prev > 0)) prev = null; }
      exos.push({ nom: ex.nom, series: fs, prev: prev });
    });
    var d = new Date(), M = ['JANV.', 'FÉVR.', 'MARS', 'AVR.', 'MAI', 'JUIN', 'JUIL.', 'AOÛT', 'SEPT.', 'OCT.', 'NOV.', 'DÉC.'];
    var tm = LS.g(S.scope + ':tm', null), dur = null;
    if (tm && tm.k === (D.semaine + '|' + S.s) && tm.t1 - tm.t0 >= 60000) dur = Math.round((tm.t1 - tm.t0) / 60000);
    return { titre: D.titre || 'Ma séance', num: idx >= 0 ? idx + 1 : 0, total: seances.length, dateTxt: d.getDate() + ' ' + M[d.getMonth()] + ' ' + d.getFullYear(), duree: dur, exos: exos };
  }

  function rendreSeance(v) {
    var D = S.data, ton = 0, tot = 0, fts = 0;
    var h = '<h1>' + esc(D.titre || 'Ma séance') + '</h1><h2>Semaine ' + esc(D.semaine) + '</h2>';
    D.exos.forEach(function (ex, i) {
      var f = ex.series.filter(fait).length; tot += ex.series.length; fts += f;
      ex.series.forEach(function (x) { if (fait(x) && x.kg != null) ton += x.reps * x.kg; });
      h += '<div class="card row" data-i="' + i + '" style="cursor:pointer"><div class="grow"><b>' + (i + 1) + '. ' + esc(ex.nom) + '</b><div class="lib">' + f + '/' + ex.series.length + ' séries</div></div><span class="tag">' + (f === ex.series.length ? 'Fait' : 'Ouvrir') + '</span></div>';
    });
    h += '<div class="card"><h2>Bilan de la séance</h2><div><b>' + fts + '</b> / ' + tot + ' séries · tonnage <b>' + Math.round(ton).toLocaleString('fr-FR') + ' kg</b></div></div>';
    h += (fts ? '<button class="p" id="rcp" style="width:100%;margin-bottom:8px">📤 Partager ma séance</button>' : '') + '<button class="s" id="rl" style="width:100%">Actualiser depuis le serveur</button>';
    v.innerHTML = h;
    v.querySelectorAll('[data-i]').forEach(function (c) { c.onclick = function () { S.e = +c.dataset.i; sauverPosition(D.exos[S.e]); S.tab = 'logbook'; rendre(); scrollTo(0, 0); }; });
    $('#rl').onclick = function () { charger(false); };
    var bp = $('#rcp'); if (bp) bp.onclick = function () { if (!window.recapSeance) { toast('Recharge l’application.'); return; } window.recapSeance.ouvrir(donneesRecap()); };
  }

  /* ---------- Historique des séries (intégré au logbook) ---------- */
  function chargerHisto() {
    return api({ a: 'historique' }).then(function (j) { S.histo = j; LS.s(S.scope + ':histo', j); return j; });
  }
  function numSem(t) { var m = /(\d+)/.exec(String(t)); return m ? +m[1] : 0; }
  function histoExo(ex) {
    var H = S.histo || (S.histo = LS.g(S.scope + ':histo', null));
    if (!H || !H.lignes) return null;
    var nom = String(ex.nom).trim().toLowerCase(), cur = S.data && S.data.semaine;
    return H.lignes.map(function (l, i) { return { l: l, i: i }; })
      .filter(function (o) { return String(o.l.nom).trim().toLowerCase() === nom && o.l.sem !== cur; })
      .sort(function (a, b) { return numSem(a.l.sem) - numSem(b.l.sem) || a.i - b.i; })
      .map(function (o) { return o.l; });
  }
  function serieTxt(l, n) {
    var r = String(l.v[2 * n] == null ? '' : l.v[2 * n]).trim(), k = String(l.v[2 * n + 1] == null ? '' : l.v[2 * n + 1]).trim();
    return r ? esc(r) + ' × ' + (k ? esc(k) + ' kg' : '—') : '';
  }
  function remplirHisto(v, ex) {
    var L = histoExo(ex), prev = L && L.length ? L[L.length - 1] : null;
    v.querySelectorAll('[data-hs]').forEach(function (el) {
      var t = prev ? serieTxt(prev, +el.dataset.hs) : '';
      el.innerHTML = t ? 'Semaine précédente (' + esc(prev.sem) + ') : <b>' + t + '</b>' : '';
    });
    var b = v.querySelector('#hx-b'); if (!b) return;
    if (L === null) { b.innerHTML = '<div class="lib">Chargement…</div>'; return; }
    if (!L.length) { b.innerHTML = '<div class="lib">Aucune semaine clôturée pour cet exercice.</div>'; return; }
    b.innerHTML = L.slice().reverse().slice(0, 12).map(function (l) {
      var s = []; for (var i = 0; i < 6; i++) { var t = serieTxt(l, i); if (t) s.push(t); }
      return '<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>Semaine ' + esc(l.sem) + '</b><div class="lib">' + (s.join(' · ') || '—') + '</div></div>';
    }).join('');
  }
  function majHisto() {
    var ex = S.data && S.data.exos && S.data.exos[S.e], v = $('#vue');
    if (S.tab === 'logbook' && ex && v && v.querySelector('#hx-b')) remplirHisto(v, ex);
  }

  /* ---------- Bilan hebdomadaire ---------- */
  function signalerBilan() {
    if (S.bilan || S.bilanEnCours) return;
    S.bilanEnCours = true;
    S.bilanErreur = '';
    api({ a: 'bilan' }).then(function (j) {
      S.bilan = j;
      $('[data-t="bilan"]').hidden = false;
    }).catch(function (e) {
      S.bilanErreur = e && e.err === 'BILAN_INDISPONIBLE'
        ? 'Ton bilan n’est pas encore accessible. Contacte ton coach si besoin.'
        : 'Impossible de charger ton bilan pour le moment.';
    }).finally(function () {
      S.bilanEnCours = false;
      if (S.tab === 'bilan') rendre();
    });
  }

  function rendreBilan(v) {
    var b = S.bilan;
    if (!b) {
      if (!S.bilanErreur) signalerBilan();
      v.innerHTML = '<h1>📝 Bilan hebdomadaire</h1><p class="notes" role="status">' +
        esc(S.bilanErreur || 'Chargement de ton bilan…') + '</p>' +
        (S.bilanErreur ? '<button class="s" id="bilan-reessayer" type="button">Réessayer</button>' : '');
      var reessayer = v.querySelector('#bilan-reessayer');
      if (reessayer) reessayer.onclick = function () { signalerBilan(); rendreBilan(v); };
      return;
    }
    var html = '<h1>📝 Bilan hebdomadaire</h1>' + (b.valide ? '<p class="pill" style="background:rgba(34,197,94,.16);color:#4ade80;border:1px solid #22c55e">✅ Terminé · semaine ' + esc(b.semaine) + '</p><p class="notes">Ton bilan est envoyé à ton coach. Les questions se rouvriront à la prochaine semaine.</p><details><summary>Revoir mes réponses</summary>' : '<p class="pill" style="background:rgba(245,158,11,.16);color:#fbbf24;border:1px solid #f59e0b">⏳ À faire · semaine ' + esc(b.semaine) + '</p>') + '<form id="bilan-form">';
    var disabled = b.valide || S.bilanSauvegarde ? ' disabled' : '';
    b.questions.forEach(function (q, i) {
      var value = b.reponses[i];
      html += '<div class="card bilan-question"><label for="bilan-' + i + '">' + esc(q) + '</label>';
      if (i === 1) {
        html += '<select id="bilan-' + i + '" data-bilan="' + i + '"' + disabled + '><option value="">Choisir</option>';
        b.notes.forEach(function (note) {
          html += '<option' + (note === value ? ' selected' : '') + '>' + esc(note) + '</option>';
        });
        html += '</select>';
      } else if (i === 3) {
        html += '<input id="bilan-' + i + '" data-bilan="' + i + '" type="number" min="0" step="1" value="' + esc(value) + '"' + disabled + '>';
      } else {
        html += '<textarea id="bilan-' + i + '" data-bilan="' + i + '" maxlength="2000"' + disabled + '>' + esc(value) + '</textarea>';
      }
      html += '</div>';
    });
    if (S.bilanARecharger) {
      html += '<p class="notes" role="status">Une version plus récente du bilan est disponible. ' +
        'Tu peux copier tes réponses avant de la charger.</p>' +
        '<button class="s" id="bilan-recharger" type="button"' + disabled + '>Charger le bilan à jour</button>';
    } else if (!b.valide) {
      html += '<div class="nav"><button class="s" type="submit"' + disabled + '>Enregistrer</button>' +
        '<button class="p" type="submit" data-valider' + disabled + '>Valider le bilan</button></div>';
    }
    v.innerHTML = html + '</form>' + (b.valide ? '</details>' : '');
    var semaineBilan = Number(b.semaine);
    var semaineSuivi = Number(S.etat && S.etat.semaine);
    if (b.physique && semaineSuivi === semaineBilan && [8, 16, 24].includes(semaineBilan)) {
      rendreBilanPhysique(v, b);
    }
    var form = $('#bilan-form');
    form.oninput = function (e) {
      var i = e.target.dataset.bilan;
      if (i !== undefined) b.reponses[i] = e.target.value;
    };
    var recharger = $('#bilan-recharger');
    if (recharger) recharger.onclick = function () {
      if (S.bilanSauvegarde || !window.confirm('Charger le bilan à jour et remplacer les réponses affichées ?')) return;
      S.bilanSauvegarde = true;
      rendreBilan(v);
      api({ a: 'bilan' })
        .then(function (j) {
          S.bilan = j;
          S.bilanARecharger = false;
        }).catch(function () {
          toast('Impossible de charger le bilan. Tes réponses restent affichées.');
        }).finally(function () {
          S.bilanSauvegarde = false;
          if (S.tab === 'bilan') rendreBilan(v);
        });
    };
    form.onsubmit = function (e) {
      e.preventDefault();
      if (S.bilanSauvegarde || S.bilanARecharger || b.valide) return;
      var valider = Boolean(e.submitter && e.submitter.hasAttribute('data-valider'));
      if (valider && !window.confirm('Valider ton bilan de la semaine ' + b.semaine + ' ?')) return;
      S.bilanSauvegarde = true;
      rendreBilan(v);
      api({ a: 'bilan_ecrire', sem: b.semaine, revision: b.revision, reponses: b.reponses.map(String), valider: valider })
        .then(function (j) {
          S.bilan = j;
          toast(j.valide ? 'Bilan validé ✓' : 'Brouillon enregistré ✓');
        }).catch(function (err) {
          var code = err && err.err;
          S.bilanARecharger = code === 'SEMAINE' || code === 'BILAN_MODIFIE';
          var messages = {
            SEMAINE: 'La semaine a changé. La saisie est toujours affichée et n’a pas été envoyée.',
            BILAN_MODIFIE: 'Le bilan a été modifié ailleurs. Tes réponses restent affichées.',
            REPONSES: 'Vérifie la note et le nombre de repas.',
            BILAN_VIDE: 'Ajoute une réponse avant de valider.'
          };
          toast(messages[code] || 'Enregistrement indisponible. Tes réponses restent affichées.');
        }).finally(function () {
          S.bilanSauvegarde = false;
          if (S.tab === 'bilan') rendreBilan(v);
        });
    };
  }

  function rendreBilanPhysique(v, b) {
    var p = b.physique;
    var section = document.createElement('section');
    section.className = 'card';
    var html = '<h2>📏 Mensurations · S' + esc(b.semaine) + '</h2>';
    if (!p.champs) {
      section.innerHTML = html + '<p class="notes">Choisis le profil Homme ou Femme dans le classeur de suivi, puis recharge le bilan.</p>';
      v.appendChild(section);
      return;
    }
    html += '<form id="bilan-mesures">';
    p.champs.forEach(function (champ, i) {
      html += '<div class="bilan-question"><label for="mesure-' + i + '">' + esc(champ.titre) +
        ' (cm)</label><input id="mesure-' + i + '" type="number" inputmode="decimal" min="0.1" step="any" value="' +
        esc(champ.valeur) + '"></div>';
    });
    html += '<button class="s" type="submit">Enregistrer les mensurations</button><p class="notes" role="status"></p></form>';
    html += '<h2>📸 Photos · S' + esc(b.semaine) + '</h2>' +
      '<ol class="notes"><li>Face relâchée</li><li>Profil relâché</li><li>Profil bras tendus</li><li>Dos relâché</li></ol>';
    if (p.photos === 'DISPONIBLES' && /^https:\/\/docs\.google\.com\/forms\//.test(p.lienPhoto)) {
      html += '<a class="s" href="' + esc(p.lienPhoto) + '" target="_blank" rel="noopener noreferrer">Ouvrir les quatre dépôts photo</a>';
    } else {
      html += '<p class="notes">' + (p.photos === 'BILAN_PRECEDENT'
        ? 'Valide le bilan S' + (b.semaine - 1) + ' pour débloquer le dépôt.'
        : 'Ton formulaire de dépôt est en préparation.') + '</p>';
    }
    section.innerHTML = html;
    v.appendChild(section);
    var form = $('#bilan-mesures');
    var status = form.querySelector('[role="status"]');
    var submit = form.querySelector('button');
    form.onsubmit = function (e) {
      e.preventDefault();
      if (submit.disabled) return;
      var mesures = Array.from(form.querySelectorAll('input')).map(function (input) {
        return input.value === '' ? '' : input.valueAsNumber;
      });
      submit.disabled = true;
      status.textContent = 'Enregistrement…';
      api({ a: 'bilan_ecrire', sem: b.semaine, revisionMesures: p.revision, mesures: mesures })
        .then(function (j) {
          p = j.physique;
          b.physique = p;
          status.textContent = 'Mensurations enregistrées ✓';
        }).catch(function (err) {
          status.textContent = err && (err.err === 'SEMAINE' || err.err === 'MESURES_MODIFIEES')
            ? 'La semaine, le profil ou les mesures ont changé. Copie tes saisies avant de recharger le bilan.'
            : 'Enregistrement indisponible. Tes saisies restent affichées.';
        }).finally(function () { submit.disabled = false; });
    };
  }

  /* ---------- Chrono (fin réelle horodatée) ---------- */
  var CR = { fin: 0, iv: null };
  function parseRepos(t) {
    t = String(t || '').toLowerCase().replace(/\s/g, '');
    var r;
    if ((r = /^(\d+)-(\d+)$/.exec(t))) return { s: +r[2], aff: t + ' s' };
    if (t.indexOf('>') === 0 && (r = /(\d+)min/.exec(t))) return { s: +r[1] * 60, plus: true, aff: t };
    if ((r = /^(\d+)min(\d+)?$/.exec(t))) return { s: +r[1] * 60 + (+r[2] || 0), aff: t };
    if ((r = /^(\d+)s$/.exec(t))) return { s: +r[1], aff: t };
    return null;
  }
  function chrono(txt) {
    var p = parseRepos(txt); if (!p) return;
    CR.fin = Date.now() + p.s * 1000;
    $('#chrono').hidden = false; $('#chrono').classList.remove('fin');
    $('#cr-plus').hidden = !p.plus; $('#cr-cible').textContent = p.aff;
    clearInterval(CR.iv); CR.iv = setInterval(tic, 250); tic();
  }
  function tic() {
    var r = Math.max(0, Math.ceil((CR.fin - Date.now()) / 1000));
    $('#cr-t').textContent = Math.floor(r / 60) + ':' + ('0' + (r % 60)).slice(-2);
    if (r === 0) {
      clearInterval(CR.iv); $('#chrono').classList.add('fin');
      try { navigator.vibrate && navigator.vibrate([300, 150, 300]); } catch (e) {}
      try { var a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(); o.frequency.value = 880; o.connect(a.destination); o.start(); setTimeout(function () { o.stop(); }, 350); } catch (e) {}
    }
  }
  $('#cr-stop').onclick = function () { clearInterval(CR.iv); $('#chrono').hidden = true; };
  $('#cr-plus').onclick = function () { CR.fin = Math.max(CR.fin, Date.now()) + 15000; $('#chrono').classList.remove('fin'); clearInterval(CR.iv); CR.iv = setInterval(tic, 250); tic(); };

  /* ---------- Onglets ---------- */
  function ouvrirOnglet(onglet) {
    if (!Array.prototype.some.call(document.querySelectorAll('#tabs button'), function (b) { return b.dataset.t === onglet; })) return;
    S.tab = onglet; rendre(); scrollTo(0, 0);
    if (TOKEN && S.etat && (onglet === 'seance' || onglet === 'logbook')) charger(false);
  }
  document.querySelectorAll('#tabs button').forEach(function (b) {
    b.onclick = function () { ouvrirOnglet(b.dataset.t); };
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tic(); vider(); if (TOKEN && S.etat && (S.tab === 'seance' || S.tab === 'logbook')) charger(false); } });

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
  setTimeout(function () { if (window.nkMsgInit) window.nkMsgInit(api); }, 0);
  if (TOKEN) ouvrirStockage().catch(function () { setSync('Stockage indisponible', true); });
  else charger(false);
})();
