/* NEYKRA — schémas minimalistes des fiches Connaissances. Dessins originaux, valeurs d'exemple : aucune marque. */
(function () {
  'use strict';
  var C = 'var(--dc,#5aa2ff)', B = '#f4f7fc', G = '#aab6c8', L = 'rgba(255,255,255,.22)', F = 'rgba(255,255,255,.07)';
  function t(x, y, s, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.s || 13) + '" fill="' + (o.c || B) + '" text-anchor="' + (o.a || 'middle') + '" font-weight="' + (o.w || 500) + '">' + s + '</text>'; }
  function r(x, y, w, h, o) { o = o || {}; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.r == null ? 9 : o.r) + '" fill="' + (o.f || F) + '" stroke="' + (o.c || L) + '" stroke-width="' + (o.e || 1.5) + '"/>'; }
  function l(x1, y1, x2, y2, c, e) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + (c || G) + '" stroke-width="' + (e || 2) + '" stroke-linecap="round"/>'; }
  function fleche(x1, y1, x2, y2, c) {
    var a = Math.atan2(y2 - y1, x2 - x1), p = function (d) { return (x2 - 8 * Math.cos(a + d)).toFixed(1) + ',' + (y2 - 8 * Math.sin(a + d)).toFixed(1); };
    return l(x1, y1, x2, y2, c || C, 2.2) + '<polyline points="' + p(.5) + ' ' + x2 + ',' + y2 + ' ' + p(-.5) + '" fill="none" stroke="' + (c || C) + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function rond(x, y, n) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="' + C + '"/>' + t(x, y + 4.5, n, { c: '#0b0c0d', w: 800 }); }
  function svg(h, corps, label) { return '<svg class="dc-schema" viewBox="0 0 320 ' + h + '" role="img" aria-label="' + label + '">' + corps + '</svg>'; }
  /* Suite d'étapes numérotées, de haut en bas. */
  function etapes(l1, label) {
    return svg(l1.length * 44, l1.map(function (x, i) { var y = i * 44; return r(30, y + 4, 282, 34) + rond(15, y + 21, i + 1) + t(171, y + 26, x); }).join(''), label);
  }
  /* Emballage fictif vu de dos. */
  function paquet(lignes) {
    return r(8, 8, 190, 214, { r: 14, c: G }) + l(8, 30, 198, 30, L, 1.5) + lignes;
  }
  var V = {
    K022: function () {
      return svg(232, paquet(t(18, 50, 'Ingrédients :', { a: 'start', w: 800 }) + r(16, 58, 102, 20, { f: 'rgba(255,255,255,.16)', c: C, r: 5 }) + t(22, 72, 'flocons d’avoine,', { a: 'start', s: 11 }) +
        t(18, 92, 'sucre, huile, sel.', { a: 'start', s: 11 }) + l(16, 104, 190, 104, L) + t(108, 122, 'portion', { s: 11, c: G }) + t(163, 122, 'pour 100 g', { s: 10, w: 800 }) +
        r(134, 110, 58, 96, { f: 'none', c: C, r: 6 }) + [['Énergie', '380', '114'], ['Protéines', '11', '3,3'], ['Glucides', '62', '19'], ['Lipides', '8', '2,4']].map(function (v, i) {
          var y = 142 + i * 19; return t(18, y, v[0], { a: 'start', s: 11 }) + t(163, y, v[1], { s: 12, w: 700 }) + t(108, y, v[2], { s: 11, c: G });
        }).join('')) + fleche(232, 68, 122, 68) + rond(245, 68, '1') + t(258, 93, 'Le premier =', { s: 12 }) + t(258, 108, 'le plus présent', { s: 12 }) +
        fleche(232, 158, 194, 158) + rond(245, 158, '2') + t(258, 183, 'Compare sur', { s: 12 }) + t(258, 198, '100 g', { s: 12, w: 800 }), 'Emballage : lire les ingrédients puis la colonne pour 100 g');
    },
    K164: function () {
      return svg(128, r(6, 14, 118, 92) + t(65, 38, 'Étiquette', { c: G, s: 12 }) + t(65, 60, '100 g', { s: 18, w: 800 }) + t(65, 80, '240 kcal') + t(65, 97, '10 g protéines', { s: 12 }) +
        fleche(132, 60, 188, 60) + t(160, 50, '× 0,75', { c: C, w: 800 }) + r(196, 14, 118, 92, { c: C }) + t(255, 38, 'Ta portion', { c: G, s: 12 }) + t(255, 60, '75 g', { s: 18, w: 800 }) + t(255, 80, '180 kcal') + t(255, 97, '7,5 g protéines', { s: 12 }), 'Convertir 100 g en 75 g');
    },
    K185: function () {
      return svg(150, '<path d="M48 8h24v18c14 10 18 20 18 34v72q0 10-10 10H40q-10 0-10-10V60c0-14 4-24 18-34z" fill="' + F + '" stroke="' + G + '" stroke-width="1.5"/>' + r(36, 66, 48, 40, { r: 4 }) + t(60, 84, '42 kcal', { s: 11, w: 800 }) + t(60, 99, '/100 ml', { s: 10 }) + t(60, 130, '330 ml', { s: 12 }) +
        fleche(102, 80, 156, 80) + t(129, 70, '× 3,3', { c: C, w: 800 }) + r(166, 44, 146, 72, { c: C }) + t(239, 72, 'La bouteille', { c: G, s: 12 }) + t(239, 100, '≈ 139 kcal', { s: 20, w: 800 }), 'Calories d’une bouteille entière');
    },
    K163: function () {
      return svg(150, [['Protéines', '20 g × 4', '80', 58], ['Glucides', '30 g × 4', '120', 86], ['Lipides', '10 g × 9', '90', 65]].map(function (v, i) {
        var x = 20 + i * 100; return r(x, 110 - v[3], 80, v[3], { f: C, c: C, r: 7 }) + t(x + 40, 104 - v[3], v[2] + ' kcal', { w: 800 }) + t(x + 40, 128, v[0]) + t(x + 40, 145, v[1], { s: 12, c: G });
      }).join(''), 'Protéines 4, glucides 4, lipides 9 kilocalories par gramme');
    },
    K174: function () {
      return svg(180, '<circle cx="160" cy="90" r="82" fill="' + F + '" stroke="' + G + '" stroke-width="1.5"/>' + l(160, 90, 160, 8, G) + l(160, 90, 231, 131, G) + l(160, 90, 89, 131, G) +
        t(200, 70, 'Protéines', { w: 800 }) + t(160, 148, 'Féculent', { w: 800 }) + t(120, 70, 'Légumes', { w: 800 }) + t(42, 20, 'Exemple', { c: G, s: 11 }), 'Assiette : protéines, féculent, légumes');
    },
    K006: function () { return reserve(); }, K135: function () { return reserve(); },
    K131: function () {
      return svg(150, [8, 9, 10, 12].map(function (n, i) { var h = n * 7, x = 12 + i * 58; return r(x, 116 - h, 42, h, { r: 6, c: C }) + t(x + 21, 110 - h, n + ' rép.', { s: 12 }) + t(x + 21, 134, '20 kg', { s: 12, c: G }); }).join('') +
        fleche(240, 70, 260, 70) + r(264, 60, 48, 56, { f: C, c: C, r: 6 }) + t(288, 52, '8 rép.', { s: 12 }) + t(288, 134, '22 kg', { s: 12, w: 800 }) + t(160, 148, 'Exemple', { s: 11, c: G }), 'Gagner des répétitions puis augmenter la charge');
    },
    K133: function () {
      return svg(150, l(160, 18, 160, 130, L) + fleche(70, 112, 70, 34) + t(70, 136, 'Concentrique', { w: 800 }) + t(70, 20, 'tu montes', { c: G, s: 12 }) + fleche(250, 34, 250, 112) + t(250, 136, 'Excentrique', { w: 800 }) + t(250, 20, 'tu freines', { c: G, s: 12 }), 'Montée concentrique, descente excentrique');
    },
    K142: function () {
      return svg(96, ['D', 'L', 'M', 'M', 'J', 'V', 'S'].map(function (j, i) { var n = [0, 4, 0, 0, 4, 0, 0][i], x = 6 + i * 45; return r(x, 8, 38, 54, { c: n ? C : L }) + t(x + 19, 40, n || '–', { s: 17, w: 800 }) + t(x + 19, 78, j, { c: G, s: 12 }); }).join('') + t(160, 94, 'Exemple : 4 + 4 = 8 séries dans la semaine', { s: 12 }), 'Compter les séries d’un muscle sur la semaine');
    },
    K146: function () {
      function poulie(x, mobile) { return '<circle cx="' + x + '" cy="26" r="13" fill="none" stroke="' + G + '" stroke-width="2"/>' + l(x - 13, 26, x - 13, mobile ? 70 : 92) + l(x + 13, 26, x + 13, 92) + (mobile ? '<circle cx="' + (x - 24) + '" cy="72" r="11" fill="none" stroke="' + C + '" stroke-width="2"/>' + l(x - 35, 72, x - 35, 30) : '') + r(x + (mobile ? -40 : -29), mobile ? 90 : 92, 32, 24, { c: C, r: 4 }); }
      return svg(158, poulie(80, false) + poulie(245, true) + t(80, 140, '1:1', { s: 17, w: 800 }) + t(80, 156, '20 kg pile = 20 kg', { s: 12 }) + t(235, 140, '2:1', { s: 17, w: 800 }) + t(235, 156, '20 kg pile ≈ 10 kg', { s: 12 }) + t(160, 70, 'hors', { s: 11, c: G }) + t(160, 83, 'frottements', { s: 11, c: G }), 'Poulie 1:1 et 2:1');
    },
    K147: function () {
      return svg(170, r(22, 10, 16, 150, { r: 4 }) + '<circle cx="42" cy="28" r="9" fill="' + C + '"/><circle cx="42" cy="142" r="9" fill="' + C + '"/>' + '<circle cx="240" cy="86" r="9" fill="none" stroke="' + B + '" stroke-width="2.5"/>' + fleche(232, 80, 120, 46) + fleche(232, 92, 120, 130) +
        t(168, 24, 'Poulie haute : tire vers le haut', { s: 12 }) + t(168, 160, 'Poulie basse : tire vers le bas', { s: 12 }) + t(284, 90, 'poignée', { s: 12, c: G }), 'La hauteur de la poulie change la direction');
    },
    K015: function () { return etapes(['Heure de lever fixe', 'Même repère le week-end', 'Envie de dormir mieux calée'], 'Fixer son heure de lever'); },
    K030: function () {
      return svg(96, l(20, 46, 300, 46, G) + '<circle cx="50" cy="46" r="8" fill="' + C + '"/>' + t(50, 28, '☕', { s: 20 }) + t(50, 72, '17 h') + t(50, 90, 'dernier café', { s: 11, c: G }) + '<circle cx="270" cy="46" r="8" fill="' + C + '"/>' + t(270, 28, '🛏️', { s: 20 }) + t(270, 72, '23 h') + t(270, 90, 'coucher', { s: 11, c: G }) + t(160, 34, 'au moins 6 h', { c: C, w: 800 }), 'Au moins six heures entre le dernier café et le coucher');
    },
    K033: function () {
      return svg(180, '<path d="M118 8c6 30 24 50 24 78s-14 46-18 86M202 8c-6 30-24 50-24 78s14 46 18 86" fill="none" stroke="' + G + '" stroke-width="2"/>' + '<ellipse cx="160" cy="88" rx="30" ry="7" fill="none" stroke="' + C + '" stroke-width="3"/>' + l(124, 52, 196, 52, L) + l(122, 124, 198, 124, L) +
        t(62, 56, 'dernière côte', { s: 12 }) + t(62, 128, 'haut de hanche', { s: 12 }) + fleche(250, 88, 196, 88) + t(281, 85, 'ruban à', { s: 12 }) + t(281, 100, 'mi-distance', { s: 12 }), 'Tour de taille à mi-distance entre côte et hanche');
    },
    K048: function () { return etapes(['Au réveil, après les toilettes', 'Avant de boire et manger', 'Même tenue', 'Même balance, même endroit'], 'Conditions de pesée'); },
    K165: function () {
      return svg(140, r(40, 20, 96, 86, { c: G }) + t(88, 68, 'Dépense', { w: 800 }) + r(184, 46, 96, 60, { f: C, c: C }) + t(232, 82, 'Apports', { w: 800, c: '#0b0c0d' }) + r(184, 20, 96, 22, { f: 'none', c: C }) + t(232, 36, 'réserves', { s: 11 }) + l(20, 108, 300, 108, G) + t(160, 130, 'Apports < dépense, sur la durée', { s: 12 }), 'Déficit : apports inférieurs à la dépense');
    },
    K169: function () {
      var p = [70.6, 70.2, 70.9, 70.1, 70.4, 69.9, 70.0], pts = p.map(function (v, i) { return [28 + i * 44, 100 - (v - 69.8) * 62]; }), m = 100 - (70.3 - 69.8) * 62;
      return svg(140, '<polyline points="' + pts.map(function (a) { return a.join(','); }).join(' ') + '" fill="none" stroke="' + G + '" stroke-width="1.5"/>' + pts.map(function (a) { return '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="4.5" fill="' + B + '"/>'; }).join('') + l(14, m, 306, m, C, 2.5) + t(160, 122, 'Trait coloré = moyenne : 70,3 kg', { s: 12 }) + t(160, 137, 'Exemple de 7 pesées', { s: 11, c: G }), 'Moyenne de sept pesées');
    }
  };
  function reserve() {
    return svg(112, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<circle cx="' + (18 + i * 24) + '" cy="40" r="10" fill="' + C + '"/>'; }).join('') + [10, 11].map(function (i) { return '<circle cx="' + (22 + i * 24) + '" cy="40" r="10" fill="none" stroke="' + C + '" stroke-width="2" stroke-dasharray="4 3"/>'; }).join('') +
      t(126, 20, '10 répétitions faites') + t(314, 20, '2 en réserve', { c: C, w: 800, a: 'end' }) + l(266, 60, 308, 60, C) + t(160, 92, 'RIR 2 : tu aurais pu en faire 2 de plus', { s: 12 }) + t(160, 108, 'avec la même technique', { s: 11, c: G }), 'Dix répétitions faites, deux en réserve');
  }
  /* Gabarits : 'e' étapes, 't' colonnes (deux ou trois cartes), 'b' barres comparées. Les textes viennent de la fiche. */
  function colonnes(c, note) {
    var n = c.length, w = (312 - (n - 1) * 8) / n, h = 34 + Math.max.apply(null, c.map(function (x) { return x.length - 2; })) * 17 + 36;
    return svg(h + (note ? 22 : 2), c.map(function (x, i) {
      var X = 4 + i * (w + 8), m = X + w / 2;
      return r(X, 4, w, h - 6, { c: i === n - 1 && n === 2 ? C : L }) + t(m, 30, x[0], { s: 20 }) + t(m, 52, x[1], { w: 800, s: 12.5 }) +
        x.slice(2).map(function (v, k) { return t(m, 71 + k * 17, v, { s: n > 2 ? 10.5 : 11.5, c: G }); }).join('');
    }).join('') + (note ? t(160, h + 14, note, { s: 12, c: C, w: 800 }) : ''), c.map(function (x) { return x.slice(1).join(' '); }).join(' ; '));
  }
  function barres(l1, note) {
    var max = Math.max.apply(null, l1.map(function (x) { return x[1]; }));
    return svg(l1.length * 46 + (note ? 20 : 0), l1.map(function (x, i) {
      var y = i * 46; return t(8, y + 16, x[0], { a: 'start', s: 12.5 }) + r(8, y + 23, Math.max(10, 304 * x[1] / max), 16, { f: C, c: C, r: 5 }) + t(312, y + 16, x[2], { a: 'end', w: 800, s: 12 });
    }).join('') + (note ? t(160, l1.length * 46 + 14, note, { s: 11, c: G }) : ''), l1.map(function (x) { return x[0] + ' ' + x[2]; }).join(', '));
  }
  var S = {};
  function ajouter(o) { Object.keys(o).forEach(function (k) { S[k] = o[k]; }); }
  window.NK_VISUELS = function (id) {
    if (Object.prototype.hasOwnProperty.call(V, id)) return V[id]();
    var x = Object.prototype.hasOwnProperty.call(S, id) && S[id];
    if (!x) return '';
    return x[0] === 'e' ? etapes(x[1], x[1].join(', ')) : x[0] === 't' ? colonnes(x[1], x[2]) : barres(x[1], x[2]);
  };
  window.NK_VISUELS.liste = function () { return Object.keys(V).concat(Object.keys(S)); };
  /* Nutrition */
  ajouter({
    K009: ['e', ['Repas plus copieux', 'Repas suivant : ton plan normal', 'Juge sur la moyenne de la semaine']],
    K012: ['t', [['🧂', 'Plus de sel', 'ton corps retient', 'plus d’eau'], ['⚖️', 'Balance en hausse', 'de l’eau,', 'pas de la graisse']], 'Quelques jours moins salés : ça redescend'],
    K027: ['t', [['🥦', 'Légumes', 'et fruits'], ['🫘', 'Légumineuses', 'lentilles, pois'], ['🌾', 'Complets', 'et oléagineux']], 'Volume, satiété, transit'],
    K035: ['t', [['🌅', 'Matin', 'une source'], ['☀️', 'Midi', 'une source'], ['🌙', 'Soir', 'une source']], 'Protéines à chaque repas principal'],
    K046: ['e', ['Pose tes couverts entre les bouchées', 'Les cinq premières minutes', 'Sans écran quand c’est possible']],
    K050: ['t', [['🌾', 'À privilégier', 'complets, fruits,', 'légumineuses'], ['🍬', 'À limiter', 'très sucrés,', 'très transformés']], 'Le total d’énergie compte d’abord'],
    K054: ['t', [['🍎', 'Fruit entier', 'fibres + eau,', 'tu mâches'], ['🧃', 'Sucres « libres »', 'ajoutés, miel,', 'sirops, jus']], 'Seule la 2e colonne est à limiter'],
    K071: ['e', ['Corps plus léger', 'Dépense un peu plus faible', 'Écart avec les apports réduit', 'La perte ralentit']],
    K084: ['e', ['Un moment fixe dans la semaine', 'Prévois tes repas principaux', 'Cuisine une base en plusieurs portions']],
    K086: ['b', [['Population générale (ANSES)', 0.83, '0,83'], ['Musculation : bas de fourchette', 1.4, '1,4'], ['Musculation : haut de fourchette', 2.0, '2,0']], 'grammes de protéines par kg et par jour'],
    K088: ['t', [['🍳', 'Tu en prends', 'ajoute une source', 'de protéines'], ['⏭️', 'Tu n’en prends pas', 'n’arrive pas affamé', 'au repas suivant']], 'Les deux sont possibles'],
    K161: ['t', [['🔥', 'kcal', 'l’énergie', 'du repas'], ['🔍', 'Contenu', 'protéines, glucides,', 'lipides, fibres']], '500 « calories » = 500 kcal'],
    K162: ['t', [['🍚', 'Glucides', 'énergie,', 'entraînement'], ['🫒', 'Lipides', 'énergie, gras', 'essentiels'], ['🍗', 'Protéines', 'entretien,', 'réparation']]],
    K166: ['b', [['Moyenne semaine 1', 80, '80,0 kg'], ['Moyenne semaine 2', 79.6, '79,6 kg']], '− 0,4 kg = − 0,5 % (exemple)'],
    K167: ['t', [['🌾', 'Tu pèses cru', 'choisis', '« riz cru »'], ['🍚', 'Tu pèses cuit', 'choisis', '« riz cuit »']], 'La balance et le suivi doivent correspondre'],
    K168: ['e', ['300 g crus donnent 900 g cuits', 'Tu te sers 225 g cuits : un quart', 'Soit 75 g de riz cru']],
    K170: ['t', [['🚶', 'Marcher', 'trajets'], ['🪜', 'Escaliers', 'au quotidien'], ['🧹', 'Ménage', 'et rangement']], 'NEAT : bouger hors du sport'],
    K171: ['e', ['La ghréline monte : la faim arrive', 'Tu manges', 'Elle redescend']],
    K172: ['e', ['Repas', 'Le glucose arrive dans le sang', 'L’insuline l’aide à entrer', 'Utilisé ou stocké']],
    K173: ['t', [['⏱️', 'Faim ?', 'depuis quand', 'as-tu mangé ?'], ['💭', 'Envie ?', 'odeur, habitude,', 'stress']], 'Les deux peuvent coexister'],
    K175: ['e', ['Regarde la carte à l’avance', 'Choisis ce qui te fait plaisir', 'Portions selon ton appétit', 'Repas suivant : tes habitudes']],
    K179: ['e', ['Repère la source de protéines', 'Garde sa portion', 'Ajuste le reste selon ton plan']],
    K181: ['e', ['Moyennes de plusieurs semaines', 'Portions et activité inchangées ?', 'Ajustement avec ton coach', 'Observe plusieurs semaines']],
    K182: ['t', [['🥛', 'Laitiers', 'leucine'], ['🥚', 'Œufs', 'leucine'], ['🫘', 'Soja', 'leucine']], 'Signal pour construire les protéines'],
    K183: ['t', [['🍗', 'Protéines', 'coût de digestion', 'plus élevé'], ['🍚', 'Glucides, lipides', 'coût plus', 'faible']], 'À calories égales, en moyenne'],
    K184: ['t', [['🥤', 'Soda sucré', 'apporte', 'de l’énergie'], ['🥤', 'Version zéro', 'peut la', 'réduire']], 'L’eau reste une option simple'],
    K188: ['t', [['🌰', 'ALA', 'lin, noix,', 'colza'], ['🐟', 'EPA et DHA', 'sardine,', 'maquereau']], 'ALA → EPA / DHA : conversion limitée'],
    K189: ['t', [['🌰', 'ALA', 'noix, colza'], ['🐟', 'EPA et DHA', 'sardine, maquereau']], 'Lis le nom exact de l’acide gras'],
    K212: ['e', ['Vérifie la conservation hors boîte', 'Garde l’étiquette accessible', 'Un doute ? Note-le dans ton suivi']],
    K214: ['e', ['Objectif calorique : activité incluse ?', 'Si oui, ne rajoute pas la montre', 'Suis poids et activité']],
    K234: ['e', ['Riz : 300 g + 450 g = 750 g', 'Déjà au placard : 200 g', 'À acheter : 550 g']],
    K235: ['e', ['Compare le prix au kilo ou au litre', 'Conserve : regarde le poids égoutté', 'Prends ce que tu vas utiliser']],
    K236: ['t', [['🫘', 'Pois chiches', 'en conserve'], ['🌾', 'Semoule', 'au placard'], ['🥕', 'Légumes', 'surgelés']], 'Repas de secours (exemple)'],
    K237: ['e', ['Quelle place avait l’ingrédient ?', 'Choisis une source du même rôle', 'Retrouve la portion équivalente']],
    K238: ['t', [['🥗', 'Déjeuner', 'lentilles +', 'légumes rôtis'], ['🥣', 'Lendemain soir', 'lentilles', 'en salade']], 'Une base, deux repas'],
    K252: ['e', ['Lis l’unité : produit ou protéines ?', 'Compare sur la même base', 'Regarde les acides aminés essentiels']],
    K253: ['e', ['Repas avant la séance : il compte', 'Séance', 'Protéines au prochain repas']],
    K254: ['e', ['Quel besoin précis ?', 'Quelles données le soutiennent ?', 'Fait-il doublon ?']],
    K266: ['t', [['📦', 'Paquet', '400 g'], ['🥣', '4 portions', '4 × 100 g']], 'Autre produit : vérifie à nouveau'],
    K267: ['t', [['🧈', 'Saturés', 'une famille'], ['🫒', 'Mono-insaturés', 'huile d’olive'], ['🌰', 'Poly-insaturés', 'oméga-3 et 6']]],
    K268: ['e', ['Relis une journée type', 'Repère le repas pauvre en protéines', 'Rends-le plus facile à préparer', 'Discute de la quantité avec ton coach']],
    K275: ['t', [['🌶️', 'Jour 1', 'paprika,', 'cumin'], ['🍋', 'Jour 2', 'citron,', 'persil']], 'Même base, goût différent'],
    K276: ['t', [['🥗', 'Râpée', 'en salade'], ['🔥', 'Rôtie', 'au four'], ['🍲', 'Soupe', 'ajoutée']]],
    K277: ['e', ['Compare énergie et lipides pour 100 g', 'Pense à la quantité utilisée', 'Cuisson : lis l’usage indiqué']],
    K278: ['e', ['Pain burger', 'Steak bien cuit ou galette végétale', 'Crudités', 'Sauce yaourt et moutarde']],
    K282: ['e', ['Ne retire pas encore le gluten', 'Prise de sang', 'Décision avec ton médecin']],
    K284: ['t', [['🥛', 'Un grand verre', 'environ 12 g', 'de lactose'], ['🥣', 'Yaourts', 'souvent mieux', 'tolérés']], 'Surtout pris au cours d’un repas'],
    K288: ['t', [['⚪', 'Oxyde', 'concentré,', 'peu absorbé'], ['🔵', 'Citrate…', 'en général mieux', 'absorbé']], 'Regarde la forme sur la boîte'],
    K289: ['e', ['Repas', 'Marche d’environ 20 minutes', 'Les muscles utilisent du sucre']],
    K290: ['e', ['Toujours le même repas', 'Puis dix minutes de marche', 'Pluie : escaliers, rangement']],
    K292: ['e', ['Fibres non digérées', 'Les bactéries s’en nourrissent', 'Repère : 30 g par jour', 'Augmente progressivement']],
    K293: ['t', [['🦠', 'Souche', 'laquelle ?'], ['💊', 'Dose', 'combien ?'], ['🎯', 'Situation', 'pour quoi ?']], 'Un résultat ne vaut pas pour les autres'],
    K294: ['b', [['Repas peu transformés', 1, 'référence'], ['Repas très transformés', 1.2, '≈ + 500 kcal / jour']], 'Essai sur 20 personnes, à volonté'],
    K295: ['t', [['🍞', 'Pain, pâtes', 'biscuits'], ['🥔', 'Pommes', 'de terre'], ['🫘', 'Légumineuses', 'à alterner']], 'Varie tes féculents'],
    K296: ['e', ['Choisis un circuit contrôlé', 'Ne remplace pas un repas', 'Pas une source fiable de B12', 'Allergie, phénylcétonurie : évite']],
    K300: ['e', ['Liste tes produits avec vitamine D', 'Additionne les quantités', 'Cumul ou traitement : médecin, pharmacien']],
    K302: ['t', [['🥩', 'Produits animaux', 'réguliers : souvent', 'suffisant'], ['⚠️', 'À surveiller', 'végétalien, âge,', 'digestif, traitement']]]
  });
  /* Entraînement */
  ajouter({
    K010: ['t', [['😮‍💨', 'Courbatures', 'mouvement nouveau,', 'descentes'], ['📈', 'Vrais repères', 'charges, reps,', 'technique']], 'La douleur ne note pas la séance'],
    K019: ['e', ['Quelques minutes légères', 'Le mouvement prévu, à vide ou léger', 'Paliers', 'Séries de travail']],
    K024: ['b', [['Un peu de volume', 45, 'utile'], ['Davantage', 75, 'mieux'], ['Beaucoup plus', 85, 'gain de moins en moins net']], 'Schéma de principe, sans échelle'],
    K032: ['t', [['😴', 'Sommeil', 'nuits'], ['🍽️', 'Alimentation', 'assez ?'], ['🗓️', 'Stress', 'et régularité']], 'À regarder avant de changer de programme'],
    K038: ['b', [['Ta moyenne actuelle (exemple)', 6000, '6 000 pas'], ['Objectif suivant', 7000, '+ 1 000 pas']], 'Tiens ce niveau quelques semaines'],
    K040: ['t', [['↕️', 'Grande', 'amplitude :', 'bon repère'], ['↔️', 'Partielle', 'parfois utile,', 'selon le cas']], 'Grande amplitude par défaut'],
    K044: ['t', [['1️⃣', '1 × / semaine', '8 séries', 'en une fois'], ['2️⃣', '2 × / semaine', '4 + 4', 'séries']], 'À volume égal : résultats proches'],
    K076: ['t', [['🏋️', 'Musculation', 'force, muscle'], ['🚴', 'Cardio', 'endurance']], 'Les deux peuvent cohabiter'],
    K082: ['e', ['Charge', 'Répétitions de chaque série', 'Un mot sur la difficulté', 'Relis avant la séance suivante']],
    K085: ['t', [['⬇️', 'Descente', 'contrôlée,', 'sans rebond'], ['⬆️', 'Montée', 'avec', 'intention']], 'Inutile de compter les secondes'],
    K090: ['e', ['D’abord : le système nerveux', 'Tu coordonnes mieux', 'Ensuite : le muscle prend sa part', 'Progrès plus lents, c’est normal']],
    K092: ['b', [['Semaines habituelles', 100, 'normal'], ['Semaine allégée', 60, 'moins']], 'Volume ou intensité réduits, quelques jours'],
    K093: ['t', [['📌', 'Exercices de base', 'identiques,', 'suivis'], ['🔀', 'Variété', 'sur les', 'compléments']], 'Pour voir tes progrès'],
    K132: ['e', ['Solliciter assez le muscle', 'Récupérer', 'Répéter sur des semaines', 'Le muscle grossit']],
    K134: ['e', ['La répétition passe proprement : continue', 'Il faudrait tricher : arrête', 'Suis la marge de ton programme']],
    K136: ['t', [['🏋️', 'Charge', '% de ton', 'maximum (1RM)'], ['🔥', 'Effort', 'marge restante', '(RIR)']], 'Note les deux'],
    K137: ['e', ['Mouvement avec charge facile', 'Cale pieds et amplitude', 'Paliers : plus lourd, moins de reps', 'Séries de travail']],
    K138: ['e', ['Série légère : siège, prise, trajet', 'Un ou plusieurs paliers', 'Séries de travail']],
    K139: ['t', [['⚖️', 'Charge', 'en kg'], ['🔁', 'Reps', 'réalisées'], ['🎯', 'RIR', 'estimé']], '+ le réglage de la machine'],
    K140: ['e', ['Téléphone stable, de profil', 'Corps et charge dans le cadre', 'Compare première et dernière rép.', 'Un seul point à travailler']],
    K141: ['t', [['1️⃣', 'Répétition', 'un mouvement', 'complet'], ['🔁', 'Série', 'plusieurs', 'répétitions'], ['⏸️', 'Repos', 'pause entre', 'deux séries']], '« 3 × 8–12 » = 3 séries de 8 à 12'],
    K143: ['t', [['📅', 'Séance A', '3 séries'], ['📅', 'Séance B', '3 séries']], '6 séries réparties dans la semaine'],
    K145: ['t', [['🔁', '3 × 8–12', 'séries ×', 'répétitions'], ['🎯', 'RIR 2', '2 reps', 'en réserve'], ['⏱️', '2 min', 'de repos']], 'Lire une ligne de programme'],
    K177: ['e', ['Quelques exercices repères', 'Charge, répétitions, RIR', 'Même technique, mêmes réglages', 'En baisse ? Vois avec ton coach']],
    K213: ['t', [['⌚', 'Montre', '6 000 pas'], ['📱', 'Téléphone', '5 000 pas']], 'Une seule source : n’additionne pas'],
    K216: ['e', ['WhatsApp : « Coaching présentiel »', 'Dis ce que tu veux travailler', 'On voit si une séance te convient']],
    K220: ['e', ['Séries d’approche : observe', 'Charge plus lourde que d’habitude ?', 'Baisse-la pour garder ton RIR', 'Note la nuit courte']],
    K221: ['t', [['🔋', 'Avant', 'ton énergie'], ['🏋️', 'Après', 'série repère :', '= , + ou −']], 'Regarde la tendance'],
    K222: ['e', ['Pars de ton dernier logbook', 'Monte par paliers', 'Choisis selon technique et marge', 'Reconstruis ton repère']],
    K226: ['e', ['Changement : note-le avec la date', 'Nouveau point de départ', 'Compare quelques séances']],
    K229: ['t', [['🗣️', 'Parler', 'possible :', 'modéré'], ['🎤', 'Chanter', 'plus', 'difficile'], ['😮‍💨', 'Quelques mots', 'ralentis']], 'Le test de la parole'],
    K230: ['e', ['Une activité, un créneau simple', 'Une durée qui tient', 'Puis durée OU allure, pas les deux']],
    K231: ['t', [['✅', 'Muscu', 'd’abord'], ['↔️', 'Ou espacées', 'deux', 'créneaux']], 'Pas de cardio dur juste avant les jambes'],
    K232: ['e', ['Assis un moment', 'Un appel sans écran : lève-toi', 'Marche', 'Reprends']],
    K233: ['t', [['🌧️', 'Marche bloquée', 'pluie, trajet'], ['🚴', 'Plan B', 'couvert ou', 'vélo']], 'Même niveau d’effort'],
    K241: ['b', [['Début de la montée', 30, 'moins de tension'], ['Milieu', 60, 'plus'], ['Fin', 95, 'le plus']], 'Principe : l’élastique tire plus étiré'],
    K244: ['e', ['Un seul changement à la fois', 'Charge légère', 'Garde la position que tu contrôles']],
    K245: ['e', ['Série exigeante', 'Courte pause', 'Quelques répétitions, même charge', 'Note chaque partie']],
    K246: ['b', [['1er palier (exemple)', 20, '20 kg'], ['2e palier', 15, '15 kg'], ['3e palier', 10, '10 kg']], 'Peu de pause, même mouvement'],
    K247: ['t', [['⬇️', 'Pompes au sol', 'trop dur ?'], ['↗️', 'Mains surélevées', 'tu continues']], 'Même charge, position plus facile'],
    K248: ['e', ['Exercice A : curl', 'Exercice B : extension triceps', 'Pause après le duo']],
    K250: ['b', [['Volume pour progresser', 100, 'plus'], ['Volume pour conserver', 60, 'parfois moins']], 'Schéma de principe : dépend de toi'],
    K251: ['e', ['1er : quadriceps (priorité)', 'Ensuite : le reste', 'Dos : plus de séries sur la semaine']],
    K259: ['e', ['Ma séance : programme et exercices', 'Touche un exercice', 'Logbook : charge et répétitions']],
    K260: ['e', ['Indique l’exercice et le matériel', 'Ton coach modifie le programme', 'Actualiser depuis le serveur']],
    K262: ['b', [['8 répétitions', 20, '20 kg'], ['4 répétitions', 40, '40 kg'], ['2 répétitions', 50, '50 kg'], ['Série de travail', 60, '60 kg']], 'Exemple au développé couché'],
    K263: ['t', [['🦵', 'Gros mouvement', 'repos plus', 'long'], ['💪', 'Isolation', 'repos plus court', 'possible']], 'Si tes reps chutent, repose plus'],
    K264: ['e', ['Séries repères en baisse', 'Encore fatigué ? Vérifie le sommeil', 'Petit ajustement avec ton coach', 'Observe la récupération']],
    K265: ['t', [['⌚', 'Calories', 'estimation', 'approximative'], ['📝', 'À noter', 'durée, résistance,', 'allure']], 'Compare sur le même appareil'],
    K271: ['e', ['Vérifie les sécurités', 'Charge facile', 'Un changement d’appui à la fois', 'Note le réglage']]
  });
  /* Corps, sommeil et matériel */
  ajouter({
    K002: ['t', [['💧', 'Eau', 'sel, glucides,', 'séance'], ['🍽️', 'Digestion', 'contenu encore', 'en transit']], '1,5 kg de gras : plus de 10 000 kcal en trop'],
    K003: ['e', ['Lever à heure régulière', 'Lumière naturelle au réveil', 'Éclairage bas le soir', 'Dernier café 6 h avant le coucher']],
    K005: ['e', ['Passe le poignet dans la boucle', 'Enroule la bande autour de la barre', 'Ferme la main par-dessus']],
    K014: ['e', ['Hormones du cycle', 'Plus d’eau retenue', 'Balance plus haute, pas du gras', 'Compare au même moment du cycle']],
    K016: ['e', ['Inspire et bloque', 'Les abdominaux poussent', 'La ceinture sert d’appui']],
    K021: ['e', ['Effort nouveau', 'Les muscles retiennent de l’eau', 'Le corps s’habitue', 'L’effet diminue']],
    K025: ['t', [['✅', 'Plate et ferme', 'appuis', 'stables'], ['☁️', 'Très amortie', 's’écrase sous', 'la charge']], 'Pour squat et soulevé de terre'],
    K029: ['e', ['Stress', 'Appétit et sommeil changent', 'La balance peut bouger']],
    K039: ['b', [['Sieste courte', 20, '10 à 20 min'], ['Sieste longue', 60, 'réveil souvent lourd']]],
    K042: ['t', [['🌅', 'Matin', 'ventre', 'plus plat'], ['🌙', 'Soir', 'aliments, liquides,', 'gaz']], 'Normal : ce n’est pas du gras'],
    K051: ['t', [['✅', 'Apportent', 'chaleur,', 'sensation'], ['❓', 'Protection', 'preuves', 'limitées']]],
    K052: ['t', [['😴', '1re partie', 'endormissement', 'plus rapide'], ['⏰', '2e partie', 'léger, réveils', 'fréquents']], 'La nuit avec alcool'],
    K073: ['e', ['Bois régulièrement', 'Marche dès que possible', 'Attends quelques jours', 'La balance redescend']],
    K075: ['e', ['Nuit courte', 'Plus de faim', 'Surtout des aliments caloriques']],
    K077: ['t', [['🤜', 'Bandes', 'poussée :', 'poignet aligné'], ['🪢', 'Sangles', 'tirage :', 'tenir la barre']], 'Deux outils différents'],
    K080: ['t', [['🎯', 'Exercice ciblé', 'muscle', 'la zone'], ['🔥', 'Perte de gras', 'tout le corps,', 'selon le déficit']], 'On ne choisit pas la zone'],
    K094: ['e', ['Chaleur', 'Vaisseaux dilatés', 'Liquide dans les jambes', 'Poids et bagues en hausse']],
    K096: ['t', [['💡', 'Même lumière', 'même endroit'], ['📐', 'Même angle', 'même distance'], ['🌅', 'Même moment', 'le matin']], 'Toutes les 2 à 4 semaines'],
    K097: ['t', [['🕶️', 'Retour', 'moins de', 'lumière'], ['🌑', 'Chambre', 'noire, calme,', 'fraîche'], ['⏰', 'Horaire', 'aussi régulier', 'que possible']], 'Dormir après une nuit de travail'],
    K099: ['t', [['⚙️', 'Machines', 'muscle :', 'similaire'], ['🏋️', 'Poids libres', 'muscle :', 'similaire']], 'La force suit ce que tu pratiques'],
    K100: ['e', ['1 ou 2 élastiques dans le sac', 'Pousser, tirer, jambes', 'Termine près de l’effort prévu']],
    K148: ['t', [['⚙️', 'Machine', 'trajet', 'guidé'], ['🔗', 'Poulie', 'direction', 'au choix'], ['🏋️', 'Haltère', 'gravité vers', 'le sol']]],
    K153: ['t', [['👕', 'Tenue', 'chaussures'], ['💧', 'Eau', 'serviette'], ['📱', 'Programme', 'et accessoires']], 'Le sac en deux minutes'],
    K154: ['e', ['Règle le siège', 'Goupille bien engagée', 'Quelques répétitions légères', 'Note les crans']],
    K155: ['e', ['Repère décrochage et raccrochage', 'Butées réglées', 'Répète à vide', 'Puis charge']],
    K156: ['e', ['Pile au repos', 'Mousqueton bien fermé', 'Câble sans dommage', 'Sinon : change de poste']],
    K158: ['t', [['🅰️', 'Machine A', '« 40 kg »'], ['🅱️', 'Machine B', '« 40 kg »']], 'Même chiffre, résistance différente'],
    K159: ['e', ['Hanches libres de se plier', 'Pieds bien calés', 'Essai sans charge']],
    K160: ['t', [['✋', 'Sans sangles', '8 reps', 'exemple'], ['🪢', 'Avec sangles', '10 reps', 'exemple']], 'Compare à prise identique'],
    K176: ['t', [['📏', 'Tour de taille', 'gras'], ['🏋️', 'Performances', 'muscle']], 'Possible, mais le déficit freine'],
    K178: ['t', [['💪', 'Muscles', 'compris'], ['🫀', 'Organes', 'compris'], ['💧', 'Eau', 'fait varier']], 'Masse maigre ≠ muscle seul'],
    K180: ['e', ['Corps plus léger', 'Moins d’énergie au repos', 'Parfois une baisse en plus', 'Ajuste selon tes tendances']],
    K186: ['t', [['🫃', 'Ballonnement', 'une', 'sensation'], ['📏', 'Distension', 'un volume', 'visible']]],
    K187: ['e', ['Repas et taille', 'Boissons gazeuses', 'Délai avant la gêne', 'Douleur ou persistance : consulte']],
    K190: ['t', [['⚖️', 'Poids', 'stable'], ['📏', 'Taille', 'en baisse'], ['🏋️', 'Force', 'stable']], 'Continue d’observer la tendance'],
    K217: ['t', [['🛏️', 'Coucher', 'heure'], ['⏰', 'Lever', 'heure'], ['🙂', 'Réveil', 'ressenti']], 'Une semaine, rempli le matin'],
    K218: ['e', ['Mouvements et rythme cardiaque', 'La montre estime les phases', 'Regarde la tendance', 'Compare à ton ressenti']],
    K219: ['e', ['Rappel avant l’heure visée', 'Termine ce que tu fais', 'Baisse la lumière', 'Prépare demain']],
    K224: ['e', ['Mesure inhabituelle', 'Note ce qui a changé', 'Garde la date', 'Lis la tendance']],
    K239: ['e', ['Sangle au poignet', 'Clipsée à la poulie', 'Tension sans serrer de poignée', 'Essai à charge légère']],
    K240: ['e', ['Pile au repos', 'Descends le chariot', 'Verrou réengagé', 'Puis tire']],
    K242: ['e', ['Élastique sur l’ancrage prévu', 'Très étiré en bas : plus d’aide', 'En haut : moins d’aide']],
    K243: ['e', ['Place le bloc comme repère', 'Retrouve la même position', 'Pas pour soutenir une charge']],
    K249: ['e', ['Tu serres la balle', 'La main s’engage autrement', 'Les stabilisateurs peuvent réagir', 'Effet sur les blessures : inconnu']],
    K255: ['e', ['Testostérone', 'Récepteur dans le muscle', 'Action sur certains gènes', 'Ne prédit pas tes gains']],
    K272: ['e', ['Hors du passage', 'Une répétition d’essai', 'Appuis, corps et charge visibles', 'Même cadrage la prochaine fois']],
    K273: ['e', ['Usage prévu et validé par la salle ?', 'Sais la relâcher', 'Trajet et sécurités libres']],
    K279: ['t', [['🍚', '1 g glycogène', 'stocké'], ['💧', '≈ 3 g d’eau', 'avec lui']], 'Il baisse : l’eau part avec'],
    K280: ['e', ['Grosse séance', 'ASAT / ALAT libérées par le muscle', 'Valeurs hautes possibles', 'Signale tes séances au médecin']],
    K281: ['t', [['⬇️', 'Basse', 'manque', 'de fer'], ['⬆️', 'Normale ou haute', 'ne l’exclut pas', 'toujours']], 'À interpréter avec ton médecin'],
    K286: ['t', [['👃', 'Inspire', '4 temps'], ['👄', 'Expire', '6 temps']], 'Cinq minutes'],
    K291: ['e', ['Les cellules répondent moins à l’insuline', 'Le corps en produit plus', 'Le muscle actif utilise le sucre']],
    K297: ['e', ['Biotine à forte dose', 'Certains dosages faussés', 'Liste tes compléments et doses', 'Préviens laboratoire et médecin']],
    K298: ['b', [['Dans l’intervalle', 95, '95 % du groupe'], ['En dehors', 5, '5 %, même en bonne santé']], 'Interprétation : avec ton médecin'],
    K299: ['t', [['🧠', 'Cerveau', 'stress'], ['🔄', 'Échange', 'nerfs,', 'hormones'], ['🫃', 'Intestin', 'transit,', 'sensibilité']], 'Dans les deux sens']
  });
  /* Mindset */
  ajouter({
    K047: ['e', ['Un lieu, un moment', 'Le même geste', 'Répété', 'Il devient presque automatique']],
    K079: ['t', [['⚫', 'Tout ou rien', '« journée', 'fichue »'], ['🟢', 'Nuance', 'une part,', 'puis la suite']]],
    K206: ['e', ['Un seul détail à améliorer', 'Cette semaine', 'As-tu tenu ?']],
    K207: ['e', ['Après le déjeuner', 'Chaussures + 2 minutes de marche', 'Plus tard : prolonge']],
    K208: ['e', ['Repère l’obstacle fréquent', 'Corrige-le une fois', 'Le geste devient plus simple']],
    K209: ['e', ['Deux difficultés qui reviennent', 'Choisis la priorité', 'Vérifie au bilan suivant']],
    K210: ['t', [['🧊', 'Frigo', 'repas devant'], ['💧', 'Sac', 'carnet près', 'de la gourde']], 'Visible = plus facile à utiliser'],
    K211: ['e', ['La veille : prépare le sac', 'Pose-le près des clés', 'Au départ : une décision de moins']],
    K215: ['t', [['🕘', 'Si…', 'je termine', 'tard lundi'], ['➡️', 'Alors…', 'séance', 'mardi']], 'Décidé à l’avance'],
    K223: ['e', ['Le jour même : note ta séance', 'Compare prévues et faites', 'Un créneau saute ? Change-le']],
    K225: ['e', ['Ce que tu as observé', 'Un exemple précis', 'Une question ou un ajustement']],
    K227: ['e', ['Semaine chargée', 'Un seul indicateur suivable', 'Compare prévu et fait']],
    K228: ['t', [['✍️', 'Quoi', 'le', 'changement'], ['📅', 'Quand', 'la date', 'de début'], ['👀', 'Repère', 'à', 'observer']], 'Relis au bilan suivant'],
    K256: ['e', ['Le même créneau échoue toujours', 'Cherche ce qui bloque', 'Teste un autre jour ou horaire']],
    K257: ['t', [['📅', 'Créneau', 'fiable,', 'bloqué'], ['🔁', 'Secours', 'prévu', 'd’avance']]],
    K258: ['e', ['Une action tenue malgré l’imprévu', 'Ce qui l’a permise', 'À reproduire']],
    K269: ['e', ['« Je veux progresser pour… »', 'Un exemple de ta vie', 'Une action cette semaine']],
    K270: ['e', ['La machine est prise', 'Fais l’exercice suivant', 'Reviens ensuite']],
    K285: ['t', [['👃', 'Ralentis', '≈ 6 respirations', 'par minute'], ['❤️', 'Effet', 'cœur et tension', 'se calent']]]
  });
  /* Fiches techniques restantes et grands sujets */
  ajouter({
    K144: ['e', ['Repère ton point le plus bas contrôlé', 'Garde-le la fois suivante', 'Si ça change, note-le']],
    K149: ['t', [['⬇️', 'Bras bas', 'levier', 'court'], ['➡️', 'Bras à l’horizontale', 'levier', 'long']], 'Même haltère, effort plus grand'],
    K150: ['t', [['🏋️', 'Curl haltère', 'pic vers', 'l’horizontale'], ['🔗', 'Curl poulie', 'pic selon', 'le câble']]],
    K151: ['t', [['⬇️', 'Retour', 'inspire'], ['⬆️', 'Poussée', 'souffle']], 'Exemple : presse à cuisses'],
    K152: ['e', ['Cale tes pieds, règle le siège', '2 ou 3 répétitions légères', 'Le bassin ne glisse pas', 'Note le réglage']],
    K157: ['t', [['🔗', 'Polyarticulaire', 'développé :', 'épaule + coude'], ['🎯', 'Isolation', 'leg curl :', 'surtout le genou']]],
    K261: ['t', [['1️⃣', 'Début', 'du geste'], ['2️⃣', 'Milieu', 'du geste'], ['3️⃣', 'Fin', 'du geste']], 'Où tire la résistance ?'],
    K274: ['e', ['Change la hauteur ou la distance', 'Charge légère, même amplitude', 'Repère où l’effort augmente']],
    K501: ['t', [['💧', 'Eau, sel', 'glucides'], ['🍽️', 'Ventre', 'contenu'], ['🔥', 'Gras', 'plus lent']], 'La balance additionne tout'],
    K502: ['e', ['Midi trop léger', 'Grosse faim le soir', 'Protéines et légumes dès midi']],
    K503: ['t', [['🌅', 'Repas 1', 'protéines'], ['☀️', 'Repas 2', 'protéines'], ['🌙', 'Repas 3', 'protéines']], 'Plafond moyen ≈ 1,6 g/kg/jour'],
    K504: ['e', ['Atteins le haut de la fourchette', 'Sur toutes tes séries', 'Monte un peu la charge', 'Repars en bas de fourchette']],
    K505: ['t', [['😮‍💨', 'Courbatures', 'surtout la', 'nouveauté'], ['📈', 'Logbook', 'la vraie', 'preuve']]],
    K506: ['e', ['Charge que tu maîtrises', 'Pense aux coudes, pas aux mains', 'Coudes vers les poches', 'Laisse le dos s’étirer']],
    K507: ['t', [['🪢', 'Sangles', 'la prise', 'lâche'], ['➰', 'Ceinture', 'charges', 'lourdes'], ['🦵', 'Manchons', 'confort']], 'Un problème, un accessoire'],
    K508: ['e', ['« Mardi, 18 h, après le travail »', 'Sac prêt la veille', 'Répète : 66 jours en moyenne']],
    K509: ['e', ['Un écart', 'Repas suivant : normal', 'La semaine continue']],
    K510: ['b', [['À la prise', 100, '100 %'], ['Environ 5 h après', 50, '≈ 50 %'], ['Environ 10 h après', 25, '≈ 25 %']], 'Caféine restante : très variable'],
    K511: ['e', ['Heure de lever stable', 'Lumière au réveil', 'Le coucher suit']],
    K512: ['b', [['2 cuillères à soupe d’huile', 240, '≈ 240 kcal'], ['Grosse poignée d’amandes', 230, 'proche']], 'Sains, mais denses : pèse-les'],
    K521: ['t', [['🦠', 'Gaz', 'digestion'], ['🍽️', 'Volume', 'des repas'], ['💨', 'Air avalé', 'en mangeant', 'vite']], 'Mange assis, plus lentement'],
    K522: ['e', ['Depuis quand ?', 'À quels moments ?', 'Sommeil, repas, stress, séances', 'Montre-le à ton médecin']],
    K523: ['t', [['🥶', 'Frileux', 'fatigue'], ['🐢', 'Transit', 'constipation'], ['⚖️', 'Poids', 'un peu,', 'dont de l’eau']], 'Le médecin vérifie (TSH)'],
    K524: ['e', ['Menace : le corps accélère', 'Ça ne redescend plus : fatigue', 'Bouger, expirer lentement', 'En parler à un professionnel']],
    K525: ['t', [['👃', 'Inspire', '4 temps'], ['👄', 'Expire', '6 temps']], 'Cinq minutes. Ne remplace aucun soin'],
    K526: ['e', ['Mal au ventre : garde le gluten', 'Médecin et prise de sang', 'Puis seulement, on décide']],
    K527: ['t', [['🥛', 'Un grand verre', '≈ 12 g', 'souvent toléré'], ['🧀', 'Yaourts, affinés', 'souvent', 'mieux']]],
    K528: ['e', ['Repas', 'Le sucre monte', 'Marche 10 à 20 minutes', 'Les muscles en utilisent']],
    K529: ['t', [['⚪', 'Oxyde', 'mal', 'absorbé'], ['🔵', 'Citrate', 'en général', 'mieux'], ['🟣', 'Bisglycinate', 'moins', 'd’études']]],
    K530: ['t', [['🍷', 'Alcool', 'en excès'], ['🍔', 'Calories', 'en excès'], ['📏', 'Gras', 'du ventre']], 'Ce qui gêne le foie dans la durée']
  });
})();
