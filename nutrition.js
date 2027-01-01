/* Apports communs à Plan et Repas. Les repères proviennent du classeur. */
(function () {
  'use strict';
  var style = document.createElement('style');
  style.textContent =
    '.nt-macros{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;margin:8px 0 10px}.nt-macro{display:grid;align-content:center;justify-items:center;gap:3px;min-width:0;min-height:53px;padding:4px 1px;border:1px solid var(--line);border-top:2px solid var(--nt-accent);border-radius:8px;background:var(--card2);font-variant-numeric:tabular-nums}.nt-macro span{font-size:clamp(9px,2.4vw,12px);color:var(--nt-accent)}.nt-macro b{font-size:clamp(12px,3.8vw,19px);color:var(--txt);line-height:1}.nt-macro small{color:var(--acc2);font-size:clamp(9px,2.6vw,13px);line-height:1}.nt-items{display:flex;flex-wrap:wrap;justify-content:flex-end;column-gap:7px;row-gap:2px;font-size:12px;line-height:1.4}.nt-items span{color:var(--nt-accent);white-space:nowrap}.nt-kcal{--nt-accent:#ffe9a9}.nt-p{--nt-accent:#fac9c9}.nt-g{--nt-accent:#b6e2d3}.nt-l{--nt-accent:#d8c9f1}.nt-f{--nt-accent:#cde3c3}' +
    '.nt-group{border:1px solid var(--nt-groupe);border-left-width:3px;border-radius:12px;background:var(--card);margin:8px 0}.nt-group>summary{cursor:pointer;min-height:44px;padding:12px;color:var(--txt);font-weight:800}.nt-micro-body{padding:0 12px}.nt-line{padding:9px 0;border-top:1px solid var(--line)}.nt-line-main,.nt-line-info{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.nt-line-main b{flex:none;text-align:right;font-variant-numeric:tabular-nums;color:var(--nt-resultat,inherit)}.nt-line-info{margin-top:5px;color:var(--mut);font-size:12px}.nt-line-info strong{color:var(--nt-resultat);flex:none}.nt-progress{height:7px;margin-top:6px;border-radius:8px;background:var(--card2);overflow:hidden}.nt-progress i{height:100%;display:block;background:var(--nt-resultat)}.nt-green{--nt-resultat:#48c887}.nt-orange{--nt-resultat:#efa854}.nt-red{--nt-resultat:#f4867e}.nt-neutral{--nt-resultat:var(--mut)}' +
    '.rp-validee{color:#8fbdff;font-weight:800;display:block;font-size:12px}.rp-validation label{display:flex;align-items:center;gap:8px;min-height:40px}.rp-validation input{accent-color:#4c9be8;flex:none;width:19px;height:19px}';
  document.head.appendChild(style);

  var nf = new Intl.NumberFormat('fr-FR', {maximumFractionDigits:3});
  var definitions = [['kcal','Calories',' kcal'],['p','Protéines','P'],['g','Glucides','G'],['l','Lipides','L'],['f','Fibres','F']];
  function chiffre(n) { return n > 0 && n < 0.001 ? '< 0,001' : nf.format(n); }
  function nombre(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    var m = /^\s*([+-]?\d[\d\s]*(?:[.,]\d+)?)/.exec(String(v ?? ''));
    return m ? Number(m[1].replace(/\s/g,'').replace(',','.')) : null;
  }
  function val(m,i,k) {
    if (!m) return null;
    if (Array.isArray(m)) return nombre(m[i]);
    return nombre(m[k] ?? (k === 'kcal' ? m.k : null));
  }
  function affiche(n,suffixe) { return n == null ? '—' : Math.round(n) + suffixe; }
  function objectifFibres(refs) {
    var fibres = (refs || []).flatMap(function (g) { return g.lignes || []; }).find(function (l) {
      return /^fibres(?:alimentaires)?$/.test(cle(l.n));
    });
    return nombre(fibres?.rec);
  }
  function macros(esc, m, o, refs) {
    if (!m) return '';
    return '<div class="nt-macros" aria-label="Apports nutritionnels">' +
      definitions.map(function ([k,n,suffixe],i) {
        var resultat = val(m,i,k), objectif = val(o,i,k) ?? (k === 'f' && o ? objectifFibres(refs) : null);
        return '<div class="nt-macro nt-'+k+'"><span>'+n+'</span><b>'+esc(affiche(resultat,k==='kcal'?'':suffixe))+'</b>'+
          (objectif == null ? '' : '<small aria-label="'+esc('Objectif '+objectif+(k==='kcal'?' kcal':' g'))+'">/ '+Math.round(objectif)+'</small>')+
          '</div>';
      }).join('') + '</div>';
  }
  function aliment(esc, it) {
    return '<span class="nt-items">' + definitions.map(function ([k,n,suffixe],i) {
      var valeur = val(it.macros,i,k) ?? val(it,i,k);
      return '<span class="nt-'+k+'" aria-label="'+esc(n+' '+(valeur == null ? 'non renseigné' : affiche(valeur,k==='kcal'?' kcal':' g')))+'">'+
        esc(valeur == null ? '—'+suffixe : affiche(valeur,suffixe))+'</span>';
    }).join('') + '</span>';
  }
  function cle(s) {
    return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s*[—–].*$/,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
  }
  function semaine(jours) {
    var modele = jours.find(function(j) { return Array.isArray(j.nutriments) && j.nutriments.length; })?.nutriments;
    if (!modele) return null;
    var saisies = jours.filter(function(j) { return j.nutritionSaisie ?? (val(j.totaux,0,'kcal') > 0); });
    var index = saisies.map(function(j) {
      return new Map((j.nutriments || []).flatMap(function(g) {
        return g.lignes.map(function(l) { return [cle(l.nom),l]; });
      }));
    });
    return { n:saisies.length, groupes:modele.map(function (g) {
      return { titre:g.titre, lignes:g.lignes.map(function (l) {
        var mesures = index.map(function (jour) { return jour.get(cle(l.nom)); });
        var connues = mesures.filter(function (v) { return nombre(v?.v) != null; });
        var somme = connues.reduce(function (a,v) { return a+nombre(v.v); },0);
        return {...l,v:connues.length?somme/saisies.length:null,
          partiel:connues.length!==saisies.length || connues.some(function(v) { return v.partiel; })};
      }) };
    }) };
  }
  function ratio(lignes) {
    var six = lignes.find(function (l) { return l.nom.indexOf('Oméga-6') === 0; });
    var trois = lignes.find(function (l) { return l.nom.indexOf('Oméga-3') === 0; });
    var v = six && trois && !six.partiel && !trois.partiel && six.v != null && trois.v > 0 ? six.v / trois.v : null;
    return { nom:'Ratio oméga-6/oméga-3 totaux', u:'', v:v };
  }
  function groupeCouleur(titre) {
    return { vitamines:'#a84916',mineraux:'#285489',acidesgras:'#7a5898' }[cle(titre)] || '#556982';
  }
  var ALIAS = { lipidestotaux:'acidesgras', acidesgrassatures:'agsatures', acidesgrasmonoinsatures:'agmonoinsatures', acidesgraspolyinsatures:'agpolyinsatures', acideslauriquemyristiqueetpalmitique:'aglauriquemyristiquepalmitique' };
  function details(esc, groupes, titre, intro, refs) {
    if (!Array.isArray(groupes) || !groupes.length) return '';
    var refer = new Map((refs || []).flatMap(function(g) {
      return (g.lignes || []).filter(function(l) { return l.rec; }).map(function(l) { return [cle(l.n),l]; });
    }));
    return '<section class="nt-details" aria-label="'+esc(titre)+'"><h2>'+esc(titre)+'</h2>'+
      (intro ? '<p class="lib">'+esc(intro)+'</p>' : '')+
      (groupes.some(function (g) { return g.lignes.some(function (l) { return l.partiel && nombre(l.v) != null; }); }) ? '<p class="lib">Total des aliments pour lesquels la donnée existe dans la table nutritionnelle.</p>' : '')+
      groupes.map(function (g) {
        var lignes = g.lignes;
        if (cle(g.titre)==='acidesgras' && !lignes.some(function (l) { return /^ratio/i.test(l.nom); })) lignes = lignes.concat(ratio(lignes));
        return '<details class="nt-group" style="--nt-groupe:'+groupeCouleur(g.titre)+'"><summary>'+esc(g.titre)+'</summary><div class="nt-micro-body">'+
          lignes.map(function (l) {
            var v = nombre(l.v), reference = refer.get(ALIAS[cle(l.nom)] || cle(l.nom));
            var recommandation = l.rec || reference?.rec;
            var objectif = nombre(String(recommandation ?? '').replace(/^[<>≤≥=\s]+/,''));
            var pct = objectif > 0 && v != null ? v/objectif*100 : null;
            var pctSource = nombre(l.pct ?? reference?.pct);
            var memeValeur = v != null && nombre(reference?.tot) != null && Math.abs(nombre(reference.tot)-v)<0.06;
            if (pctSource != null && (l.pct != null || memeValeur)) pct = pctSource;
            var couleur = classification(l, v, pct, reference, memeValeur);
            return '<div class="nt-line nt-'+couleur+'"><div class="nt-line-main"><span>'+esc(l.nom)+'</span><b>'+
              esc(v == null ? 'Inconnu' : chiffre(v)+(l.u?' '+l.u:''))+'</b></div>'+
              (pct == null ? '' : '<div class="nt-progress" aria-hidden="true"><i style="width:'+Math.max(0,Math.min(100,pct))+'%"></i></div>')+
              (recommandation || pct != null || (l.partiel && v != null) ? '<div class="nt-line-info"><span>'+
                (recommandation?'Objectif '+esc(recommandation):'')+''+'</span>'+
                (pct == null ? '' : '<strong>'+esc(Math.round(pct)+' %')+'</strong>')+'</div>' : '')+'</div>';
          }).join('')+'</div></details>';
      }).join('')+'</section>';
  }
  function classification(l, v, pct, ref, identique) {
    if (v == null || pct == null) return 'neutral';
    var c = l.c || (identique && ref?.c);
    if (['green','orange','red'].includes(c)) return c;
    var limite = /\b(?:MAX|plafond)\s*([\d.,]+)/i.exec(ref?.n || l.nom);
    if (limite && v > nombre(limite[1])) return 'red';
    if (/^[<≤]/.test(String(l.rec || ref?.rec || '')) || /^ratio/i.test(l.nom)) return pct <= 100 ? 'green' : 'red';
    return pct >= 100 ? 'green' : pct > 50 ? 'orange' : 'red';
  }
  function recap(esc, jours, refs, totauxDuPlan) {
    var w = totauxDuPlan && refs?.length ? null : semaine(jours);
    if (!w && totauxDuPlan && refs?.length) {
      w = {groupes:refs.map(function (g) {
        return {titre:g.titre,lignes:(g.lignes || []).map(function (l) {
          return {nom:l.n,u:String(l.tot || '').replace(/^\s*[\d\s.,+-]+/,'').trim(),v:nombre(l.tot),rec:l.rec,pct:l.pct,c:l.c};
        })};
      })};
    }
    return w ? details(esc, w.groupes, 'Vitamines, minéraux et acides gras · moyenne par jour',
      typeof w.n === 'number' ? 'Moyenne sur '+w.n+'/7 jours' : '', refs) : '';
  }
  style.textContent += `
    #vue details.nk-meal > summary {display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px;list-style:none;cursor:pointer;touch-action:manipulation}
    #vue details.nk-meal > summary::-webkit-details-marker {display:none}
    #vue details.nk-meal > summary::before {display:none}
    #vue details.nk-meal > summary::after {content:"";flex:none;width:9px;height:9px;border:solid #58b9b2;border-width:0 2px 2px 0;margin:0 6px 5px 0;transform:rotate(45deg)}
    #vue details.nk-meal[open] > summary::after {transform:rotate(225deg);margin-bottom:-5px}
    #vue details.nk-meal > summary > div {min-width:0;overflow-wrap:anywhere}
    #vue details.nk-meal > summary h1 {margin:0}
    #vue details.nk-meal[open] > summary {padding-bottom:8px;border-bottom:1px solid var(--line);margin-bottom:8px}
    #vue details.nk-meal > summary:focus-visible {outline:2px solid #58b9b2;outline-offset:3px}
    #vue details.nk-meal > .rp-x {display:block;width:auto;margin:0 0 0 auto;font-size:13px;padding:0 8px}
  `;
  // Conserver les ouvertures pendant un rafraîchissement de la même journée uniquement.
  const vues = new WeakMap();
  function afficherRepas(v, html, scope, semaine, jour, onglet) {
    const avant = vues.get(v);
    const ouverts = new Set();
    if (avant && avant.scope === scope && avant.semaine === semaine &&
        avant.jour === jour && avant.onglet === onglet) {
      v.querySelectorAll('details.nk-meal[open]').forEach(el => ouverts.add(el.dataset.meal));
    }
    v.innerHTML = html;
    vues.set(v, {scope, semaine, jour, onglet});
    v.querySelectorAll('details.nk-meal').forEach(el => {
      if (ouverts.has(el.dataset.meal)) el.open = true;
    });
  }
  window.NK_NUTRITION = {
    valeurs: m => definitions.map(([k],i)=>val(m,i,k)),
    afficherRepas:afficherRepas, macros:macros, aliment:aliment, details:details, recap:recap };
})();
