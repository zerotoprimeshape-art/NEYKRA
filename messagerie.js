/* Onglet « Messages » : messages du jour (calculés sur l'appareil), bulle de non-lus et rappels essentiels. Aucun appel serveur. */
(function () {
  var CLE = 'nk_msg_vus';
  var RAPPELS = [
    ['📝', 'Ton bilan', [
      'Ton bilan se fait chaque samedi.',
      'Avant, remplis chaque jour ton suivi : entraînement, alimentation, poids, pas, sommeil et biofeedback.',
      'Le jour du bilan, ouvre l’onglet Bilan et réponds aux questions.'
    ]],
    ['🎥', 'Vidéos d’exécution', [
      'Filme en 1080p HD à 30 i/s : Réglages › Caméra › Enregistrer une vidéo.',
      'Rogne la vidéo dans ta galerie (Photos › Modifier) avant de l’envoyer.',
      'Envoie-la depuis l’onglet Corrections, avec « Envoyer une vidéo à mon coach ».'
    ]],
    ['📸', 'Photos et mensurations (semaines 8, 16 et 24)', [
      'Fais-les le vendredi matin, à jeun, après être passé aux toilettes. Si tu oublies, fais-les le samedi : c’est le dernier délai.',
      'Même endroit, devant un mur ou un rideau uni, même lumière, même distance, téléphone à hauteur de nombril.',
      'Filme une courte vidéo, puis capture les images dans ta galerie, sans les rogner.',
      'Note tes mensurations dans les notes de ton téléphone pour les reporter le jour du bilan.'
    ]],
    ['⭐', 'Partage tes victoires', [
      'Un pantalon qui flotte, un repas, une vidéo dont tu es fier : tague @neykra_coaching sur Instagram, avec une petite annotation. Je pourrai le partager en story.'
    ]]
  ];

  function vus() { try { return JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { return []; } }
  function jour(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* Samedi de la semaine en cours (le samedi précédent si on est dimanche), comme dans l'onglet Photos. */
  function samediIso() { var d = new Date(), j = d.getDay(); d.setDate(d.getDate() + (j === 0 ? -1 : 6 - j)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /* Photos déjà envoyées cette semaine (liste mise en cache par l'onglet Photos). */
  function photosFaites() { try { var c = JSON.parse(localStorage.getItem('nk_ph') || '{}'), sa = samediIso(); return (c.liste || []).some(function (p) { return p.date === sa; }); } catch (e) { return false; } }

  /* Messages du jour : photos et mensurations (S8/16/24, vendredi et samedi), bilan (samedi), suivi du soir (après 20 h). */
  function messages() {
    var d = new Date(), j = d.getDay(), h = d.getHours(), k = jour(d), m = [];
    var sem = parseInt(String((document.querySelector('#sem') || {}).textContent || '').replace(/\D/g, ''), 10);
    if ((sem === 8 || sem === 16 || sem === 24) && (j === 5 || j === 6) && !photosFaites()) {
      m.push({ id: 'ph-' + sem + '-' + k, t: '📸📏 Photos et mensurations de la semaine ' + sem,
        x: (j === 6 ? 'Dernier délai aujourd’hui. ' : 'À faire demain matin à jeun, après être passé aux toilettes, samedi au plus tard. ') + 'Ajoute ensuite tes photos dans l’onglet Photos.' });
    }
    if (j === 6) m.push({ id: 'bilan-' + k, t: '📝 C’est jour de bilan', x: 'Vérifie que tes journées de la semaine sont remplies, puis ouvre l’onglet Bilan.' });
    var kn = contenuDuJour(); if (kn) m.push({ id: 'kn-' + k, t: kn.t, x: '', kn: kn });
    if (h >= 20) m.push({ id: 'soir-' + k, t: '🌙 Ton suivi du jour', x: 'Avant de dormir, pense à compléter ton alimentation, tes pas et ton biofeedback du jour.' });
    return m;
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
    var v = vus(), n = messages().filter(function (x) { return v.indexOf(x.id) < 0; }).length, b = bt.querySelector('.bulle');
    if (!n) { if (b) b.parentNode.removeChild(b); return; }
    if (!b) {
      b = document.createElement('span'); b.className = 'bulle';
      b.style.cssText = 'position:absolute;top:4px;right:4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font:700 11px/18px sans-serif;text-align:center;box-sizing:border-box';
      bt.style.position = 'relative'; bt.appendChild(b);
    }
    b.textContent = n;
  }

  window.rendreMessagerie = function (v, api, esc) {
    if (api && !API) { API = api; chargerKn(api); }
    var ms = messages(), h = '<h1>💬 Messages</h1>';
    h += ms.length ? '<h2>Aujourd’hui</h2>' + ms.map(function (x) { if (x.kn) return carteKn(x.kn, esc); return '<div class="card" style="margin-bottom:10px"><b>' + esc(x.t) + '</b><p class="notes" style="margin:6px 0 0">' + esc(x.x) + '</p></div>'; }).join('') : '<p class="notes">Aucun nouveau message.</p>';
    h += '<h2 style="margin-top:18px">Rappels essentiels</h2>';
    RAPPELS.forEach(function (r) {
      h += '<details class="card" style="margin-bottom:10px"><summary style="font-weight:700;font-size:16px">' + r[0] + ' ' + esc(r[1]) + '</summary><ul style="margin:10px 0 0;padding-left:20px">' +
        r[2].map(function (t) { return '<li style="margin:6px 0">' + esc(t) + '</li>'; }).join('') + '</ul></details>';
    });
    v.innerHTML = h;
    try { var u = vus(); ms.forEach(function (x) { if (u.indexOf(x.id) < 0) u.push(x.id); }); localStorage.setItem(CLE, JSON.stringify(u.slice(-60))); } catch (e) {}
    brancherQuiz(v, (ms.filter(function (x) { return x.kn; })[0] || {}).kn);
    badge();
  };

  var API = null;
  window.nkMsgInit = function (api) { API = api; chargerKn(api); };
  setTimeout(badge, 1500);
  setInterval(badge, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) badge(); });
})();
