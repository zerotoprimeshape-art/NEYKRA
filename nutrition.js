/* Présentation commune des apports calculés depuis le classeur. */
(function () {
  'use strict';
  var style = document.createElement('style');
  style.textContent =
    '.nt-macros{display:grid;grid-template-columns:repeat(auto-fit,minmax(54px,1fr));gap:4px;margin:8px 0 10px}.nt-macros span{font-size:11px;color:var(--mut);min-width:0}.nt-macros b{display:block;color:var(--txt);font-size:13px;font-variant-numeric:tabular-nums}' +
    '.nt-details{margin:10px 0}.nt-details summary{cursor:pointer}.nt-group{margin:8px 0}.nt-line{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}.nt-line b{text-align:right;font-variant-numeric:tabular-nums}.nt-line small{display:block;color:var(--mut);font-weight:400}.rp-validee{color:#8fbdff;font-weight:800;display:block;font-size:12px}.rp-validation input{accent-color:#4c9be8;vertical-align:middle;width:19px;height:19px;margin-right:8px}';
  document.head.appendChild(style);

  var nf = new Intl.NumberFormat('fr-FR', {maximumFractionDigits:3});
  function chiffre(n) { return n > 0 && n < 0.001 ? '< 0,001' : nf.format(n); }
  function macros(esc, m) {
    if (!Array.isArray(m)) return '';
    return '<div class="nt-macros" aria-label="Apports du repas">' + ['Calories','Protéines','Glucides','Lipides','Fibres'].map(function (n,i) {
      return '<span>' + n + '<b>' + (m[i] == null ? '—' : esc(chiffre(Math.round(m[i]*(i===0?1:10))/(i===0?1:10)) + (i===0?' kcal':' g'))) + '</b></span>';
    }).join('') + '</div>';
  }
  function semaine(jours) {
    if (!jours.some(function (j) { return j.nutriments; })) return null;
    var saisies = jours.filter(function (j) { return j.nutritionSaisie; });
    var modele = jours.find(function(j){return j.nutriments;}).nutriments;
    return { n:saisies.length, groupes:modele.map(function (g,gi) {
      return { titre:g.titre, lignes:g.lignes.map(function (l,li) {
        var somme = 0, connus = 0, partiel = false;
        saisies.forEach(function (jour) {
          var v = jour.nutriments && jour.nutriments[gi] && jour.nutriments[gi].lignes[li];
          if (!v || v.v == null) { partiel = true; return; }
          connus++; somme += v.v; partiel = partiel || v.partiel;
        });
        return { nom:l.nom, u:l.u, v:connus?somme/saisies.length:null, partiel:partiel };
      }) };
    }) };
  }
  function cle(s) {
    return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s*—.*$/,'').replace(/[^a-z0-9]/gi,'').toLowerCase();
  }
  function ratio(lignes) {
    var six = lignes.find(function (l) { return l.nom.indexOf('Oméga-6') === 0; });
    var trois = lignes.find(function (l) { return l.nom.indexOf('Oméga-3') === 0; });
    var v = six && trois && !six.partiel && !trois.partiel && six.v != null && trois.v > 0 ? six.v / trois.v : null;
    return { nom:'Ratio oméga-6/oméga-3 totaux', u:'', v:v };
  }
  function details(esc, groupes, titre, intro, refs) {
    if (!groupes) return '';
    var refer = Object.create(null);
    (refs || []).forEach(function(g){g.lignes.forEach(function(l){if(l.rec)refer[cle(l.n)]=l;});});
    return '<details class="card nt-details"><summary>' + esc(titre) + '</summary>' +
      (intro ? '<p class="lib">' + esc(intro) + '</p>' : '') +
      '<p class="lib">« Inconnu » indique une donnée absente de la base. « Minimum connu » indique que certaines valeurs manquent.</p>' +
      groupes.map(function (g) {
        return '<details class="nt-group"><summary>' + esc(g.titre) + '</summary>' +
          (g.titre === 'Acides gras' ? g.lignes.concat([ratio(g.lignes)]) : g.lignes).map(function (l) {
            var a = l.v == null ? 'Inconnu' : chiffre(l.v) + (l.u ? ' ' + l.u : '');
            var ref = refer[cle(l.nom)], mesurePlan = ref && parseFloat(String(ref.tot || '').replace(/[\s\u202f\u00a0]/g,'').replace(',','.'));
            var couleur = ref && { green:'#3FAE7A', orange:'#D9A441', red:'#E07A5F' }[ref.c];
            var pct = couleur && l.v != null && !l.partiel && Math.abs(mesurePlan-l.v)<0.06 ? ref.pct : '';
            return '<div class="nt-line"><span>' + esc(l.nom) +
              (ref ? '<small>Repère du plan : ' + esc(ref.rec) + '</small>' : '') + '</span><b>' + esc(a) +
              (l.v != null && l.partiel ? '<small>Minimum connu</small>' : '') +
              (pct ? '<small style="color:' + couleur + '">' + esc(pct) + ' du repère</small>' : '') + '</b></div>';
          }).join('') + '</details>';
      }).join('') + '</details>';
  }
  function recap(esc, jours, refs) {
    var w = semaine(jours);
    return w ? details(esc, w.groupes, 'Vitamines, minéraux et acides gras · moyenne par jour',
      w.n ? 'Moyennes sur ' + w.n + (w.n === 1 ? ' jour avec des repas renseignés.' : ' jours avec des repas renseignés.') : 'Aucun jour avec des repas renseignés.', refs) : '';
  }
  window.NK_NUTRITION = { macros:macros, details:details, recap:recap };
})();
