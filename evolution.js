/* Onglet « Évolution » : charges, répétitions et tonnage par séance (action API « evolution », lecture seule). */
(function () {
  'use strict';
  var E = { data: null, s: null, scope: '', log: null, img: new Map() };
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
  var format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 12 });
  function fmt(x) { return x == null ? '—' : format.format(x); }

  function semaine(esc, o) {
    var ch = '';
    for (var j = 0; j < o.r.length; j++) {
      if (o.r[j] == null && o.k[j] == null) continue;
      ch += '<i><em>Série ' + (j + 1) + '</em>' + fmt(o.r[j]) + ' × ' + fmt(o.k[j]) + ' kg</i>';
    }
    return '<div class="ev-sem" data-semaine="' + o.w + '"><div class="ev-h"><div>Semaine ' + o.w + '</div><span>' +
      (o.t == null ? '—' : fmt(o.t) + ' kg') + '</span></div>' +
      (ch ? '<div class="ev-ch">' + ch + '</div>' : '') +
      (o.nm ? '<div class="ev-nm">Exercice à cette date · ' + esc(o.nm) + '</div>' : '') +
      (o.m ? '<div class="ev-rem"><b>Remarques</b><br>' + esc(o.m) + '</div>' : '') + '</div>';
  }

  function exo(esc, ex, cur) {
    var h = '<div class="ev-box" data-e="' + ex.e + '"><img hidden class="ev-img" alt="Illustration de ' + esc(ex.nom) + '"><div class="ev-nom">' + esc(ex.nom) + '</div>';
    h += '<div class="ev-best"><span>Record de performance</span><strong>' +
      (ex.best ? fmt(ex.best.r) + ' reps × ' + fmt(ex.best.k) + ' kg' : '—') + '</strong>' +
      (ex.best ? '<small>S' + ex.best.w + '</small>' : '') + '</div>';
    var parSemaine = new Map((ex.sem || []).map(function (o) { return [o.w, o]; }));
    h += '<details class="ev-plus"><summary>Performances et remarques · 26 semaines</summary>' +
      Array.from({ length: 26 }, function (_, i) {
        var w = i + 1, o = parSemaine.get(w);
        return semaine(esc, o || { w: w, r: [], k: [] });
      }).join('') + '</details>';
    if (cur && parSemaine.has(cur)) h += '<div class="lib">Semaine en cours</div>' + semaine(esc, parSemaine.get(cur));
    return h + '</div>';
  }

  function total(sc) {
    var t = new Map(sc.tot || []);
    return '<details class="ev-box"><summary>Tonnage de la séance · 26 semaines</summary>' +
      Array.from({ length: 26 }, function (_, i) {
        var n = t.get(i + 1);
        return '<div class="ev-tot"><span>Semaine ' + (i + 1) + '</span><b>' + (n == null ? '—' : fmt(n) + ' kg') + '</b></div>';
      }).join('') + '</details>';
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
    var cle = E.scope + '|' + si + '|' + e + '|' + nom;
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
  function dessiner(v, api, esc) {
    var d = E.data;
    if (!d) { v.innerHTML = '<h1>Évolution</h1><div class="vide">Chargement…</div>'; return; }
    if (!d.ok) { v.innerHTML = '<h1>Évolution</h1><div class="vide">Évolution indisponible pour le moment.</div>'; return; }
    var S = d.seances || [];
    if (!S.length) { v.innerHTML = '<h1>Évolution</h1><div class="vide">Aucune séance dans ton programme.</div>'; return; }
    var ids = S.map(function (x) { return x.i; });
    if (ids.indexOf(E.s) < 0) {
      E.s = ids.indexOf(E.log) >= 0 ? E.log : ids[0];
    }
    var sc = S.filter(function (x) { return x.i === E.s; })[0];
    var h = '<h1>Évolution</h1><div class="lib" style="margin:-4px 0 6px">Choisis une séance pour voir l’évolution de tes charges, répétitions et tonnage.</div>' +
      '<label><span class="lib">Séance</span><select class="ev-sel" id="ev-s">' + S.map(function (x) { return '<option value="' + x.i + '"' + (x.i === E.s ? ' selected' : '') + '>' + 'Séance ' + (x.i + 1) + (x.titre && x.titre !== 'Séance ' + (x.i + 1) ? ' · ' + esc(x.titre) : '') + '</option>'; }).join('') + '</select></label>';
    if (!d.exact) h += '<p class="lib">Historique fourni par la version actuelle du serveur.</p>';
    h += '<p class="lib">Le tonnage suit le volume de la séance. Vérifie le nombre de séries et les remarques avant de comparer deux semaines.</p>';
    h += total(sc) + sc.exos.map(function (ex) { return exo(esc, ex, d.cur); }).join('');
    v.innerHTML = h;
    v.querySelector('#ev-s').onchange = function () {
      E.s = +this.value; try { localStorage.setItem(E.scope + ':evo-s', JSON.stringify(E.s)); } catch (e) {}
      dessiner(v, api, esc);
    };
    chargerImages(v, api, E.s, sc);
  }

  window.rendreEvolution = function (v, api, esc, scope, seance) {
    if (E.scope !== scope) {
      E.scope = scope; E.data = null; E.s = null; E.img.clear();
      try {
        E.data = JSON.parse(localStorage.getItem(scope + ':evo') || 'null');
        E.s = JSON.parse(localStorage.getItem(scope + ':evo-s') || 'null');
      } catch (e) {}
    }
    E.log = seance;
    dessiner(v, api, esc);
    api({ a: 'evolution' }).then(function (j) {
      if (E.scope !== scope) return;
      var avant = JSON.stringify(E.data);
      E.data = j;
      try { localStorage.setItem(scope + ':evo', JSON.stringify(j)); } catch (e) {}
      if (JSON.stringify(j) !== avant && v.dataset.tab === 'evolution') dessiner(v, api, esc);
    }).catch(function () {
      if (E.scope === scope && !E.data && v.dataset.tab === 'evolution') {
        E.data = { ok: false }; dessiner(v, api, esc);
      }
    });
  };
})();
