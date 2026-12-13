/* Onglet « Plan » : plan alimentaire 7J en lecture seule (action API « plan »). */
(function () {
  'use strict';
  var CLE = 'nk_plan', CLE_J = 'nk_plan_jour', CLE_M = 'nk_plan_mode';
  var P = { data: null, jour: null, mode: 'jour', charge: false };
  var CLE_S = 'nk_supp', SP = { data: null, charge: false };
  var COUL = { green: '#34c26b', orange: '#ff9f0a', red: '#ff5a4f' };
  var st = document.createElement('style');
  st.textContent =
    '.mc-leg{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px}.mc-leg i,.mc-res i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px}' +
    '.mc-fr{margin:14px 0;padding:12px 14px;border:2px solid var(--fc);border-radius:14px;background:var(--card)}.mc-fr h1,.mc-fr h2{color:var(--fc);margin-top:0}' +
    '.mc-groupe{margin:14px 0;border:2px solid var(--gc);border-radius:14px;overflow:hidden;background:var(--card)}' +
    '.mc-groupe>summary{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px;background:var(--gc);color:#fff;font:800 16px var(--font);cursor:pointer;list-style:none}' +
    '.mc-groupe>summary::-webkit-details-marker{display:none}.mc-res{display:flex;gap:10px;font:700 13px var(--font);white-space:nowrap}' +
    '.mc-corps{padding:4px 14px 8px}.mc-ligne{padding:10px 0;border-bottom:1px solid var(--line)}.mc-ligne:last-child{border-bottom:0}' +
    '.mc-t,.mc-s{display:flex;justify-content:space-between;gap:10px}.mc-t{font-size:15px}.mc-s{font-size:12px;color:var(--mut);margin-top:3px}' +
    '.sp-n{font-size:15px;line-height:1.35}.sp-n small{color:var(--mut);font-size:12px}.sp-l{padding:10px 0;border-bottom:1px solid var(--line)}.sp-l:last-child{border-bottom:0}.sp-l.sus{opacity:.6}.sp-d{margin-top:6px}.sp-d summary{cursor:pointer;color:var(--acc2);font-weight:700;font-size:13px;padding:8px 0}.sp-i{margin:6px 0;font-size:13px;line-height:1.4}.sp-i b{display:block;color:var(--mut);font-size:12px}.sp-i div{white-space:pre-line}' +
    '.sp-a{display:inline-block;margin-top:8px;padding:9px 14px;border:1px solid var(--line);border-radius:12px;color:var(--acc2);text-decoration:none;font:700 13px var(--font);background:var(--card2)}.sp-b{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:9px;background:var(--card2);color:var(--acc2);font-size:11px;font-weight:700}' +
    '.mc-barre{height:9px;margin-top:6px;background:var(--card2);border-radius:5px;overflow:hidden}.mc-barre i{display:block;height:100%;border-radius:5px}';
  document.head.appendChild(st);
  try { P.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}
  try { P.mode = JSON.parse(localStorage.getItem(CLE_M) || '"jour"'); } catch (e) {}
  try { SP.data = JSON.parse(localStorage.getItem(CLE_S) || 'null'); } catch (e) {}
  if (P.mode !== 'jour' && P.mode !== 'semaine' && P.mode !== 'supp') P.mode = 'jour';

  function num(t) { var s = String(t == null ? '' : t).replace(/[^\d,.\-]/g, '').replace(',', '.'); var f = parseFloat(s); return isNaN(f) ? null : f; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function jourAujourdhui(jours) {
    var noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    var n = noms[new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase() === n) return i;
    return 0;
  }
  function barre(tot, obj) {
    var a = num(tot), b = num(obj);
    if (a == null || !b) return '';
    var p = Math.round(a / b * 100);
    return '<div class="prog"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div><span class="lib">' + p + ' % de l’objectif</span>';
  }

  function macrosHtml(esc, t, o) {
    var def = [['kcal', 'Calories'], ['p', 'Protéines'], ['g', 'Glucides'], ['l', 'Lipides'], ['f', 'Fibres']];
    return def.map(function (d) {
      return '<div class="card"><div class="lib">' + d[1] + '</div><div style="font-weight:800;font-size:20px">' + esc(t[d[0]] || '—') + '</div>' +
        '<div class="lib">Objectif : ' + esc(o[d[0]] || '—') + '</div>' + barre(t[d[0]], o[d[0]]) + '</div>';
    }).join('');
  }

  function couleurPlan(m) {
    var s = String(m.label || '').toLowerCase(), t = String(m.titre || '').toLowerCase();
    if (m.supp) return /soir|coucher|sommeil/.test(t) || /collation 3/.test(s) ? '#E07A5F' : '#D9A441';
    if (/ptit|petit/.test(s)) return '#4C9BE8';
    if (/d[ée]jeuner|midi/.test(s)) return '#3FAE7A';
    if (/collation 1/.test(s)) return '#C77DBA';
    if (/d[îi]ner/.test(s)) return '#8B7BE0';
    return '#90AED6';
  }
  function couleurSupp(g) {
    var s = String(g || '').toLowerCase();
    if (/r[ée]v[ée]il/.test(s)) return '#D9A441';
    if (/sommeil|coucher/.test(s)) return '#6C7BD6';
    if (/shaker/.test(s)) return '#2BB5B5';
    if (/petit|ptit/.test(s)) return '#4C9BE8';
    if (/midi/.test(s)) return '#3FAE7A';
    if (/soir/.test(s)) return '#E07A5F';
    return '#90AED6';
  }
  function jourHtml(esc, j) {
    var h = '<h2>📝 Bilan du jour</h2>' + macrosHtml(esc, j.totaux, j.objectifs);
    var repas = j.repas.filter(function (m) { return !m.supp && m.items.length; });
    var supp = j.repas.filter(function (m) { return m.supp && m.items.length; });
    function carte(m) {
      return '<div class="mc-fr" style="--fc:' + couleurPlan(m) + '"><h1>' + esc(m.label) + '</h1><div class="lib">' + esc(m.titre || '') + '</div>' +
        (window.NK_NUTRITION && m.macros ? window.NK_NUTRITION.macros(esc,m.macros) : '<div class="lib">' + esc([m.kcal,m.p].filter(Boolean).join(' · ')) + '</div>') + '<table>' +
        m.items.map(function (it) {
          return '<tr><td>' + esc(it.n) + (it.note ? '<br><span class="lib">' + esc(it.note) + '</span>' : '') + '</td><td style="text-align:right;white-space:nowrap">' + esc(it.q) + '<br><span class="lib">' + esc(it.kcal) + ' · ' + esc(it.p) + '</span></td></tr>';
        }).join('') + '</table></div>';
    }
    var tous = j.repas.filter(function (m) { return m.items.length; });
    h += '<h2>☀️ Journée</h2>' + (tous.length ? tous.map(carte).join('') : '<div class="vide">Aucun repas renseigné pour ce jour.</div>');
    return h + (window.NK_NUTRITION ? window.NK_NUTRITION.details(esc,j.nutriments,'Vitamines, minéraux et acides gras du jour') : '');
  }

  function semaineHtml(esc, d) {
    var s = d.semaine;
    var h = '<h2>📊 Moyenne par jour</h2>' + macrosHtml(esc, s.moyenne, s.objectifs);
    h += '<div class="card"><div class="lib">Total sur 7 jours</div><div>' + esc(s.total.kcal) + ' · ' + esc(s.total.p) + ' P · ' + esc(s.total.g) + ' G · ' + esc(s.total.l) + ' L · ' + esc(s.total.f) + ' fibres</div></div>';
    var detail = window.NK_NUTRITION ? window.NK_NUTRITION.recap(esc,d.jours,d.micro) : '';
    if (detail) return h + detail;
    var legende = '<div class="card" style="margin-top:14px"><div class="lib" style="margin-bottom:6px">Lecture des barres (moyenne par jour, repères calculés par le classeur)</div>' +
      '<div class="mc-leg"><span><i style="background:' + COUL.green + '"></i>Dans la cible</span><span><i style="background:' + COUL.orange + '"></i>À surveiller</span><span><i style="background:' + COUL.red + '"></i>Écart important : carence ou dépassement d’une limite</span></div>' +
      '<div class="lib" style="margin-top:6px">Un suivi déclaratif, pas un diagnostic : en cas de doute, parles-en à un professionnel de santé.</div></div>';
    var micro = (d.micro || []).filter(function (g) { return g.lignes && g.lignes.length; });
    if (micro.length) h += legende;
    micro.forEach(function (g) {
      var col = /^#[0-9a-f]{6}$/i.test(g.couleur || '') ? g.couleur : '#3a4a5c';
      var n = { green: 0, orange: 0, red: 0 };
      g.lignes.forEach(function (l) { if (n[l.c] != null) n[l.c]++; });
      var resume = ['green', 'orange', 'red'].map(function (k) { return n[k] ? '<span><i style="background:' + COUL[k] + '"></i>' + n[k] + '</span>' : ''; }).join('');
      h += '<details class="mc-groupe" open style="--gc:' + col + '"><summary><span>' + esc(maj(g.titre)) + '</span><span class="mc-res">' + resume + '</span></summary><div class="mc-corps">' +
        g.lignes.map(function (l) {
          var p = num(l.pct), larg = p == null ? 0 : Math.max(0, Math.min(100, p)), c = COUL[l.c] || '#6b7785';
          return '<div class="mc-ligne"><div class="mc-t"><span>' + esc(l.n) + '</span><b>' + esc(l.tot) + '</b></div>' +
            '<div class="mc-barre"><i style="width:' + larg + '%;background:' + c + '"></i></div>' +
            '<div class="mc-s"><span>' + (l.rec ? 'Repère : ' + esc(l.rec) : '') + '</span><span style="color:' + c + '">' + (p == null ? '—' : Math.round(p) + ' %' + (p > 100 ? ' ▲' : '')) + '</span></div></div>';
        }).join('') + '</div></details>';
    });
    return h;
  }

  function modesHtml() {
    var m = [['jour', 'Jour'], ['semaine', 'Semaine'], ['supp', 'Compléments']];
    return '<div class="seances" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0">' + m.map(function (x) {
      return '<button data-mode="' + x[0] + '" style="padding-left:8px;padding-right:8px;font-size:14px" class="' + (P.mode === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>';
  }
  function lier(v, esc, api) {
    v.querySelectorAll('[data-mode]').forEach(function (b) {
      b.onclick = function () {
        P.mode = b.dataset.mode; try { localStorage.setItem(CLE_M, JSON.stringify(P.mode)); } catch (e) {}
        dessiner(v, esc, api);
        if (P.mode === 'supp') chargerSupp(esc, api);
      };
    });
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { P.jour = +b.dataset.j; dessiner(v, esc, api); scrollTo(0, 0); }; });
  }
  function infoHtml(it, esc) {
    var L = [['Utilité', it.u], ['Moment de prise', it.m], ['Forme conseillée', it.f]].filter(function (x) { return x[1]; });
    if (!L.length) return '';
    return '<details class="sp-d"><summary>Utilité et moment de prise</summary>' + L.map(function (x) {
      return '<div class="sp-i"><b>' + x[0] + '</b><div>' + esc(x[1]) + '</div></div>';
    }).join('') + '</details>';
  }
  function suppHtml(esc) {
    var d = SP.data;
    if (!d) return '<div class="vide">' + (SP.charge ? 'Chargement…' : 'Compléments indisponibles pour le moment.') + '</div>';
    if (!d.groupes || !d.groupes.length) return '<div class="vide">Ton coach n’a pas encore renseigné de compléments dans ton classeur.</div>';
    var h = '';
    d.groupes.forEach(function (g) {
      h += '<div class="mc-fr" style="--fc:' + couleurSupp(g.t) + '"><h2>' + esc(g.t) + '</h2>' + g.items.map(function (it) {
        var m = /^(.*?)\s*\((.*)\)\s*$/.exec(it.n || ''), nom = m ? m[1] : it.n, unite = m ? m[2] : '';
        var st = String(it.s || '').toUpperCase(), sus = /SUSPENS/.test(st), ach = /ACHETER/.test(st);
        var det = [it.q ? 'Quantité : ' + esc(it.q) : '', it.d ? esc(it.d) : ''].filter(String).join(' · ');
        var lien = /^https:\/\//i.test(it.l || '') ? '<a class="sp-a" href="' + esc(it.l) + '" target="_blank" rel="noopener noreferrer">🛒 Acheter</a>' : '';
        return '<div class="sp-l' + (sus ? ' sus' : '') + '"><div class="sp-n"><b>' + esc(nom) + '</b>' + (unite ? ' <small>(' + esc(unite) + ')</small>' : '') +
          (sus ? '<span class="sp-b">En suspens</span>' : ach ? '<span class="sp-b">À acheter</span>' : '') + '</div>' +
          (det ? '<div class="lib">' + det + '</div>' : '') + lien + infoHtml(it, esc) + '</div>';
      }).join('') + '</div>';
    });
    return h + '<p class="lib">Plan établi avec ton coach. Lecture seule : les modifications se font avec lui. Un complément ne remplace pas l’avis d’un professionnel de santé.</p>';
  }
  function chargerSupp(esc, api) {
    SP.charge = true;
    api({ a: 'supplementation' }).then(function (j) {
      var avant = JSON.stringify(SP.data);
      SP.data = j; SP.charge = false;
      try { localStorage.setItem(CLE_S, JSON.stringify(j)); } catch (e) {}
      var b = document.querySelector('#tabs button.on');
      if (JSON.stringify(j) !== avant && b && b.dataset.t === 'plan' && P.mode === 'supp') dessiner(document.querySelector('#vue'), esc, api);
    }).catch(function () {
      SP.charge = false;
      var b = document.querySelector('#tabs button.on');
      if (!SP.data && b && b.dataset.t === 'plan' && P.mode === 'supp') dessiner(document.querySelector('#vue'), esc, api);
    });
  }

  function dessiner(v, esc, api) {
    if (P.mode === 'supp') { v.innerHTML = '<h1>Plan</h1>' + modesHtml() + suppHtml(esc); lier(v, esc, api); return; }
    var d = P.data;
    if (!d || !d.jours || !d.jours.length) { v.innerHTML = '<h1>Plan alimentaire</h1>' + modesHtml() + '<div class="vide">' + (P.charge ? 'Chargement…' : 'Plan indisponible.') + '</div>'; lier(v, esc, api); return; }
    if (P.jour == null || P.jour >= d.jours.length) P.jour = jourAujourdhui(d.jours);
    var h = '<h1>Plan alimentaire</h1><div class="lib">Lecture seule · modifie ton plan dans le classeur</div>';
    h += modesHtml();
    if (P.mode === 'jour') {
      h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:8px">' + d.jours.map(function (j, i) {
        return '<button data-j="' + i + '" class="s" style="min-height:44px;padding:0;font-size:13px;' + (i === P.jour ? 'background:var(--btn);color:#fff' : '') + '">' + esc(maj(j.nom).slice(0, 3)) + '</button>';
      }).join('') + '</div><h1>' + esc(maj(d.jours[P.jour].nom)) + '</h1>' + jourHtml(esc, d.jours[P.jour]);
    } else h += semaineHtml(esc, d);
    v.innerHTML = h;
    lier(v, esc, api);
  }

  var suiviPlan = null;
  function chargerPlan(api, esc) {
    if (P.charge) return;
    P.charge = true;
    api({ a: 'plan' }).then(function (j) {
      var avant = JSON.stringify(P.data);
      P.data = j; P.charge = false;
      try { localStorage.setItem(CLE, JSON.stringify(j)); } catch (e) {}
      if (JSON.stringify(j) !== avant && document.querySelector('#tabs button.on') && document.querySelector('#tabs button.on').dataset.t === 'plan') dessiner(document.querySelector('#vue'), esc, api);
    }).catch(function () {
      P.charge = false;
      var b = document.querySelector('#tabs button.on');
      if (!P.data && b && b.dataset.t === 'plan' && P.mode !== 'supp') dessiner(document.querySelector('#vue'), esc, api);
    });
  }

  function actualiserPlanVisible() {
    var onglet = document.querySelector('#tabs button.on');
    if (suiviPlan && !document.hidden && onglet && onglet.dataset.t === 'plan' && P.mode !== 'supp') {
      chargerPlan(suiviPlan.api, suiviPlan.esc);
    }
  }
  window.rendrePlan = function (v, api, esc) {
    suiviPlan = {api:api, esc:esc};
    chargerPlan(api, esc);
    dessiner(v, esc, api);
    if (P.mode === 'supp') chargerSupp(esc, api);
  };
  document.addEventListener('visibilitychange', actualiserPlanVisible);
  setInterval(actualiserPlanVisible, 45000);
})();
