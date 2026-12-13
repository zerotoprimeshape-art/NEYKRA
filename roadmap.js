/* Onglet « Roadmap » : feuille ROADMAP en lecture seule (action API « roadmap »). */
(function () {
  'use strict';
  var CLE = 'nk_roadmap_v2', R = { data: null };
  var st = document.createElement('style');
  st.textContent =
    '.rm-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}' +
    '.rm-c{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px}.rm-c b{display:block;font-size:12px;color:var(--mut);font-weight:700}.rm-c span{display:block;margin-top:3px;font-size:17px;font-weight:800;overflow-wrap:anywhere}' +
    '.rm-obj{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0 14px}.rm-o{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 6px;text-align:center}.rm-o b{display:block;font-size:12px;color:var(--mut);font-weight:700}.rm-o span{display:block;margin-top:4px;font-size:20px;font-weight:800;color:var(--acc2)}.rm-o small{display:block;margin-top:2px;font-size:12px;color:var(--mut)}.rm-big{grid-column:1/-1}.rm-big span{font-size:26px}' +
    '.rm-paires{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}' +
    '.rm-paires .rm-c span{font-variant-numeric:tabular-nums;font-size:16px}.rm-mesures .lib{font-size:13px}' +
    '.rm-mesures h2{margin-bottom:4px}.rm-mesures h3{margin:0 0 4px;font-size:14px}.rm-suivi>div+div{margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}' +
    '.rm-suivi .rm-total{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:12px;margin:9px 0}.rm-suivi .rm-total strong{font-size:23px}.rm-total .rm-bar{background:var(--card)}' +
    '.rm-suivi .rm-contributions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 6px}.rm-contributions span,.rm-contributions b{display:block}.rm-contributions b{font-variant-numeric:tabular-nums;font-size:16px}.rm-contributions span{color:var(--mut);font-size:12px}.rm-suivi .rm-aide{margin:4px 0 0}.rm-suivi .rm-tracking{margin-top:8px;min-height:44px;font-size:13px}' +
    '.rm-suivi strong{font-variant-numeric:tabular-nums;font-size:17px}.rm-sem .rm-mesures{margin:10px}' +
    '.rm-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0}.rm-box h2{margin:0 0 8px;font-size:15px}' +
    '.rm-bar{height:10px;background:var(--card2);border-radius:6px;overflow:hidden;margin:8px 0}.rm-bar i{display:block;height:100%;background:var(--acc2);border-radius:6px}' +
    '.rm-t{font-size:13px;line-height:1.5;white-space:pre-line}.rm-leg{display:flex;gap:14px;font-size:12px;color:var(--mut);margin-top:6px}' +
    '.rm-sem{margin:10px 0;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}' +
    '.rm-sem>summary{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px;cursor:pointer;list-style:none;font:800 15px var(--font)}.rm-sem>summary::-webkit-details-marker{display:none}' +
    '.rm-sem>summary small{display:block;font:600 12px var(--font);color:var(--mut);margin-top:2px}' +
    '.rm-st{font:700 11px var(--font);padding:3px 9px;border-radius:9px;background:var(--card2);color:var(--mut);white-space:nowrap}.rm-st.cours{background:var(--acc2);color:#fff}.rm-st.fait{background:#34c26b;color:#06210f}' +
    '.rm-l{display:flex;justify-content:space-between;gap:12px;padding:9px 14px;border-top:1px solid var(--line);font-size:14px}.rm-l span{color:var(--mut)}.rm-l b{text-align:right;white-space:pre-line;font-weight:700;overflow-wrap:anywhere}' +
    '.rm-sum{font:800 15px var(--font);cursor:pointer}.rm-ph{display:inline-block;font:800 13px var(--font);padding:5px 12px;border-radius:10px;letter-spacing:.3px;background:var(--card2)}';
  document.head.appendChild(st);
  try { R.data = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) {}

  function vide(x) { return x == null || x === '' || /^[-–—\s]*$/.test(String(x)); }
  function kg(x) { return String(x.toFixed(1)).replace('.', ','); }

  function cartes(esc, titre, champs) {
    return '<div class="lib">' + esc(titre) + '</div><div class="rm-grid">' + champs.map(function (c) {
      return '<div class="rm-c"><b>' + esc(c[0]) + '</b><span>' + (vide(c[1]) ? '—' : esc(c[1])) + '</span></div>';
    }).join('') + '</div>';
  }

  function graphe(esc, poids) {
    var pts = poids.filter(function (x) { return x.p != null; });
    if (!pts.length) return '<details class="rm-box"><summary class="rm-sum">Voir le graphique d’évolution du poids</summary><div class="lib" style="margin-top:8px">Aucune pesée enregistrée pour l’instant.</div></details>';
    var W = 340, H = 190, L = 38, Rr = 10, T = 12, B = 26, N = poids.length;
    var vals = [];
    poids.forEach(function (x) { if (x.p != null) vals.push(x.p); if (x.m != null) vals.push(x.m); });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    if (mx - mn < 1) { mn -= 0.5; mx += 0.5; }
    mn = Math.floor(mn * 2) / 2 - 0.5; mx = Math.ceil(mx * 2) / 2 + 0.5;
    var X = function (i) { return N < 2 ? L : L + i * (W - L - Rr) / (N - 1); };
    var Y = function (y) { return T + (mx - y) * (H - T - B) / (mx - mn); };
    var g = '';
    for (var k = 0; k <= 3; k++) {
      var yv = mn + k * (mx - mn) / 3, yy = Y(yv);
      g += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + yy + '" y2="' + yy + '" style="stroke:var(--line)" stroke-width="1"/><text x="' + (L - 5) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" style="fill:var(--mut)">' + kg(yv) + '</text>';
    }
    poids.forEach(function (x, i) {
      if (i % 5 === 0 || i === N - 1) g += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" style="fill:var(--mut)">' + esc(x.s) + '</text>';
    });
    function ligne(cle, style, extra) {
      var d = '';
      poids.forEach(function (x, i) { if (x[cle] != null) d += (d ? ' L' : 'M') + X(i).toFixed(1) + ' ' + Y(x[cle]).toFixed(1); });
      return d ? '<path d="' + d + '" fill="none" style="' + style + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>' : '';
    }
    g += ligne('m', 'stroke:var(--mut)', 'stroke-dasharray="5 4"') + ligne('p', 'stroke:var(--acc2)');
    poids.forEach(function (x, i) { if (x.p != null) g += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(x.p).toFixed(1) + '" r="3.5" style="fill:var(--acc2)"/>'; });
    return '<details class="rm-box"><summary class="rm-sum">Voir le graphique d’évolution du poids</summary><svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="Courbe du poids par semaine">' + g + '</svg>' +
      '<div class="rm-leg"><span><b style="color:var(--acc2)">●</b> Poids (kg)</span><span>╌ Moyenne glissante</span></div></details>';
  }

  var CHIFFRES_DASH = /^(?:Kcal|Protéines|Glucides|Lipides|Pas|Objectif (?:kcal|protéines|glucides|lipides|pas|activité)|Activité|Kcal dépensées|Objectif kcal dépensées)$/i;

  function semaine(esc, w) {
    var cl = /TERMIN/i.test(w.st) ? 'fait' : (/COURS/i.test(w.st) ? 'cours' : '');
    var h = '<details class="rm-sem"' + (cl === 'cours' ? ' open' : '') + '><summary><div>' + esc(w.s) + (w.d ? ' · ' + esc(w.d) : '') + '<small>' + (w.a ? 'Semaine ' + esc(w.a.replace(/^S/, '')) + ' de l’année' : '') + '</small></div><span class="rm-st ' + cl + '">' + esc(w.st || '') + '</span></summary>';
    if (w.mesures && cl !== 'cours') h += suivi(esc, w.mesures, '');
    var ch = w.ch.filter(function (c) { return !/^Échéance$/i.test(c[0]) && !(w.mesures && CHIFFRES_DASH.test(c[0])); });
    if (!ch.length && !w.mesures) h += '<div class="rm-l"><span>Rien de renseigné</span></div>';
    ch.forEach(function (c) { if (c[0] === 'Phase' && !vide(c[1])) { h += '<div class="rm-l"><span>Phase</span><b>' + pastille(esc, c[1]) + '</b></div>'; return; } if (c[0] === 'Activité') { var m1 = String(c[1]).charAt(0), co = m1 === '✔' ? '#7ad9a0' : (m1 === '✘' ? '#ff8a80' : '#ffd27a'); h += '<div class="rm-l" style="display:block"><b style="display:block;font-weight:600;white-space:normal;color:' + co + '">' + esc(c[1]) + '</b></div>'; return; } h += '<div class="rm-l"><span>' + esc(c[0]) + '</span><b>' + esc(c[1]) + '</b></div>'; });
    return h + '</details>';
  }

  function nombre(s) { var n = parseInt(String(s || '').replace(/[^\d]/g, ''), 10); return isNaN(n) ? null : n; }
  function milliers(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }

  var formater = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 });
  function mesure(n) { return n == null ? '—' : formater.format(n); }
  function paire(p, unite) {
    return mesure(p[0]) + (p[1] == null ? '' : ' / ' + mesure(p[1])) + ' ' + unite;
  }
  function progression(esc, titre, pourcent) {
    if (pourcent == null) return '';
    var largeur = Math.max(0, Math.min(100, pourcent));
    return '<div class="rm-bar" role="progressbar" aria-label="' + esc(titre) + '" aria-valuenow="' +
      largeur + '" aria-valuetext="' + pourcent + ' %"><i style="width:' + largeur + '%"></i></div>';
  }
  function indicateur(esc, titre, p, unite, cle, note, aide, nutrition) {
    var total = p[0], cible = p[1], pourcent = cible > 0 && total != null ? Math.round(total / cible * 100) : null;
    var valeur = paire(p, unite);
    var ecart = total != null && cible != null ? Math.round((total-cible)*10)/10 : null;
    var detail = cible == null ? 'Objectif non renseigné' : total == null ? 'Aucune donnée renseignée' :
      ecart === 0 ? 'Objectif atteint' : nutrition || ecart > 0 ?
        (ecart > 0 ? '+' : '−') + mesure(Math.abs(ecart)) + ' ' + unite + ' vs objectif' :
        mesure(-ecart) + ' ' + unite + (unite === 'pas' ? ' restants' : ' restantes');
    return '<div data-rm="' + cle + '"' + (cle === 'global' ? ' class="rm-total"' : nutrition ? ' class="rm-c"' : '') + '><h3>' + esc(titre) + '</h3><strong>' + esc(valeur) + '</strong>' +
      progression(esc,titre,pourcent) + '<div class="lib">' + esc(detail + (pourcent == null ? '' : ' · ' + pourcent + ' %')) + '</div>' +
      (note ? '<p class="lib rm-aide">' + esc(note) + '</p>' : '') + (aide ? '<p class="lib rm-aide">' + esc(aide) + '</p>' : '') + '</div>';
  }
  function poidsObjectif(esc,d) {
    var carte = (d.cartes || []).find(function (c) { return /^poids$/i.test(c.t); });
    if (!carte) return '';
    function valeur(label) {
      var ligne = carte.champs.find(function (p) { return label.test(p[0]); });
      var m = ligne && /[+-]?\d+(?:[.,]\d+)?/.exec(ligne[1]);
      return m ? Number(m[0].replace(',','.')) : null;
    }
    var reel = valeur(/^dernier poids$/i), cible = valeur(/^objectif de la semaine$/i), initial = valeur(/^poids initial$/i);
    if (reel == null && cible == null) return '';
    var diff = reel == null || cible == null ? null : Math.round((reel-cible)*10)/10;
    var p = diff != null && initial != null && initial !== cible ? Math.round((reel-initial)/(cible-initial)*100) : diff === 0 ? 100 : null;
    return '<div class="rm-box rm-suivi" data-rm="poids"><h3>Poids</h3><strong>' + esc(paire([reel,cible],'kg')) + '</strong>' +
      progression(esc,'Évolution depuis le poids initial',p) +
      '<div class="lib">' + esc((diff == null ? (reel == null ? 'Aucune pesée' : 'Objectif non renseigné') :
        diff === 0 ? 'Objectif atteint' : (diff > 0 ? '+' : '−') + mesure(Math.abs(diff)) + ' kg vs objectif') +
        (p == null ? '' : ' · ' + p + ' % depuis le poids initial')) + '</div></div>';
  }
  function suivi(esc, m, semaine, programme) {
    var titre = semaine ? ' · ' + semaine : '';
    var j = m.jours, pluriel = j > 1 ? 's' : '';
    var h = '<div class="rm-box rm-mesures" data-rm="nutrition"><h2>Nutrition' + esc(titre) + '</h2><div class="lib">' +
      (j ? 'Moyenne quotidienne sur ' + j + ' journée' + pluriel + ' renseignée' + pluriel + ' sur 7' : 'Aucune journée renseignée') +
      '</div><div class="rm-paires">' + [['Calories','kcal/jour','kcal'],['Protéines','g/jour','proteines'],['Glucides','g/jour','glucides'],['Lipides','g/jour','lipides']].map(function (item, i) {
        return indicateur(esc,item[0],m.nut[i],item[1],item[2],'','',true);
      }).join('') + '</div></div>';
    var objectifPas = m.pas[1] > 0 ? 'Repère hebdomadaire · équivalent de ' + mesure(m.pas[1]) + ' pas. ' : '';
    var detail = m.detail || {};
    var lignes = [['tapis','Marche inclinée'],['velo','Vélo'],['escaliers','Escaliers'],['autres','Autres activités']].filter(function (x) {
      return detail[x[0]] && detail[x[0]].brut > 0;
    }).map(function (x) {
      var a = detail[x[0]];
      return '<div class="rm-tot"><span>' + x[1] + '</span><b>' + esc(mesure(a.inclus) + ' kcal comptées') + '</b>' +
        (a.brut > a.inclus ? '<small class="lib">' + esc(mesure(a.brut-a.inclus) + ' kcal à vérifier') + '</small>' : '') + '</div>';
    }).join('');
    var details = lignes ? '<div class="rm-contributions" aria-label="Contribution par activité">' + lignes + '</div>' : '';
    var trace = m.refPoids > 0 ? '<div class="lib">Poids de référence des pas · ' + esc(mesure(m.refPoids)) + ' kg</div>' : '';
    var controle = m.aVerifier ? '<p class="lib">' + m.aVerifier + ' jour' + (m.aVerifier > 1 ? 's' : '') +
      ' à vérifier dans Tracking. ' + esc(mesure(m.reserve) + ' kcal d’activités restent à part tant que les pas hors séances ne sont pas confirmés.') + '</p>' : '';
    var incomplet = m.pasIncomplets || m.actIncompl ? 'Estimation partielle · certaines données de calcul sont manquantes.' : '';
    var global = m.detail ? indicateur(esc,'Objectif énergétique · pas + activités',m.energie,'kcal','global',incomplet,
      objectifPas + 'Les activités complémentaires peuvent compenser une partie des pas.') +
      '<div class="rm-contributions"><div data-rm-source="pas"><b>' + esc(mesure(m.kcalPas) + ' kcal') + '</b><span>Pas</span></div>' +
      '<div data-rm-source="activites"><b>' + esc(mesure(m.act[0]-m.reserve) + ' kcal') + '</b><span>Activités comptées dans le total</span></div></div>' +
      trace + details + controle + (m.plat ? '<p class="lib">La marche à plat est suivie dans les pas.</p>' : '') : '';
    return h + (programme ? poidsObjectif(esc,programme) : '') +
      '<div class="rm-box rm-mesures rm-suivi" data-rm="activite"><h2>Activité hebdomadaire' + esc(titre) + '</h2>' +
      indicateur(esc,'Pas enregistrés',m.pas,'pas','pas','','') +
      (m.detail ? indicateur(esc,'Activités complémentaires saisies',m.act,'kcal','complement',m.actIncompl ? incomplet : '',
        'Dépense estimée des séances. Le total global tient compte des vérifications de pas.') :
       '<p class="lib">Le détail des estimations d’activité n’est pas encore disponible.</p>') + global +
      (semaine ? '<button type="button" class="s rm-tracking" data-rm-tracking>Ouvrir Tracking</button>' : '') + '</div>';
  }

  function objectifs(esc, d, avecSuivi) {
    var mc = d.macros || {}, pas = null, sems = d.semaines || [];
    var cours = sems.filter(function (w) { return /COURS/i.test(w.st); });
    cours.concat(sems).forEach(function (w) { if (pas == null) w.ch.forEach(function (c) { if (pas == null && /^Objectif pas$/i.test(c[0])) pas = nombre(c[1]); }); });
    var t = [];
    var gr = d.act ? nombre(d.act.gras) : null;
    if (gr) t.push('<div class="rm-o rm-big"><b>Gras à brûler</b><span>' + milliers(gr) + ' g par semaine</span><small>C’est ce que visent tes pas, tes activités et ton alimentation</small></div>');
    if (avecSuivi) return t.length ? '<div class="rm-obj">' + t.join('') + '</div>' : '';
    if (!vide(mc.kcal)) t.push('<div class="rm-o rm-big"><b>Calories</b><span>' + esc(mc.kcal) + '</span></div>');
    [['Protéines', mc.prot], ['Glucides', mc.gluc], ['Lipides', mc.lip]].forEach(function (x) { if (!vide(x[1])) t.push('<div class="rm-o"><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'); });
    if (pas) t.push('<div class="rm-o rm-big"><b>Pas</b><span>' + milliers(Math.round(pas / 7)) + ' pas/jour</span><small>soit ' + milliers(pas) + ' par semaine</small></div>');
    return t.length ? '<div class="rm-obj" style="margin-top:12px">' + t.join('') + '</div>' : '';
  }

  var PH = { PRIMING: ['#FCE3A6', '#7A4A00'], DEFICIT: ['#F9CFCB', '#8A2A22'], SURPLUS: ['#CDEBCB', '#1F5E2B'], MAINTENANCE: ['#C3E8E6', '#11615C'], DELOAD: ['#E2D4F5', '#5B2A8C'] };
  function normPh(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().trim(); }
  function pastille(esc, s) { var c = PH[normPh(s)]; return '<span class="rm-ph"' + (c ? ' style="background:' + c[0] + ';color:' + c[1] + '"' : '') + '>' + esc(s) + '</span>'; }
  function phaseDe(w) { var p = ''; (w.ch || []).forEach(function (c) { if (c[0] === 'Phase') p = c[1]; }); return vide(p) ? '' : String(p).trim(); }
  function phaseBandeau(esc, d) {
    var S = d.semaines || [], cur = -1, i;
    for (i = 0; i < S.length; i++) if (/COURS/i.test(S[i].st)) { cur = i; break; }
    if (cur < 0) for (i = 0; i < S.length; i++) if (!/TERMIN/i.test(S[i].st) && phaseDe(S[i])) { cur = i; break; }
    if (cur < 0) return '';
    var ph = phaseDe(S[cur]); if (!ph) return '';
    var a = cur, b = cur;
    while (a > 0 && normPh(phaseDe(S[a - 1])) === normPh(ph)) a--;
    while (b < S.length - 1 && normPh(phaseDe(S[b + 1])) === normPh(ph)) b++;
    return '<div class="rm-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px">' + pastille(esc, ph) + '<b style="font-size:15px">semaine ' + (cur - a + 1) + '/' + (b - a + 1) + '</b></div>';
  }

  function dessiner(v, esc) {
    var d = R.data;
    if (!d) { v.innerHTML = '<h1>Roadmap</h1><div class="vide">Chargement…</div>'; return; }
    if (!d.ok) { v.innerHTML = '<h1>Roadmap</h1><div class="vide">Roadmap indisponible pour le moment.</div>'; return; }
    var pc = (/(\d+)\s*%/.exec(d.prog || '') || [0, 0])[1];
    var h = '<h1>Roadmap</h1>' + (d.debut ? '<div class="lib" style="font-size:12px;margin:-4px 0 8px">Début le ' + esc(d.debut) + '</div>' : '');
    var strat = (d.strat || []).filter(function (l) { return l && !/^(perdre|prendre|gagner|maintenir)\b/i.test(l.trim()); });
    var opts = [], autres = [];
    strat.forEach(function (l) { var m = /OPTION\s*(\d+)\s*\/\s*"?([^":]*?)"?\s*:\s*(.+)$/i.exec(l); if (m) opts.push(m); else autres.push(l); });
    var courante = (d.semaines || []).find(function (w) { return /COURS/i.test(w.st) && w.mesures; });
    h += '<h2>Mes objectifs de la semaine</h2>';
    if (courante) h += suivi(esc,courante.mesures,courante.s,d);
    h += objectifs(esc,d,!!courante) + phaseBandeau(esc,d);
    if (opts.length) h += opts.map(function (m) {
      var ex = '';
      if (m[1] === '2' && d.act && d.act.nom) { var nm = String(d.act.nom).replace(/\s*\([\d.,]+\)\s*$/, ''), mn = String(d.act.min || '').trim(); if (/^\d+$/.test(mn)) mn += ' min'; ex = '<div class="rm-t" style="margin-top:6px;color:var(--mut)">Exemple : ' + esc(nm) + (mn ? ' · ' + esc(mn) + ' par jour' : '') + '</div>'; }
      return '<div class="rm-box"><div class="rm-t" style="font-size:15px;font-weight:700">' + esc(m[3]) + '</div>' + ex + '</div>';
    }).join('');
    if (d.prog) h += '<div class="rm-box"><h2>📈 Progression</h2><div class="rm-bar"><i style="width:' + Math.min(100, +pc) + '%"></i></div><div class="rm-t">' + esc(d.prog.replace(/[█░]+\s*/g, '')) + '</div></div>';
    (d.cartes || []).forEach(function (c) { h += cartes(esc, c.t, c.champs); });
    if (autres.length) h += '<div class="rm-box"><h2>🎯 Stratégie</h2><div class="rm-t">' + esc(autres.join('\n')) + '</div></div>';
    h += graphe(esc, d.poids || []);
    h += '<h1>Semaine par semaine</h1>' + (d.semaines || []).map(function (w) { return semaine(esc, w); }).join('');
    v.innerHTML = h;
    var lien = v.querySelector('[data-rm-tracking]');
    if (lien) lien.onclick = function () {
      var onglet = document.querySelector('#tabs button[data-t="tracking"]');
      if (onglet) onglet.click();
    };
  }

  window.rendreRoadmap = function (v, api, esc) {
    dessiner(v, esc);
    api({ a: 'roadmap' }).then(function (j) {
      var avant = JSON.stringify(R.data);
      R.data = j;
      try { localStorage.setItem(CLE, JSON.stringify(j)); } catch (e) {}
      var b = document.querySelector('#tabs button.on');
      if (JSON.stringify(j) !== avant && b && b.dataset.t === 'roadmap') dessiner(document.querySelector('#vue'), esc);
    }).catch(function () {
      var b = document.querySelector('#tabs button.on');
      if (!R.data && b && b.dataset.t === 'roadmap') { R.data = { ok: false }; dessiner(document.querySelector('#vue'), esc); }
    });
  };
})();
