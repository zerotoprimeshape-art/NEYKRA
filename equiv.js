/* Équivalences d'aliments (« Substituer ») et liste de courses (« Acheter ») : actions API equivalences et courses (lecture seule). */
(function () {
  'use strict';
  var CE = 'nk_eq2', CC = 'nk_courses';
  var autoroute = [
    { t: "Sodébo", items: [
      { n: "Salade Manhattan œuf, poulet rôti et fromage", l: "https://www.carrefour.fr/p/salade-manhattan-oeuf-poulet-roti-fromage-sodebo-3242274030056" },
      { n: "Sandwich club poulet rôti et mayo légère", l: "https://www.carrefour.fr/p/sandwich-club-poulet-roti-mayo-legere-sodebo-3242272866053" },
      { n: "Sandwichs pain suédois duo de saumon", l: "https://www.carrefour.fr/p/sandwichs-club-pain-suedois-duo-de-saumon-sodebo-3242272890751" },
      { n: "Sandwich club rosette", l: "https://www.carrefour.fr/p/sandwich-club-rosette-sodebo-3242272856559" },
      { n: "Wraper’s jambon mozzarella", l: "https://www.carrefour.fr/p/sandwich-wraper-s-facon-pizza-jambon-mozza-sodebo-3242271002544" },
      { n: "Wrap poulet, avocat et bacon", l: "https://www.carrefour.fr/p/sandwich-wrap-poulet-avocat-bacon-sodebo-3242271003206" },
      { n: "Wrap poulet, bacon et cheddar burger", l: "https://www.carrefour.fr/p/wrap-poulet-bacon-cheddar-burger-sodebo-3242273012053" }
    ] },
    { t: "Daunat", items: [
      { n: "Mini-sandwichs jambon emmental", l: "https://www.carrefour.fr/p/sandwichs-mini-jambon-emmental-daunat-3367651001884" },
      { n: "Sandwichs poulet emmental", l: "https://www.carrefour.fr/p/sandwichs-poulet-emmental-daunat-3367651001891" },
      { n: "Sandwich thon, fromage frais et ciboulette", l: "https://www.carrefour.fr/p/sandwich-thon-fromage-frais-ciboulette-daunat-3367651008104" },
      { n: "Wraps poulet façon fajitas", l: "https://www.carrefour.fr/p/wraps-poulet-facon-fajitas-daunat-3367651004274" }
    ] }
  ];
  function lire(c) { try { return JSON.parse(localStorage.getItem(c) || 'null'); } catch (e) { return null; } }
  function ecrire(c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function f1(x) { return (Math.round(x * 10) / 10).toString().replace('.', ','); }
  function cle(s) { return String(s || '').replace(/\s+/g, ' ').trim().toLowerCase(); }

  var st = document.createElement('style');
  st.textContent =
    '.eq-fond{z-index:40}.eq-fond .rp-feuille{max-height:92vh}' +
    '.eq-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}' +
    '.eq-ligne .nom{flex:1;min-width:0;font:600 15px var(--font);line-height:1.3}' +
    '.eq-ligne .qte{white-space:nowrap;text-align:right;font:700 15px var(--font)}' +
    '.eq-ligne button,.eq-ligne a{flex:none;min-height:44px;min-width:92px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;background:var(--btn);color:#fff;border:0;border-radius:12px;text-decoration:none;font:700 14px var(--font)}' +
    '.eq-cat{margin:14px 0 2px;font:800 15px var(--font)}' +
    '.eq-autoroute{margin:12px 0;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--card2)}' +
    '.eq-autoroute summary{min-height:44px;align-content:center;cursor:pointer;font-weight:800}.eq-autoroute[open]{padding-bottom:8px}' +
    '.eq-ref{margin:8px 0;padding:10px 12px;background:var(--card2);border-radius:12px}';
  document.head.appendChild(st);

  function ouvre(html, ferme) {
    var f = document.createElement('div');
    f.className = 'rp-fond eq-fond';
    f.innerHTML = '<div class="rp-feuille">' + html + '<button class="s" data-eq-x style="width:100%;margin-top:12px;min-height:48px">Fermer</button></div>';
    document.body.appendChild(f);
    var x = function () { if (f.parentNode) f.parentNode.removeChild(f); if (ferme) ferme(); };
    f.onclick = function (ev) { if (ev.target === f) x(); };
    f.querySelector('[data-eq-x]').onclick = x;
    return { el: f, ferme: x };
  }

  function charger(api, cache, action, ok) {
    var c = lire(cache);
    var enCache = Array.isArray(c?.cats);
    if (enCache) ok(c, false);
    api({ a: action }).then(function (j) {
      if (!Array.isArray(j?.cats)) { if (!enCache) ok(null, true); return; }
      ecrire(cache, j);
      ok(j, true);
    }).catch(function () { if (!enCache) ok(null, true); });
  }

  function ligneCourses(it) {
    var lien = /^https:\/\//i.test(String(it.l || ''));
    return '<div class="eq-ligne"><div class="nom">' + esc(it.n) + '</div>' +
      (lien ? '<a href="' + esc(it.l) + '" target="_blank" rel="noopener noreferrer" aria-label="Acheter ' +
        esc(it.n) + '">Acheter</a>' : '') + '</div>';
  }

  function sectionAutoroute() {
    return '<details class="eq-autoroute"><summary>Sur l’autoroute</summary>' +
      autoroute.map(function (c) {
        return '<h2 class="eq-cat">' + esc(c.t) + '</h2>' + c.items.map(ligneCourses).join('');
      }).join('') + '</details>';
  }

  function identifiantAchat(lien) {
    return String(lien || '').match(/-(\d{13})(?:[/?#]|$)/)?.[1];
  }

  function sectionsCourses(categories) {
    var idsAutoroute = new Set(autoroute.flatMap(function (c) { return c.items.map(function (it) { return identifiantAchat(it.l); }); }));
    return categories.map(function (c) {
      var items = (c.items || []).filter(function (it) { return !idsAutoroute.has(identifiantAchat(it.l)); });
      return items.length ? '<h2 class="eq-cat">' + esc(c.t) + '</h2>' + items.map(ligneCourses).join('') : '';
    }).join('');
  }

  /* Substitution : même apport calorique (catégories kcal) ou mêmes protéines (catégorie protéines). */
  function trouve(data, nom) {
    var k = cle(nom), res = [];
    (data.cats || []).forEach(function (c) {
      (c.items || []).forEach(function (it) { if (cle(it.n) === k) res.push({ cat: c, it: it }); });
    });
    return res;
  }
  function calc(cat, ref, qte) {
    var out = [];
    cat.items.forEach(function (it) {
      if (cle(it.n) === cle(ref.n)) return;
      var q2;
      if (cat.type === 'prot') { if (!(it.p > 0) || !(ref.p > 0)) return; q2 = qte * ref.p / it.p; }
      else { if (!(it.k > 0) || !(ref.k > 0)) return; q2 = qte * ref.k / it.k; }
      if (!isFinite(q2) || q2 < 1 || q2 > 3000) return;
      q2 = Math.round(q2 * 10) / 10;
      out.push({ n: it.n, q: q2, kcal: q2 * it.k / 100, p: q2 * it.p / 100 });
    });
    return out;
  }

  window.NK_EQ = {
    substituer: function (o) {
      var qte = parseFloat(String(o.q).replace(',', '.'));
      if (!(qte > 0)) { o.toast('Indique d’abord une quantité pour cet aliment.'); return; }
      var fen = ouvre('<h1>Substituer un aliment</h1><div class="lib">Chargement…</div>');
      var corps = fen.el.querySelector('.rp-feuille');
      var rendu = function (data) {
        if (!data) { corps.querySelector('.lib').textContent = 'Équivalences indisponibles hors ligne.'; return; }
        var m = trouve(data, o.aliment), sel = m.length ? m[0] : null;
        var tete = '<h1>Substituer un aliment</h1><div class="eq-ref"><div class="lib">Aliment actuel</div><div style="font-weight:700">' + esc(o.aliment) + '</div><div class="lib">' + esc(qte) + ' g</div></div>';
        if (!m.length) { corps.innerHTML = tete + '<div class="lib">Aucune équivalence n’est prévue pour cet aliment. Utilise « Modifier » pour en choisir un autre dans la liste.</div><button class="s" data-eq-x style="width:100%;margin-top:12px;min-height:48px">Fermer</button>'; corps.querySelector('[data-eq-x]').onclick = fen.ferme; return; }
        var idx = parseInt(corps.getAttribute('data-i') || '0', 10) || 0; if (idx >= m.length) idx = 0; sel = m[idx];
        var h = tete;
        if (m.length > 1) h += '<label class="log-choix" style="margin:8px 0"><span>Type d’équivalence</span><select id="eq-cat">' + m.map(function (x, i) { return '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>' + esc(x.cat.t) + (x.cat.type === 'prot' ? ' (mêmes protéines)' : ' (mêmes calories)') + '</option>'; }).join('') + '</select></label>';
        var base = sel.cat.type === 'prot' ? f1(qte * sel.it.p / 100) + ' g de protéines' : f1(qte * sel.it.k / 100) + ' kcal';
        h += '<div class="lib">' + esc(sel.cat.t) + ' · pour garder les mêmes ' + (sel.cat.type === 'prot' ? 'protéines' : 'calories') + ' (' + esc(base) + ')</div>';
        var liste = calc(sel.cat, sel.it, qte);
        h += liste.length ? liste.map(function (r, i) {
          var det = f1(r.kcal) + ' kcal · ' + f1(r.p) + ' g de protéines';
          return '<div class="eq-ligne"><div class="nom">' + esc(r.n) + '<br><span class="lib">' + esc(det) + '</span></div><div class="qte">' + f1(r.q) + ' g</div><button data-r="' + i + '">Remplacer</button></div>';
        }).join('') : '<div class="lib">Aucun équivalent calculable.</div>';
        h += '<button class="s" data-eq-x style="width:100%;margin-top:12px;min-height:48px">Fermer</button>';
        corps.innerHTML = h;
        corps.querySelector('[data-eq-x]').onclick = fen.ferme;
        var s = corps.querySelector('#eq-cat'); if (s) s.onchange = function () { corps.setAttribute('data-i', s.value); rendu(data); };
        corps.querySelectorAll('[data-r]').forEach(function (b) {
          b.onclick = function () { var r = liste[+b.dataset.r]; fen.ferme(); o.choisir(r.n, r.q); };
        });
      };
      charger(o.api, CE, 'equivalences', function (d) { if (fen.el.parentNode) rendu(d); });
    },

    courses: function (api, scope, actif) {
      if(!scope||!window.NK_COURSES)return;
      var fen = ouvre('<h1>Ma liste de courses</h1><div data-liste-pers></div>' +
        '<details class="nk-courses-catalogue"><summary>Catalogue et liens d’achat</summary>'+sectionAutoroute()+
        '<details class="eq-autoroute" data-drive><summary>Drive Carrefour</summary><div data-courses><div class="lib">Chargement…</div></div></details></details>');
      window.NK_COURSES.ouvrir(fen,api,scope,actif);
      var rayon = fen.el.querySelector('[data-courses]'), catalogue=fen.el.querySelector('[data-drive]'), charge=false;
      catalogue.ontoggle=function(){if(!catalogue.open||charge||!fen.el.isConnected||(actif&&!actif()))return;charge=true;
        charger(api, CC+':'+scope, 'courses', function (d) {
          if (!fen.el.isConnected||(actif&&!actif())) return;
          rayon.innerHTML = d ? sectionsCourses(d.cats) : '<div class="lib">Les autres rayons sont indisponibles pour le moment.</div>';
        });
      };
    }
  };
})();
