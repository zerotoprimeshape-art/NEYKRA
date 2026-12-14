/* Onglet « Physio » : reflète la feuille PHYSIO 7J du client (colonnes visibles uniquement, semaine en cours).
   Suivi purement déclaratif. Actions API : physio (lecture), physio_ecrire (saisie d'une case), physio_doc (fiches de référence, lecture seule). */
(function () {
  'use strict';
  var CLE = 'nk_phy', CLE_ZOOM = 'nk_phy_zoom';
  var P = { data: null, j: null, pend: {}, chaine: Promise.resolve(), charge: false, vu: 0, docs: null, docCat: '', docMol: '', docTexte: '', docEtat: '' };
  try { P.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}
  var zoom = 16;
  try { zoom = Math.min(26, Math.max(12, parseInt(localStorage.getItem(CLE_ZOOM), 10) || 16)); } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    '.ph-jours{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0}' +
    '.ph-jours button{background:var(--card);border:1px solid var(--line);border-radius:12px;color:var(--txt);font:700 13px var(--font);min-height:54px;padding:4px 0;line-height:1.25}' +
    '.ph-jours button small{display:block;color:var(--mut);font-weight:600;font-size:12px}' +
    '.ph-jours button.on{border-color:var(--acc);color:var(--acc2)}' +
    '.ph-g.card,.pr-w.card{border-left:3px solid var(--ph-accent,#91add0);padding:12px 18px 8px 20px}' +
    '.ph-note,.ph-sante{margin-left:4px;margin-right:4px}' +
    '.ph-g summary{font-size:15px;text-transform:none;color:var(--ph-accent,#91add0)}' +
    '.ph-l{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:center;min-height:52px;padding:6px 0;border-bottom:1px solid var(--line)}' +
    '.ph-l:last-child{border-bottom:0}' +
    '.ph-l label,.ph-l .ph-n{font-size:14px;line-height:1.3;color:var(--txt)}' +
    '.ph-l .ph-u{color:var(--mut);font-size:12px;margin-left:4px}' +
    '.ph-l.ro .ph-n{color:var(--mut)}.ph-l.ro .ph-val{text-align:right;font-weight:700;color:var(--acc2)}' +
    '.ph-l.ko .ph-n::after{content:" ⚠";color:#D1E2FC}' +
    '.ph-l input[type=text],.ph-l input[type=number],.ph-l input[type=time]{padding:8px 10px;min-height:46px;font-size:16px}' +
    '.ph-l select{width:100%;min-height:46px;padding:8px 10px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font);color-scheme:dark}' +
    '.ph-l input[type=checkbox]{width:30px;height:30px;min-height:0;padding:0;justify-self:end;accent-color:#1B5EAC}' +
    '.ph-aide,.ph-note{color:var(--mut);font-size:13px;line-height:1.45;margin:6px 0 0}' +
    '.ph-l .ph-aide{grid-column:1/-1;margin:0 0 4px}' +
    '.ph-doc select{width:100%;min-height:46px;margin:6px 0;padding:8px 10px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font);color-scheme:dark}' +
    '.ph-zoom{display:flex;gap:8px;align-items:center;margin:8px 0}.ph-zoom button{min-width:52px;min-height:44px}' +
    '.ph-texte{white-space:pre-wrap;line-height:1.5;max-height:70vh;overflow:auto;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px;-webkit-overflow-scrolling:touch}' +
    '.ph-sante{margin:12px 0;padding:8px 10px;border-left:3px solid #91add0;background:var(--card2);border-radius:0 8px 8px 0;color:var(--mut);font-size:13px;line-height:1.45}';
  document.head.appendChild(st);

  var COULEURS = ['#9bbce5', '#77d4ce', '#cfb1ef', '#a5b6fb', '#e9c687', '#9dceb3', '#e9a7b6', '#d1e2fc'];
  var PAL = ['#2E8B57', '#7FA83A', '#D1B02F', '#D9812F', '#C94A44'];
  function teinte(val) { var n = parseInt(val, 10); if (!(n >= 1 && n <= 5)) return ''; var col = PAL[n - 1]; return 'background:' + col + '40;border-color:' + col; }
  function maj(s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function sauve() { try { localStorage.setItem(CLE, JSON.stringify(P.data)); } catch (e) {} }
  function toast(t) { var el = document.querySelector('#toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'physio'; }
  function aujourdhui(jours) {
    var n = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
  }
  function hhmm(frac) {
    if (typeof frac !== 'number') return '';
    var m = Math.round(frac * 1440) % 1440;
    return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
  }
  function minutes(s) { var m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '').trim()); return m ? (+m[1]) * 60 + (+m[2]) : -1; }
  function titre(c) {
    var t = String(c.t || '');
    if (/^sys\b/i.test(t)) return 'Systolique';
    if (/^dia\b/i.test(t)) return 'Diastolique';
    if (/^fc\b/i.test(t)) return 'Fréquence cardiaque';
    return t.replace(/\s*\(?\bmmHg\b\)?\s*$/i, '').trim();
  }

  var ERREURS = {
    SEMAINE: 'La semaine a changé : recharge de l’écran.',
    PAUSE: 'Semaine clôturée : saisie impossible.',
    PROTEGE: 'Cette case est calculée automatiquement.',
    MASQUE: 'Ton coach a retiré ce suivi : l’écran est mis à jour.',
    VALEUR: 'Valeur refusée. Vérifie ce que tu as saisi.'
  };

  function aideChamp(c, i, d) {
    var o = d.obj && d.obj[i], m = d.tot && d.tot[i], bits = [];
    if (o && o !== '—') bits.push('Objectif : ' + o);
    if (m && m !== '—' && (c.y === 'num' || c.y === 'list' || c.y === 'time')) bits.push('Moyenne de la semaine : ' + m);
    return bits.join(' · ');
  }

  function champ(c, i, j, d, esc) {
    var raw = d.v[j][i], id = 'ph-' + c.c, nom = titre(c);
    var u = c.u ? '<span class="ph-u">' + esc(c.u) + '</span>' : '';
    if (c.l) return '<div class="ph-l ro"><div class="ph-n">' + esc(nom) + '</div><div class="ph-val">' + esc(d.a[j][i] || '—') + '</div></div>';
    if (/ · site$/i.test(c.t) && raw != null && String(raw).trim() !== '') return '<div class="ph-l ro"><div class="ph-n">' + esc(nom.replace(/ · site$/i, '')) + ' · site du jour</div><div class="ph-val">' + esc(raw) + '</div></div>';
    var ko = P.pend[j + '|' + c.c] != null ? ' ko' : '';
    var attr = ' id="' + id + '" data-c="' + c.c + '"';
    var h = '<div class="ph-l' + ko + '" data-ligne="' + c.c + '"><label class="ph-n" for="' + id + '">' + esc(nom) + u + '</label>';
    if (c.y === 'bool') {
      var suite = d.champs.map(function (x, k) { return { x: x, k: k }; }).filter(function (o) { return o.x.s === c.c; });
      h += '<input type="checkbox"' + attr + (raw === true ? ' checked' : '') + '>';
      if (suite.length) h += '<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px">' + suite.map(function (o) {
        return '<input type="checkbox" style="width:30px;height:30px" aria-label="' + esc(nom) + '" data-c="' + o.x.c + '"' + (d.v[j][o.k] === true ? ' checked' : '') + '>';
      }).join('') + '</div>';
    } else if (c.y === 'list' || (c.y === 'time' && c.o && c.o.length)) {
      var cur = c.y === 'time' ? minutes(hhmm(raw)) : String(raw == null ? '' : raw);
      var ress = (c.n && /ressenti/i.test(c.g || '')) ? ' data-ress="1" style="' + teinte(cur) + '"' : '';
      h += '<select' + attr + ress + '><option value="">—</option>' + (c.o || []).map(function (o) {
        var sel = c.y === 'time' ? minutes(o) === cur : o === cur;
        return '<option value="' + esc(o) + '"' + (sel ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + (c.y === 'list' && cur && (c.o || []).indexOf(cur) < 0 ? '<option value="' + esc(cur) + '" selected disabled>' + esc(cur) + '</option>' : '') + '</select>';
    } else if (c.y === 'time') {
      h += '<input type="time"' + attr + ' value="' + hhmm(raw) + '">';
    } else if (c.y === 'num') {
      h += '<input type="number" inputmode="decimal" step="any" min="0"' + attr + ' value="' + (typeof raw === 'number' ? raw : '') + '">';
    } else {
      h += '<input type="text"' + attr + ' maxlength="500" value="' + esc(raw == null ? '' : raw) + '">';
    }
    var a = aideChamp(c, i, d);
    if (a) h += '<p class="ph-aide" data-aide="' + c.c + '">' + esc(a) + '</p>';
    return h + '</div>';
  }

  function dessiner(v, esc, api) {
    var d = P.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actif()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (P.charge ? 'Chargement…' : 'Physio indisponible pour le moment.') + '</div>'; return; }
    if (d.absent) { v.innerHTML = '<div class="vide">Ce suivi n’est pas activé sur ton classeur.</div>'; return; }
    if (d.pause || !d.sem) { v.innerHTML = '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>'; return; }
    if (P.j == null || P.j >= d.jours.length) P.j = aujourdhui(d.jours);
    var j = P.j;
    var h = '<div class="tk-tete"><div><h1>Physio</h1><h2>📅 Semaine ' + esc(d.sem.replace(/^S/, '')) + '</h2></div></div>';
    if (Object.keys(P.pend).length) h += '<div class="pause" id="ph-pend">Certaines saisies ne sont pas encore enregistrées (⚠). <button class="s" id="ph-retry" style="margin-top:8px">Réessayer</button></div>';
    h += '<div class="ph-jours">' + d.jours.map(function (x, i) {
      var jr = String(x.date || '').split('/')[0];
      return '<button data-j="' + i + '" class="' + (i === j ? 'on' : '') + '">' + esc(maj(x.nom).slice(0, 3)) + '<small>' + esc(jr) + '</small></button>';
    }).join('') + '</div>';
    var groupes = [], index = {};
    d.champs.forEach(function (c, i) {
      if (c.s) return;
      var g = c.g || 'Autres';
      if (index[g] == null) { index[g] = groupes.length; groupes.push({ g: g, items: [] }); }
      groupes[index[g]].items.push({ c: c, i: i });
    });
    groupes.forEach(function (G, n) {
      h += '<details class="card ph-g" style="--ph-accent:' + COULEURS[n % COULEURS.length] + '" open><summary>' + esc(maj(G.g)) + '</summary>' +
        G.items.map(function (x) { return champ(x.c, x.i, j, d, esc); }).join('') + '</details>';
    });
    if (!groupes.length) h += '<div class="vide">Aucun suivi actif pour le moment. Ton coach les ajoutera ici.</div>';
    h += '<p class="ph-note">Ce suivi est déclaratif : il sert à garder une trace de ce que tu notes. Les cases grisées sont calculées automatiquement. Les suivis affichés sont ceux choisis par ton coach.</p>' +
      '<p class="ph-sante">Une valeur qui t’inquiète, un symptôme inhabituel ou une question sur un traitement : parles-en à un professionnel de santé. L’application et ton coach ne remplacent pas un avis médical.</p>';
    v.innerHTML = h;
    liaison(v, esc, api);
  }

  /* ---------- Fiches de référence (lecture seule, zoomable) ---------- */
  function blocDocs(esc) {
    var h = '<details class="card ph-doc" id="ph-doc"' + (P.docOuvert ? ' open' : '') + '><summary>📚 Fiches de référence</summary>';
    if (P.docEtat === 'charge') h += '<p class="ph-aide">Chargement…</p>';
    else if (P.docEtat === 'erreur') h += '<p class="ph-aide">Fiches indisponibles pour le moment.</p>';
    else if (P.docs && !P.docs.length) h += '<p class="ph-aide">Aucune fiche disponible.</p>';
    else if (P.docs) {
      var cats = [];
      P.docs.forEach(function (x) { if (cats.indexOf(x.c) < 0) cats.push(x.c); });
      h += '<select id="ph-cat"><option value="">Catégorie…</option>' + cats.map(function (c) { return '<option value="' + esc(c) + '"' + (c === P.docCat ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>';
      if (P.docCat) h += '<select id="ph-mol"><option value="">Fiche…</option>' + P.docs.filter(function (x) { return x.c === P.docCat; }).map(function (x) { return '<option value="' + esc(x.m) + '"' + (x.m === P.docMol ? ' selected' : '') + '>' + esc(x.m) + '</option>'; }).join('') + '</select>';
      if (P.docMol) {
        h += '<div class="ph-zoom"><button class="s" id="ph-zm">A−</button><button class="s" id="ph-zp">A+</button><span class="ph-aide">Taille du texte</span></div>' +
          '<div class="ph-texte" style="font-size:' + zoom + 'px">' + esc(P.docTexte || (P.docEtat === 'texte' ? 'Chargement…' : '')) + '</div>';
      }
    } else h += '<p class="ph-aide">Touche pour afficher la liste des fiches.</p>';
    return h + '</details>';
  }

  function chargerDocs(esc, api) {
    if (P.docs || P.docEtat === 'charge') return;
    P.docEtat = 'charge'; majDocs(esc, api);
    api({ a: 'physio_doc' }).then(function (r) { P.docs = r.l || []; P.docEtat = ''; majDocs(esc, api); })
      .catch(function () { P.docEtat = 'erreur'; majDocs(esc, api); });
  }
  function majDocs(esc, api) {
    var el = document.querySelector('#ph-doc'); if (!el || (!actif() && !actifP())) return;
    var tmp = document.createElement('div'); tmp.innerHTML = blocDocs(esc);
    el.innerHTML = tmp.firstChild.innerHTML; liaisonDocs(esc, api);
  }
  function liaisonDocs(esc, api) {
    var el = document.querySelector('#ph-doc'); if (!el) return;
    var c = el.querySelector('#ph-cat'), m = el.querySelector('#ph-mol'), zm = el.querySelector('#ph-zm'), zp = el.querySelector('#ph-zp');
    if (c) c.onchange = function () { P.docCat = c.value; P.docMol = ''; P.docTexte = ''; majDocs(esc, api); };
    if (m) m.onchange = function () {
      P.docMol = m.value; P.docTexte = ''; P.docEtat = P.docMol ? 'texte' : ''; majDocs(esc, api);
      if (!P.docMol) return;
      var cible = P.docMol;
      api({ a: 'physio_doc', m: P.docMol, cat: P.docCat }).then(function (r) {
        if (cible !== P.docMol) return; P.docTexte = r.t || 'Fiche vide.'; P.docEtat = ''; majDocs(esc, api);
      }).catch(function () { if (cible !== P.docMol) return; P.docTexte = 'Fiche indisponible pour le moment.'; P.docEtat = ''; majDocs(esc, api); });
    };
    function z(dz) { zoom = Math.min(26, Math.max(12, zoom + dz)); try { localStorage.setItem(CLE_ZOOM, String(zoom)); } catch (e) {} var t = el.querySelector('.ph-texte'); if (t) t.style.fontSize = zoom + 'px'; }
    if (zm) zm.onclick = function () { z(-2); };
    if (zp) zp.onclick = function () { z(2); };
  }

  function liaison(v, esc, api) {
    var rt = v.querySelector('#ph-retry'); if (rt) rt.onclick = function () { reessayer(esc, api); };
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { P.j = +b.dataset.j; dessiner(v, esc, api); scrollTo(0, 0); }; });
    v.querySelectorAll('[data-c]').forEach(function (el) {
      el.onchange = function () {
        var val = el.type === 'checkbox' ? el.checked : el.value;
        if (el.dataset.ress) el.style.cssText = teinte(el.value);
        envoyer(el.dataset.c, val, esc, api);
      };
    });
    var dd = v.querySelector('#ph-doc');
    if (dd) {
      dd.ontoggle = function () { P.docOuvert = dd.open; if (dd.open) chargerDocs(esc, api); };
      liaisonDocs(esc, api);
      if (P.docOuvert) chargerDocs(esc, api);
    }
  }

  function indice(c) { var k = -1; P.data.champs.forEach(function (x, i) { if (x.c === c) k = i; }); return k; }

  function appliquerJour(j, r) {
    if (!P.data || !r) return;
    if (r.jour && r.jour.a) P.data.a[j] = r.jour.a;
    if (r.tot) P.data.tot = r.tot;
    sauve();
    if (!actif() || P.j !== j) return;
    P.data.champs.forEach(function (c, i) {
      var el = document.querySelector('[data-aide="' + c.c + '"]');
      if (el) el.textContent = aideChamp(c, i, P.data);
    });
  }

  function envoyer(c, val, esc, api) {
    var d = P.data, j = P.j, i = indice(c);
    if (!d || i < 0) return;
    var cle = j + '|' + c, ch = d.champs[i], vb = val;
    if (ch.y === 'time' && typeof val === 'string' && val !== '') vb = minutes(val) / 1440;
    d.v[j][i] = (ch.y === 'num' && val !== '' && !isNaN(parseFloat(val))) ? parseFloat(val) : (ch.y === 'list' && ch.n && val !== '' ? parseFloat(val) : vb);
    P.pend[cle] = val; sauve();
    P.chaine = P.chaine.then(function () {
      return api({ a: 'physio_ecrire', sem: d.sem, j: j, c: c, v: val }).then(function (r) {
        delete P.pend[cle];
        var l = document.querySelector('[data-ligne="' + c + '"]'); if (l) l.classList.remove('ko');
        appliquerJour(j, r);
      }).catch(function (er) {
        var code = er && er.err;
        if (ERREURS[code]) {
          delete P.pend[cle]; toast(ERREURS[code]);
          if (code === 'SEMAINE' || code === 'PAUSE' || code === 'MASQUE' || code === 'VALEUR') charger(esc, api, true);
        } else {
          var l = document.querySelector('[data-ligne="' + c + '"]'); if (l) l.classList.add('ko');
          toast('Non enregistré : vérifie ta connexion, la saisie sera renvoyée.');
          if (!document.querySelector('#ph-pend')) dessiner(null, esc, api);
        }
      });
    });
    return P.chaine;
  }

  function reessayer(esc, api) {
    Object.keys(P.pend).forEach(function (cle) {
      var p = cle.split('|'), j = +p[0], c = p[1], val = P.pend[cle], d = P.data;
      P.chaine = P.chaine.then(function () {
        return api({ a: 'physio_ecrire', sem: d.sem, j: j, c: c, v: val }).then(function (r) { delete P.pend[cle]; appliquerJour(j, r); })
          .catch(function (er) { if (er && ERREURS[er.err]) delete P.pend[cle]; });
      });
    });
    P.chaine = P.chaine.then(function () { if (!Object.keys(P.pend).length) charger(esc, api, true); else dessiner(null, esc, api); });
  }

  function montrerOnglet() {
    var b = document.querySelector('#tabs [data-t="physio"]');
    if (!b) return;
    var avant = b.hidden;
    b.hidden = !(P.data && P.data.ok && !P.data.absent);
    if (avant && !b.hidden && actifAccueil()) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); }
  }
  function actifAccueil() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'aujourdhui'; }

  function charger(esc, api, force) {
    if (P.charge && !force) return;
    P.charge = true;
    api({ a: 'physio' }).then(function (j) {
      P.charge = false; P.vu = Date.now();
      var ae = document.activeElement, saisie = ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue');
      var avant = JSON.stringify(P.data);
      if (Object.keys(P.pend).length) return;
      P.data = j; sauve(); montrerOnglet();
      if (JSON.stringify(j) !== avant && (!saisie || force)) dessiner(null, esc, api);
    }).catch(function () { P.charge = false; if (!P.data) dessiner(null, esc, api); });
  }

  setInterval(function () {
    if (!actif() || document.hidden || P.charge || Object.keys(P.pend).length || Date.now() - P.vu < 80000) return;
    var ae = document.activeElement;
    if (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue')) return;
    if (P.esc && P.api) charger(P.esc, P.api, false);
  }, 30000);

  /* Appelé une fois par l'application : affiche l'onglet seulement si la feuille PHYSIO 7J est visible dans le classeur du client. */
  window.nkPhysioInit = function (api, esc) {
    P.esc = esc; P.api = api; montrerOnglet();
    api({ a: 'physio' }).then(function (j) { P.data = j; P.vu = Date.now(); sauve(); montrerOnglet(); }).catch(function () {});
  };
  window.rendrePhysio = function (v, api, esc) {
    P.esc = esc; P.api = api; P.charge = false;
    if (P.data && P.data.jours) P.j = aujourdhui(P.data.jours); else P.j = null;
    dessiner(v, esc, api);
    charger(esc, api, true);
  };

  /* ---------- Protocole : journal semaine par semaine du classeur (lecture seule, feuille visible uniquement) ---------- */
  var CLE_P = 'nk_prot', Q = { data: null, vides: false, charge: false };
  try { Q.data = JSON.parse(localStorage.getItem(CLE_P) || 'null'); } catch (e) {}
  var st2 = document.createElement('style');
  st2.textContent =
    '.pr-w summary{font-size:16px;font-weight:700;color:var(--txt);cursor:pointer}' +
    '.pr-w summary small{display:block;color:var(--mut);font-weight:600;font-size:13px;margin-top:2px}' +
    '.pr-w.cur summary{color:var(--ph-accent,#91add0)}' +
    '.pr-g{margin:12px 0 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}' +
    '.pr-r{display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.35}' +
    '.pr-r span:first-child{color:var(--mut)}.pr-r span:last-child{text-align:right;font-weight:700;color:var(--txt);overflow-wrap:anywhere}' +
    '.pr-vide{color:var(--mut);font-size:14px;margin:8px 0}' +
    '.pr-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.pr-bar button{min-height:44px}';
  document.head.appendChild(st2);
  function actifP() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'protocole'; }
  function utile(x) { x = String(x == null ? '' : x).trim(); return x !== '' && !/^(--|—|-)$/.test(x); }
  function lignesSemaine(d, l) {
    var groupes = [], index = {};
    d.cols.forEach(function (c, i) {
      if (i < 2 || !utile(l.v[i])) return;
      var g = c.g || 'Autres';
      if (index[g] == null) { index[g] = groupes.length; groupes.push({ g: g, items: [] }); }
      groupes[index[g]].items.push({ t: c.t || c.g, v: String(l.v[i]).trim() });
    });
    return groupes;
  }
  function majP(esc) { return maj(esc); }
  function dessinerP(v, esc, api) {
    var d = Q.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actifP()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (Q.charge ? 'Chargement…' : 'Protocole indisponible pour le moment.') + '</div>'; return; }
    if (d.absent) { v.innerHTML = '<div class="vide">Ce suivi n’est pas activé sur ton classeur.</div>'; return; }
    var h = '<div class="tk-tete"><div><h1>Protocole</h1><h2>' + esc(d.sous || 'Journal déclaratif') + '</h2></div></div>' +
      '<div class="pr-bar"><button class="s" id="pr-copie">📋 Copier pour mon médecin</button><button class="s" id="pr-vides">' + (Q.vides ? 'Masquer' : 'Afficher') + ' les semaines vides</button></div>';
    h += blocDocs(esc);
    var n = 0;
    d.lignes.forEach(function (l, k) {
      var g = lignesSemaine(d, l), cur = l.s === d.sem;
      if (!g.length && !Q.vides && !cur) return;
      n++;
      var periode = d.cols.length > 1 ? l.v[1] : '';
      h += '<details class="card pr-w' + (cur ? ' cur' : '') + '" data-s="' + esc(l.s) + '" style="--ph-accent:' + COULEURS[k % COULEURS.length] + '"' + (cur ? ' open' : '') + '><summary>' + esc(l.s) + (cur ? ' · en cours' : '') + '<small>' + esc(periode) + '</small></summary>' +
        (g.length ? g.map(function (G) {
          return '<div class="pr-g">' + esc(G.g) + '</div>' + G.items.map(function (x) { return '<div class="pr-r"><span>' + esc(x.t) + '</span><span>' + esc(x.v) + '</span></div>'; }).join('');
        }).join('') : '<p class="pr-vide">Rien de renseigné pour cette semaine.</p>') + '</details>';
    });
    if (!n) h += '<div class="vide">Aucune semaine renseignée pour le moment.</div>';
    h += '<p class="ph-note">Journal déclaratif en lecture seule, alimenté par ton classeur. Il peut être partagé avec ton médecin.</p>' +
      '<p class="ph-sante">Une valeur qui t’inquiète, un symptôme inhabituel ou une question sur un traitement : parles-en à un professionnel de santé. L’application et ton coach ne remplacent pas un avis médical.</p>';
    v.innerHTML = h;
    var dd = v.querySelector('#ph-doc');
    if (dd) {
      dd.ontoggle = function () { P.docOuvert = dd.open; if (dd.open) chargerDocs(esc, api); };
      liaisonDocs(esc, api);
      if (P.docOuvert) chargerDocs(esc, api);
    }
    var cp = v.querySelector('#pr-copie'); if (cp) cp.onclick = function () { copierP(d); };
    var vi = v.querySelector('#pr-vides'); if (vi) vi.onclick = function () { Q.vides = !Q.vides; dessinerP(null, esc, api); };
    var cu = v.querySelector('.pr-w.cur'); if (cu && !Q.defile) { Q.defile = 1; setTimeout(function () { try { cu.scrollIntoView({ block: 'start' }); } catch (e) {} }, 50); }
  }
  function copierP(d) {
    var t = (d.titre || 'Protocole') + '\n';
    d.lignes.forEach(function (l) {
      var g = lignesSemaine(d, l);
      if (!g.length) return;
      t += '\n' + l.s + ' (' + (d.cols.length > 1 ? l.v[1] : '') + ')\n';
      g.forEach(function (G) { t += G.g + ' : ' + G.items.map(function (x) { return x.t + ' ' + x.v; }).join(' · ') + '\n'; });
    });
    var ok = function () { toast('Résumé copié.'); }, ko = function () { toast('Copie impossible : sélectionne le texte à la main.'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, ko); return; }
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta); ok();
    } catch (e) { ko(); }
  }
  function montrerProtocole() {
    var b = document.querySelector('#tabs [data-t="protocole"]');
    if (!b) return;
    var avant = b.hidden;
    b.hidden = !(Q.data && Q.data.ok && !Q.data.absent);
    if (avant && !b.hidden && actifAccueil()) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); }
  }
  function chargerP(esc, api, force) {
    if (Q.charge && !force) return;
    Q.charge = true;
    api({ a: 'protocole' }).then(function (j) {
      Q.charge = false;
      var avant = JSON.stringify(Q.data);
      Q.data = j; try { localStorage.setItem(CLE_P, JSON.stringify(j)); } catch (e) {}
      montrerProtocole();
      if (JSON.stringify(j) !== avant) dessinerP(null, esc, api);
    }).catch(function () { Q.charge = false; if (!Q.data) dessinerP(null, esc, api); });
  }
  window.nkProtocoleInit = function (api, esc) {
    montrerProtocole();
    api({ a: 'protocole' }).then(function (j) { Q.data = j; try { localStorage.setItem(CLE_P, JSON.stringify(j)); } catch (e) {} montrerProtocole(); }).catch(function () {});
  };
  window.rendreProtocole = function (v, api, esc) {
    Q.defile = 0;
    dessinerP(v, esc, api);
    chargerP(esc, api, true);
  };
  /* ---------- Santé : bilans sanguins du classeur (lecture seule, feuille visible uniquement) ---------- */
  var CLE_A = 'nk_sante', CLE_AZ = 'nk_sante_zoom', A = { data: null, sel: null, charge: false };
  try { A.data = JSON.parse(localStorage.getItem(CLE_A) || 'null'); } catch (e) {}
  var st3 = document.createElement('style');
  st3.textContent =
    '.sa-bar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.sa-bar button,.sa-bar a{min-height:44px}' +
    '.sa-bar .on{border-color:#0770F9;color:#fff;background:rgba(7,112,249,.25)}' +
    '.sa-bar a{display:inline-flex;align-items:center;text-decoration:none}' +
    '.sa-meta{color:var(--mut);font-size:14px;margin:4px 0 8px}' +
    '.sa-r{display:flex;justify-content:space-between;gap:14px;padding:9px 10px;border-bottom:1px solid var(--line);line-height:1.35;border-radius:8px}' +
    '.sa-n{color:var(--txt);font-weight:600}.sa-n small,.sa-v small{display:block;color:var(--mut);font-weight:500;font-size:.78em;margin-top:2px}' +
    '.sa-v{text-align:right;font-weight:800;color:var(--txt);white-space:nowrap}' +
    '.sa-r.hors{background:rgba(255,70,70,.14)}.sa-r.hors .sa-v{color:#ff5a5a}.sa-r.hors .sa-v small{color:#ff8a8a;font-weight:700}';
  document.head.appendChild(st3);
  function actifA() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'sante'; }
  function zoomA() { var z = 16; try { z = parseInt(localStorage.getItem(CLE_AZ), 10) || 16; } catch (e) {} return Math.min(26, Math.max(12, z)); }
  function dessinerA(v, esc, api) {
    var d = A.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actifA()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (A.charge ? 'Chargement…' : 'Santé indisponible pour le moment.') + '</div>'; return; }
    if (d.absent) { v.innerHTML = '<div class="vide">Ce suivi n’est pas activé sur ton classeur.</div>'; return; }
    var h = '<div class="tk-tete"><div><h1>Santé</h1><h2>Bilans sanguins</h2></div></div>';
    var bil = d.bil || [];
    if (!bil.length) h += '<div class="vide">Aucun bilan renseigné dans ton classeur pour le moment.</div>';
    else {
      var ib = bil.length - 1;
      bil.forEach(function (x, i) { if (x.k === A.sel) ib = i; });
      var b = bil[ib], z = zoomA();
      h += '<div class="sa-bar">' + bil.map(function (x) { return '<button class="s' + (x.k === b.k ? ' on' : '') + '" data-k="' + x.k + '">' + esc(x.l) + '</button>'; }).join('') + '</div>';
      h += '<div class="sa-bar"><button class="s" id="sa-zm" aria-label="Réduire le texte">A−</button><button class="s" id="sa-zp" aria-label="Agrandir le texte">A+</button>' +
        (b.pdf ? '<a class="s" href="' + esc(b.pdf) + '" target="_blank" rel="noopener">📄 Compte rendu</a>' : '') + '</div>';
      var meta = [b.d ? 'Prélèvement : ' + esc(b.d) : '', b.ph ? 'Phase : ' + esc(b.ph) : ''].filter(Boolean).join(' · ');
      if (meta) h += '<div class="sa-meta">' + meta + '</div>';
      h += '<div class="card" style="font-size:' + z + 'px;padding:6px 8px">';
      var n = 0;
      (d.mar || []).forEach(function (m) {
        var x = m.x[b.k]; if (!x || !x.v) return;
        n++;
        var prev = null;
        for (var p = ib - 1; p >= 0 && !prev; p--) { var y = m.x[bil[p].k]; if (y && y.v) prev = { l: bil[p].l, v: y.v }; }
        var ind = x.f === 'h' ? '↑ au-dessus de la référence' : (x.f === 'b' ? '↓ en dessous de la référence' : '');
        h += '<div class="sa-r' + (x.f ? ' hors' : '') + '"><div class="sa-n">' + esc(m.m) + (m.r ? '<small>Référence : ' + esc(m.r) + '</small>' : '') + '</div>' +
          '<div class="sa-v">' + esc(x.v) + (ind ? '<small>' + ind + '</small>' : '') + (prev ? '<small>' + esc(prev.l) + ' : ' + esc(prev.v) + '</small>' : '') + '</div></div>';
      });
      if (!n) h += '<p class="pr-vide">Aucune valeur renseignée pour ce bilan.</p>';
      h += '</div>';
    }
    h += '<p class="ph-note">Lecture seule, alimentée par ton classeur. Les références sont celles de ton laboratoire ; une valeur en rouge est simplement hors de cette plage.</p>' +
      '<p class="ph-sante">Une valeur qui t’inquiète, un symptôme inhabituel ou une question sur un traitement : parles-en à un professionnel de santé. L’application et ton coach ne remplacent pas un avis médical.</p>';
    v.innerHTML = h;
    v.querySelectorAll('[data-k]').forEach(function (el) { el.onclick = function () { A.sel = +el.dataset.k; dessinerA(null, esc, api); }; });
    function zz(dz) { try { localStorage.setItem(CLE_AZ, String(Math.min(26, Math.max(12, zoomA() + dz)))); } catch (e) {} dessinerA(null, esc, api); }
    var zm = v.querySelector('#sa-zm'), zp = v.querySelector('#sa-zp');
    if (zm) zm.onclick = function () { zz(-2); };
    if (zp) zp.onclick = function () { zz(2); };
  }
  function montrerSante() {
    var b = document.querySelector('#tabs [data-t="sante"]');
    if (!b) return;
    var avant = b.hidden;
    b.hidden = !(A.data && A.data.ok && !A.data.absent);
    if (avant && !b.hidden && actifAccueil()) { var h = document.querySelector('#tabs [data-t="aujourdhui"]'); if (h) h.click(); }
  }
  function chargerA(esc, api) {
    if (A.charge) return;
    A.charge = true;
    api({ a: 'sante' }).then(function (j) {
      A.charge = false;
      var avant = JSON.stringify(A.data);
      A.data = j; try { localStorage.setItem(CLE_A, JSON.stringify(j)); } catch (e) {}
      montrerSante();
      if (JSON.stringify(j) !== avant) dessinerA(null, esc, api);
    }).catch(function () { A.charge = false; if (!A.data) dessinerA(null, esc, api); });
  }
  window.nkSanteInit = function (api, esc) {
    montrerSante();
    api({ a: 'sante' }).then(function (j) { A.data = j; try { localStorage.setItem(CLE_A, JSON.stringify(j)); } catch (e) {} montrerSante(); }).catch(function () {});
  };
  window.rendreSante = function (v, api, esc) { dessinerA(v, esc, api); chargerA(esc, api); };
  var initP = window.nkProtocoleInit;
  window.nkProtocoleInit = function (api, esc) { if (initP) initP(api, esc); window.nkSanteInit(api, esc); };
})();
