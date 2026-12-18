/* Onglet « Roadmap » : feuille ROADMAP en lecture seule (action API « roadmap »). */
(function () {
  'use strict';
  var CLE = 'nk_roadmap_v3', R = { data: null, scope: null, lecture:0 };
  var st = document.createElement('style');
  st.textContent =
    '.rm-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0}.rm-box h2{margin:0 0 8px;font-size:15px}' +
    '.rm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}' +
    '.rm-c,.rm-macro{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px}.rm-c b,.rm-macro b{display:block;font-size:12px;color:var(--mut);font-weight:700}.rm-c span{display:block;margin-top:3px;font-size:16px;font-weight:800;overflow-wrap:anywhere}' +
    '.rm-macro{display:grid;align-content:center;min-height:84px;padding:8px;text-align:center;min-width:0;border-color:color-mix(in srgb,var(--rm-macro-accent) 75%,var(--line));background:color-mix(in srgb,var(--rm-macro-accent) 12%,var(--card2))}' +
    '.rm-macro b,.rm-macro .rm-paire span{color:var(--rm-macro-accent)}.rm-macro[data-rm=kcal]{--rm-macro-accent:#ffe9a9}.rm-macro[data-rm=p]{--rm-macro-accent:#fac9c9}.rm-macro[data-rm=g]{--rm-macro-accent:#b6e2d3}.rm-macro[data-rm=l]{--rm-macro-accent:#d8c9f1}' +
    '.rm-paire{display:block;margin-top:4px;font-size:20px;font-variant-numeric:tabular-nums;font-weight:800;color:#fff}.rm-macro .rm-paire{font-size:clamp(15px,4.6vw,23px)}' +
    '.rm-macro-etat{display:block;margin-top:4px;font-size:11px;font-weight:650;color:var(--mut)}.rm-macro-etat.rm-ok{color:#8adca8}.rm-macro-etat.rm-proche{color:#ffd49f}' +
    '.rm-poids{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.rm-poids .rm-c{padding:9px 5px;text-align:center}.rm-poids-groupe+.rm-poids-groupe{border-top:1px solid var(--line);margin-top:12px;padding-top:12px}.rm-poids-groupe h3{margin:0 0 7px;font-size:13px;color:var(--mut)}.rm-poids-groupe .rm-grid{margin-bottom:0}' +
    '.rm-pas{border-top:1px solid var(--line);margin-top:12px;padding-top:8px}.rm-pas summary,.rm-strat summary{cursor:pointer;min-height:44px;align-content:center}.rm-pas .rm-paire{font-size:16px}' +
    '.rm-t{font-size:13px;line-height:1.5;white-space:pre-line}.rm-ph{display:inline-block;font:800 13px var(--font);padding:5px 12px;border-radius:10px;letter-spacing:.3px;background:var(--card2)}';
  st.textContent += '.rm-box>h2{color:var(--txt)}.rm-box .rm-c span{color:var(--txt)}' +
    '.rm-nut-entete{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-bottom:4px}.rm-nut-entete>h2{color:var(--txt)}.rm-nut-entete>.lib{font-size:13px}' +
    '[data-rm=strategie]{--rm-accent:#a78bfa}[data-rm=activite]{--rm-accent:#e9a874}[data-rm=pas]{--rm-accent:#6fcbbc}[data-rm=poids]{--rm-accent:#84adf0}[data-rm=mensurations]{--rm-accent:#1b5ead}' +
    '.rm-box[data-rm=strategie],.rm-box[data-rm=activite],.rm-box[data-rm=pas],.rm-box[data-rm=poids],.rm-box[data-rm=mensurations]{border-left:3px solid var(--rm-accent);background:color-mix(in srgb,var(--rm-accent) 6%,var(--card))}' +
    '.rm-box[data-rm=mensurations]{border-color:color-mix(in srgb,#1b5ead 72%,var(--line));border-left-color:#1b5ead;background:color-mix(in srgb,#1b5ead 13%,var(--card))}.rm-box[data-rm=mensurations]>h2{color:#a7cdff}';
  document.head.appendChild(st);
  // Pas de cache non cloisonné entre les comptes.

  function vide(x) { return x == null || x === '' || /^[-–—\s]*$/.test(String(x)); }
  var decimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  var entier = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  var macros = [
    ['Calories','kcal','kcal'], ['Protéines','p','prot'], ['Glucides','g','gluc'], ['Lipides','l','lip']
  ];
  function nombre(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    var m = /^\s*([+−-]?\d[\d\s]*(?:[.,]\d+)?)/.exec(String(v ?? ''));
    return m ? Number(m[1].replace(/\s/g,'').replace(',','.').replace('−','-')) : null;
  }
  function poidsValide(v) {
    var p = nombre(v);
    return p > 0 ? p : null;
  }
  function format(v, unite, signe) {
    if (v == null) return '—';
    var arrondi = Math.round(v * 100) / 100 || 0;
    return (signe && arrondi > 0 ? '+' : '') + decimal.format(arrondi) + ' ' + unite;
  }
  function cellule(esc, titre, valeur) {
    return '<div class="rm-c"><b>' + esc(titre) + '</b><span>' + esc(vide(valeur) ? '—' : valeur) + '</span></div>';
  }
  function cartes(esc, titre, champs) {
    var attribut = /mensuration|tour de taille|nombril/i.test(titre) ? ' data-rm="mensurations"' : '';
    return '<section class="rm-box"' + attribut + '><h2>' + esc(titre) + '</h2><div class="rm-grid">' + champs.map(function (c) {
      return cellule(esc, c[0], c[1]);
    }).join('') + '</div></section>';
  }
  function paire(total, cible) {
    return '<strong class="rm-paire"><span>' + (total == null ? '—' : entier.format(total)) + '</span>' +
      ' / ' + (cible == null ? '—' : entier.format(cible)) + '</strong>';
  }
  function etatMacro(total, cible) {
    if (total == null || !(cible > 0)) return '';
    var ecart = (total - cible) / cible;
    var proche = Math.abs(ecart);
    var classe = proche <= .15 ? ' rm-ok' : proche <= .25 ? ' rm-proche' : '';
    var texte = proche <= .15 ? 'Dans la cible' : proche <= .25 ? 'Proche de la cible' : ecart < 0 ? 'Sous la cible' : 'Au-dessus de la cible';
    return '<small class="rm-macro-etat' + classe + '">' + texte + '</small>';
  }
  function nutrition(objectifs, m) {
    var jours = Math.max(0, Math.min(7, Number(m.jours) || 0));
    return '<section class="rm-box" data-rm="nutrition"><div class="rm-nut-entete"><h2>Nutrition</h2><div class="lib">Moyenne : ' + jours + ' jour' +
      (jours === 1 ? '' : 's') + ' sur 7</div></div><div class="rm-grid">' + macros.map(function (def, i) {
        var valeurs = m.nut?.[i];
        var total = jours ? nombre(valeurs?.[0]) : null;
        var cible = nombre(valeurs?.[1]) ?? nombre(objectifs?.[def[2]]);
        return '<div class="rm-macro" data-rm="' + def[1] + '"><b>' + def[0] + '</b>' +
          paire(total, cible) + etatMacro(total, cible) + '</div>';
      }).join('') + '</div></section>';
  }
  function activite(w) {
    var m = w?.mesures || {};
    function valeur(label) {
      return (w?.ch || []).find(function (c) { return label.test(c[0]); })?.[1];
    }
    // ROADMAP reprend le bilan hebdomadaire de TRACKING 7J (BQ / BR), sans rendre le détail.
    var resume = valeur(/^activit[ée]$/i);
    var feuille = /([\d\s,.]+)\/\s*([\d\s,.]+)\s*kcal/i.exec(String(resume || ''));
    var pas = nombre(m.pas?.[0]) ?? nombre(valeur(/^pas$/i));
    var ciblePas = nombre(m.pas?.[1]) ?? nombre(valeur(/^objectif pas$/i));
    var kcalPas = nombre(m.kcalPas), kcalActivites = nombre(m.act?.[0]);
    var reserve = nombre(m.reserve) || 0, ancienTotal = nombre(m.energie?.[0]);
    var estimees = kcalPas != null || kcalActivites > 0 ? (kcalPas || 0) + (kcalActivites || 0) :
      ancienTotal == null ? (reserve > 0 ? reserve : null) : ancienTotal + reserve;
    var calories = feuille ? nombre(feuille[1]) : estimees;
    var cible = feuille ? nombre(feuille[2]) : (nombre(m.energie?.[1]) ?? nombre(valeur(/^objectif kcal d[ée]pens[ée]es$/i)));
    return '<section class="rm-box" data-rm="activite"><h2>Activité hebdomadaire</h2>' +
      '<div data-rm="global"><span class="lib">Calories brûlées · kcal</span>' + paire(calories, cible) + '</div>' +
      '</section><section class="rm-box" data-rm="pas"><h2>Pas</h2>' + paire(pas, ciblePas) + '</section>';
  }
  function numero(s) {
    var m = /^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(s || '').trim());
    return m ? Number(m[1]) : null;
  }
  function poidsSemaine(d, sem) {
    if (sem == null) return null;
    var p = (d.poids || []).find(function (x) { return numero(x.s) === sem; });
    var w = (d.semaines || []).find(function (x) { return numero(x.s) === sem; });
    var ligne = (w?.ch || []).find(function (c) { return /^(?:dernier )?poids(?: moyen)?$/i.test(c[0]); });
    return poidsValide(p?.p) ?? poidsValide(ligne?.[1]);
  }
  function poids(esc, d, w) {
    var carte = (d.cartes || []).find(function (c) { return /^poids$/i.test(c.t); });
    function valeur(label) {
      return poidsValide(carte?.champs?.find(function (p) { return label.test(p[0]); })?.[1]);
    }
    var sem = numero(w?.s);
    var precedent = poidsSemaine(d, sem > 1 ? sem - 1 : null), actuel = poidsSemaine(d, sem);
    var initial = valeur(/^poids initial$/i);
    var dernier = valeur(/^dernier poids$/i) ?? actuel;
    if (dernier == null && sem != null) {
      for (var n = sem - 1; n >= 1 && dernier == null; n--) dernier = poidsSemaine(d, n);
    }
    var ecart = precedent != null && actuel != null ? actuel - precedent : null;
    var variation = initial != null && dernier != null ? dernier - initial : null;
    var pourcentage = variation != null ? variation / initial * 100 : null;
    return '<section class="rm-box" data-rm="poids"><h2>Poids</h2><div class="rm-poids-groupe"><h3>Cette semaine</h3><div class="rm-poids">' +
      cellule(esc, 'Poids S−1', format(precedent,'kg')) + cellule(esc, 'Poids actuel', format(actuel,'kg')) +
      cellule(esc, 'Écart', format(ecart,'kg',true)) + '</div></div>' +
      '<div class="rm-poids-groupe"><h3>Depuis le début</h3><div class="rm-grid">' +
      cellule(esc, 'Poids initial', format(initial,'kg')) + cellule(esc, 'Dernier poids', format(dernier,'kg')) +
      cellule(esc, 'Variation totale', format(variation,'kg',true)) + cellule(esc, 'Variation en %', format(pourcentage,'%',true)) +
      '</div></div></section>';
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
    return { ph: ph, pos: cur - a + 1, tot: b - a + 1 };
  }

  function dessiner(v, esc, api, scope) {
    var d = R.data;
    if (!d) { v.innerHTML = '<h1>Roadmap</h1><div class="vide">Chargement…</div>'; return; }
    if (!d.ok) { v.innerHTML = '<h1>Roadmap</h1><div class="vide">Roadmap indisponible pour le moment.</div>'; return; }
    var semaines = d.semaines || [];
    var courante = semaines.find(function (w) { return /COURS/i.test(w.st); });
    var recent = semaines.filter(function (w) { return /TERMIN/i.test(w.st); }).reduce(function (a, b) {
      return !a || numero(b.s) > numero(a.s) ? b : a;
    }, null);
    var semaine = courante || recent;
    var titre = semaine?.s ? ' · Semaine ' + (numero(semaine.s) ?? semaine.s) : '';
    var inf = phaseBandeau(esc, d);
    var h = inf ? '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-bottom:8px"><h1 style="margin:0">Roadmap · Semaine ' + inf.pos + '/' + inf.tot + '</h1>' + pastille(esc, inf.ph) + '</div>' : '<h1>Roadmap' + esc(titre) + '</h1>';
    var programme = semaines.filter(function(w){return numero(w.s)>0 && (phaseDe(w) || /COURS|TERMIN/i.test(w.st));});
    var terminees=programme.filter(function(w){return /TERMIN/i.test(w.st);}).length;
    if(programme.length){
      h+='<section class="rm-box"><h2>Mon aventure NEYKRA</h2><p class="lib">'+terminees+' / '+programme.length+' semaines terminées</p><progress aria-label="Progression du programme" value="'+terminees+'" max="'+programme.length+'" style="width:100%;accent-color:#0770f9"></progress>';
      var jalons=[8,16,24].filter(function(j){return programme.some(function(w){return numero(w.s)===j;});});
      if(jalons.length) h+='<div style="display:flex;justify-content:space-between;gap:8px;margin-top:12px">'+jalons.map(function(j){var f=programme.some(function(w){return numero(w.s)===j&&/TERMIN/i.test(w.st);});return '<span>'+ (f?'✓ ':'')+'S'+j+'</span>';}).join('')+'</div>';
      if(terminees===programme.length) {
        h+='<div class="rm-retro"><h2>Bravo pour ton parcours !</h2><p>'+terminees+' semaines renseignées et terminées.</p><details><summary>Revoir les étapes de mon programme</summary><ol>'+programme.map(function(w){return '<li>S'+numero(w.s)+' · '+esc(phaseDe(w)||'Semaine terminée')+'</li>';}).join('')+'</ol></details><button class="p" type="button" data-rm-story style="margin:12px 0">Revivre mon aventure</button><button type="button" data-rm-final style="display:block;width:100%;border:1px solid #435b78;background:transparent;color:inherit;border-radius:12px;padding:12px;font:inherit;min-height:44px">Revoir mes photos et mes progrès</button></div>';
      }
      h+='</section>';
    }
    var strategie = (d.strat || []).filter(function (l) {
      return l && !/^(?:perdre|prendre|gagner|maintenir)\b/i.test(l.trim()) && !/poids de r[ée]f[ée]rence/i.test(l);
    });
    var blocStrat = strategie.length ? '<section class="rm-box rm-strat" data-rm="strategie"><h2>Stratégie</h2><div class="rm-t">' + esc(strategie.join('\n')) + '</div></section>' : '';
    h += nutrition(courante || !semaine ? d.macros : null, semaine?.mesures || {}) + blocStrat + activite(semaine) + poids(esc,d,semaine);
    (d.cartes || []).forEach(function (c) {
      if (!/^(?:poids|activit[ée]|nutrition)\b/i.test(c.t)) h += cartes(esc,c.t,c.champs || []);
    });
    v.innerHTML = h;
    v.querySelector('[data-rm-story]')?.addEventListener('click',function(){if(R.scope===scope)window.NK_PARCOURS_STORY?.ouvrir({roadmap:d,api,isCurrent:()=>R.scope===scope&&v.isConnected&&v.dataset.tab==='roadmap'});});
    v.querySelector('[data-rm-final]')?.addEventListener('click',function(){window.NK_OUVRIR?.('photos');});
  }

  window.rendreRoadmap = function (v, api, esc, scope) {
    if(R.scope!==scope){ window.NK_PARCOURS_STORY?.fermer(); R.scope=scope;R.data=null;if(scope)try{R.data=JSON.parse(localStorage.getItem(CLE+':'+scope)||'null');}catch(e){} }
    var lecture=++R.lecture;
    dessiner(v,esc,api,scope);
    api({a:'roadmap'}).then(function(j){
      if(lecture!==R.lecture||R.scope!==scope)return;
      R.data=j;
      if(scope)try{localStorage.setItem(CLE+':'+scope,JSON.stringify(j));}catch(e){}
      if(v.isConnected&&v.dataset.tab==='roadmap')dessiner(v,esc,api,scope);
    }).catch(function(){
      if(lecture!==R.lecture||R.scope!==scope)return;
      if(!R.data&&v.isConnected&&v.dataset.tab==='roadmap'){R.data={ok:false};dessiner(v,esc,api,scope);}
    });
  };
})();
