/* Messages du jour, actions de suivi et rappels essentiels. */
(function () {
  var CLE = 'nk_msg_vus';
  var TELEPHONES = {
    apple: {
      nom: 'Apple / iPhone',
      camera: 'Dans Réglages, ouvre Appareil photo (parfois Caméra), puis Enregistrer une vidéo. Choisis 1080p HD à 30 i/s. Selon le modèle, tu peux aussi régler la qualité dans le mode Vidéo.',
      coupe: 'Dans Photos, ouvre la vidéo, touche Modifier (ou l’icône des réglages), puis déplace les deux extrémités de la bande vidéo. Touche OK, puis choisis Enregistrer comme nouvelle vidéo si cette option est proposée.',
      lien: 'https://support.apple.com/fr-fr/guide/iphone/iph61f49e4bb/ios'
    },
    samsung: {
      nom: 'Samsung',
      camera: 'Ouvre Appareil photo › Vidéo. Dans les commandes de prise de vue, touche la qualité vidéo et choisis FHD 30. Selon One UI, la commande est visible dans la barre ou dans les réglages rapides.',
      coupe: 'Dans Galerie, ouvre la vidéo, touche le crayon, puis déplace les poignées de début et de fin. Enregistre ou choisis Enregistrer une copie si disponible.',
      lien: 'https://www.samsung.com/us/support/answer/ANS10003229/'
    },
    xiaomi: {
      nom: 'Xiaomi / Redmi / POCO',
      camera: 'Ouvre Appareil photo › Vidéo. Touche 1080p ou ouvre le menu en haut, puis Résolution. Sélectionne 1080p et 30 i/s si la cadence est réglable. L’emplacement varie selon MIUI, HyperOS et le modèle.',
      coupe: 'Dans Galerie, cherche Modifier et Raccourcir. Si ta galerie ne le propose pas, ouvre la vidéo dans Google Photos et déplace les poignées de découpage, puis enregistre.',
      lien: 'https://www.mi.com/uk/support/faq/details/KA-503611/'
    },
    pixel: {
      nom: 'Google Pixel',
      camera: 'Ouvre Appareil photo Pixel › Vidéo, puis les réglages vidéo (en bas à gauche sur les versions récentes). Choisis Full HD / 1080p et 30 i/s. Sur les anciennes versions, cherche les réglages en haut.',
      coupe: 'Dans Google Photos, ouvre la vidéo, déplace les poignées de découpage et appuie sur Enregistrer ou Enregistrer une copie, selon la version.',
      lien: 'https://support.google.com/pixelcamera/answer/7064897?hl=fr'
    },
    android: {
      nom: 'Autres appareils Android',
      camera: 'Ouvre Appareil photo › Vidéo et cherche Résolution, Qualité ou Taille vidéo. Choisis FHD / 1080p et 30 i/s si ces options existent. Sur certains modèles la cadence est automatique.',
      coupe: 'Dans la Galerie, touche Modifier ou le crayon et raccourcis la vidéo. Si nécessaire, utilise Google Photos, avec les poignées de découpage, puis Enregistrer.',
      lien: 'https://support.google.com/photos/answer/10729480?co=GENIE.Platform%3DAndroid&hl=fr'
    }
  };

  function boutonOnglet(onglet, texte) {
    return '<button type="button" class="s" style="min-height:44px;margin-top:8px" data-msg-onglet="'+onglet+'">'+texte+'</button>';
  }
  function rappels(video) {
    var bilan = '<h3>Vidéo tutorielle</h3>' + (video
      ? '<iframe style="width:100%;aspect-ratio:16/9;border:0;border-radius:10px" loading="lazy" src="https://www.youtube-nocookie.com/embed/'+video+'?playsinline=1" title="Tutoriel pour compléter ton bilan" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'
      : '<p class="notes">La vidéo du coach sera disponible ici.</p>');
    return '<details class="card"><summary>📝 Ton bilan</summary>'+
      '<p class="notes">Le questionnaire est à compléter chaque samedi.</p><ol>'+
      '<li><b>Repas</b> · Renseigne tes repas chaque jour.</li>'+
      '<li><b>Tracking</b> · Renseigne tes données quotidiennes, par exemple ton poids, tes pas et ton sommeil.</li>'+
      '<li><b>Logbook</b> · Enregistre chaque séance et tes performances.</li>'+
      '<li><b>Bilan</b> · Complète le questionnaire hebdomadaire.</li>'+
      '<li><b>Semaines 8, 16 et 24</b> · Ajoute tes quatre photos dans Photos et saisis tes mensurations dans Bilan.</li></ol>'+
      boutonOnglet('bilan','Accéder à mon bilan')+bilan+'</details>'+
      '<details class="card"><summary>🎥 Vidéos d’exécution</summary>'+
      '<p class="notes">Pour l’envoi, privilégie le 1080p (Full HD) à 30 images/s.</p>'+
      '<label for="msg-telephone">Choisis la marque de ton téléphone</label>'+
      '<select id="msg-telephone"><option value="">Choisir un téléphone</option>'+
      Object.keys(TELEPHONES).map(function(k){return '<option value="'+k+'">'+TELEPHONES[k].nom+'</option>';}).join('')+
      '</select><div id="msg-camera" aria-live="polite"></div>'+
      '<p>Dans Corrections, touche « Envoyer une vidéo à mon coach » et sélectionne ta vidéo.</p>'+boutonOnglet('medias','Ouvrir Corrections')+'</details>'+
      '<details class="card"><summary>📸 Photos et mensurations — Semaines 8, 16 et 24 — Environ 1 min</summary><ol>'+
      '<li>Fais-les le vendredi matin, à jeun et après être passé aux toilettes. Si tu oublies, le samedi est le dernier délai.</li>'+
      '<li>Garde le même lieu, la même lumière et la même distance. Place le téléphone à hauteur du nombril et cadre tout ton corps.</li>'+
      '<li class="msg-photo-astuce">Filme les quatre poses dans une seule <strong>vidéo</strong>. Mets-la en pause sur chaque pose dans ta galerie, puis fais une capture d’écran sans la rogner.</li>'+
      '<li>Note tes mensurations et reporte-les dans Bilan. Ajoute les quatre captures dans Photos.</li></ol>'+
      '<p class="notes">Environ une minute pour filmer les quatre poses une fois le téléphone installé. Les captures, les mensurations et l’envoi prennent quelques minutes de plus.</p>'+
      '</details><details class="card"><summary>⭐ Partage tes victoires</summary>'+
      '<p>Un pantalon qui flotte, un repas, une vidéo dont tu es fier : tague @neykra_coaching sur Instagram, avec une petite annotation. Je pourrai le partager en story.</p></details>';
  }

  var style = document.createElement('style');
  style.textContent = '.msg-actions{display:flex;flex-wrap:wrap;gap:8px}.msg-rappels summary{font-weight:700;font-size:16px;cursor:pointer}.msg-rappels ol{padding-left:22px}.msg-rappels li{margin:8px 0}.msg-rappels select{display:block;width:100%;min-height:44px;margin-top:6px;color:var(--txt);background:var(--card2);font-size:16px}.msg-photo-astuce{background:#1d344c;color:#f2f7fc;padding:10px 12px;border-radius:9px}.msg-photo-astuce strong{color:#b4dcff;font-weight:800}';
  document.head.appendChild(style);

  function vus() { try { return JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { return []; } }
  function jour(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  var actionsDuJour = { date: '', items: [] };

  async function actionsSuivi(api, sem, date) {
    var suivi = window.NK_AUJOURDHUI, jourSuivi = suivi.calendrier(date);
    var samedi = jourSuivi.nom === 'samedi';
    var jalon = [8, 16, 24].includes(sem) && (samedi || jourSuivi.nom === 'vendredi');
    var soir = sem && jourSuivi.heure >= 20;
    var sources = [];
    if (samedi || jalon) sources.push('bilan');
    if (jalon) sources.push('photo_liste');
    if (soir) sources.push('repas', 'tracking');
    var lectures = {};
    await Promise.all(sources.map(function (a) {
      return api({ a: a }, 18000).then(function (d) { lectures[a] = d; }).catch(function (e) {
        if (a !== 'bilan' || !['BILAN_INDISPONIBLE', 'SEMAINE'].includes(e && e.err)) lectures[a] = null;
      });
    }));
    return { ...calculerActionsSuivi(sem, jourSuivi, lectures), lectures: lectures, jour: jourSuivi };
  }

  function calculerActionsSuivi(sem, j, lectures) {
    var suivi = window.NK_AUJOURDHUI, samedi = j.nom === 'samedi';
    var items = [], k = j.date, b = lectures.bilan;
    var jalon = [8, 16, 24].includes(sem) && (samedi || j.nom === 'vendredi');
    if (jalon) {
      var physique = suivi.etatJalon(b, lectures.photo_liste, sem);
      var liens = [];
      if (physique.poses > 0) liens.push(['photos', 'Ajouter mes photos']);
      if (physique.mesures > 0) liens.push(['mesures', 'Renseigner mes mensurations']);
      if (liens.length) items.push({ id: 'ph-' + sem + '-' + k, t: 'Photos et mensurations · Semaine ' + sem,
        x: samedi ? 'À compléter aujourd’hui.' : 'À compléter d’ici samedi.', liens: liens });
    }
    if (samedi && b && (!sem || sem === suivi.semaine(b.semaine)) && b.valide === false) {
      items.push({ id: 'bilan-' + k, t: 'C’est jour de bilan',
        x: 'Vérifie tes saisies de la semaine, puis complète le questionnaire.', liens: [['bilan', 'Accéder à mon bilan']] });
    }
    if (sem && j.heure >= 20) {
      var repas = suivi.etatRepas(lectures.repas, j, sem);
      var tracking = suivi.etatTracking(lectures.tracking, j, sem);
      var liensSoir = [];
      if (repas && !repas.valide) liensSoir.push(['repas', 'Compléter mes repas']);
      if (tracking && tracking.nombre) liensSoir.push(['tracking', 'Renseigner mon Tracking']);
      if (liensSoir.length) items.push({ id: 'soir-' + k, t: 'Ton suivi du jour', liens: liensSoir });
    }
    return { items: items, indisponible: Object.values(lectures).includes(null) };
  }

  /* ---------- Contenu du jour (connaissances.json) : un contenu par jour, tiré au hasard pour chaque client, jamais répété avant d'avoir tout vu ---------- */
  var RUB = { 'Mindset': '🧠', 'Nutrition': '🥗', 'Entraînement': '🏋️', 'Sommeil': '😴', 'Corps': '🫀', 'Matériel': '🧰' };
  var TYPES = ['citation', 'article', 'quiz', 'astuce', 'produit', 'quiz', 'article'];
  var ITEMS = []; try { ITEMS = JSON.parse(localStorage.getItem('nk_kn_cache') || '[]'); } catch (e) {}
  function lsj(c, d) { try { var x = JSON.parse(localStorage.getItem(c)); return x == null ? d : x; } catch (e) { return d; } }
  function lss(c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} }
  function graine() { var g = lsj('nk_kn_seed', 0); if (!g) { g = 1 + Math.floor(Math.random() * 4294967294); lss('nk_kn_seed', g); } return g; }
  function rng(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function contenuDuJour() {
    if (!ITEMS.length) return null;
    var d = new Date(), k = jour(d), c = lsj('nk_kn_jour', null), i;
    if (c && c.k === k) { for (i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === c.id) return ITEMS[i]; }
    var N = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), sem = Math.floor((N + 3) / 7), t = TYPES.slice(), r = rng(graine() + sem * 7919);
    for (i = t.length - 1; i > 0; i--) { var j2 = Math.floor(r() * (i + 1)), tmp = t[i]; t[i] = t[j2]; t[j2] = tmp; }
    var type = t[(N + 3) % 7], vus = lsj('nk_kn_vus', []);
    var jamais = function (x) { return vus.indexOf(x.id) < 0; };
    var pool = ITEMS.filter(function (x) { return x.type === type && jamais(x); });
    if (!pool.length) pool = ITEMS.filter(jamais);
    if (!pool.length) { vus = []; pool = ITEMS.filter(function (x) { return x.type === type; }); }
    if (!pool.length) pool = ITEMS;
    var it = pool[Math.floor(rng(graine() + N)() * pool.length)];
    vus.push(it.id); lss('nk_kn_vus', vus.slice(-400)); lss('nk_kn_jour', { k: k, id: it.id });
    return it;
  }
  var DEJA = {};
  function fetchImg(id) {
    if (!API || DEJA[id]) return; DEJA[id] = 1;
    API({ a: 'kn_img', id: id }).then(function (j) {
      if (!j || !j.src) return;
      try { localStorage.setItem('nk_kn_img_' + id, j.src); } catch (e) {}
      var l = document.querySelectorAll('img[data-kimg="' + id + '"]');
      for (var i = 0; i < l.length; i++) l[i].src = j.src;
    }).catch(function () { DEJA[id] = 0; });
  }
  function imgKn(it, esc) {
    if (!it.im) {
      if (!/^images\/savoir\/[a-z0-9-]+\.jpg$/.test(it.img || '')) return '';
      return '<img src="' + esc(it.img) + '" alt="' + esc(it.alt || '') + '" loading="lazy" style="display:block;width:100%;max-width:320px;height:auto;border-radius:10px;margin:10px 0">';
    }
    var c = null; try { c = localStorage.getItem('nk_kn_img_' + it.id); } catch (e) {}
    if (!c) fetchImg(it.id);
    return '<img data-kimg="' + it.id + '" alt="" ' + (c ? 'src="' + c + '" ' : '') + 'onclick="event.preventDefault();this.style.maxWidth=this.style.maxWidth===\'100%\'?\'140px\':\'100%\';this.style.maxHeight=this.style.maxWidth===\'100%\'?\'none\':\'140px\'" style="display:block;margin:10px 0 0;max-width:140px;max-height:140px;border-radius:10px;background:#fff">';
  }
  function achatKn(it, esc) {
    var l = (it.lk || []).filter(function (x) { return x && /^https?:\/\//.test(x.u || ''); });
    if (!l.length) return '';
    return '<div style="margin-top:12px">' + l.map(function (x) {
      return '<a class="s" href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 14px;text-decoration:none">🛒 ' + esc(x.l || 'Acheter') + '</a>';
    }).join('') + '<p class="notes" style="margin:2px 0 0">NEYKRA ne touche aucune commission sur ces liens : ils sont là pour t’aider à bien choisir.</p></div>';
  }
  function carteKn(it, esc) {
    var ent = '<span style="font-size:12px;font-weight:700;letter-spacing:.04em;color:#6db0ff;text-transform:uppercase">' + (RUB[it.r] || '💡') + ' ' + esc(it.r) + (it.type === 'quiz' ? ' · mini-quiz' : it.type === 'citation' ? ' · mindset' : it.type === 'astuce' ? ' · astuce' : it.type === 'produit' ? (it.r === 'Nutrition' ? ' · complément' : ' · accessoire') : '') + '</span>';
    var st = 'margin-bottom:10px;border-color:#0770f9';
    if (it.type === 'citation') return '<div class="card" style="' + st + '">' + ent + '<p style="margin:10px 0 0;font-size:20px;line-height:1.35;font-weight:700">' + (it.a ? '« ' : '') + esc(it.p[0]) + (it.a ? ' »' : '') + '</p>' + (it.a ? '<p style="margin:8px 0 0;font-weight:700">— ' + esc(it.a) + '</p>' : '') + (it.vo ? '<p class="notes" style="margin:4px 0 0;font-style:italic">' + esc(it.vo) + '</p>' : '') + (it.c ? '<p class="notes" style="margin:10px 0 0">' + esc(it.c) + '</p>' : '') + '</div>';
    if (it.type === 'quiz') {
      var rep = lsj('nk_kn_rep', {})[it.id];
      return '<div class="card" style="' + st + '" data-kn="' + esc(it.id) + '">' + ent + '<p style="margin:10px 0;font-weight:700">' + esc(it.q) + '</p>' +
        it.o.map(function (o, i) { return '<button class="s" data-qi="' + i + '" style="width:100%;margin-bottom:6px;text-align:left"' + (rep != null ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '<p class="notes" data-qe style="margin:8px 0 0"></p></div>';
    }
    return '<details class="card" style="' + st + '"><summary style="list-style:none;cursor:pointer">' + ent + imgKn(it, esc) + '<div style="font-weight:700;font-size:17px;margin-top:6px">' + esc(it.t) + '</div><div class="notes" style="margin-top:4px">⏱ Lecture ' + (it.min || 1) + ' min · touche pour lire</div></summary>' +
      it.p.map(function (t) { return '<p style="margin:10px 0 0">' + esc(t) + '</p>'; }).join('') + achatKn(it, esc) + '</details>';
  }
  function brancherQuiz(v, it) {
    var bloc = v.querySelector('[data-kn]'); if (!bloc || !it || it.type !== 'quiz') return;
    var fin = function (choix) {
      Array.prototype.forEach.call(bloc.querySelectorAll('[data-qi]'), function (b) {
        var i = +b.dataset.qi; b.disabled = true;
        if (i === it.ok) { b.style.borderColor = '#22c55e'; b.style.background = 'rgba(34,197,94,.16)'; }
        else if (i === choix) { b.style.borderColor = '#e5484d'; b.style.background = 'rgba(229,72,77,.16)'; }
      });
      bloc.querySelector('[data-qe]').textContent = (choix === it.ok ? '✅ Bonne réponse. ' : '❌ Pas tout à fait. ') + it.e;
    };
    var rep = lsj('nk_kn_rep', {})[it.id]; if (rep != null) fin(rep);
    Array.prototype.forEach.call(bloc.querySelectorAll('[data-qi]'), function (b) {
      b.onclick = function () { var r = lsj('nk_kn_rep', {}); r[it.id] = +b.dataset.qi; lss('nk_kn_rep', r); fin(+b.dataset.qi); };
    });
  }
  function chargerKn(api) {
    if (!api) return;
    var p1 = fetch('connaissances.json?v=k2', { cache: 'no-store' }).then(function (r) { return r.json(); });
    var p2 = api({ a: 'kn_public' }).then(function (j) { return j.d || {}; }).catch(function () { return null; });
    Promise.all([p1, p2]).then(function (r) {
      var a = r[0], d = r[1];
      if (!(a && a.length) || d === null) return;
      var out = [];
      a.forEach(function (x) {
        var e = d[x.id] || {};
        if (e.st === 's' || e.st === 'm') return;
        if (e.st !== 'g' && x.v !== 1) return;
        var o = {}, k; for (k in x) o[k] = x[k];
        if (e.ed) for (k in e.ed) o[k] = e.ed[k];
        o.im = e.im ? 1 : 0;
        out.push(o);
      });
      ITEMS = out; lss('nk_kn_cache', ITEMS); badge();
    }).catch(function () {});
  }

  function badge() {
    var bt = document.querySelector('#tabs [data-t="messages"]'); if (!bt) return;
    var v = vus(), date = jour(new Date()), kn = contenuDuJour();
    var n = window.NK_AUJOURDHUI && actionsDuJour.date === window.NK_AUJOURDHUI.calendrier(new Date()).date ? actionsDuJour.items.filter(function (x) { return v.indexOf(x.id) < 0; }).length : 0;
    if (kn && !v.includes('kn-' + date)) n++;
    var b = bt.querySelector('.bulle');
    if (!n) { if (b) b.parentNode.removeChild(b); return; }
    if (!b) {
      b = document.createElement('span'); b.className = 'bulle';
      b.style.cssText = 'position:absolute;top:4px;right:4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font:700 11px/18px sans-serif;text-align:center;box-sizing:border-box';
      bt.style.position = 'relative'; bt.appendChild(b);
    }
    b.textContent = n;
  }

  window.rendreMessagerie = function (v, api, esc, navigation) {
    if (api && !API) { API = api; chargerKn(api); }
    var date = new Date(), k = jour(date), kn = contenuDuJour();
    var h = '<h1>💬 Messages</h1><section data-msg-actions aria-label="À faire" aria-busy="true"><p class="notes" role="status">Vérification de tes actions…</p></section>';
    if (kn) h += '<h2>Aujourd’hui</h2>' + carteKn(kn, esc);
    h += '<h2 style="margin-top:18px">Rappels essentiels</h2>';
    var video = navigation && /^[A-Za-z0-9_-]{11}$/.test(navigation.videoBilan || '') ? navigation.videoBilan : '';
    v.innerHTML = h + '<div class="msg-rappels">'+rappels(video)+'</div>';
    v.querySelectorAll('.msg-rappels [data-msg-onglet]').forEach(function (b) {
      b.onclick = function () { navigation.naviguer(b.dataset.msgOnglet); };
    });
    function marquerVus(ids) {
      var u = vus();
      ids.forEach(function (id) { if (!u.includes(id)) u.push(id); });
      lss(CLE, u.slice(-60));
      badge();
    }
    var zone = v.querySelector('[data-msg-actions]');
    function chargerActions() {
      zone.setAttribute('aria-busy', 'true');
      actionsSuivi(api, navigation.semaine, new Date()).then(function (suivi) {
        if (!zone.isConnected || v.dataset.tab !== 'messages') return;
        var items = suivi.items;
        actionsDuJour = { date: suivi.jour.date, items: items };
        zone.innerHTML = (items.length ? '<h2>À faire</h2>' + items.map(function (x) {
          return '<article class="card"><strong>' + esc(x.t) + '</strong>' +
            (x.x ? '<p class="notes">' + esc(x.x) + '</p>' : '') +
            '<div class="msg-actions">' + x.liens.map(function (lien) {
              return boutonOnglet(lien[0], lien[1]);
            }).join('') + '</div></article>';
        }).join('') : !kn && !suivi.indisponible ? '<p class="notes">Aucun nouveau message.</p>' : '') +
          (suivi.indisponible ? '<p class="notes" role="status">Une partie de ton suivi est indisponible.</p><button class="s" type="button" data-msg-reessayer>Réessayer</button>' : '');
        zone.querySelectorAll('[data-msg-onglet]').forEach(function (b) {
          b.onclick = function () {
            var action = b.dataset.msgOnglet;
            navigation.naviguerSuivi(action, suivi.jour, suivi.lectures[action]);
          };
        });
        var retry = zone.querySelector('[data-msg-reessayer]');
        if (retry) retry.onclick = function () { retry.disabled = true; chargerActions(); };
        zone.setAttribute('aria-busy', 'false');
        marquerVus(items.map(function (x) { return x.id; }));
      });
    }
    chargerActions();
    var select = v.querySelector('#msg-telephone');
    select.onchange = function () {
      var t = TELEPHONES[select.value], c = v.querySelector('#msg-camera');
      c.innerHTML = t ? '<ol><li>'+esc(t.camera)+'</li><li>'+esc(t.coupe)+'</li></ol><p><a href="'+esc(t.lien)+'" rel="noopener noreferrer" target="_blank">Voir l’aide du fabricant</a></p>' : '';
    };
    if (kn) marquerVus(['kn-' + k]);
    brancherQuiz(v, kn);
  };

  window.nkMsgSuivi = function (suivi, sources, j) {
    var lectures = {};
    Object.keys(sources).forEach(function (a) { lectures[a] = sources[a].donnees; });
    var etat = calculerActionsSuivi(window.NK_AUJOURDHUI.semaine(suivi.semaine), j, lectures);
    actionsDuJour = { date: j.date, items: etat.items };
    badge();
  };

  var API = null;
  window.nkMsgInit = function (api) { API = api; chargerKn(api); };
  setTimeout(badge, 1500);
  setInterval(badge, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) badge(); });
})();
