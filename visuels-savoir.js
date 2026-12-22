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
  window.NK_VISUELS = function (id) { return Object.prototype.hasOwnProperty.call(V, id) ? V[id]() : ''; };
})();
