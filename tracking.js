/* Onglet « Tracking » : reflète la feuille TRACKING 7J du client (colonnes visibles uniquement, semaine en cours).
   Actions API : tracking (lecture), tracking_ecrire (saisie d'une case). */
(function () {
  'use strict';
  var CLE = 'nk_trk';
  var T = { data: null, j: null, pend: {}, chaine: Promise.resolve(), charge: false, vu: 0 };
  try { T.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}

  var st = document.createElement('style');
  st.textContent =
    '.tk-tete{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.tk-tete h1{margin:0}' +
    '.tk-jours{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0}' +
    '.tk-jours button{background:var(--card);border:1px solid var(--line);border-radius:12px;color:var(--txt);font:700 13px var(--font);min-height:54px;padding:4px 0;line-height:1.25}' +
    '.tk-jours button small{display:block;color:var(--mut);font-weight:600;font-size:12px}' +
    '.tk-jours button.on{border-color:var(--acc);color:var(--acc2)}' +
    '.tk-g summary{font-size:15px;text-transform:none}' +
    '.tk-l{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:center;min-height:52px;padding:6px 0;border-bottom:1px solid var(--line)}' +
    '.tk-l:last-child{border-bottom:0}' +
    '.tk-l label,.tk-l .tk-n{font-size:14px;line-height:1.3;color:var(--txt)}' +
    '.tk-l .tk-u{color:var(--mut);font-size:12px;margin-left:4px}' +
    '.tk-l.ro .tk-n{color:var(--mut)}.tk-l.ro .tk-val{text-align:right;font-weight:700;color:var(--acc2)}' +
    '.tk-l.ko .tk-n::after{content:" ⚠";color:#D1E2FC}' +
    '.tk-l input[type=text],.tk-l input[type=number],.tk-l input[type=time],.tk-l input:not([type]){padding:8px 10px;min-height:46px;font-size:16px}' +
    '.tk-l select{width:100%;min-height:46px;padding:8px 10px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font);color-scheme:dark}' +
    '.tk-l input[type=checkbox]{width:30px;height:30px;min-height:0;padding:0;justify-self:end;accent-color:#1B5EAC}' +
    '.tk-jour-resume{margin:8px 0 14px}.tk-jour-resume h2{margin:0 0 6px}.tk-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.tk-actions button{min-height:44px}.tk-plan{display:block;color:var(--mut);font-weight:500;font-size:12px;margin-top:3px}.tk-l.manque{border-left:2px solid #D9A441;padding-left:8px}.tk-l.manque .tk-plan{color:#ffdc91}.tk-resume-val{display:flex;flex-wrap:wrap;gap:6px}.tk-resume-val span{padding:5px 8px;border-radius:8px;background:var(--card2)}' +
    '.tk-note,.tk-aide{color:var(--mut);font-size:13px;line-height:1.45;margin:6px 0 0}' +
    '.tk-l .tk-aide{grid-column:1/-1;margin:0 0 4px}' +
    '.tk-consigne{margin:8px 0 10px;padding:8px 10px;border-left:3px solid #D9A441;background:var(--card2);border-radius:0 8px 8px 0}';
  document.head.appendChild(st);

  function maj(s) { s = String(s || '').trim(); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function sauve() { try { localStorage.setItem(CLE, JSON.stringify(T.data)); } catch (e) {} }
  function toast(t) { var el = document.querySelector('#toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'tracking'; }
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

  var PAL = ['#2E8B57', '#7FA83A', '#D1B02F', '#D9812F', '#C94A44'];
  function teinte(bon, val) { var n = parseInt(val, 10); if (!(n >= 1 && n <= 5)) return ''; var col = PAL[bon === 'b' ? 5 - n : n - 1]; return 'background:' + col + '40;border-color:' + col; }

  var ERREURS = {
    SEMAINE: 'La semaine a changé : recharge de l’écran.',
    PAUSE: 'Semaine clôturée : saisie impossible.',
    PROTEGE: 'Cette case est calculée automatiquement.',
    MASQUE: 'Ton coach a retiré ce suivi : l’écran est mis à jour.',
    VALEUR: 'Valeur refusée. Vérifie ce que tu as saisi.',
    MARCHE_PLATE: 'Renseigne seulement tes pas pour la marche à plat.',
    ACTIVITE_MODIFIEE: 'Les pas ou l’activité ont changé. Vérifie les valeurs avant de confirmer.'
  };

  function valeurCalculee(c, aff, d, j) {
    var activiteRenseignee = c.kcal && c.kcal.every(function (col) {
      var i = d.champs.findIndex(function (ch) { return ch.c === col; });
      return i >= 0 && d.v[j][i] !== '' && d.v[j][i] != null;
    });
    return aff || (activiteRenseignee && d.poidsActivite === false ? 'Pesée requise pour le calcul' : '—');
  }

  var PAIRES_ACTIVITES = [['Q','R'],['U','V'],['X','Y'],['AA','AB']];
  var ACTIVITES = PAIRES_ACTIVITES.flat();
  var CONSIGNE_ACTIVITES = 'Saisis les pas hors séances déjà renseignées ici. Si ta montre ou ton téléphone a compté des pas pendant une séance, retire-les du total de pas que tu saisis.';
  var SUIVI_QUOTIDIEN = ['I','P','AK','AL'];
  function brut(d,j,col) {
    var i = d.champs.findIndex(function (c) { return c.c === col; });
    return i < 0 ? null : d.v[j][i];
  }
  function rempli(x) { return typeof x === 'number' ? Number.isFinite(x) : typeof x === 'string' ? x.trim() !== '' : x === true; }
  function champRempli(c,d,j) {
    var x = brut(d,j,c.c);
    var duree = PAIRES_ACTIVITES.some(function (pair) { return pair[1] === c.c; });
    return c.c === 'I' || duree ? Number(x) > 0 : rempli(x);
  }
  function statutChamp(c,d,j) {
    if (c.l || c.s) return '';
    var pair = PAIRES_ACTIVITES.find(function (p) { return p.includes(c.c); });
    if (pair) {
      if (!pair.some(function (col) { var x = d.champs.find(function (ch) { return ch.c === col; }); return x && champRempli(x,d,j); })) return 'na';
      return 'obligatoire';
    }
    if (c.obligatoire === false) return 'facultatif';
    return c.obligatoire === true || SUIVI_QUOTIDIEN.includes(c.c) ? 'obligatoire' : 'facultatif';
  }
  function etatJourTracking(d, j) {
    if (!d || !Array.isArray(d.champs) || !d.v || !Array.isArray(d.v[j])) return null;
    var champs = d.champs.filter(function (c) { return statutChamp(c,d,j) === 'obligatoire'; });
    var manquants = champs.filter(function (c) { return !champRempli(c,d,j); });
    var pas = d.pasActivites && d.pasActivites[j];
    var doublon = !!(pas && pas.requis && !pas.confirme);
    return { champs: champs, manquants: manquants, doublon: doublon, nombre: manquants.length + (doublon ? 1 : 0) };
  }

  function suiviJour(d,j,esc) {
    var suivi = etatJourTracking(d,j);
    var champs = suivi.champs, manquants = suivi.manquants, doublon = suivi.doublon, nombre = suivi.nombre;
    if (nombre) {
      return '<h2>' + nombre + (nombre > 1 ? ' actions restantes' : ' action restante') + '</h2><div class="tk-actions">' +
        manquants.map(function (c) { return '<button type="button" class="s" data-tk-champ="tk-' + c.c + '">' + esc(c.t) + '</button>'; }).join('') +
        (doublon ? '<button type="button" class="s" data-tk-champ="tk-confirme">Vérifier mes pas</button>' : '') + '</div>';
    }
    var choisis = champs.concat(d.champs.filter(function (c) { return c.l && !c.kcal && /hydrat|sommeil/i.test(c.t); }));
    var valeurs = choisis.map(function (c) {
      var i = d.champs.indexOf(c), x = d.v[j][i], a = d.a[j][i];
      if (!rempli(a) && !rempli(x)) return '';
      return '<span>' + esc(c.t) + ' · <b>' + esc(a || (c.y === 'time' ? hhmm(x) : x)) + '</b></span>';
    }).filter(Boolean).slice(0,6);
    return '<h2>' + (champs.length ? 'Suivi du jour complété' : 'Suivi du jour') + '</h2>' +
      (valeurs.length ? '<div class="tk-resume-val">' + valeurs.join('') + '</div>' : '<div class="lib">Les champs de la journée sont accessibles ci-dessous.</div>');
  }
  function badges(d,j) {
    var pas = d.pasActivites && d.pasActivites[j];
    return pas && pas.requis ? '<label class="tk-consigne" style="display:block"><input type="checkbox" id="tk-confirme"' +
      (pas.confirme ? ' checked' : '') + '> Le total de pas exclut ceux de mes activités renseignées.<span class="tk-plan">Roadmap utilisera cette confirmation pour additionner les estimations.</span></label>' : '';
  }
  var AIDES = {
    I: 'Pèse-toi le matin, à jeun, après être passé aux toilettes et idéalement à la même heure.',
    R: 'Indique uniquement les minutes effectuées en marche inclinée. La marche à plat est déjà comprise dans ton objectif de pas. La renseigner ici entraînerait un double comptage.'
  };

  function champ(c, i, j, d, esc, aideGroupe) {
    var raw = d.v[j][i], aff = d.a[j][i], id = 'tk-' + c.c;
    var u = c.u ? '<span class="tk-u">' + esc(c.u) + '</span>' : '';
    if (c.l) return '<div class="tk-l ro"><div class="tk-n">' + esc(c.t) + '</div><div class="tk-val" data-ro="' + c.c + '">' + esc(valeurCalculee(c, aff, d, j)) + '</div></div>';
    var ko = T.pend[j + '|' + c.c] != null ? ' ko' : '';
    var aide = AIDES[c.c], descriptions = [];
    var titreRepas = String(c.t || '').toLowerCase();
    if ((/\blibre\b/.test(titreRepas) && (/repas/.test(titreRepas) || /repas|aliment/i.test(c.g || ''))) ||
        (/repas/.test(titreRepas) && c.o?.some(function (option) { return /\blibre\b/i.test(option); }))) {
      aide = 'Un repas libre est un repas dont tu ne connais pas assez précisément les quantités pour le renseigner, par exemple au restaurant ou chez des amis.';
    }
    if (aide) descriptions.push(id + '-aide');
    if (aideGroupe === 'tk-activites' && (c.c === 'P' || ACTIVITES.indexOf(c.c) >= 0)) descriptions.push(aideGroupe);
    if (aideGroupe === 'tk-sommeil' && (c.c === 'AK' || c.c === 'AL')) descriptions.push(aideGroupe);
    if (aideGroupe === 'tk-boissons' && c.y === 'bool') descriptions.push(aideGroupe);
    var attributs = ' id="' + id + '" data-c="' + c.c + '"' +
      (descriptions.length ? ' aria-describedby="' + descriptions.join(' ') + '"' : '');
    var etat = statutChamp(c,d,j), manque = etat === 'obligatoire' && !champRempli(c,d,j);
    var qualification = manque ? 'À renseigner' : etat === 'obligatoire' ? 'Obligatoire' : etat === 'na' ? 'Non applicable sans activité' : 'Facultatif';
    var h = '<div class="tk-l' + ko + (manque ? ' manque' : '') + '" data-ligne="' + c.c + '"><label class="tk-n" for="' + id + '">' + esc((c.g === 'ÉCARTS ALIMENTAIRES' && /^quantit/i.test(c.t)) ? 'Aliment et quantité' : c.t) + u + '<span class="tk-plan">' + qualification + '</span></label>';
    if (c.y === 'bool') {
      var suite = d.champs.map(function (x, k) { return { x: x, k: k }; }).filter(function (o) { return o.x.s === c.c; });
      if (suite.length) {
        // plusieurs cases à cocher à la suite (ex. hydratation : 1 case = 0,5 L)
        h += '<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:10px">' +
          '<input type="checkbox"' + attributs + (raw === true ? ' checked' : '') + '>' +
          suite.map(function (o) { return '<input type="checkbox" aria-label="' + esc(c.t) + '" data-c="' + o.x.c + '"' + (d.v[j][o.k] === true ? ' checked' : '') + '>'; }).join('') + '</div>';
      } else {
        h += '<input type="checkbox"' + attributs + (raw === true ? ' checked' : '') + '>';
      }
    } else if (c.y === 'list' || (c.y === 'time' && c.o && c.o.length)) {
      var cur = c.y === 'time' ? minutes(hhmm(raw)) : String(raw == null ? '' : raw);
      var ress = (c.g === 'RESSENTI' && c.n) ? (/[ée]nerg|motiv|sommeil/i.test(c.t) ? 'b' : 'm') : '';
      h += '<select' + attributs + (ress ? ' data-ress="' + ress + '" style="' + teinte(ress, cur) + '"' : '') + '><option value="">—</option>' + c.o.map(function (o) {
        var sel = c.y === 'time' ? minutes(o) === cur : o === cur;
        return c.c === 'Q' && /^marche [àa] plat\b/i.test(o) && !sel ? '' : '<option value="' + esc(o) + '"' + (sel ? ' selected' : '') + '>' + esc(o) + '</option>';
      }).join('') + (c.y === 'list' && cur && c.o.indexOf(cur) < 0 ? '<option value="' + esc(cur) + '" selected disabled>' + esc(cur) + '</option>' : '') + '</select>';
    } else if (c.y === 'time') {
      h += '<input type="time"' + attributs + ' value="' + hhmm(raw) + '">';
    } else if (c.y === 'num') {
      h += '<input type="number" inputmode="decimal" step="any" min="0"' + attributs + ' value="' + (typeof raw === 'number' ? raw : '') + '">';
    } else {
      h += '<input type="text"' + attributs + ' maxlength="500"' + (c.g === 'ÉCARTS ALIMENTAIRES' ? ' placeholder="Ex. 1 barre Mars"' : '') + ' value="' + esc(raw == null ? '' : raw) + '">';
    }
    if (aide) h += '<p class="tk-aide" id="' + id + '-aide">' + esc(aide) + '</p>';
    return h + '</div>';
  }

  function dessiner(v, esc, api) {
    var d = T.data;
    if (!v) v = document.querySelector('#vue');
    if (!v || !actif()) return;
    if (!d) { v.innerHTML = '<div class="vide">' + (T.charge ? 'Chargement…' : 'Tracking indisponible pour le moment.') + '</div>'; return; }
    if (d.pause || !d.sem) { v.innerHTML = '<div class="pause">Semaine clôturée. Ton coach prépare la suivante : la saisie reprendra dès son ouverture.</div>'; return; }
    if (T.j == null || T.j >= d.jours.length) T.j = aujourdhui(d.jours);
    var j = T.j;
    var h = '<div class="tk-tete"><div><h1>Tracking</h1><h2>📅 Semaine ' + esc(d.sem.replace(/^S/, '')) + '</h2></div>' +
      '<button class="s" id="tk-maj" aria-label="Actualiser">Actualiser</button></div>' + (window.nkBandeau ? window.nkBandeau(d.sem) : '');
    if (Object.keys(T.pend).length) h += '<div class="pause" id="tk-pend">Certaines saisies ne sont pas encore enregistrées (⚠). <button class="s" id="tk-retry" style="margin-top:8px">Réessayer</button></div>';
    h += '<div class="tk-jours">' + d.jours.map(function (x, i) {
      var jr = String(x.date || '').split('/')[0];
      return '<button data-j="' + i + '" class="' + (i === j ? 'on' : '') + '">' + esc(maj(x.nom).slice(0, 3)) + '<small>' + esc(jr) + '</small></button>';
    }).join('') + '</div>';
    h += '<section class="card tk-jour-resume" id="tk-jour-resume">' + suiviJour(d,j,esc) + '</section>';
    var groupes = [], index = {};
    d.champs.forEach(function (c, i) {
      if (c.s) return; // case de suite : affichée avec la première
      var g = c.g || 'Autres';
      if (index[g] == null) { index[g] = groupes.length; groupes.push({ g: g, items: [] }); }
      groupes[index[g]].items.push({ c: c, i: i });
    });
    groupes.forEach(function (G) {
      var idAide = '', consigne = '';
      if (G.items.some(function (x) { return ACTIVITES.indexOf(x.c.c) >= 0; })) {
        idAide = 'tk-activites';
        consigne = CONSIGNE_ACTIVITES;
      } else if (['AK', 'AL'].every(function (c) { return G.items.some(function (x) { return x.c.c === c; }); })) {
        idAide = 'tk-sommeil';
        consigne = 'Saisis le coucher et le réveil de la même nuit sur le jour du réveil, même si tu t’es couché avant minuit.';
      } else if (G.g === 'HYDRATATION' && G.items.some(function (x) { return x.c.y === 'bool'; })) {
        idAide = 'tk-boissons';
        consigne = 'Coche une case par demi-litre réellement bu. Le total se met à jour au fil de la journée.';
      }
      var aide = consigne ? '<p class="tk-aide tk-consigne" id="' + idAide + '">' + esc(consigne) + '</p>' : '';
      h += '<details class="card tk-g" open><summary>' + esc(maj(G.g)) + '</summary>' + aide + G.items.map(function (x) {
        return champ(x.c, x.i, j, d, esc, idAide);
      }).join('') + (G.items.some(function (x) { return x.c.c === 'P'; }) ? '<div id="tk-pas-etat">' + badges(d,j) + '</div>' : '') + '</details>';
    });
    if (!groupes.length) h += '<div class="vide">Aucun suivi actif pour le moment. Ton coach les ajoutera ici.</div>';
    v.innerHTML = h + '<p class="tk-note">Les cases grisées sont calculées automatiquement. Les suivis affichés sont ceux choisis par ton coach.</p>';
    liaison(v, esc, api);
  }

  function lierResume(v, esc, api) {
    v.querySelectorAll('[data-tk-champ]').forEach(function (b) { b.onclick = function () {
      var cible = document.getElementById(b.dataset.tkChamp);
      if (!cible) return;
      var groupe = cible.closest('details'); if (groupe) groupe.open = true;
      cible.scrollIntoView({ block:'center' }); cible.focus({ preventScroll:true });
    }; });
    var x = v.querySelector('#tk-confirme');
    if (x) x.onchange = function () {
      var d = T.data, j = T.j, p = d.pasActivites[j], confirme = x.checked;
      x.disabled = true;
      T.chaine = T.chaine.then(function () {
        return api({ a:'tracking_pas_confirmer', sem:d.sem, j:j, signature:p.signature, confirme:confirme }).then(function (rep) {
          if (T.data !== d || d.pasActivites[j].signature !== p.signature) return;
          d.pasActivites[j].confirme = rep.confirme; sauve();
          if (actif() && T.j === j) actualiserResume(v,esc,api);
        }).catch(function (e) {
          x.checked = p.confirme; x.disabled = false;
          toast(ERREURS[e && e.err] || 'Impossible de confirmer les pas pour le moment.');
          if (e && ERREURS[e.err]) charger(esc,api,true);
        });
      });
    };
  }
  function actualiserResume(v, esc, api) {
    var d = T.data, j = T.j, resume = v && v.querySelector('#tk-jour-resume'), pas = v && v.querySelector('#tk-pas-etat');
    if (!d || !resume || !actif()) return;
    resume.innerHTML = suiviJour(d,j,esc);
    if (pas) pas.innerHTML = badges(d,j);
    v.querySelectorAll('[data-ligne]').forEach(function (l) {
      var c = d.champs.find(function (x) { return x.c === l.dataset.ligne; });
      if (!c) return;
      var etat = statutChamp(c,d,j), manque = etat === 'obligatoire' && !champRempli(c,d,j);
      l.classList.toggle('manque',manque);
      l.querySelector('.tk-plan').textContent = manque ? 'À renseigner' : etat === 'obligatoire' ? 'Obligatoire' : etat === 'na' ? 'Non applicable sans activité' : 'Facultatif';
    });
    lierResume(v,esc,api);
  }

  function liaison(v, esc, api) {
    lierResume(v,esc,api);
    var maj_ = v.querySelector('#tk-maj'); if (maj_) maj_.onclick = function () { charger(esc, api, true); };
    var rt = v.querySelector('#tk-retry'); if (rt) rt.onclick = function () { reessayer(esc, api); };
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { T.j = +b.dataset.j; dessiner(v, esc, api); scrollTo(0, 0); }; });
    v.querySelectorAll('[data-c]').forEach(function (el) {
      el.onchange = function () {
        var val = el.type === 'checkbox' ? el.checked : el.value;
        if (el.dataset.ress) el.style.cssText = teinte(el.dataset.ress, el.value);
        envoyer(el.dataset.c, val, esc, api);
      };
    });
  }

  function indice(c) { var k = -1; T.data.champs.forEach(function (x, i) { if (x.c === c) k = i; }); return k; }

  function appliquerJour(j, r) {
    if (!T.data || !r) return;
    if (r.v) T.data.v[j] = r.v;
    if (r.a) T.data.a[j] = r.a;
    if (r.pasActivites) {
      if (!T.data.pasActivites) T.data.pasActivites = [];
      T.data.pasActivites[j] = r.pasActivites;
    }
    if (typeof r.poidsActivite === 'boolean') T.data.poidsActivite = r.poidsActivite;
    sauve();
    if (!actif() || T.j !== j) return;
    actualiserResume(document.querySelector('#vue'),T.esc,T.api);
    T.data.champs.forEach(function (c, i) {
      if (!c.l) return;
      var el = document.querySelector('[data-ro="' + c.c + '"]');
      if (el) el.textContent = valeurCalculee(c, T.data.a[j][i], T.data, j);
    });
  }

  function envoyer(c, val, esc, api) {
    var d = T.data, j = T.j, i = indice(c);
    if (!d || i < 0) return;
    var cle = j + '|' + c;
    var brut = val;
    var ch = d.champs[i];
    if (ch.y === 'time' && typeof val === 'string' && val !== '') brut = minutes(val) / 1440;
    d.v[j][i] = (ch.y === 'num' && val !== '' && !isNaN(parseFloat(val))) ? parseFloat(val) : (ch.y === 'list' && ch.n && val !== '' ? parseFloat(val) : brut);
    T.pend[cle] = val; sauve();
    T.chaine = T.chaine.then(function () {
      return api({ a: 'tracking_ecrire', sem: d.sem, j: j, c: c, v: val }).then(function (r) {
        delete T.pend[cle];
        var ligne = document.querySelector('[data-ligne="' + c + '"]'); if (ligne) ligne.classList.remove('ko');
        appliquerJour(j, r.jour);
      }).catch(function (er) {
        var code = er && er.err;
        if (ERREURS[code]) {
          delete T.pend[cle];
          toast(ERREURS[code]);
          if (code === 'SEMAINE' || code === 'PAUSE' || code === 'MASQUE' || code === 'VALEUR' || code === 'MARCHE_PLATE') charger(esc, api, true);
        } else {
          var ligne = document.querySelector('[data-ligne="' + c + '"]'); if (ligne) ligne.classList.add('ko');
          toast('Non enregistré : vérifie ta connexion, la saisie sera renvoyée.');
          var b = document.querySelector('#tk-pend'); if (!b) dessiner(null, esc, api);
        }
      });
    });
  }

  function reessayer(esc, api) {
    var cles = Object.keys(T.pend);
    if (!cles.length) return;
    cles.forEach(function (cle) {
      var p = cle.split('|'), j = +p[0], c = p[1], val = T.pend[cle], d = T.data;
      T.chaine = T.chaine.then(function () {
        return api({ a: 'tracking_ecrire', sem: d.sem, j: j, c: c, v: val }).then(function (r) { delete T.pend[cle]; appliquerJour(j, r.jour); })
          .catch(function (er) { if (er && ERREURS[er.err]) delete T.pend[cle]; });
      });
    });
    T.chaine = T.chaine.then(function () { if (!Object.keys(T.pend).length) charger(esc, api, true); else dessiner(null, esc, api); });
  }

  function charger(esc, api, force) {
    if (T.charge && !force) return;
    T.charge = true;
    api({ a: 'tracking' }).then(function (j) {
      T.charge = false; T.vu = Date.now();
      var ae = document.activeElement, saisie = ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue');
      var avant = JSON.stringify(T.data);
      if (Object.keys(T.pend).length) return; // saisies en attente : on ne remplace pas l'écran avant leur envoi
      T.data = j; sauve();
      if (JSON.stringify(j) !== avant && (!saisie || force)) dessiner(null, esc, api);
    }).catch(function () { T.charge = false; if (!T.data) dessiner(null, esc, api); });
  }

  setInterval(function () {
    if (!actif() || document.hidden || T.charge || Object.keys(T.pend).length || Date.now() - T.vu < 80000) return;
    var ae = document.activeElement;
    if (ae && /INPUT|SELECT|TEXTAREA/.test(ae.tagName) && ae.closest && ae.closest('#vue')) return;
    if (T.esc && T.api) charger(T.esc, T.api, false);
  }, 30000);

  window.etatJourTracking = etatJourTracking;
  window.rendreTracking = function (v, api, esc, entree) {
    window.__nkApi = api; T.esc = esc; T.api = api;
    T.charge = false;
    if (entree && !Object.keys(T.pend).length) T.data = entree.donnees;
    if (entree) T.j = entree.j;
    else if (T.data && T.data.jours) T.j = aujourdhui(T.data.jours); else T.j = null;
    dessiner(v, esc, api);
    charger(esc, api, true);
  };
})();
