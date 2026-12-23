/* NEYKRA — Élastiques : explication en bulles puis classement par tuiles (aucune saisie libre). */
(function () {
  'use strict';
  // L'identifiant d'une couleur ne doit JAMAIS changer : il est écrit dans le carnet (7.2 = noir, cran 2).
  var COULEURS = [[1,'Jaune','#f7d21e'],[2,'Orange','#f5821f'],[3,'Rouge','#d92d20'],[4,'Vert','#2e9e4f'],[5,'Bleu','#1769e0'],[6,'Violet','#7b3fb5'],[7,'Noir','#111214'],
    [8,'Gris','#8b9096'],[9,'Rose','#ec5f9e'],[10,'Blanc','#f4f4f4'],[11,'Beige','#d8c3a0'],[12,'Bordeaux','#7d1f35'],[13,'Marron','#7a4a26'],[14,'Turquoise','#1fb8b0'],[15,'Bleu clair','#8ec9f5'],[16,'Bleu foncé','#14306e']];
  var PRINCIPALES = 8, MAX = 6;
  // Gamme Decathlon (Domyos), relevée le 24/12/2026 : couleur, kg annoncés, page produit. Du plus faible au plus fort.
  var D = 'https://www.decathlon.fr/p/';
  var DECA = [[15,5,D+'elastique-de-musculation-5-kg-bleu/359362/c406m8919795'],[4,10,D+'elastique-de-musculation-10-kg-vert/360366/c344c227m8928197'],
    [5,15,D+'elastique-de-musculation-15kg-bleu/360522/c108m8928212'],[1,20,D+'elastique-de-musculation-20kg-jaune/360481/c344c227m8928218'],
    [2,30,D+'elastique-de-musculation-30kg-orange/360523/c344c227m8928219'],[12,40,D+'elastique-de-musculation-40-kg-bordeaux/360433/c15m8928220'],
    [16,50,D+'elastique-de-musculation-50-kg-bleu-fonce/360553/c246c227m8928221'],[7,60,D+'bande-de-resistance-60kg-noir/360379/c381c227m8928222']];
  function deca(id) { return DECA.find(function (x) { return x[0] === +id; }) || null; }
  function recommandation() {
    return '<details class="reco"><summary>🛒 Pas encore d’élastiques ? Notre recommandation</summary><p>6 grands élastiques Decathlon, du plus faible au plus fort, à accrocher à un bloc-porte :</p><ol>' +
      DECA.slice(0, MAX).map(function (x) { return '<li><a href="' + x[2] + '" target="_blank" rel="noopener noreferrer">' + couleur(x[0])[1] + ' · ' + x[1] + ' kg</a></li>'; }).join('') +
      '</ol><p class="petit">Vérifie la couleur et les kilos sur la page avant d’acheter : la gamme peut changer.</p></details>';
  }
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
    '#nk-el .tuile[aria-pressed=true]{border:2px solid #ffb040;background:rgba(255,176,64,.18)}#nk-el .plus,#nk-el .deca{width:100%;margin-bottom:10px}#nk-el .deca[aria-pressed=true]{border:2px solid #ffb040;background:rgba(255,176,64,.18)}' +
    '#nk-el .tuile small{display:block;color:#9aa3ad;font-weight:600;font-size:12px}#nk-el .kg{display:flex;align-items:center;gap:6px;margin-bottom:8px;padding:8px 10px;border:1px solid #2a2f36;border-radius:12px;font-size:14px}' +
    '#nk-el .kg span{flex:1;font-weight:700}#nk-el .kg input{width:58px;min-height:40px;text-align:center;border-radius:8px;border:1px solid #2a2f36;background:#1b1e22;color:#fff;font-size:16px}#nk-el .kg input::placeholder{color:#6b737c}' +
    '#nk-el .reco{margin-top:14px;font-size:14px}#nk-el .reco summary{min-height:44px;font-weight:700;color:#ffc46b;cursor:pointer}#nk-el .reco a{color:#7db4ff;display:inline-block;padding:8px 0}#nk-el .petit{font-size:12px;color:#9aa3ad}';
  document.head.appendChild(st);

  function couleur(id) { return COULEURS.find(function (c) { return c[0] === +id; }) || null; }
  function ouvrir(opts) {
    if (document.getElementById('nk-el')) return;
    var choix = (opts.liste || []).filter(couleur).slice(0, MAX), page = opts.direct ? PAGES.length : 0, plus = choix.some(function (id) { return id > PRINCIPALES; });
    // Résistance facultative, en chiffres seulement : { id : [min, max] }.
    var kg = {};
    choix.forEach(function (id, i) { var m = String((opts.kg || [])[i] || '').match(/^(\d{1,3})(?:-(\d{1,3}))?$/); if (m) kg[id] = [m[1], m[2] || '']; });
    var marque = choix.length > 0 && choix.every(function (id) { var x = deca(id), v = kg[id]; return x && v && +v[0] === x[1] && !v[1]; });
    function trier() { if (marque) choix.sort(function (a, b) { return deca(a)[1] - deca(b)[1]; }); }
    function resistance(id) { var v = kg[id] || ['', '']; return v[0] && v[1] ? v[0] + '-' + v[1] : v[0] || v[1] || ''; }
    var d = document.createElement('dialog'); d.id = 'nk-el'; d.setAttribute('aria-labelledby', 'nk-el-titre');
    function fermer() { d.close(); d.remove(); }
    function dessiner(haut) {
      var y = d.scrollTop, h;
      if (page < PAGES.length) {
        h = '<div class="pts" aria-hidden="true">' + PAGES.map(function (_, i) { return i === page ? '●' : '○'; }).join('') + '</div><h2 id="nk-el-titre">' + PAGES[page][0] + '</h2><p>' + PAGES[page][1] + '</p>' +
          '<div class="nav-el"><button type="button" data-a="' + (page ? 'retour' : 'plus-tard') + '">' + (page ? 'Retour' : 'Plus tard') + '</button><button type="button" class="go" data-a="suivant">Suivant</button></div>';
      } else {
        h = '<h2 id="nk-el-titre">Classe tes élastiques</h2><button type="button" class="deca" data-a="deca" aria-pressed="' + marque + '">' + (marque ? '✓ ' : '') + 'Mes élastiques viennent de Decathlon</button><p>' +
          (marque ? 'Touche ceux que tu as (1 à ' + MAX + ') : ils se classent tout seuls.' : 'Touche leurs couleurs <b>dans l’ordre, du plus facile au plus dur</b> (1 à ' + MAX + '). Touche à nouveau pour retirer. En cas de doute, tire-les à la même longueur.') + '</p><div class="grille">' +
          (marque ? DECA.map(function (x) { return couleur(x[0]); }) : COULEURS.slice(0, plus ? COULEURS.length : PRINCIPALES)).map(function (c) {
            var r = choix.indexOf(c[0]) + 1;
            return '<button type="button" class="tuile" data-id="' + c[0] + '" aria-pressed="' + !!r + '"><i style="background:' + c[2] + '"></i><span>' + c[1] + (marque ? '<small>(Decathlon ' + deca(c[0])[1] + ' kg)</small>' : '') + '</span>' + (r ? '<b>' + r + '</b>' : '') + '</button>';
          }).join('') + '</div>' + (plus || marque ? '' : '<button type="button" class="plus" data-a="couleurs">+ Autre couleur</button>') +
          (marque || !choix.length ? '' : '<p>Résistance indiquée par le fabricant, en kg (facultatif) :</p>' + choix.map(function (id) {
            var v = kg[id] || ['', ''], n = couleur(id)[1];
            return '<div class="kg"><span>' + n + '</span><input inputmode="numeric" maxlength="3" data-kg="' + id + '" data-b="0" placeholder="14" aria-label="' + n + ', kilos minimum" value="' + v[0] + '"> à <input inputmode="numeric" maxlength="3" data-kg="' + id + '" data-b="1" placeholder="28" aria-label="' + n + ', kilos maximum" value="' + v[1] + '"> kg</div>';
          }).join('')) +
          '<p aria-live="polite">' + (choix.length ? 'Ton ordre : ' + choix.map(function (id) { return couleur(id)[1]; }).join(' → ') : 'Aucun élastique choisi.') + '</p>' +
          '<div class="nav-el"><button type="button" data-a="plus-tard">' + (opts.direct ? 'Annuler' : 'Plus tard') + '</button><button type="button" class="go" data-a="valider"' + (choix.length ? '' : ' disabled') + '>Valider</button></div>' + recommandation();
      }
      d.innerHTML = h; d.scrollTop = haut ? 0 : y;
    }
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var a = b.dataset.a;
      if (b.dataset.id) { var id = +b.dataset.id, i = choix.indexOf(id); if (i >= 0) { choix.splice(i, 1); delete kg[id]; } else if (choix.length < MAX) { choix.push(id); if (marque) kg[id] = [String(deca(id)[1]), '']; } trier(); dessiner(); return; }
      if (a === 'suivant') { page++; dessiner(true); }
      else if (a === 'retour') { page--; dessiner(true); }
      else if (a === 'couleurs') { plus = true; dessiner(); }
      else if (a === 'deca') {
        marque = !marque;
        if (marque) { choix = choix.filter(deca); kg = {}; choix.forEach(function (id) { kg[id] = [String(deca(id)[1]), '']; }); trier(); }
        else { plus = plus || choix.some(function (id) { return id > PRINCIPALES; }); }
        dessiner();
      }
      else if (a === 'plus-tard') { fermer(); opts.plusTard?.(); }
      else if (a === 'valider' && choix.length) { fermer(); opts.valider(choix.slice(), choix.map(resistance)); }
    });
    d.addEventListener('input', function (e) {
      var c = e.target; if (!c.dataset.kg) return;
      c.value = c.value.replace(/\D/g, '').slice(0, 3);
      (kg[c.dataset.kg] || (kg[c.dataset.kg] = ['', '']))[+c.dataset.b] = c.value;
    });
    d.addEventListener('cancel', function (e) { e.preventDefault(); fermer(); opts.plusTard?.(); });
    dessiner(true); document.body.appendChild(d); d.showModal();
  }
  window.NK_ELASTIQUES = { decathlon: DECA, couleurs: COULEURS, couleur: couleur, ouvrir: ouvrir, MAX: MAX };
})();
