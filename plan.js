/* Onglet « Plan » : plan alimentaire 7J en lecture seule (action API « plan »). */
(function () {
  'use strict';
  var CLE = 'nk_plan', CLE_J = 'nk_plan_jour', CLE_M = 'nk_plan_mode';
  var P = { data: null, jour: null, mode: 'jour', charge: false };
  var CLE_S = 'nk_supp', SP = { data: null, charge: false };
  var st = document.createElement('style');
  st.textContent =
    '.mc-fr{margin:14px 0;padding:12px 14px;border:2px solid var(--fc);border-radius:14px;background:var(--card)}.mc-fr h1,.mc-fr h2{color:var(--fc);margin-top:0}' +
    '.sp-n{font-size:15px;line-height:1.35}.sp-n small{color:var(--mut);font-size:12px}.sp-l{padding:10px 0;border-bottom:1px solid var(--line)}.sp-l:last-child{border-bottom:0}.sp-l.sus{opacity:.6}.sp-d{margin-top:6px}.sp-d summary{cursor:pointer;color:var(--acc2);font-weight:700;font-size:13px;padding:8px 0}.sp-i{margin:6px 0;font-size:13px;line-height:1.4}.sp-i b{display:block;color:var(--mut);font-size:12px}.sp-i div{white-space:pre-line}' +
    '.sp-a{display:inline-block;margin-top:8px;padding:9px 14px;border:1px solid var(--line);border-radius:12px;color:var(--acc2);text-decoration:none;font:700 13px var(--font);background:var(--card2)}.sp-b{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:9px;background:var(--card2);color:var(--acc2);font-size:11px;font-weight:700}' +
    '.mc-fr{margin:8px 0;padding:8px 12px}.mc-fr h2{margin:0 0 4px;font-size:16px}.sp-l{padding:9px 0;border-top:1px solid var(--line)}.mc-fr h2+.sp-l{border-top:0}.sp-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.sp-n{font-size:15px;line-height:1.25;min-width:0}.sp-q{flex:none;background:var(--card2);border-radius:10px;padding:3px 10px;font-weight:800;font-size:15px;white-space:nowrap}.sp-q small{color:var(--mut);font-weight:600;font-size:11px;margin-right:3px}.sp-sub{margin-top:3px;font-size:12px;line-height:1.35;color:var(--mut)}.sp-m{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}.sp-m .sp-a{margin:0;padding:4px 10px;min-height:0;font-size:12px;border-radius:10px;display:inline-flex;align-items:center}.sp-m .sp-d{margin:0}.sp-m .sp-d summary{list-style:none;min-height:0;padding:4px 10px;font-size:12px;border:1px solid var(--line);border-radius:10px;color:var(--acc2);display:inline-flex;align-items:center}.sp-m .sp-d summary::-webkit-details-marker{display:none}.sp-m .sp-d[open]{flex-basis:100%}.sp-m .sp-d[open] summary{display:inline-flex}';
  document.head.appendChild(st);
  // Chaque plan est privé et appartient au compte qui l'a téléchargé.
  window.NK_PLAN_CACHE = {
    lire:function(scope,maxAge){if(!scope)return null;try{var c=JSON.parse(localStorage.getItem(CLE+':'+scope)||'null');return c&&Array.isArray(c.data?.jours)&&(typeof navigator!=='undefined'&&navigator.onLine===false||Date.now()-c.date<maxAge)?c.data:null;}catch(e){return null;}},
    sauver:function(scope,data){if(scope&&Array.isArray(data?.jours))try{localStorage.setItem(CLE+':'+scope,JSON.stringify({date:Date.now(),data:data}));}catch(e){}}
  };
  try { P.mode = JSON.parse(localStorage.getItem(CLE_M) || '"jour"'); } catch (e) {}
  
  if (P.mode !== 'jour' && P.mode !== 'supp') P.mode = 'jour';

  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function jourAujourdhui(jours) {
    var noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
    var n = noms[new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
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
  function jourHtml(esc, j, reperes) {
    var nutrition = window.NK_NUTRITION;
    var h = nutrition.macros(esc, j.totaux, j.objectifs, reperes);
    function carte(m) {
      return '<div class="mc-fr" style="--fc:' + couleurPlan(m) + '"><h1>' + esc(m.label) + '</h1><div class="lib">' + esc(m.titre || '') + '</div>' +
        nutrition.macros(esc, m.macros || m) + '<table>' +
        m.items.map(function (it) {
          return '<tr><td>' + esc(it.n) + (it.note ? '<br><span class="lib">' + esc(it.note) + '</span>' : '') + '</td><td style="text-align:right">' + esc(it.q) + nutrition.aliment(esc,it) + '</td></tr>';
        }).join('') + '</table></div>';
    }
    var tous = j.repas.filter(function (m) { return m.items.length; });
    h += (tous.length ? tous.map(carte).join('') : '<div class="vide">Aucun repas renseigné pour ce jour.</div>');
    return h;
  }

  function modesHtml() {
    var m = [['jour', 'Jour'], ['supp', 'Compléments']];
    return '<div class="seances" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0">' + m.map(function (x) {
      var col = { jour: '#5b9cff', semaine: '#a78bfa', supp: '#f5a623' }[x[0]], on = P.mode === x[0];
      return '<button data-mode="' + x[0] + '" class="' + (on ? 'on' : '') + '" style="min-height:40px;padding:6px;font-size:14px;text-align:center;font-weight:700;color:' + col + ';border:1.5px solid ' + col + (on ? '' : '66') + ';background:' + (on ? col + '30' : 'var(--card)') + '">' + x[1] + '</button>';
    }).join('') + '</div><button class="s" id="pl-courses" style="width:100%;min-height:44px;margin-bottom:8px">🛒 Ma liste de courses</button>';
  }
  function lier(v, esc, api) {
    var courses=v.querySelector('#pl-courses');if(courses)courses.onclick=function(){var compte=P.scope;window.NK_EQ?.courses(api,compte,function(){return P.scope===compte;});};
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
    return '<details class="sp-d"><summary>Utilité et prise</summary>' + L.map(function (x) {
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
        var sub = [unite ? esc(unite) : '', it.d ? esc(it.d) : ''].filter(String).join(' · ');
        return '<div class="sp-l' + (sus ? ' sus' : '') + '"><div class="sp-row"><div class="sp-n"><b>' + esc(nom) + '</b>' + (sus ? ' <span class="sp-b">En suspens</span>' : ach ? ' <span class="sp-b">À acheter</span>' : '') + '</div>' + (it.q ? '<div class="sp-q"><small>Qté</small>' + esc(it.q) + '</div>' : '') + '</div>' +
          (sub ? '<div class="sp-sub">' + sub + '</div>' : '') + ((lien || it.i || it.u || it.p) ? '<div class="sp-m">' + lien + infoHtml(it, esc) + '</div>' : '<div class="sp-m">' + lien + infoHtml(it, esc) + '</div>') + '</div>';
      }).join('') + '</div>';
    });
    return h + '<p class="lib">Plan établi avec ton coach. Lecture seule : les modifications se font avec lui. Un complément ne remplace pas l’avis d’un professionnel de santé.</p>';
  }
  function chargerSupp(esc, api) {
    SP.charge = true;
    api({ a: 'supplementation' }).then(function (j) {
      var avant = JSON.stringify(SP.data);
      SP.data = j; SP.charge = false;
      try { localStorage.setItem(CLE_S+':'+P.scope, JSON.stringify(j)); } catch (e) {}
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
    var h = P.mode === 'jour' ? '' : '<h1>Plan alimentaire</h1>';
    h += '<button type="button" class="nk-tuto-repas" data-nk-guide="plan" aria-haspopup="dialog"><span aria-hidden="true">▶</span><span>Tutoriel Repas et Plan</span><small>1 min 59</small></button>'+modesHtml();
    if (P.mode === 'jour') {
      h += '<div class="rp-jours nk-nutrition-days" aria-label="Jours">' + d.jours.map(function (j, i) {
        var actif = i === P.jour, auj = i === jourAujourdhui(d.jours);
        return '<button data-j="' + i + '" type="button" class="s" aria-pressed="'+actif+'"' + (auj ? ' aria-current="date"' : '') + '>' + esc(maj(j.nom).slice(0, 3)) + '</button>';
      }).join('') + '</div><div class="pl-t"><h1>Plan alimentaire · ' + esc(maj(d.jours[P.jour].nom)) + '</h1><span class="pl-sub">Apports du jour</span><span class="pl-z"><button type="button" data-pz="-1" aria-label="Réduire le texte">A−</button><button type="button" data-pz="1" aria-label="Agrandir le texte">A+</button></span></div>' + jourHtml(esc, d.jours[P.jour], d.micro);
    }
    v.innerHTML = h;
    lier(v, esc, api);
    var pz = 1; try { pz = parseFloat(localStorage.getItem('nk_plan_zoom')) || 1; } catch (e) {}
    v.style.setProperty('--pz', pz);
    v.querySelectorAll('[data-pz]').forEach(function (b) {
      b.onclick = function () {
        pz = Math.max(0.8, Math.min(1.6, Math.round((pz + (+b.dataset.pz) * 0.1) * 10) / 10));
        try { localStorage.setItem('nk_plan_zoom', String(pz)); } catch (e) {}
        v.style.setProperty('--pz', pz);
      };
    });
  }

  var suiviPlan = null;
  function chargerPlan(api, esc, lireSuivi) {
    if (P.charge) return;
    P.charge = true;
    (lireSuivi ? lireSuivi('plan') : api({ a: 'plan' })).then(function (j) {
      var avant = JSON.stringify(P.data);
      P.data = j; P.charge = false;
      window.NK_PLAN_CACHE.sauver(P.scope,j);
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
  window.rendrePlan = function (v, api, esc, lireSuivi, scope) {
    if(P.scope!==scope){P.scope=scope;P.data=window.NK_PLAN_CACHE.lire(scope,86400000);P.jour=null;SP.data=null;try{SP.data=JSON.parse(localStorage.getItem(CLE_S+':'+scope)||'null');}catch(e){}}

    suiviPlan = {api:api, esc:esc};
    chargerPlan(api, esc, lireSuivi);
    dessiner(v, esc, api);
    if (P.mode === 'supp') chargerSupp(esc, api);
  };
  document.addEventListener('visibilitychange', actualiserPlanVisible);
  setInterval(actualiserPlanVisible, 45000);
})();

