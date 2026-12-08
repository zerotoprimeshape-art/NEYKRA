/* Onglet « Repas » : saisie des aliments (REPAS 7J) + choix de clôture (actions API repas, aliments, repas_ecrire, repas_choix). */
(function () {
  'use strict';
  var CLE = 'nk_repas', CLE_J = 'nk_repas_jour';
  var R = { data: null, jour: null, charge: false, edit: null, res: [], msg: '', occupe: false };
  try { R.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    'nav#tabs:has([data-t="bilan"]:not([hidden])){grid-template-columns:repeat(7,minmax(0,1fr))}' +
    'nav#tabs button{font-size:11.5px}' +
    '.rp-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:52px;padding:10px 0;background:none;border:0;border-bottom:1px solid var(--line);color:var(--txt);text-align:left;font:600 16px var(--font)}' +
    '.rp-ajout{display:block;width:100%;min-height:48px;margin-top:8px;background:none;border:1px dashed var(--line);border-radius:12px;color:var(--acc2);font:700 15px var(--font)}' +
    '.rp-fond{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:20;display:flex;align-items:flex-end}' +
    '.rp-feuille{box-sizing:border-box;width:100%;max-height:90vh;overflow:auto;background:var(--card);border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}' +
    '.rp-feuille input{padding:10px 12px;min-height:48px;margin:6px 0 10px}' +
    '.rp-res button{display:block;width:100%;box-sizing:border-box;text-align:left;min-height:46px;padding:10px 12px;margin-bottom:6px;background:var(--card2);border:1px solid var(--line);border-radius:12px;color:var(--txt);font:600 15px var(--font)}' +
    '.rp-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}' +
    '.rp-choix{display:block;width:100%;box-sizing:border-box;text-align:left;margin-bottom:8px;padding:12px;background:var(--card2);border:2px solid var(--line);border-radius:12px;color:var(--txt);font:600 15px var(--font);line-height:1.4}' +
    '.rp-choix.on{border-color:var(--acc);color:var(--acc2)}';
  document.head.appendChild(st);

  function num(t) { var f = parseFloat(String(t == null ? '' : t).replace(/[^\d,.\-]/g, '').replace(',', '.')); return isNaN(f) ? null : f; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function nomCourt(s) { return maj(String(s || '').split(' ')[0]).slice(0, 3); }
  function aujourdhui(jours) {
    var n = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
  }
  function sauve() { try { localStorage.setItem(CLE, JSON.stringify(R.data)); } catch (e) {} }
  function toast(t) { var el = document.querySelector('#toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'repas'; }

  function barre(tot, obj) {
    var a = num(tot), b = num(obj);
    if (a == null || !b) return '';
    var p = Math.round(a / b * 100);
    return '<div class="prog"><i style="width:' + Math.max(0, Math.min(100, p)) + '%"></i></div><span class="lib">' + p + ' % de l’objectif</span>';
  }

  function resume(esc, j) {
    var t = j.totaux, o = j.objectifs;
    return '<div class="card"><div class="lib">Calories du jour</div><div style="font-weight:800;font-size:22px">' + esc(t.kcal || '0 kcal') + '</div>' +
      '<div class="lib">Objectif : ' + esc(o.kcal || '—') + '</div>' + barre(t.kcal, o.kcal) +
      '<div class="lib" style="margin-top:8px">' + esc(t.p || '—') + ' P · ' + esc(t.g || '—') + ' G · ' + esc(t.l || '—') + ' L</div></div>';
  }

  function carte(esc, s, lecture) {
    var h = '<div class="card"><h1>' + esc(s.label || 'Repas') + '</h1>';
    if (s.recette || s.total) h += '<div class="lib">' + esc(s.recette || '') + (s.total ? ' · ' + esc(s.total) : '') + '</div>';
    h += s.items.map(function (it) {
      var unite = s.m === 0 ? '' : ' g/ml';
      var corps = '<span>' + esc(it.a) + (it.note ? '<br><span class="lib">' + esc(it.note) + '</span>' : '') + '</span>' +
        '<span style="text-align:right;white-space:nowrap">' + esc(it.qa || it.q) + unite + '<br><span class="lib">' + esc(it.kcal) + '</span></span>';
      return lecture ? '<div class="rp-ligne">' + corps + '</div>' : '<button class="rp-ligne" data-m="' + s.m + '" data-n="' + it.n + '">' + corps + '</button>';
    }).join('');
    if (!lecture && s.libre >= 0) h += '<button class="rp-ajout" data-m="' + s.m + '" data-n="' + s.libre + '">+ Ajouter un aliment</button>';
    return h + '</div>';
  }

  function choixHtml(esc, c, enPause) {
    if (!c || !c.semaine) return '';
    var h = '<h2>Clôture de la semaine</h2><div class="card">';
    if (c.archive) return h + '<div class="lib">Cette semaine est déjà clôturée : ton choix a été pris en compte.</div></div>';
    h += '<div class="lib" style="margin-bottom:10px">Que veux-tu faire à la clôture ? Ton coach finalise ensuite la clôture.</div>' +
      '<button class="rp-choix' + (c.choix === 'Oui' ? ' on' : '') + '" data-c="Oui">Repartir d’une semaine vierge<br><span class="lib">Je ressaisis tous mes aliments et mes quantités.</span></button>' +
      '<button class="rp-choix' + (c.choix === 'Non' ? ' on' : '') + '" data-c="Non">Conserver mes aliments<br><span class="lib">Je garde les aliments et les quantités de cette semaine et je modifie seulement ce qui change.</span></button>';
    if (!c.choix) h += '<div class="lib">Aucun choix enregistré pour le moment.</div>';
    return h + '</div>';
  }

  function feuilleHtml(esc) {
    var e = R.edit, h = '<div class="rp-fond" data-fond="1"><div class="rp-feuille">';
    h += '<h1>' + (e.existe ? 'Modifier' : 'Ajouter') + ' un aliment</h1><div class="lib">' + esc(e.label) + '</div>';
    h += '<input id="rp-q" type="search" autocomplete="off" placeholder="Rechercher un aliment (ex. pomme, riz, poulet)" value="' + esc(e.recherche) + '">';
    if (e.aliment) h += '<div class="card" style="margin:0 0 8px"><div class="lib">Aliment choisi</div><div style="font-weight:700">' + esc(e.aliment) + '</div></div>';
    h += '<div class="rp-res" id="rp-res">' + (R.res.length ? R.res.map(function (n, i) { return '<button data-r="' + i + '">' + esc(n) + '</button>'; }).join('') : (R.msg ? '<div class="lib">' + esc(R.msg) + '</div>' : '')) + '</div>';
    h += '<div class="lib">Quantité (g / ml)</div><input id="rp-qte" type="number" inputmode="decimal" min="1" step="any" placeholder="Ex. 150" value="' + esc(e.q) + '">';
    h += '<div class="lib">Note (facultatif)</div><input id="rp-note" type="text" maxlength="80" placeholder="Ex. cuit, marque…" value="' + esc(e.note) + '">';
    h += '<div class="rp-act"><button class="s" id="rp-annuler">Annuler</button><button class="p" id="rp-ok"' + (R.occupe ? ' disabled' : '') + '>Enregistrer</button></div>';
    if (e.existe) h += '<button class="s" id="rp-suppr" style="width:100%;margin-top:8px"' + (R.occupe ? ' disabled' : '') + '>Supprimer cet aliment</button>';
    return h + '</div></div>';
  }

  function dessiner(v, esc, api) {
    var d = R.data;
    if (!d || !d.jours || !d.jours.length) { v.innerHTML = '<h1>Mes repas</h1><div class="vide">' + (R.charge ? 'Chargement…' : 'Repas indisponibles hors ligne.') + '</div>'; return; }
    if (R.jour == null || R.jour >= d.jours.length) { R.jour = parseInt(localStorage.getItem(CLE_J), 10); if (isNaN(R.jour) || R.jour >= d.jours.length) R.jour = aujourdhui(d.jours); }
    var pause = !d.semaine;
    var h = '<h1>Mes repas</h1>';
    h += pause ? '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>' : '<div class="lib">' + esc(/^\d+$/.test(String(d.semaine)) ? 'Semaine ' + d.semaine : d.semaine) + ' · touche un aliment pour le modifier</div>';
    h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0">' + d.jours.map(function (j, i) {
      return '<button data-j="' + i + '" class="s" style="min-height:44px;padding:0;font-size:13px;' + (i === R.jour ? 'background:var(--btn);color:#fff' : '') + '">' + esc(nomCourt(j.nom)) + '</button>';
    }).join('') + '</div>';
    var j = d.jours[R.jour];
    h += '<h1>' + esc(maj(j.nom)) + '</h1>' + resume(esc, j);
    j.sections.forEach(function (s) {
      if (s.m === 0) { if (s.items.length) h += '<details class="card"><summary>Compléments (lecture seule)</summary>' + carte(esc, s, true).replace('<div class="card">', '<div>') + '</details>'; }
      else h += carte(esc, s, pause);
    });
    h += choixHtml(esc, d.choix, pause);
    v.innerHTML = h + (R.edit ? feuilleHtml(esc) : '');
    lier(v, esc, api);
  }

  function relire(v, esc, api) { if (actif()) dessiner(document.querySelector('#vue'), esc, api); }

  function lier(v, esc, api) {
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { R.jour = +b.dataset.j; try { localStorage.setItem(CLE_J, R.jour); } catch (e) {} dessiner(v, esc, api); scrollTo(0, 0); }; });
    v.querySelectorAll('button[data-m]').forEach(function (b) {
      b.onclick = function () {
        var j = R.data.jours[R.jour], s = j.sections[+b.dataset.m], n = +b.dataset.n, it = null;
        s.items.forEach(function (x) { if (x.n === n) it = x; });
        R.edit = { j: R.jour, m: s.m, n: n, label: s.label + ' — ' + maj(String(j.nom).split(' ')[0]), existe: !!it, aliment: it ? it.a : '', q: it ? String(it.q == null ? '' : it.q) : '', note: it ? it.note || '' : '', recherche: '' };
        R.res = []; R.msg = ''; dessiner(v, esc, api);
      };
    });
    v.querySelectorAll('[data-c]').forEach(function (b) {
      b.onclick = function () {
        api({ a: 'repas_choix', choix: b.dataset.c }).then(function () { R.data.choix.choix = b.dataset.c; sauve(); toast('Choix enregistré'); relire(v, esc, api); })
          .catch(function (e) { toast(e && e.err === 'PAUSE' ? 'Semaine clôturée : choix impossible.' : e && e.err === 'ARCHIVE' ? 'Semaine déjà clôturée.' : 'Enregistrement impossible. Vérifie ta connexion.'); charger(esc, api, true); });
      };
    });
    if (!R.edit) return;
    var q = v.querySelector('#rp-q'), minuteur = null;
    q.oninput = function () {
      R.edit.recherche = q.value; clearTimeout(minuteur);
      if (q.value.trim().length < 2) { R.res = []; R.msg = ''; majRes(v, esc); return; }
      minuteur = setTimeout(function () {
        var texte = q.value;
        api({ a: 'aliments', q: texte }).then(function (j) { if (q.value !== texte) return; R.res = j.res || []; R.msg = R.res.length ? '' : 'Aucun résultat. Essaie un autre mot.'; majRes(v, esc); })
          .catch(function () { R.res = []; R.msg = 'Recherche impossible. Vérifie ta connexion.'; majRes(v, esc); });
      }, 350);
    };
    v.querySelector('#rp-annuler').onclick = function () { R.edit = null; R.res = []; R.msg = ''; dessiner(v, esc, api); };
    v.querySelector('[data-fond]').onclick = function (ev) { if (ev.target === ev.currentTarget) { R.edit = null; R.res = []; R.msg = ''; dessiner(v, esc, api); } };
    liaisonRes(v, esc);
    v.querySelector('#rp-ok').onclick = function () {
      var qte = num(v.querySelector('#rp-qte').value), note = v.querySelector('#rp-note').value;
      if (!R.edit.aliment) { toast('Choisis un aliment dans la liste.'); return; }
      if (qte == null || !(qte > 0) || qte > 5000) { toast('Indique une quantité valide (en g ou ml).'); return; }
      envoyer(v, esc, api, R.edit.aliment, qte, note);
    };
    var sup = v.querySelector('#rp-suppr');
    if (sup) sup.onclick = function () { envoyer(v, esc, api, '', '', ''); };
  }

  function liaisonRes(v, esc) {
    v.querySelectorAll('[data-r]').forEach(function (b) {
      b.onclick = function () {
        R.edit.aliment = R.res[+b.dataset.r]; R.edit.q = v.querySelector('#rp-qte').value; R.edit.note = v.querySelector('#rp-note').value;
        R.res = []; R.msg = ''; R.edit.recherche = ''; dessiner(v, esc, window.__nkApi);
        var f = v.querySelector('#rp-qte'); if (f) f.focus();
      };
    });
  }
  function majRes(v, esc) {
    var z = v.querySelector('#rp-res'); if (!z) return;
    z.innerHTML = R.res.length ? R.res.map(function (n, i) { return '<button data-r="' + i + '">' + esc(n) + '</button>'; }).join('') : (R.msg ? '<div class="lib">' + esc(R.msg) + '</div>' : '');
    liaisonRes(v, esc);
  }

  function envoyer(v, esc, api, aliment, qte, note) {
    var e = R.edit;
    R.occupe = true; dessiner(v, esc, api);
    api({ a: 'repas_ecrire', sem: R.data.semaine, j: e.j, m: e.m, n: e.n, aliment: aliment, q: qte, note: note }).then(function (r) {
      R.data.jours[e.j] = r.jour; sauve(); R.occupe = false; R.edit = null; toast(aliment ? 'Aliment enregistré' : 'Aliment supprimé'); relire(v, esc, api);
    }).catch(function (er) {
      R.occupe = false;
      var m = { SEMAINE: 'La semaine a changé : recharge de l’écran.', PAUSE: 'Semaine clôturée : saisie impossible.', PROTEGE: 'Cette ligne est protégée.', QUANTITE: 'Quantité invalide.', ALIMENT: 'Aliment introuvable : choisis-le dans la liste.' }[er && er.err] || 'Enregistrement impossible. Vérifie ta connexion et réessaie.';
      toast(m);
      if (er && (er.err === 'SEMAINE' || er.err === 'PAUSE')) { R.edit = null; charger(esc, api, true); } else relire(v, esc, api);
    });
  }

  function charger(esc, api, force) {
    R.charge = true;
    api({ a: 'repas' }).then(function (j) {
      R.charge = false;
      if (R.edit && !force) return;
      var avant = JSON.stringify(R.data);
      R.data = j; sauve();
      if (JSON.stringify(j) !== avant) relire(null, esc, api);
    }).catch(function () { R.charge = false; if (!R.data && actif()) relire(null, esc, api); });
  }

  window.rendreRepas = function (v, api, esc) {
    window.__nkApi = api;
    dessiner(v, esc, api);
    charger(esc, api, false);
  };
})();
