/* Onglet « Repas » : saisie des aliments (REPAS 7J) + choix de clôture (actions API repas, aliments, repas_ecrire, repas_choix). */
(function () {
  'use strict';
  var CLE = 'nk_repas', CLE_J = 'nk_repas_jour';
  var R = { data: null, jour: null, charge: false, edit: null, occupe: false, recettes: [], favoris: [], conf: null };
  try { R.recettes = JSON.parse(localStorage.getItem('nk_recettes') || '[]') || []; } catch (e) {}
  try { R.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    '.rp-tete{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.rp-tete h1{margin:0}' +
    '.rp-x{flex:none;width:44px;height:44px;margin:-6px -6px 0 0;background:none;border:0;border-radius:12px;color:var(--mut);font:700 20px var(--font)}' +
    '.rp-conf{margin:10px 0;padding:12px;background:var(--card2);border:1px solid var(--acc);border-radius:12px;line-height:1.4}' +
    '.rp-mac{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-top:10px}.rp-mac .prog{margin:4px 0 2px}' +
    '.rp-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:52px;padding:10px 0;background:none;border:0;border-bottom:1px solid var(--line);color:var(--txt);text-align:left;font:600 16px var(--font)}' +
    '.rp-ajout{display:block;width:100%;min-height:48px;margin-top:8px;background:none;border:1px dashed var(--line);border-radius:12px;color:var(--acc2);font:700 15px var(--font)}' +
    '.rp-fond{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:20;display:flex;align-items:flex-end}' +
    '.rp-feuille{box-sizing:border-box;width:100%;max-height:90vh;overflow:auto;background:var(--card);border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}' +
    '.rp-feuille input{padding:10px 12px;min-height:48px;margin:6px 0 10px}' +

    '.rp-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}' +
    '.rp-choix{display:block;width:100%;box-sizing:border-box;text-align:left;margin-bottom:8px;padding:12px;background:var(--card2);border:2px solid var(--line);border-radius:12px;color:var(--txt);font:600 15px var(--font);line-height:1.4}' +
    '.rp-copie-ligne{padding:10px 0;border-bottom:1px solid var(--line)}.rp-copie-ligne label{display:flex;align-items:center;gap:8px}.rp-copie-ligne input{width:90px}.rp-copie-actions{position:sticky;bottom:0;background:var(--card);padding:6px 0}.rp-copie-titre{margin:0}.rp-copie-choix{display:flex;flex-direction:column;gap:3px;margin:6px 0;text-align:left;width:100%;padding:10px;min-height:44px}' +
    '.rp-choix.on{border-color:var(--acc);color:var(--acc2)}';
  document.head.appendChild(st);
  (function () { var nv = document.getElementById('tabs'); if (!nv || !window.MutationObserver) return; new MutationObserver(function () { var on = nv.querySelector('button.on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }).observe(nv, { attributes: true, subtree: true, attributeFilter: ['class'] }); })();

  function num(t) { var f = parseFloat(String(t == null ? '' : t).replace(/[^\d,.\-]/g, '').replace(',', '.')); return isNaN(f) ? null : f; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function nomCourt(s) { return maj(String(s || '').split(' ')[0]).slice(0, 3); }
  function aujourdhui(jours) {
    var n = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
  }
  function fk(s) { return String(s == null ? '' : s).replace(/KCAL/g, 'kcal'); }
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
    var mac = [['p', 'Protéines'], ['g', 'Glucides'], ['l', 'Lipides']].map(function (d) {
      return '<div><div class="lib">' + d[1] + '</div><div style="font-weight:700">' + esc(fk(t[d[0]]) || '—') + '</div><div class="lib">/ ' + esc(fk(o[d[0]]) || '—') + '</div>' + barre(t[d[0]], o[d[0]]).replace(/<span.*$/, '') + '</div>';
    }).join('');
    return '<div class="card"><div class="lib">Calories du jour</div><div style="font-weight:800;font-size:22px">' + esc(fk(t.kcal) || '0 kcal') + '</div>' +
      '<div class="lib">Objectif : ' + esc(fk(o.kcal) || '—') + '</div>' + barre(t.kcal, o.kcal) + '<div class="rp-mac">' + mac + '</div></div>';
  }

  function couleurRepas(s) {
    var l = String(s.label || '').toLowerCase();
    if (/ptit|petit/.test(l)) return '#4C9BE8';
    if (/d[ée]jeuner|midi/.test(l)) return '#3FAE7A';
    if (/collation 1/.test(l)) return '#C77DBA';
    if (/d[îi]ner/.test(l)) return '#8B7BE0';
    if (/collation 3/.test(l)) return '#E07A5F';
    return '#90AED6';
  }
  function carte(esc, s, lecture) {
    var vide = !s.items.length && !s.recette;
    var h = '<div class="card"' + (lecture ? '' : ' style="border:2px solid ' + couleurRepas(s) + '"') + '><div class="rp-tete"><div><h1>' + esc(s.label || 'Repas') + '</h1>';
    if (s.recette || (!s.macros && s.total)) h += '<div class="lib">' + esc(s.recette || fk(s.total || '')) + '</div>';
    h += '</div>' + (!lecture && !vide ? '<button class="rp-x" data-vider="' + s.m + '" aria-label="Effacer ce repas" title="Effacer ce repas">✕</button>' : '') + '</div>';
    if (!lecture && R.conf && R.conf.m === s.m) {
      h += '<div class="rp-conf">' + (R.conf.k === 'vider' ? 'Effacer tous les aliments de ce repas ?' : 'Remplacer les aliments de ce repas par « ' + esc(R.conf.nom) + ' » ?') +
        '<div class="rp-act"><button class="s" data-conf="non">Annuler</button><button class="p" data-conf="oui"' + (R.occupe ? ' disabled' : '') + '>' + (R.conf.k === 'vider' ? 'Effacer' : 'Remplacer') + '</button></div></div>';
    }
    if (!lecture && R.recettes.length) {
      h += '<label class="log-choix" style="margin:8px 0"><span>Recette</span><select data-rec="' + s.m + '"><option value="">Insérer une recette…</option>' +
        [R.recettes.filter(function (n) { return R.favoris.includes(n); }), R.recettes.filter(function (n) { return !R.favoris.includes(n); })]
          .map(function (g, i) { return g.length ? '<optgroup label="' + (i ? 'Toutes les autres recettes' : '♥ Recettes favorites') + '">' +
            g.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('') + '</optgroup>' : ''; }).join('') + '</select></label>';
    }
    if (!lecture) h += '<button type="button" class="s" data-copie="' + s.m + '">Copier un repas récent</button>';
    if (window.NK_NUTRITION) h += window.NK_NUTRITION.macros(esc, s.macros);
    h += s.items.map(function (it) {
      var unite = '';
      var corps = '<span>' + esc(it.a) + (it.note ? '<br><span class="lib">' + esc(it.note) + '</span>' : '') + '</span>' +
        '<span style="text-align:right;white-space:nowrap">' + esc(it.qa || it.q) + unite + '<br><span class="lib">' + esc(fk(it.kcal)) + '</span></span>';
      return lecture ? '<div class="rp-ligne">' + corps + '</div>' : '<button class="rp-ligne" data-m="' + s.m + '" data-n="' + it.n + '">' + corps + '</button>';
    }).join('');
    if (!lecture && s.libre >= 0) h += '<button class="rp-ajout" data-m="' + s.m + '" data-n="' + s.libre + '">+ Ajouter un aliment</button>';
    return h + '</div>';
  }

  function choixHtml(esc, c, enPause) {
    if (!c || !c.semaine) return '';
    var h = '<h2>🔒 Clôture de la semaine</h2><div class="card">';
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
    h += '<button type="button" class="s" id="rp-q">' + (e.aliment ? 'Changer d’aliment' : 'Rechercher ou créer un aliment') + '</button>';
    if (e.aliment) h += '<div class="card" style="margin:0 0 8px"><div class="lib">Aliment choisi</div><div style="font-weight:700">' + esc(e.aliment) + '</div></div>';

    h += '<div class="lib">Quantité (g / ml)</div><input id="rp-qte" type="number" inputmode="decimal" min="1" step="any" placeholder="Ex. 150" value="' + esc(e.q) + '">';
    h += '<div class="lib">Note (facultatif)</div><input id="rp-note" type="text" maxlength="80" placeholder="Ex. cuit, marque…" value="' + esc(e.note) + '">';
    h += '<div class="rp-act"><button class="s" id="rp-annuler">Annuler</button><button class="p" id="rp-ok"' + (R.occupe ? ' disabled' : '') + '>Enregistrer</button></div>';
    if (!e.existe) h += '<button class="s" id="rp-suite" style="width:100%;margin-top:8px"' + (R.occupe ? ' disabled' : '') + '>Enregistrer et ajouter un autre</button>';
    if (e.existe && e.aliment) h += '<button class="s" id="rp-subst" style="width:100%;margin-top:8px">Substituer par un équivalent</button>';
    if (e.existe) h += '<button class="s" id="rp-suppr" style="width:100%;margin-top:8px"' + (R.occupe ? ' disabled' : '') + '>Supprimer cet aliment</button>';
    return h + '</div></div>';
  }

  function dessiner(v, esc, api) {
    var d = R.data;
    if (!d || !d.jours || !d.jours.length) { v.innerHTML = '<h1>Mes repas</h1><div class="vide">' + (R.charge ? 'Chargement…' : 'Repas indisponibles hors ligne.') + '</div>'; return; }
    if (R.jour == null || R.jour >= d.jours.length) { R.jour = parseInt(localStorage.getItem(CLE_J), 10); if (isNaN(R.jour) || R.jour >= d.jours.length) R.jour = aujourdhui(d.jours); }
    var pause = !d.semaine;
    var h = '<div class="rp-tete"><h1>Mes repas</h1><button class="s" id="rp-maj" style="min-height:40px;padding:0 14px" aria-label="Actualiser">↻</button></div>';
    h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0"><button class="s" id="rp-rec" style="min-height:44px">📖 Mes recettes</button><button class="s" id="rp-cour" style="min-height:44px">🛒 Ma liste de courses</button></div>';
    if (!pause) h += '<button class="s" id="rp-ph" style="width:100%;min-height:44px;margin-bottom:8px">📷 Photo du plat</button><input type="file" id="rp-phf" accept="image/*" hidden>';
    h += pause ? '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>' : '<div class="lib">' + esc(/^\d+$/.test(String(d.semaine)) ? 'Semaine ' + d.semaine : d.semaine) + ' · touche un aliment pour le modifier</div>';
    h += '<details class="card"><summary>Qu’est-ce qu’un repas libre ?</summary>' +
      '<p>Un repas libre est un repas dont tu ne peux pas quantifier précisément les aliments et les valeurs nutritionnelles. Par exemple : un restaurant, un mariage, un repas chez des amis ou une livraison dont tu ne connais pas les quantités.</p>' +
      '<p>Un repas libre peut être équilibré. Un repas suivi est un repas réellement consommé que tu peux renseigner avec ses quantités. Un repas planifié est celui prévu à l’avance dans l’onglet Plan.</p>' +
      '<p class="lib">Si tu as pris un repas libre, coche « Libre » dans la section Repas de Tracking pour le signaler à ton coach.</p></details>';
    h += '<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin:12px 0">' + d.jours.map(function (j, i) {
      return '<button data-j="' + i + '" class="s" style="min-height:44px;padding:0;font-size:13px;' + (i === R.jour ? 'background:var(--btn);color:#fff' : '') + '">' + esc(nomCourt(j.nom)) + (d.validations && d.validations[i] ? '<span class="rp-validee" aria-label="Journée validée">✓</span>' : '') + '</button>';
    }).join('') + '</div>';
    var j = d.jours[R.jour];
    h += '<h1>' + esc(maj(j.nom)) + '</h1>' + resume(esc, j);
    j.sections.forEach(function (s) {
      if (s.m === 0) { if (s.items.length) h += '<details class="card"><summary>Compléments (lecture seule)</summary>' + carte(esc, s, true).replace('<div class="card">', '<div>') + '</details>'; }
      else h += carte(esc, s, pause);
    });
    if (window.NK_NUTRITION) h += window.NK_NUTRITION.details(esc, j.nutriments, 'Vitamines, minéraux et acides gras du jour');
    if (!pause && Array.isArray(d.validations)) h += '<div class="card rp-validation"><label><input id="rp-validation" type="checkbox"' +
      (d.validations[R.jour] ? ' checked' : '') + (R.validation ? ' disabled' : '') + '> J’ai terminé ma saisie pour cette journée</label>' +
      '<div class="lib">Tu peux corriger tes repas et décocher cette case pour rouvrir la journée.</div></div>';
    if (window.NK_NUTRITION) h += window.NK_NUTRITION.recap(esc,d.jours);
    v.innerHTML = h + (R.edit ? feuilleHtml(esc) : '');
    lier(v, esc, api);
  }

  function relire(v, esc, api) { if (actif()) dessiner(document.querySelector('#vue'), esc, api); }

  function lier(v, esc, api) {
    var validation = v.querySelector('#rp-validation');
    if (validation) validation.onchange = function () {
      var j = R.jour, sem = R.data.semaine;
      R.validation = true; validation.disabled = true;
      api({ a:'repas_validation', sem:sem, j:j, valide:validation.checked }).then(function (rep) {
        if (R.data.semaine === sem) {
          R.data.validations[j] = rep.valide === true;
          sauve();
        }
      }).catch(function (e) {
        toast(ERREURS[e && e.err] || 'La validation n’a pas été enregistrée. Réessaie.');
        if (e && (e.err === 'SEMAINE' || e.err === 'PAUSE')) charger(esc,api,true);
      }).finally(function () { R.validation = false; relire(v,esc,api); });
    };
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { R.jour = +b.dataset.j; try { localStorage.setItem(CLE_J, R.jour); } catch (e) {} dessiner(v, esc, api); scrollTo(0, 0); }; });
    v.querySelectorAll('button[data-m]').forEach(function (b) {
      b.onclick = function () {
        var j = R.data.jours[R.jour], s = j.sections[+b.dataset.m], n = +b.dataset.n, it = null;
        s.items.forEach(function (x) { if (x.n === n) it = x; });
        R.edit = { j: R.jour, m: s.m, n: n, label: s.label + ' — ' + maj(String(j.nom).split(' ')[0]), existe: !!it, aliment: it ? it.a : '', q: it ? String(it.q == null ? '' : it.q) : '', note: it ? it.note || '' : '' };
        dessiner(v, esc, api);
      };
    });
    v.querySelectorAll('[data-c]').forEach(function (b) {
      b.onclick = function () {
        api({ a: 'repas_choix', choix: b.dataset.c }).then(function () { R.data.choix.choix = b.dataset.c; sauve(); toast('Choix enregistré'); relire(v, esc, api); })
          .catch(function (e) { toast(e && e.err === 'PAUSE' ? 'Semaine clôturée : choix impossible.' : e && e.err === 'ARCHIVE' ? 'Semaine déjà clôturée.' : 'Enregistrement impossible. Vérifie ta connexion.'); charger(esc, api, true); });
      };
    });
    var btnRc = v.querySelector('#rp-rec'); if (btnRc) btnRc.onclick = function () { if (window.NK_RCP) window.NK_RCP.ouvrir({ api: api, toast: toast, maj: function (favorisSeulement) { if (favorisSeulement) chargerFavoris(api, esc); else chargerRecettes(api, esc); } }); };
    var btnCo = v.querySelector('#rp-cour'); if (btnCo) btnCo.onclick = function () { if (window.NK_EQ) window.NK_EQ.courses(api); };
    var bph = v.querySelector('#rp-ph'), fph = v.querySelector('#rp-phf');
    if (bph && fph) { bph.onclick = function () { fph.value = ''; fph.click(); }; fph.onchange = function () { var f = fph.files && fph.files[0]; if (f) phOuvre(f, esc, api); }; }
    var btnMaj = v.querySelector('#rp-maj'); if (btnMaj) btnMaj.onclick = function () { charger(esc, api, true); toast('Actualisation…'); };
    v.querySelectorAll('[data-vider]').forEach(function (b) { b.onclick = function () { R.conf = { k: 'vider', m: +b.dataset.vider }; dessiner(v, esc, api); }; });
    v.querySelectorAll('[data-copie]').forEach(function (b) { b.onclick = function () { ouvrirCopie(api, esc, +b.dataset.copie); }; });
    v.querySelectorAll('select[data-rec]').forEach(function (sel) {
      sel.onchange = function () {
        if (!sel.value) return;
        var m = +sel.dataset.rec, sec = R.data.jours[R.jour].sections[m];
        if (sec.items.length) { R.conf = { k: 'recette', m: m, nom: sel.value }; dessiner(v, esc, api); } else appliquer(v, esc, api, 'repas_recette', m, sel.value);
      };
    });
    v.querySelectorAll('[data-conf]').forEach(function (b) {
      b.onclick = function () {
        var c = R.conf; if (b.dataset.conf !== 'oui') { R.conf = null; dessiner(v, esc, api); return; }
        appliquer(v, esc, api, c.k === 'vider' ? 'repas_vider' : 'repas_recette', c.m, c.nom);
      };
    });
    if (!R.edit) return;
    v.querySelector('#rp-q').onclick = function () {
      window.NK_ALIMENTS.ouvrir({ api: api, choisir: function (nom) {
        R.edit.aliment = nom;
        R.edit.q = v.querySelector('#rp-qte').value;
        R.edit.note = v.querySelector('#rp-note').value;
        dessiner(v, esc, api);
        v.querySelector('#rp-qte').focus();
      } });
    };
    v.querySelector('#rp-annuler').onclick = function () { R.edit = null; dessiner(v, esc, api); };
    v.querySelector('[data-fond]').onclick = function (ev) { if (ev.target === ev.currentTarget) { R.edit = null; dessiner(v, esc, api); } };
    v.querySelector('#rp-ok').onclick = function () {
      var qte = num(v.querySelector('#rp-qte').value), note = v.querySelector('#rp-note').value;
      if (!R.edit.aliment) { toast('Choisis un aliment dans la liste.'); return; }
      if (qte == null || !(qte > 0) || qte > 5000) { toast('Indique une quantité valide (en g ou ml).'); return; }
      envoyer(v, esc, api, R.edit.aliment, qte, note, false);
    };
    var suite = v.querySelector('#rp-suite');
    if (suite) suite.onclick = function () {
      var qte = num(v.querySelector('#rp-qte').value), note = v.querySelector('#rp-note').value;
      if (!R.edit.aliment) { toast('Choisis un aliment dans la liste.'); return; }
      if (qte == null || !(qte > 0) || qte > 5000) { toast('Indique une quantité valide (en g ou ml).'); return; }
      envoyer(v, esc, api, R.edit.aliment, qte, note, true);
    };
    var sub = v.querySelector('#rp-subst');
    if (sub) sub.onclick = function () {
      var e0 = R.edit, qv = v.querySelector('#rp-qte').value, nt = v.querySelector('#rp-note').value;
      if (!window.NK_EQ) { toast('Équivalences indisponibles.'); return; }
      window.NK_EQ.substituer({ aliment: e0.aliment, q: qv, api: api, toast: toast, choisir: function (nom, qte) { envoyer(v, esc, api, nom, qte, nt, false); } });
    };
    var sup = v.querySelector('#rp-suppr');
    if (sup) sup.onclick = function () { envoyer(v, esc, api, '', '', '', false); };
  }

  var ERREURS = { SEMAINE: 'La semaine a changé : recharge de l’écran.', PAUSE: 'Semaine clôturée : saisie impossible.', PROTEGE: 'Ce repas contient une cellule protégée.', QUANTITE: 'Quantité invalide.', ALIMENT: 'Aliment introuvable : choisis-le dans la liste.', RECETTE: 'Recette introuvable.', VIDE: 'Cette recette ne contient aucun aliment.' };

  function envoyer(v, esc, api, aliment, qte, note, suite) {
    var e = R.edit;
    R.occupe = true; dessiner(v, esc, api);
    api({ a: 'repas_ecrire', sem: R.data.semaine, j: e.j, m: e.m, n: e.n, aliment: aliment, q: qte, note: note }).then(function (r) {
      R.data.jours[e.j] = r.jour; sauve(); R.occupe = false; R.edit = null;
      var sec = r.jour.sections[e.m];
      if (suite && sec.libre >= 0) {
        R.edit = { j: e.j, m: e.m, n: sec.libre, label: e.label, existe: false, aliment: '', q: '', note: '' }; 
        toast('Aliment enregistré · ajoute le suivant');
      } else toast(aliment ? 'Aliment enregistré' : 'Aliment supprimé');
      relire(v, esc, api);
    }).catch(function (er) {
      R.occupe = false;
      toast(ERREURS[er && er.err] || 'Enregistrement impossible. Vérifie ta connexion et réessaie.');
      if (er && (er.err === 'SEMAINE' || er.err === 'PAUSE')) { R.edit = null; charger(esc, api, true); } else relire(v, esc, api);
    });
  }

  function appliquer(v, esc, api, action, m, nom) {
    var j = R.jour;
    R.occupe = true; dessiner(v, esc, api);
    api({ a: action, sem: R.data.semaine, j: j, m: m, recette: nom }).then(function (r) {
      R.data.jours[j] = r.jour; sauve(); R.occupe = false; R.conf = null;
      toast(action === 'repas_vider' ? 'Repas effacé' : 'Recette insérée'); relire(v, esc, api);
    }).catch(function (er) {
      R.occupe = false; R.conf = null;
      toast(ERREURS[er && er.err] || 'Opération impossible. Vérifie ta connexion et réessaie.');
      if (er && (er.err === 'SEMAINE' || er.err === 'PAUSE')) charger(esc, api, true); else relire(v, esc, api);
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

  function chargerFavoris(api, esc) {
    if (!window.NK_RCP) return;
    window.NK_RCP.favoris(api).then(function (noms) {
      R.favoris = noms;
      if (!R.edit && !R.conf) relire(null, esc, api);
    });
  }

  function ouvrirCopie(api, esc, m) {
    var sem = R.data.semaine, j = R.jour, jour = R.data.jours[j], section = jour.sections.find(function (s) { return s.m === m; });
    if (!section || document.querySelector('#rp-copie')) return;
    var empreinte = JSON.stringify([String(section.recette || ''), section.items.map(function (it) {
      return [it.n, it.a, String(it.q == null ? '' : it.q), it.note || ''];
    })]);
    var overlay = document.createElement('div'), liste = [], enCours = false;
    overlay.className = 'rp-fond'; overlay.id = 'rp-copie';
    overlay.innerHTML = '<div class="rp-feuille" role="dialog" aria-modal="true" aria-labelledby="rp-copie-titre">' +
      '<h1 id="rp-copie-titre">Copier un repas récent</h1><p class="lib">Destination · ' + esc(jour.nom) + ' · ' + esc(section.label) +
      '</p><div id="rp-copie-corps" aria-live="polite"></div><button class="s" id="rp-copie-fermer">Fermer</button></div>';
    document.body.appendChild(overlay);
    var corps = overlay.querySelector('#rp-copie-corps');
    overlay.querySelector('#rp-copie-fermer').onclick = function () { if (!enCours) overlay.remove(); };
    overlay.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !enCours) overlay.remove(); });
    overlay.querySelector('#rp-copie-fermer').focus();
    function choisir() {
      corps.innerHTML = liste.length ? liste.map(function (s, i) {
        var titre = s.recette || s.items.slice(0, 3).map(function (x) { return x.a; }).join(' · ');
        return '<button class="s rp-copie-choix" data-source="' + i + '"><strong>' + esc(titre) +
          '</strong><span class="lib">S' + s.sem + ' · ' + esc(s.jour) + ' · ' + esc(s.label) + '</span></button>';
      }).join('') : '<p class="lib">Aucun repas récent disponible.</p>';
      corps.querySelectorAll('[data-source]').forEach(function (b) { b.onclick = function () { apercu(liste[+b.dataset.source]); }; });
    }
    function apercu(source) {
      var items = source.items.map(function (it) { return Object.assign({}, it); }), valeurs = null;
      corps.innerHTML = '<label class="lib">' + esc(source.label) + ' · S' + source.sem + '</label>' +
        (section.items.length || section.recette ? '<p class="lib">L’ajout remplacera le contenu du repas de destination.</p>' : '') +
        '<div id="rp-copie-macros"></div>' + items.map(function (it, i) {
          var unite = String(it.qa || '').replace(/^[-\d.,\s]+/, '') ||
            (/1 ?= ?1 ?[A-Za-zÀ-ÿ]/.test(it.a) ? 'unité(s)' : 'g / ml');
          return '<div class="rp-copie-ligne"><strong>' + esc(it.a) + '</strong>' +
            (it.note ? '<div class="lib">' + esc(it.note) + '</div>' : '') +
            '<label><input data-qcopie="' + i + '" type="number" step="0.1" min="0.1" max="5000" inputmode="decimal" value="' +
            esc(Math.round(it.q * 10) / 10) + '" aria-label="Quantité · ' + esc(it.a) + '">' + esc(unite) + '</label><div class="lib" data-copiemacro="' + i + '"></div></div>';
        }).join('') +
        '<div class="rp-act rp-copie-actions"><button class="s" id="rp-copie-retour">Autre repas</button><button class="p" id="rp-copie-ok" disabled>' +
        (section.items.length || section.recette ? 'Remplacer ce repas' : 'Ajouter à ce repas') + '</button></div><p class="lib" id="rp-copie-erreur" role="status"></p>';
      var b = corps.querySelector('#rp-copie-ok'), inputs = Array.from(corps.querySelectorAll('[data-qcopie]'));
      var err = corps.querySelector('#rp-copie-erreur'), retour = corps.querySelector('#rp-copie-retour');
      var fermer = overlay.querySelector('#rp-copie-fermer');
      function calculer() {
        var total = [0,0,0,0,0], noms = ['kcal','g P','g G','g L','g fibres'];
        var bon = inputs.every(function (input) { return input.value && input.checkValidity(); });
        b.disabled = !bon || !valeurs || enCours;
        if (!valeurs) return;
        inputs.forEach(function (input, i) {
          var taux = valeurs[items[i].a] || [], q = input.valueAsNumber;
          var apports = noms.map(function (_, k) { return Number.isFinite(taux[k]) && input.value && input.checkValidity() ? taux[k] * q : null; });
          apports.forEach(function (ap, k) { total[k] = ap == null || total[k] == null ? null : total[k] + ap; });
          corps.querySelector('[data-copiemacro="' + i + '"]').textContent = apports.map(function (ap, k) {
            return ap == null ? '— ' + noms[k] : (Math.round(ap * 10) / 10).toLocaleString('fr-FR') + ' ' + noms[k];
          }).join(' · ');
        });
        if (window.NK_NUTRITION) corps.querySelector('#rp-copie-macros').innerHTML = window.NK_NUTRITION.macros(esc,total);
      }
      retour.onclick = choisir;
      inputs.forEach(function (x) { x.oninput = calculer; });
      api({ a:'repas_recent_apercu', aliments:items.map(function (it) { return it.a; }) }).then(function (r) {
        if (!overlay.isConnected || !corps.contains(b)) return;
        valeurs = r.valeurs; calculer();
      }).catch(function (e) { if (corps.contains(b)) err.textContent = ERREURS[e && e.err] || 'Impossible de charger les apports du repas.'; });
      b.onclick = function () {
        if (b.disabled || R.data.semaine !== sem) return;
        enCours = true; b.disabled = true; retour.disabled = true; fermer.disabled = true;
        inputs.forEach(function (input) { input.disabled = true; });
        err.textContent = 'Copie en cours…';
        api({ a:'repas_copier', sem:sem, j:j, m:m, cible:empreinte, items:items.map(function (it, i) {
          return { a:it.a, q:inputs[i].valueAsNumber, note:it.note };
        }) }).then(function (r) {
          if (R.data.semaine === sem) { R.data.jours[j] = r.jour; sauve(); }
          overlay.remove(); toast('Repas copié dans ' + section.label + ' · ' + jour.nom); relire(null, esc, api);
        }).catch(function (e) {
          if (e && ['SEMAINE','PAUSE','REPAS_MODIFIE'].indexOf(e.err) >= 0) {
            overlay.remove(); toast(ERREURS[e.err] || 'Le repas de destination a changé. Vérifie-le avant de copier.'); charger(esc, api, true);
            return;
          }
          err.textContent = ERREURS[e && e.err] || 'Copie non confirmée. Réessaie.';
        }).finally(function () {
          enCours = false; retour.disabled = false; fermer.disabled = false;
          inputs.forEach(function (input) { input.disabled = false; }); calculer();
        });
      };
    }
    corps.textContent = 'Chargement des repas récents…';
    api({ a:'repas_recents', sem:sem }).then(function (r) {
      liste = (r.repas || []).filter(function (x) { return 'S' + x.sem !== sem || x.j !== j || x.m !== m; });
      choisir();
    }).catch(function (e) { corps.textContent = ERREURS[e && e.err] || 'Repas récents indisponibles pour le moment.'; });
  }

  function chargerRecettes(api, esc) {
    chargerFavoris(api, esc);
    api({ a: 'recettes' }).then(function (j) { R.recettes = j.recettes || []; try { localStorage.setItem('nk_recettes', JSON.stringify(R.recettes)); } catch (e) {} if (!R.edit && !R.conf && R.recettes.length) relire(null, esc, api); }).catch(function () {});
  }

  /* ---------- Photo du plat : estimation par IA, toujours corrigeable avant ajout ---------- */
  var PH = null;
  var PH_ERR = { QUOTA: 'Limite de photos atteinte pour aujourd’hui. Ajoute tes aliments à la main.', OCCUPE: 'Service occupé, réessaie dans un instant.', IMAGE: 'Image non valide : réessaie avec une autre photo.' };
  function reduire(file, cb) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); cb(c.toDataURL('image/jpeg', 0.8).split(',')[1]);
    };
    im.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    im.src = url;
  }
  function phFerme() { var o = document.getElementById('ph-fond'); if (o) o.parentNode.removeChild(o); PH = null; }
  function phSections() { return R.data.jours[PH.j].sections.filter(function (s) { return s.m >= 1; }); }
  function phHuile(it) {
    return /^(?:(?:un )?filet d['’]\s*)?huiles?\b/i.test(it.cands[it.sel] || it.nom);
  }
  function phChoix(it, sel, controle) {
    it.sel = sel; it.inclureHuile = false;
    controle.hidden = !phHuile(it);
    controle.querySelector('input').checked = false;
  }
  function phOuvre(f, esc, api) {
    if (!R.data || !R.data.semaine) { toast('Semaine clôturée : saisie impossible.'); return; }
    var j = R.jour, libres = R.data.jours[j].sections.filter(function (s) { return s.m >= 1 && s.libre >= 0; });
    if (!libres.length) { toast('Aucun emplacement libre ce jour-là.'); return; }
    var cur = PH = { etat: 'analyse', j: j, m: libres[0].m, items: [], msg: '', esc: esc, api: api };
    phDessine();
    reduire(f, function (b64) {
      if (PH !== cur) return;
      if (!b64) { cur.etat = 'erreur'; cur.msg = 'Image illisible : réessaie avec une autre photo.'; phDessine(); return; }
      api({ a: 'photo_repas', img: b64 }).then(function (r) {
        if (PH !== cur) return;
        cur.items = (r.items || []).filter(function (x) { return !x.auto; }).map(function (x) { return { nom: x.nom, g: x.g, cands: x.cands || [], sel: 0, inclureHuile: false }; });
        if (!cur.items.length) { cur.etat = 'erreur'; cur.msg = 'Aucun aliment reconnu. Réessaie avec une photo plus nette, prise de dessus.'; } else cur.etat = 'liste';
        phDessine();
      }).catch(function (er) {
        if (PH !== cur) return;
        cur.etat = 'erreur'; cur.msg = PH_ERR[er && er.err] || 'Analyse indisponible pour le moment. Ajoute tes aliments à la main.'; phDessine();
      });
    });
  }
  function phDessine() {
    var esc = PH.esc, o = document.getElementById('ph-fond');
    if (!o) { o = document.createElement('div'); o.id = 'ph-fond'; o.className = 'rp-fond'; document.body.appendChild(o); }
    var h = '<div class="rp-feuille"><h1>Photo du plat</h1>';
    if (PH.etat === 'analyse') h += '<div class="lib" style="margin:14px 0">Analyse de la photo…</div><button class="s" id="ph-x" style="width:100%">Annuler</button>';
    else if (PH.etat === 'erreur') h += '<div class="rp-conf">' + esc(PH.msg) + '</div><button class="s" id="ph-x" style="width:100%">Fermer</button>';
    else {
      var sel = 'width:100%;box-sizing:border-box;min-height:48px;margin:6px 0;padding:0 10px;background:var(--card2);color:var(--txt);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font)';
      h += '<div class="lib" style="margin-bottom:8px">Estimations à vérifier : ajuste les aliments et les quantités avant d’ajouter.</div>';
      h += '<select id="ph-m" style="' + sel + '">' + phSections().map(function (s) { return '<option value="' + s.m + '"' + (s.m === PH.m ? ' selected' : '') + (s.libre < 0 ? ' disabled' : '') + '>' + esc(s.label) + '</option>'; }).join('') + '</select>';
      h += PH.items.map(function (it, i) {
        return '<div class="card" style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="lib">' + 'Détecté : ' + esc(it.nom) + '</span><button class="rp-x" data-px="' + i + '" style="margin:0" aria-label="Retirer">✕</button></div>' +
          '<select data-ps="' + i + '" style="' + sel + '">' + optsAl(it, esc) + '</select>' +
          '<input type="search" data-pr="' + i + '" placeholder="Chercher un autre aliment" autocomplete="off">' +
          '<label data-ph-huile="' + i + '"' + (phHuile(it) ? '' : ' hidden') + '><input type="checkbox" data-ph-inclure="' + i + '"' + (it.inclureHuile ? ' checked' : '') + '> Inclure cette huile si tu en as utilisé</label>' +
          '<div style="display:flex;gap:8px;align-items:center"><input type="number" inputmode="decimal" min="1" step="any" data-pq="' + i + '" value="' + esc(String(it.g)) + '" style="margin:6px 0"><span class="lib" style="white-space:nowrap">g (estimé)</span></div></div>';
      }).join('');
      h += '<div class="rp-act"><button class="s" id="ph-x">Annuler</button><button class="p" id="ph-ok"' + (PH.occupe ? ' disabled' : '') + '>Ajouter au repas</button></div>';
    }
    o.innerHTML = h + '</div>';
    phLier(o);
  }
  function optsAl(it, esc) {
    return it.cands.length ? it.cands.map(function (n, k) { return '<option value="' + k + '"' + (k === it.sel ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') : '<option value="-1">Aucun aliment trouvé : cherche ci-dessous</option>';
  }
  function phLier(o) {
    var esc = PH.esc, api = PH.api, x = o.querySelector('#ph-x'); if (x) x.onclick = phFerme;
    var m = o.querySelector('#ph-m'); if (m) m.onchange = function () { PH.m = +m.value; };
    o.querySelectorAll('[data-px]').forEach(function (b) { b.onclick = function () { PH.items.splice(+b.dataset.px, 1); if (!PH.items.length) phFerme(); else phDessine(); }; });
    o.querySelectorAll('[data-ps]').forEach(function (s) {
      s.onchange = function () { phChoix(PH.items[+s.dataset.ps], +s.value, o.querySelector('[data-ph-huile="' + s.dataset.ps + '"]')); };
    });
    o.querySelectorAll('[data-ph-inclure]').forEach(function (c) {
      c.onchange = function () { PH.items[+c.dataset.phInclure].inclureHuile = c.checked; };
    });
    o.querySelectorAll('[data-pq]').forEach(function (q) { q.oninput = function () { var n = num(q.value); PH.items[+q.dataset.pq].g = n == null ? '' : n; }; });
    o.querySelectorAll('[data-pr]').forEach(function (inp) {
      var tm = null;
      inp.oninput = function () {
        clearTimeout(tm); var i = +inp.dataset.pr, texte = inp.value;
        if (texte.trim().length < 2) return;
        tm = setTimeout(function () {
          api({ a: 'aliments', q: texte }).then(function (j) {
            if (!PH || !inp.isConnected || inp.value !== texte) return;
            var it = PH.items[i]; it.cands = (j.res || []).slice(0, 30); it.sel = 0;
            phChoix(it, 0, o.querySelector('[data-ph-huile="' + i + '"]'));
            var s = o.querySelector('[data-ps="' + i + '"]'); if (s) s.innerHTML = optsAl(it, esc);
          }).catch(function () {});
        }, 350);
      };
    });
    var ok = o.querySelector('#ph-ok'); if (ok) ok.onclick = phAjoute;
  }
  function phAjoute() {
    var esc = PH.esc, api = PH.api, j = PH.j, m = PH.m, v = document.querySelector('#vue');
    var liste = PH.items.filter(function (it) { return it.cands.length && it.cands[it.sel] && it.g > 0 && it.g <= 5000 && (!phHuile(it) || it.inclureHuile); });
    if (!liste.length) { toast('Choisis un aliment et une quantité pour au moins une ligne.'); return; }
    var sec = R.data.jours[j].sections[m]; if (!sec || sec.libre < 0) { toast('Plus de place dans ce repas.'); return; }
    PH.occupe = true; phDessine();
    var nb = 0;
    function fin(msg) { phFerme(); sauve(); toast(msg); relire(v, esc, api); }
    function suite(n) {
      if (nb >= liste.length) { fin(nb + ' aliment' + (nb > 1 ? 's ajoutés' : ' ajouté') + ' · quantités estimées'); return; }
      if (n < 0) { fin('Repas plein : ' + nb + ' aliment(s) ajouté(s) sur ' + liste.length + '.'); return; }
      var it = liste[nb];
      api({ a: 'repas_ecrire', sem: R.data.semaine, j: j, m: m, n: n, aliment: it.cands[it.sel], q: it.g, note: 'estimé photo' }).then(function (r) {
        R.data.jours[j] = r.jour; nb++; suite(r.jour.sections[m].libre);
      }).catch(function (er) {
        if (er && (er.err === 'SEMAINE' || er.err === 'PAUSE')) { phFerme(); toast(ERREURS[er.err]); charger(esc, api, true); return; }
        fin((ERREURS[er && er.err] || 'Enregistrement interrompu. Vérifie ta connexion.') + (nb ? ' (' + nb + ' ajouté(s))' : ''));
      });
    }
    suite(sec.libre);
  }

  /* ---------- Fenêtres : croix fixe + glisser vers le bas pour fermer ---------- */
  (function () {
    var FERM = '[data-eq-x],#ph-x,#rp-annuler';
    function derniere() { var l = document.querySelectorAll('.rp-fond'); return l.length ? l[l.length - 1] : null; }
    function fermer(o) { var b = o && o.querySelector(FERM); if (b) b.click(); else if (o && o.parentNode) o.parentNode.removeChild(o); }
    var cr = document.createElement('button');
    cr.id = 'rp-fx'; cr.setAttribute('aria-label', 'Fermer'); cr.textContent = '✕'; cr.hidden = true;
    cr.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 12px);right:12px;z-index:60;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);background:rgba(32,34,37,.96);color:var(--txt);font:700 20px var(--font)';
    cr.onclick = function () { fermer(derniere()); };
    document.body.appendChild(cr);
    function maj() { cr.hidden = !derniere(); }
    if (window.MutationObserver) new MutationObserver(maj).observe(document.body, { childList: true, subtree: true });
    var dep = null;
    document.addEventListener('touchstart', function (e) {
      var f = e.target.closest && e.target.closest('.rp-feuille');
      dep = f ? { y: e.touches[0].clientY, f: f, haut: f.scrollTop <= 0 } : null;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!dep) return;
      var d = dep, dy = e.changedTouches[0].clientY - d.y; dep = null;
      if (dy > 110 && d.haut && d.f.scrollTop <= 0) fermer(d.f.closest('.rp-fond'));
    }, { passive: true });
  })();

  window.rendreRepas = function (v, api, esc) {
    window.__nkApi = api;
    R.charge = true; R.conf = null;
    dessiner(v, esc, api);
    charger(esc, api, false);
    if (!R.recettes.length) chargerRecettes(api, esc); else chargerFavoris(api, esc);
  };
})();
