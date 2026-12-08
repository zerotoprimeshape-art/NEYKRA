/* Onglet « Plan » : plan alimentaire 7J en lecture seule (action API « plan »). */
(function () {
  'use strict';
  var CLE = 'nk_plan', CLE_J = 'nk_plan_jour', CLE_M = 'nk_plan_mode';
  var P = { data: null, jour: null, mode: 'jour', charge: false };
  try { P.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}
  try { P.mode = JSON.parse(localStorage.getItem(CLE_M) || '"jour"'); } catch (e) {}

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

  function jourHtml(esc, j) {
    var h = '<h2>Bilan du jour</h2>' + macrosHtml(esc, j.totaux, j.objectifs);
    var repas = j.repas.filter(function (m) { return !m.supp && m.items.length; });
    var supp = j.repas.filter(function (m) { return m.supp && m.items.length; });
    function carte(m) {
      return '<div class="card"><h1>' + esc(m.label) + '</h1><div class="lib">' + esc(m.titre || '') + (m.kcal ? ' · ' + esc(m.kcal) : '') + (m.p ? ' · ' + esc(m.p) : '') + '</div><table>' +
        m.items.map(function (it) {
          return '<tr><td>' + esc(it.n) + (it.note ? '<br><span class="lib">' + esc(it.note) + '</span>' : '') + '</td><td style="text-align:right;white-space:nowrap">' + esc(it.q) + '<br><span class="lib">' + esc(it.kcal) + ' · ' + esc(it.p) + '</span></td></tr>';
        }).join('') + '</table></div>';
    }
    h += '<h2>Repas</h2>' + (repas.length ? repas.map(carte).join('') : '<div class="vide">Aucun repas renseigné pour ce jour.</div>');
    if (supp.length) h += '<details class="card"><summary>Compléments</summary>' + supp.map(carte).join('') + '</details>';
    return h;
  }

  function semaineHtml(esc, d) {
    var s = d.semaine;
    var h = '<h2>Moyenne par jour</h2>' + macrosHtml(esc, s.moyenne, s.objectifs);
    h += '<div class="card"><div class="lib">Total sur 7 jours</div><div>' + esc(s.total.kcal) + ' · ' + esc(s.total.p) + ' P · ' + esc(s.total.g) + ' G · ' + esc(s.total.l) + ' L · ' + esc(s.total.f) + ' fibres</div></div>';
    (d.micro || []).forEach(function (g) {
      h += '<details class="card"><summary>' + esc(maj(g.titre)) + ' (moyenne par jour)</summary><table>' +
        g.lignes.map(function (l) {
          return '<tr><td>' + esc(l.n) + '</td><td style="text-align:right;white-space:nowrap"><b>' + esc(l.tot) + '</b><br><span class="lib">' + (l.rec ? 'Reco. ' + esc(l.rec) : '') + (l.pct ? ' · ' + esc(l.pct) : '') + '</span></td></tr>';
        }).join('') + '</table></details>';
    });
    return h;
  }

  function dessiner(v, esc, api) {
    var d = P.data;
    if (!d || !d.jours || !d.jours.length) { v.innerHTML = '<h1>Plan alimentaire</h1><div class="vide">' + (P.charge ? 'Chargement…' : 'Plan indisponible.') + '</div>'; return; }
    if (P.jour == null || P.jour >= d.jours.length) P.jour = jourAujourdhui(d.jours);
    var h = '<h1>Plan alimentaire</h1><div class="lib">Lecture seule · modifie ton plan dans le classeur</div>';
    h += '<div class="seances" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0"><button data-mode="jour" class="' + (P.mode === 'jour' ? 'on' : '') + '">Jour</button><button data-mode="semaine" class="' + (P.mode === 'semaine' ? 'on' : '') + '">Semaine</button></div>';
    if (P.mode === 'jour') {
      h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:8px">' + d.jours.map(function (j, i) {
        return '<button data-j="' + i + '" class="s" style="min-height:44px;padding:0;font-size:13px;' + (i === P.jour ? 'background:var(--btn);color:#fff' : '') + '">' + esc(maj(j.nom).slice(0, 3)) + '</button>';
      }).join('') + '</div><h1>' + esc(maj(d.jours[P.jour].nom)) + '</h1>' + jourHtml(esc, d.jours[P.jour]);
    } else h += semaineHtml(esc, d);
    v.innerHTML = h;
    v.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { P.mode = b.dataset.mode; try { localStorage.setItem(CLE_M, JSON.stringify(P.mode)); } catch (e) {} dessiner(v, esc, api); }; });
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { P.jour = +b.dataset.j; dessiner(v, esc, api); scrollTo(0, 0); }; });
  }

  window.rendrePlan = function (v, api, esc) {
    P.charge = true;
    dessiner(v, esc, api);
    api({ a: 'plan' }).then(function (j) {
      var avant = JSON.stringify(P.data);
      P.data = j; P.charge = false;
      try { localStorage.setItem(CLE, JSON.stringify(j)); } catch (e) {}
      if (JSON.stringify(j) !== avant && document.querySelector('#tabs button.on') && document.querySelector('#tabs button.on').dataset.t === 'plan') dessiner(document.querySelector('#vue'), esc, api);
    }).catch(function () {
      P.charge = false;
      if (!P.data && document.querySelector('#vue')) document.querySelector('#vue').innerHTML = '<h1>Plan alimentaire</h1><div class="vide">Plan indisponible hors ligne.</div>';
    });
  };
})();
