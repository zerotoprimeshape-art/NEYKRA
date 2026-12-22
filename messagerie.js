/* Onglet « Messages » : messages du jour (calculés sur l'appareil), bulle de non-lus et rappels essentiels. Aucun appel serveur. */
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

  function guideVideo() {
    return '<div class="nk-video-guide"><p>Filme en 1080p (Full HD) à 30 i/s, pas en 4K ni en 60 i/s.</p><label>Marque de ton téléphone<select data-video-phone><option value="">Choisir un téléphone</option>'+
      Object.keys(TELEPHONES).map(function(k){return '<option value="'+k+'">'+TELEPHONES[k].nom+'</option>';}).join('')+
      '</select></label><div data-video-help aria-live="polite"></div></div>';
  }
  function brancherGuideVideo(v,esc) {
    v.querySelectorAll('[data-video-phone]').forEach(function(select){
      select.onchange=function(){
        var t=TELEPHONES[select.value], c=select.closest('.nk-video-guide').querySelector('[data-video-help]');
        c.innerHTML=t?'<ol><li>'+esc(t.camera)+'</li><li>'+esc(t.coupe)+'</li></ol><p><a href="'+esc(t.lien)+'" rel="noopener noreferrer" target="_blank">Voir l’aide du fabricant</a></p>':'';
      };
    });
  }
  window.NK_VIDEO_GUIDE={html:guideVideo,brancher:brancherGuideVideo};

  function boutonOnglet(onglet, texte) {
    return '<button type="button" class="s" style="min-height:44px;margin-top:8px" data-msg-onglet="'+onglet+'">'+texte+'</button>';
  }
  function rappels(video) {
    var bilan = '<h3>Vidéo tutorielle</h3>' + (window.NK_TUTORIEL_BILAN
      ? window.NK_TUTORIEL_BILAN.contenu() : video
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
      guideVideo() +
      '<p>Dans Corrections, touche « Envoyer une vidéo à mon coach » et sélectionne ta vidéo.</p><p class="notes">Les corrections restent disponibles pendant 7 jours. Enregistre une copie dans tes fichiers si tu veux la garder.</p>'+boutonOnglet('medias','Ouvrir Corrections')+'</details>'+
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
  style.textContent = '.msg-rappels summary{font-weight:700;font-size:16px;cursor:pointer}.msg-rappels ol{padding-left:22px}.msg-rappels li{margin:8px 0}.msg-rappels select{display:block;width:100%;min-height:44px;margin-top:6px;color:var(--txt);background:var(--card2);font-size:16px}.msg-photo-astuce{background:#1d344c;color:#f2f7fc;padding:10px 12px;border-radius:9px}.msg-photo-astuce strong{color:#b4dcff;font-weight:800}'+
    '#vue[data-tab="messages"] details.card{--mc:#4d9bff;border-left:0;background:linear-gradient(180deg,var(--mc),color-mix(in srgb,var(--mc) 15%,transparent)) left/6px 100% no-repeat,linear-gradient(135deg,color-mix(in srgb,var(--mc) 16%,var(--card)),var(--card) 65%);padding-left:20px;box-shadow:0 0 14px color-mix(in srgb,var(--mc) 18%,transparent)}#vue[data-tab="messages"] details.card>summary{color:color-mix(in srgb,var(--mc) 40%,#fff);font-weight:800}#vue[data-tab="messages"] details.card:nth-of-type(5n+2){--mc:#a78bfa}#vue[data-tab="messages"] details.card:nth-of-type(5n+3){--mc:#fb923c}#vue[data-tab="messages"] details.card:nth-of-type(5n+4){--mc:#facc15}#vue[data-tab="messages"] details.card:nth-of-type(5n+5){--mc:#4ade80}'+
    '#vue[data-tab="messages"] #kn-bib-btn{--mc:#2dd4bf;display:flex;align-items:center;gap:10px;border:1px solid color-mix(in srgb,var(--mc) 35%,var(--line));border-radius:14px;background:linear-gradient(180deg,var(--mc),color-mix(in srgb,var(--mc) 15%,transparent)) left/6px 100% no-repeat,linear-gradient(135deg,color-mix(in srgb,var(--mc) 16%,var(--card)),var(--card) 65%);padding-left:20px;box-shadow:0 0 14px color-mix(in srgb,var(--mc) 18%,transparent);color:color-mix(in srgb,var(--mc) 40%,#fff);font-weight:800}#vue[data-tab="messages"] #kn-bib-btn::before{content:"▶";color:var(--mc);font-size:14px}#vue[data-tab="messages"] #kn-bib-btn[aria-expanded="true"]::before{content:"▼"}';
  document.head.appendChild(style);

  function vus() { try { return JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { return []; } }
  function jour(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* Samedi de la semaine en cours (le samedi précédent si on est dimanche), comme dans l'onglet Photos. */
  function samediIso() { var d = new Date(), j = d.getDay(); d.setDate(d.getDate() + (j === 0 ? -1 : 6 - j)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /* Photos déjà envoyées cette semaine (liste mise en cache par l'onglet Photos). */
  function photosFaites(sem) { try { var c = JSON.parse(localStorage.getItem('nk_ph') || '{}'), sa = samediIso(); return ['face','dos','profil','bras'].every(function(pose){return (c.liste || []).some(function(p){return (p.jalon===sem || (p.jalon==null && p.date===sa)) && p.pose===pose;});}); } catch (e) { return false; } }

  /* Messages du jour : photos et mensurations (S8/16/24, vendredi et samedi), bilan (samedi), suivi du soir (après 20 h). */
  function messages() {
    var d = new Date(), j = d.getDay(), h = d.getHours(), k = jour(d), m = [];
    var sem = parseInt(String((document.querySelector('#sem') || {}).textContent || '').replace(/\D/g, ''), 10);
    if ((sem === 8 || sem === 16 || sem === 24) && (j === 5 || j === 6) && !photosFaites(sem)) {
      m.push({ id: 'ph-' + sem + '-' + k, t: '📸📏 Photos et mensurations de la semaine ' + sem,
        x: (j === 6 ? 'Dernier délai aujourd’hui. ' : 'À faire ce matin à jeun, après être passé aux toilettes, ou samedi au plus tard. ') + 'Ajoute ensuite tes photos dans l’onglet Photos.' });
    }
    if (j === 6) m.push({ id: 'bilan-' + k, t: '📝 C’est jour de bilan', x: 'Vérifie que tes journées de la semaine sont remplies, puis complète le questionnaire.', bilan: true });
    var kn = contenuDuJour(); if (kn) m.push({ id: 'kn-' + k, t: kn.t, x: '', kn: kn });
    return m;
  }


  /* ---------- Contenu du jour (connaissances.json) : un contenu par jour, tiré au hasard pour chaque client, jamais répété avant d'avoir tout vu ---------- */
  var RUB = { 'Mindset': '🧠', 'Nutrition': '🥗', 'Entraînement': '🏋️', 'Sommeil': '😴', 'Corps': '🫀', 'Matériel': '🧰' };
  var TYPES = ['citation', 'article', 'quiz', 'astuce', 'produit', 'quiz', 'article'];
  var ITEMS = []; try { ITEMS = JSON.parse(localStorage.getItem('nk_kn_cache') || '[]'); } catch (e) {}
  function lsj(c, d) { try { var x = JSON.parse(localStorage.getItem(c)); return x == null ? d : x; } catch (e) { return d; } }
  function lss(c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} }
  /* ---------- État du Savoir conservé côté serveur (changement d'appareil) ---------- */
  var PRET = false, SYNC_OK = false, tSync = null, ESC = function (s) { return String(s); };
  function etatLocal() { return { vus: lsj('nk_kn_vus', []), jour: lsj('nk_kn_jour', null), rep: lsj('nk_kn_rep', {}), tr: lsj('nk_kn_try', {}), lus: lsj('nk_kn_lus', {}), seed: lsj('nk_kn_seed', 0) }; }
  function sauveSrv() {
    if (!API || !SYNC_OK) return;
    clearTimeout(tSync);
    tSync = setTimeout(function () { try { API({ a: 'kn_etat', op: 'sauver', etat: etatLocal() }).catch(function () {}); } catch (e) {} }, 700);
  }
  function lssS(c, v) { lss(c, v); sauveSrv(); }
  function lireSrv(cb) {
    var fait = false, fin = function () { if (!fait) { fait = true; cb(); } };
    setTimeout(fin, 6000);
    try {
      API({ a: 'kn_etat', op: 'lire' }).then(function (j) {
        var e = j && j.ok && j.etat;
        if (e) {
          var vide = !(e.vus && e.vus.length) && !e.seed;
          if (vide) { SYNC_OK = true; if (lsj('nk_kn_vus', []).length || lsj('nk_kn_seed', 0)) sauveSrv(); }
          else {
            lss('nk_kn_vus', e.vus || []); if (e.jour) lss('nk_kn_jour', e.jour);
            lss('nk_kn_rep', e.rep || {}); lss('nk_kn_try', e.tr || {}); lss('nk_kn_lus', e.lus || {});
            if (e.seed) lss('nk_kn_seed', e.seed);
            SYNC_OK = true;
          }
        }
        fin();
      }).catch(fin);
    } catch (e) { fin(); }
  }
  function estLu(it) { return !!lsj('nk_kn_lus', {})[it.id] || lsj('nk_kn_rep', {})[it.id] != null; }
  function marqueLu(id) { var l = lsj('nk_kn_lus', {}); if (!l[id]) { l[id] = 1; lssS('nk_kn_lus', l); } }
  function titreKn(it) { return it.t || it.q || (it.p && it.p[0]) || ''; }
  function graine() { var g = lsj('nk_kn_seed', 0); if (!g) { g = 1 + Math.floor(Math.random() * 4294967294); lssS('nk_kn_seed', g); } return g; }
  function rng(a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function contenuDuJour() {
    if (!ITEMS.length || !PRET) return null;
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
    vus.push(it.id); lssS('nk_kn_vus', vus.slice(-400)); lssS('nk_kn_jour', { k: k, id: it.id });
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
      return '<a class="s" href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:0 8px 8px 0;padding:10px 14px;text-decoration:underline;font-weight:800;color:#a3e635">🛒 ' + esc(x.l || 'Acheter') + '</a>';
    }).join('') + '<p class="notes" style="margin:2px 0 0">NEYKRA ne touche aucune commission sur ces liens : ils sont là pour t’aider à bien choisir.</p></div>';
  }
  function carteKn(it, esc) {
    var ent = '<span style="font-size:12px;font-weight:700;letter-spacing:.04em;color:#c4b5fd;text-transform:uppercase">' + (RUB[it.r] || '💡') + ' ' + esc(it.r) + (it.type === 'quiz' ? ' · mini-quiz' : it.type === 'citation' ? ' · mindset' : it.type === 'astuce' ? ' · astuce' : it.type === 'produit' ? (it.r === 'Nutrition' ? ' · complément' : ' · accessoire') : '') + '</span>';
    var st = 'margin-bottom:10px;border-color:#a78bfa;background:#242132';
    if (it.type === 'citation') return '<div class="card" style="' + st + '">' + ent + '<p style="margin:10px 0 0;font-size:20px;line-height:1.35;font-weight:700">' + (it.a ? '« ' : '') + esc(it.p[0]) + (it.a ? ' »' : '') + '</p>' + (it.a ? '<p style="margin:8px 0 0;font-weight:700">— ' + esc(it.a) + '</p>' : '') + (it.vo ? '<p class="notes" style="margin:4px 0 0;font-style:italic">' + esc(it.vo) + '</p>' : '') + (it.c ? '<p class="notes" style="margin:10px 0 0">' + esc(it.c) + '</p>' : '') + btnLu(it) + (window.NK_DECOUVRIR ? window.NK_DECOUVRIR.bouton(it.r) : '') + '</div>';
    if (it.type === 'quiz') {
      var rep = lsj('nk_kn_rep', {})[it.id];
      return '<div class="card" style="' + st + '" data-kn="' + esc(it.id) + '">' + ent + '<p style="margin:10px 0;font-weight:700">' + esc(it.q) + '</p>' +
        it.o.map(function (o, i) { return '<button class="s" data-qi="' + i + '" style="width:100%;margin-bottom:6px;text-align:left"' + (rep != null ? ' disabled' : '') + '>' + esc(o) + '</button>'; }).join('') + '<p class="notes" data-qe style="margin:8px 0 0"></p><div data-plus' + (rep != null ? '' : ' hidden') + '>' + (window.NK_DECOUVRIR ? window.NK_DECOUVRIR.bouton(it.r) : '') + '</div></div>';
    }
    return '<details class="card" data-kid="' + esc(it.id) + '" style="' + st + '"><summary style="list-style:none;cursor:pointer">' + ent + imgKn(it, esc) + '<div style="font-weight:700;font-size:17px;margin-top:6px">' + esc(it.t) + '</div><div class="notes" style="margin-top:4px">⏱ Lecture ' + (it.min || 1) + ' min · touche pour lire</div></summary>' +
      it.p.map(function (t) { return '<p style="margin:10px 0 0">' + esc(t) + '</p>'; }).join('') + achatKn(it, esc) + (window.NK_DECOUVRIR ? window.NK_DECOUVRIR.bouton(it.r) : '') + '</details>';
  }
  var AC2 = null;
  function sonQ(t) {
    try {
      if (localStorage.getItem('nk_son') === '0') return;
      var a = AC2 || (AC2 = new (window.AudioContext || window.webkitAudioContext)()); if (a.state === 'suspended') a.resume();
      var N = { ok: [[659, 0, 0.14, 'triangle'], [988, 0.12, 0.16, 'triangle'], [1319, 0.26, 0.4, 'sine']], err: [[392, 0, 0.16, 'triangle'], [294, 0.15, 0.32, 'triangle']], fin: [[330, 0, 0.24, 'sine'], [277, 0.24, 0.24, 'sine'], [220, 0.48, 0.6, 'sine']] }[t];
      N.forEach(function (n) {
        var o = a.createOscillator(), g = a.createGain(), s0 = a.currentTime + n[1];
        o.type = n[3]; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, s0); g.gain.exponentialRampToValueAtTime(0.16, s0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s0 + n[2]);
        o.connect(g); g.connect(a.destination); o.start(s0); o.stop(s0 + n[2] + 0.05);
      });
    } catch (e) {}
  }
  function brancherQuiz(v, it) {
    var bloc = v.querySelector('[data-kn]'); if (!bloc || !it || it.type !== 'quiz') return;
    var tent = function () { return lsj('nk_kn_try', {})[it.id]; };
    var fin = function (choix, calme) {
      Array.prototype.forEach.call(bloc.querySelectorAll('[data-qi]'), function (b) {
        var i = +b.dataset.qi; b.disabled = true;
        if (i === it.ok) { b.style.borderColor = '#22c55e'; b.style.background = 'rgba(34,197,94,.16)'; }
        else if (i === choix || i === tent()) { b.style.borderColor = '#e5484d'; b.style.background = 'rgba(229,72,77,.16)'; }
      });
      bloc.querySelector('[data-qe]').textContent = (choix === it.ok ? (tent() != null ? '✅ Bonne réponse, à la deuxième tentative. ' : '✅ Bonne réponse. ') : '❌ Pas cette fois. ') + it.e;
      var plus = bloc.querySelector('[data-plus]'); if (plus) plus.hidden = false;
      if (!calme) sonQ(choix === it.ok ? 'ok' : 'fin');
    };
    var erreur1 = function (i) {
      var b = bloc.querySelector('[data-qi="' + i + '"]');
      if (b) { b.disabled = true; b.style.borderColor = '#e5484d'; b.style.background = 'rgba(229,72,77,.16)'; }
      bloc.querySelector('[data-qe]').textContent = '❌ Erreur. Recommence : tu as droit à une deuxième chance.';
    };
    var rep = lsj('nk_kn_rep', {})[it.id]; if (rep != null) fin(rep, true);
    else if (tent() != null) erreur1(tent());
    Array.prototype.forEach.call(bloc.querySelectorAll('[data-qi]'), function (b) {
      b.onclick = function () {
        var i = +b.dataset.qi;
        if (i === it.ok || tent() != null) { if(i===it.ok)window.NK_MENSUEL?.savoir(it.id,'quiz'); var r = lsj('nk_kn_rep', {}); r[it.id] = i; lssS('nk_kn_rep', r); fin(i); }
        else { var t = lsj('nk_kn_try', {}); t[it.id] = i; lssS('nk_kn_try', t); erreur1(i); sonQ('err'); }
      };
    });
  }
  function chargerKn(api) {
    if (!api) return;
    lireSrv(function () { PRET = true; chargerItems(api); rafraichirInfosAccueil(); });
  }
  function chargerItems(api) {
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
      ITEMS = out; lss('nk_kn_cache', ITEMS); rafraichirInfosAccueil();
    }).catch(function () {});
  }

  function btnLu(it) {
    return lsj('nk_kn_lus', {})[it.id] ? '<p class="notes" style="margin:10px 0 0">✓ Rangée dans la bibliothèque</p>'
      : '<button type="button" class="s" data-lu="' + it.id + '" style="margin-top:10px;min-height:44px">✓ Lu, ranger dans la bibliothèque</button>';
  }
  function itemParId(id) { for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i]; return null; }
  function knJour(it, esc) {
    if (!estLu(it)) return carteKn(it, esc);
    return '<div data-wrap="' + esc(it.id) + '"><div class="card" style="margin-bottom:10px;border-color:#a78bfa;background:#242132"><p class="notes" style="margin:0 0 8px">✅ Fiche du jour lue : elle est rangée dans la bibliothèque.</p>' +
      '<button type="button" class="s" data-relire="' + esc(it.id) + '" style="min-height:44px">📖 Relire la fiche savoir d’aujourd’hui</button></div></div>';
  }
  /* Fiches déjà montrées au client (hors fiche du jour pas encore lue), triées par rubrique puis par titre. */
  function bibItems() {
    var vu = lsj('nk_kn_vus', []), j = lsj('nk_kn_jour', null), tid = j && j.k === jour(new Date()) ? j.id : null, out = [];
    ITEMS.forEach(function (it) { if (vu.indexOf(it.id) < 0) return; if (it.id === tid && !estLu(it)) return; out.push(it); });
    out.sort(function (a, b) { return String(a.r || '').localeCompare(String(b.r || ''), 'fr') || titreKn(a).localeCompare(titreKn(b), 'fr'); });
    return out;
  }
  function majBibBtn(v) { var b = v.querySelector('#kn-bib-btn'); if (b) b.textContent = '📚 Bibliothèque des fiches de savoir (' + bibItems().length + ')'; }
  function rendreBib(v, rub) {
    var box = v.querySelector('#kn-bib'); if (!box) return;
    var l = bibItems(), rs = [], esc = ESC;
    l.forEach(function (x) { if (rs.indexOf(x.r) < 0) rs.push(x.r); });
    var f = rub ? l.filter(function (x) { return x.r === rub; }) : l;
    var chip = function (r, txt) { var on = (rub || '') === r; return '<button type="button" class="s" data-bib-r="' + esc(r) + '" style="min-height:40px;padding:6px 12px;' + (on ? 'border-color:#0770f9;background:rgba(7,112,249,.22);font-weight:800' : '') + '">' + txt + '</button>'; };
    var h = '';
    if (l.length) h += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0">' + chip('', 'Toutes (' + l.length + ')') + rs.map(function (r) { return chip(r, (RUB[r] || '💡') + ' ' + esc(r)); }).join('') + '</div>';
    h += f.length ? f.map(function (x) { return '<div data-wrap="' + esc(x.id) + '">' + carteKn(x, esc) + '</div>'; }).join('') : '<p class="notes">Aucune fiche pour l’instant. Celles que tu lis ou auxquelles tu réponds se rangent ici.</p>';
    box.innerHTML = h;
    f.forEach(function (x) { if (x.type === 'quiz') { var w = box.querySelector('[data-wrap="' + x.id + '"]'); if (w) brancherQuiz(w, x); } });
  }
  function brancherBib(v) {
    if (v.__kn) return; v.__kn = 1;
    v.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.kid && d.open) { marqueLu(d.dataset.kid); majBibBtn(v); } }, true);
    v.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-lu],[data-bib-r],#kn-bib-btn,[data-relire]') : null; if (!t) return;
      if (t.dataset.lu) { window.NK_MENSUEL?.savoir(t.dataset.lu,'lu'); marqueLu(t.dataset.lu); t.outerHTML = '<p class="notes" style="margin:10px 0 0">✓ Rangée dans la bibliothèque</p>'; majBibBtn(v); }
      else if (t.id === 'kn-bib-btn') { var b = v.querySelector('#kn-bib'); if (b.style.display === 'none') { b.style.display = 'block'; rendreBib(v, ''); } else b.style.display = 'none'; t.setAttribute('aria-expanded', b.style.display === 'block' ? 'true' : 'false'); }
      else if (t.hasAttribute('data-bib-r')) rendreBib(v, t.dataset.bibR);
      else if (t.hasAttribute('data-relire')) { var it = itemParId(t.dataset.relire), w = t.closest('[data-wrap]'); if (it && w) { w.innerHTML = carteKn(it, ESC); brancherQuiz(w, it); } }
    });
  }
  window.nkInfosNonLues = function () {
    var lus = vus();
    return messages().filter(function (x) { return !lus.includes(x.id); }).length;
  };

  function noterLecture(id) {
    var lus = vus();
    if (!lus.includes(id)) lss(CLE, lus.concat(id).slice(-60));
    window.dispatchEvent(new Event('nk-infos-accueil'));
  }

  function rafraichirInfosAccueil() {
    window.dispatchEvent(new Event('nk-infos-accueil'));
    var v = document.querySelector('#aj-infos');
    if (v && v._rafraichir && !v.querySelector('details[open]') && !document.getElementById('nk-savoir-dialog')?.open) v._rafraichir();
  }

  window.rendreInfosAccueil = function (v, esc, ouvrirOnglet) {
    ESC = esc;
    brancherBib(v.closest('#vue') || v);
    var ms = messages(), fiche = ms.find(function (x) { return x.kn; });
    v._rafraichir = function () { window.rendreInfosAccueil(v, esc, ouvrirOnglet); };
    v.innerHTML = ms.length ? '<section class="aj-infos" aria-label="Rappels et fiche du jour">' +
      ms.filter(function (x) { return !x.kn && !x.bilan && !(!x.bilan && window.NK_ST?.photos==='fait' && window.NK_ST?.mesures==='fait'); }).map(function (x) {
        return '<article class="card" data-rappel="' + esc(x.id) + '"><strong>' + esc(x.t) + '</strong><p class="notes">' + esc(x.x) + '</p>' +
          (x.bilan ? boutonOnglet('bilan','Accéder à mon bilan') : boutonOnglet('photos','Ouvrir mes photos')) + '</article>';
      }).join('') + (fiche ? '<button type="button" class="card aj-savoir aj-savoir-open" aria-haspopup="dialog"><strong>📚 Fiche Savoir du jour</strong><small>' +
        esc(fiche.t) + '</small></button>' : '') + '</section>' : '';
    if (window.NK_DECOUVRIR) v.insertAdjacentHTML('beforeend', '<button type="button" class="dc-plus" data-decouvrir=""><strong>✨ Découvrir</strong><small>Des sujets courts à faire défiler</small></button>');
    v.querySelectorAll('[data-msg-onglet]').forEach(function (b) {
      b.onclick = function () { noterLecture(b.closest('[data-rappel]').dataset.rappel); ouvrirOnglet(b.dataset.msgOnglet); };
    });
    var bouton = v.querySelector('.aj-savoir');
    if (bouton) bouton.onclick = function () {
      if(document.querySelector('dialog[open]'))return;
      var dlg=document.createElement('dialog');dlg.id='nk-savoir-dialog';dlg.setAttribute('aria-labelledby','nk-savoir-title');
      dlg.innerHTML='<header><strong id="nk-savoir-title">Fiche Savoir du jour</strong><button type="button" class="s" aria-label="Fermer">✕</button></header><div data-aj-fiche></div>';
      var contenu=dlg.querySelector('[data-aj-fiche]');
      contenu.innerHTML=carteKn(fiche.kn,esc);brancherBib(dlg);brancherQuiz(contenu,fiche.kn);contenu.querySelectorAll('details[data-kid]').forEach(d=>d.open=true);
      var vue=v.closest('#vue'), observer=new MutationObserver(function(){if(!v.isConnected||vue?.dataset.tab!=='aujourdhui'||window.NK_ACCESS_READY?.()!==true)dlg.close();});
      dlg.addEventListener('close',function(){observer.disconnect();dlg.remove();if(bouton.isConnected)bouton.focus({preventScroll:true});},{once:true});
      dlg.querySelector('button').onclick=()=>dlg.close();
      document.body.append(dlg);dlg.showModal();
      if(vue)observer.observe(vue,{childList:true,subtree:true,attributes:true,attributeFilter:['data-tab']});
      noterLecture(fiche.id);
      if(window.NK_SUCCES)window.NK_SUCCES.savoirLu();
    };
  };

  window.rendreMessagerie = function (v, api, esc, navigation) {
    ESC = esc; if (api && !API) { API = api; chargerKn(api); }
    var h = '<h1>Rappels essentiels</h1>';
    h += '<button type="button" class="s" id="kn-bib-btn" style="width:100%;min-height:48px;margin:6px 0 4px;text-align:left">📚 Bibliothèque des fiches de savoir (' + bibItems().length + ')</button><div id="kn-bib" style="display:none"></div>' + (window.NK_DECOUVRIR ? window.NK_DECOUVRIR.bouton('') : '');
    var video = navigation && /^[A-Za-z0-9_-]{11}$/.test(navigation.videoBilan || '') ? navigation.videoBilan : '';
    v.innerHTML = h + '<div class="msg-rappels">'+rappels(video)+'</div>';
    v.querySelectorAll('[data-msg-onglet]').forEach(function (b) {
      b.onclick = function () { if (navigation) navigation.naviguer(b.dataset.msgOnglet); };
    });
    brancherGuideVideo(v,esc);
    brancherBib(v);
  };

  var API = null;
  window.nkMsgInit = function (api) { API = api; chargerKn(api); };
})();


