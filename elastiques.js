/* NEYKRA — Élastiques : explication en bulles puis classement par tuiles (aucune saisie libre). */
(function () {
  'use strict';
  // L'identifiant d'une couleur ne doit JAMAIS changer : il est écrit dans le carnet (7.2 = noir, cran 2).
  var COULEURS = [[1,'Jaune','#f7d21e'],[2,'Orange','#f5821f'],[3,'Rouge','#d92d20'],[4,'Vert','#2e9e4f'],[5,'Bleu','#1769e0'],[6,'Violet','#7b3fb5'],[7,'Noir','#111214'],
    [8,'Gris','#8b9096'],[9,'Rose','#ec5f9e'],[10,'Blanc','#f4f4f4'],[11,'Beige','#d8c3a0'],[12,'Bordeaux','#7d1f35'],[13,'Marron','#7a4a26'],[14,'Turquoise','#1fb8b0']];
  var PRINCIPALES = 8, MAX = 6;
  var PAGES = [
    ['Tes exercices à l’élastique', 'Ton programme comporte plusieurs exercices avec élastique. Avant ta première séance, on classe tes élastiques : 2 minutes, une seule fois.'],
    ['Le cran', 'Le cran, de 1 à 4, c’est la tension au départ. Exemple au tirage accroché à une porte : cran 1 près de la porte, puis recule d’un pied à chaque cran. Élastique sous les pieds : écarte les pieds ou raccourcis la prise. Repère tes positions au sol et garde les mêmes.'],
    ['Comment tu progresses', 'Exemple avec 10 à 20 répétitions, élastique vert, cran 2 : tu fais 20 → la prochaine fois vert cran 3. Tu fais 14 → même réglage, vise 15. Tu fais 8 → vert cran 1. Au cran 4 réussi, tu passes à l’élastique suivant, cran 1. L’application te l’indique.'],
    ['Les règles à garder', 'Termine chaque série avec 1 ou 2 répétitions en réserve, mouvement propre. Quand l’élastique t’aide (tractions, pompes assistées), progresser veut dire avoir moins d’aide. Avant de tirer : élastique sans coupure et point fixe solide.']
  ];
  var st = document.createElement('style');
  st.textContent = '#nk-el{border:1px solid #2a2f36;border-radius:18px;background:#0b0c0d;color:#fff;width:min(92vw,420px);max-height:92dvh;padding:18px;box-sizing:border-box;overflow-y:auto;font-family:inherit}' +
    '#nk-el::backdrop{background:rgba(0,0,0,.75)}#nk-el h2{margin:0 0 10px;font-size:20px;color:#ffc46b}#nk-el p{margin:0 0 14px;font-size:16px;line-height:1.45}' +
    '#nk-el .pts{text-align:center;color:#6b737c;letter-spacing:4px;margin-bottom:10px}#nk-el button{font-family:inherit;font-weight:700;min-height:48px;border-radius:12px;border:1px solid #2a2f36;background:#1b1e22;color:#fff;font-size:15px}' +
    '#nk-el .nav-el{display:flex;gap:10px;margin-top:8px}#nk-el .nav-el button{flex:1}#nk-el .nav-el .go{flex:2;background:#0770F9;border-color:#0770F9}#nk-el .go:disabled{opacity:.4}' +
    '#nk-el .grille{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}#nk-el .tuile{display:flex;align-items:center;gap:8px;padding:0 10px;text-align:left}' +
    '#nk-el .tuile i{width:22px;height:22px;border-radius:50%;border:1px solid #888;flex:none}#nk-el .tuile b{margin-left:auto;background:#ffb040;color:#000;border-radius:50%;width:24px;height:24px;display:flex;align-items:center;justify-content:center;font-size:13px}' +
    '#nk-el .tuile[aria-pressed=true]{border:2px solid #ffb040;background:rgba(255,176,64,.18)}#nk-el .plus{width:100%;margin-bottom:10px}';
  document.head.appendChild(st);

  function couleur(id) { return COULEURS.find(function (c) { return c[0] === +id; }) || null; }
  function ouvrir(opts) {
    if (document.getElementById('nk-el')) return;
    var choix = (opts.liste || []).filter(couleur).slice(0, MAX), page = opts.direct ? PAGES.length : 0, plus = choix.some(function (id) { return id > PRINCIPALES; });
    var d = document.createElement('dialog'); d.id = 'nk-el'; d.setAttribute('aria-labelledby', 'nk-el-titre');
    function fermer() { d.close(); d.remove(); }
    function dessiner(haut) {
      var y = d.scrollTop, h;
      if (page < PAGES.length) {
        h = '<div class="pts" aria-hidden="true">' + PAGES.map(function (_, i) { return i === page ? '●' : '○'; }).join('') + '</div><h2 id="nk-el-titre">' + PAGES[page][0] + '</h2><p>' + PAGES[page][1] + '</p>' +
          '<div class="nav-el"><button type="button" data-a="' + (page ? 'retour' : 'plus-tard') + '">' + (page ? 'Retour' : 'Plus tard') + '</button><button type="button" class="go" data-a="suivant">Suivant</button></div>';
      } else {
        h = '<h2 id="nk-el-titre">Classe tes élastiques</h2><p>Touche leurs couleurs <b>dans l’ordre, du plus facile au plus dur</b> (1 à ' + MAX + '). Touche à nouveau pour retirer. En cas de doute, tire-les à la même longueur.</p><div class="grille">' +
          COULEURS.slice(0, plus ? COULEURS.length : PRINCIPALES).map(function (c) {
            var r = choix.indexOf(c[0]) + 1;
            return '<button type="button" class="tuile" data-id="' + c[0] + '" aria-pressed="' + !!r + '"><i style="background:' + c[2] + '"></i>' + c[1] + (r ? '<b>' + r + '</b>' : '') + '</button>';
          }).join('') + '</div>' + (plus ? '' : '<button type="button" class="plus" data-a="couleurs">+ Autre couleur</button>') +
          '<p aria-live="polite">' + (choix.length ? 'Ton ordre : ' + choix.map(function (id) { return couleur(id)[1]; }).join(' → ') : 'Aucun élastique choisi.') + '</p>' +
          '<div class="nav-el"><button type="button" data-a="plus-tard">' + (opts.direct ? 'Annuler' : 'Plus tard') + '</button><button type="button" class="go" data-a="valider"' + (choix.length ? '' : ' disabled') + '>Valider</button></div>';
      }
      d.innerHTML = h; d.scrollTop = haut ? 0 : y;
    }
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.dataset.a;
      if (b.dataset.id) { var id = +b.dataset.id, i = choix.indexOf(id); if (i >= 0) choix.splice(i, 1); else if (choix.length < MAX) choix.push(id); dessiner(); return; }
      if (a === 'suivant') { page++; dessiner(true); }
      else if (a === 'retour') { page--; dessiner(true); }
      else if (a === 'couleurs') { plus = true; dessiner(); }
      else if (a === 'plus-tard') { fermer(); opts.plusTard?.(); }
      else if (a === 'valider' && choix.length) { fermer(); opts.valider(choix.slice()); }
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); fermer(); opts.plusTard?.(); });
    dessiner(true); document.body.appendChild(d); d.showModal();
  }
  window.NK_ELASTIQUES = { couleurs: COULEURS, couleur: couleur, ouvrir: ouvrir, MAX: MAX };
})();
