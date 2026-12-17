/* Onglet « Évolution » : charges, répétitions et tonnage par séance (action API « evolution », lecture seule). */
(function () {
  'use strict';
  var CLE = 'nk_evo', CLE_S = 'nk_evo_s', E = { data: null, s: null, img: new Map(), file: Promise.resolve() };
  var st = document.createElement('style');
  st.textContent =
    '.ev-sel{width:100%;box-sizing:border-box;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:12px;padding:12px;font:700 16px var(--font);margin:6px 0 10px}' +
    '.ev-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0}.ev-box h2{margin:0 0 8px;font-size:15px}' +
    '.ev-tot{display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-size:15px}.ev-tot span{color:var(--mut)}.ev-tot b{font-weight:800}' +
    '.ev-nom{font:800 16px var(--font);margin:0 0 8px;line-height:1.25}' +
    '.ev-img{display:block;width:100%;max-height:170px;object-fit:contain;border-radius:10px;background:var(--card2);margin:0 0 10px}' +
    '.ev-best{background:var(--card2);border-radius:10px;padding:9px 12px;font-size:15px;margin:6px 0;display:flex;justify-content:space-between;gap:8px;align-items:baseline}.ev-best small{color:var(--mut);font-size:12px}' +
    '.ev-prog{font:700 14px var(--font);margin:6px 0 2px}.ev-prog.m{color:var(--mut);font-weight:600}' +
    '.ev-aide{margin:6px 0 4px;font-size:12px;color:var(--mut);line-height:1.45}.ev-aide summary{cursor:pointer;font-weight:700;color:var(--acc2)}' +
    '.ev-sem{border-top:1px solid var(--line);padding:9px 0}.ev-sem:first-of-type{border-top:0}' +
    '.ev-h{display:flex;justify-content:space-between;gap:8px;font:700 14px var(--font)}.ev-h span{color:var(--mut);font-weight:600}' +
    '.ev-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.ev-ch i{font-style:normal;background:var(--card2);border-radius:8px;padding:4px 9px;font-size:13px;font-weight:700}.ev-ch i em{font-style:normal;color:var(--mut);font-weight:600;margin-right:4px}' +
    '.ev-rem{margin-top:6px;font-size:13px;color:var(--mut);white-space:pre-line;line-height:1.4}.ev-nm{margin-top:4px;font-size:12px;color:var(--mut)}' +
    '.ev-plus{margin-top:6px}.ev-plus>summary{cursor:pointer;font:700 13px var(--font);color:var(--acc2);padding:6px 0}';
  document.head.appendChild(st);
  try { E.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}
  try { E.s = JSON.parse(localStorage.getItem(CLE_S) || 'null'); } catch (e) {}

  function fmt(x) { return x == null ? '' : String(Math.round(x * 100) / 100).replace('.', ','); }
  function milliers(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function signe(n) { return (n > 0 ? '+' : '') + fmt(n).replace('-', '−'); }

  function semaine(esc, o) {
    var ch = '';
    for (var j = 0; j < o.r.length; j++) {
      if (o.r[j] == null && o.k[j] == null) continue;
      ch += '<i><em>S' + (j + 1) + '</em>' + (o.r[j] == null ? '—' : fmt(o.r[j])) + ' × ' + (o.k[j] == null ? '—' : fmt(o.k[j])) + ' kg</i>';
    }
    return '<div class="ev-sem"><div class="ev-h"><div>Semaine ' + o.w + '</div><span>' + (o.t > 0 ? milliers(o.t) + ' kg' : '—') + '</span></div>' +
      (ch ? '<div class="ev-ch">' + ch + '</div>' : '') +
      (o.nm ? '<div class="ev-nm">Autre exercice à cette date : ' + esc(o.nm) + '</div>' : '') +
      (o.m ? '<div class="ev-rem">' + esc(o.m) + '</div>' : '') + '</div>';
  }

  function exo(esc, ex, i) {
    var h = '<div class="ev-box" data-e="' + ex.e + '"><img hidden class="ev-img" alt="Illustration de ' + esc(ex.nom) + '"><div class="ev-nom">' + esc(ex.nom) + '</div>';
    if (!ex.sem.length) return h + '<div class="nk-etat-vide">Pas encore de données pour cet exercice.</div></div>';
    h += ex.best
      ? '<div class="ev-best"><span>🏆 ' + fmt(ex.best.r) + ' reps × ' + fmt(ex.best.k) + ' kg</span><small>semaine ' + ex.best.w + '</small></div>'
      : '<div class="ev-best"><span>🏆 —</span><small>aucune série de 5 à 15 reps</small></div>';
    h += ex.prog
      ? '<div class="ev-prog">' + signe(ex.prog.dk) + ' kg · ' + signe(ex.prog.dp) + ' % de tonnage</div>'
      : '<div class="ev-prog m">Référence initialisée — il faut au moins 2 semaines avec des charges pour mesurer ta progression.</div>';
    h += '<details class="ev-aide"><summary>Comment c’est calculé ?</summary>' +
      '<div style="margin-top:4px"><b>Progression</b> : écart entre ta première et ta dernière semaine enregistrées, pour cet exercice. En kg : la charge la plus lourde de la semaine. En % : le tonnage de l’exercice (reps × kg de toutes les séries, additionnés).<br>' +
      '<b>Meilleure performance</b> : parmi tes séries de 5 à 15 reps, celle qui a la meilleure force estimée (kg × (1 + reps ÷ 30), formule d’Epley).<br>' +
      '<b>Semaine en cours</b> : comptée dès que tu as saisi des répétitions.</div></details>';
    var liste = ex.sem.slice().reverse();
    h += liste.slice(0, 4).map(function (o) { return semaine(esc, o); }).join('');
    if (liste.length > 4) h += '<details class="ev-plus"><summary>Voir les semaines précédentes (' + (liste.length - 4) + ')</summary>' + liste.slice(4).map(function (o) { return semaine(esc, o); }).join('') + '</details>';
    return h + '</div>';
  }

  function total(esc, sc) {
    var t = sc.tot || [];
    if (!t.length) return '<div class="ev-box"><h2>📈 Tonnage total · 2 dernières semaines</h2><div class="nk-etat-vide">Pas encore de tonnage enregistré pour cette séance.</div></div>';
    var d = t.slice(-2), h = '<div class="ev-box"><h2>📈 Tonnage total · 2 dernières semaines</h2>';
    d.forEach(function (x) { h += '<div class="ev-tot"><span>Semaine ' + x[0] + '</span><b>' + milliers(x[1]) + ' kg</b></div>'; });
    if (d.length === 2 && d[0][1] > 0) { var p = (d[1][1] / d[0][1] - 1) * 100; h += '<div class="ev-tot"><span>Écart</span><b>' + signe(Math.round(p * 10) / 10) + ' %</b></div>'; }
    return h + '</div>';
  }

  /* Images d'exercices : sauvegardées sur l'appareil (IndexedDB) pour s'afficher tout de suite ; préchargées en arrière-plan, 3 à la fois. */
  var IDB = null, actifs = 0, attente = [];
  function idb() {
    if (!IDB) IDB = new Promise(function (ok) {
      try { var r = indexedDB.open('nk_ill', 1); r.onupgradeneeded = function () { r.result.createObjectStore('i'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); }
    });
    return IDB;
  }
  function idbGet(k) {
    return idb().then(function (d) {
      if (!d) return null;
      return new Promise(function (ok) { try { var q = d.transaction('i').objectStore('i').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; } catch (e) { ok(null); } });
    });
  }
  function idbPut(k, v) { return idb().then(function (d) { if (!d) return; try { d.transaction('i', 'readwrite').objectStore('i').put(v, k); } catch (e) {} }); }
  function pool(fn) {
    return new Promise(function (ok) {
      function go() { actifs++; var p; try { p = Promise.resolve(fn()); } catch (e) { p = Promise.resolve(null); } p.then(ok, function () { ok(null); }).then(function () { actifs--; var n = attente.shift(); if (n) n(); }); }
      if (actifs < 3) go(); else attente.push(go);
    });
  }
  function obtenir(api, si, e, nom) {
    var cle = si + '|' + e + '|' + nom;
    if (E.img.has(cle)) return E.img.get(cle);
    var p = idbGet(cle).then(function (v) {
      if (v) return v;
      return pool(function () {
        return api({ a: 'illustration_exercice', s: si, e: e }).then(function (j) { if (j && j.image) { idbPut(cle, j.image); return j.image; } return null; }).catch(function () { return null; });
      });
    });
    E.img.set(cle, p);
    p.then(function (v) { if (!v) E.img.delete(cle); });
    return p;
  }
  function chargerImages(v, api, si, sc) {
    var boxes = v.querySelectorAll('.ev-box[data-e]');
    function charger(box) {
      var e = +box.getAttribute('data-e'), nm = box.querySelector('.ev-nom'), nom = nm ? nm.textContent : '';
      obtenir(api, si, e, nom).then(function (img) {
        var im = box.querySelector('.ev-img');
        if (img && im && E.s === si && document.body.contains(box)) { im.src = img; im.hidden = false; }
      });
    }
    if (!('IntersectionObserver' in window)) { boxes.forEach(charger); return; }
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { obs.unobserve(x.target); charger(x.target); } });
    }, { rootMargin: '600px 0px' });
    boxes.forEach(function (b) { obs.observe(b); });
  }
  function precharger(api, d) {
    (d.seances || []).forEach(function (sc) { (sc.exos || []).forEach(function (ex) { obtenir(api, sc.i, ex.e, ex.nom); }); });
  }

  function dessiner(v, api, esc, lireSeancesLogbook) {
    var d = E.data;
    if (!d) { v.innerHTML = '<h1>Évolution</h1><div class="vide">Chargement…</div>'; return; }
    if (!d.ok) { v.innerHTML = '<h1>Évolution</h1><div class="vide">Évolution indisponible pour le moment.</div>'; return; }
    var S = d.seances || [];
    if (!S.length) { v.innerHTML = '<h1>Évolution</h1><div class="vide">Aucune séance dans ton programme.</div>'; return; }
    var titresLogbook = new Map((lireSeancesLogbook?.() || []).map(function (seance) {
      return [String(seance.i), String(seance.titre || '').trim()];
    }));
    var ids = S.map(function (x) { return x.i; });
    if (ids.indexOf(E.s) < 0) {
      var ls = null; try { ls = JSON.parse(localStorage.getItem('nk_s')); } catch (e) {}
      E.s = ids.indexOf(ls) >= 0 ? ls : ids[0];
    }
    var sc = S.filter(function (x) { return x.i === E.s; })[0];
    var h = '<h1>Évolution</h1><div class="lib" style="margin:-4px 0 6px">Choisis une séance pour voir l’évolution de tes charges, répétitions et tonnage.</div>' +
      '<select class="ev-sel" id="ev-s" aria-label="Séance">' + S.map(function (x) {
        var titre = titresLogbook.get(String(x.i)) || x.titre || ('Séance ' + (Number(x.i) + 1));
        return '<option value="' + x.i + '"' + (x.i === E.s ? ' selected' : '') + '>' + esc(titre) + '</option>';
      }).join('') + '</select>';
    h += total(esc, sc) + sc.exos.map(function (ex, i) { return exo(esc, ex, i); }).join('');
    v.innerHTML = h;
    v.querySelector('#ev-s').onchange = function () {
      E.s = +this.value; try { localStorage.setItem(CLE_S, JSON.stringify(E.s)); } catch (e) {}
      dessiner(v, api, esc, lireSeancesLogbook);
    };
    chargerImages(v, api, E.s, sc);
    setTimeout(function () { precharger(api, d); }, 1500);
  }

  window.rendreEvolution = function (v, api, esc, lireSeancesLogbook) {
    dessiner(v, api, esc, lireSeancesLogbook);
    api({ a: 'evolution' }).then(function (j) {
      var avant = JSON.stringify(E.data);
      E.data = j;
      try { localStorage.setItem(CLE, JSON.stringify(j)); } catch (e) {}
      var b = document.querySelector('#tabs button.on');
      if (JSON.stringify(j) !== avant && b && b.dataset.t === 'evolution') dessiner(document.querySelector('#vue'), api, esc, lireSeancesLogbook);
    }).catch(function () {
      var b = document.querySelector('#tabs button.on');
      if (!E.data && b && b.dataset.t === 'evolution') { E.data = { ok: false }; dessiner(document.querySelector('#vue'), api, esc, lireSeancesLogbook); }
    });
  };
})();
