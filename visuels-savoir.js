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
      return svg(96, l(20, 46, 300, 46, G) + '<circle cx="50" cy="46" r="8" fill="' + C + '"/>' + t(50, 28, '☕', { s: 20 }) + t(50, 72, '15 h') + t(50, 90, 'dernier café', { s: 11, c: G }) + '<circle cx="270" cy="46" r="8" fill="' + C + '"/>' + t(270, 28, '🛏️', { s: 20 }) + t(270, 72, '23 h') + t(270, 90, 'coucher', { s: 11, c: G }) + t(160, 34, 'au moins 8 h', { c: C, w: 800 }), 'Au moins huit heures entre le dernier café et le coucher');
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
  /* ---------- Matériel : vrais dessins au trait ---------- */
  function p(d, c, e, f) { return '<path d="' + d + '" fill="' + (f || 'none') + '" stroke="' + (c || G) + '" stroke-width="' + (e || 2.5) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function o(x, y, rr, c, f, e) { return '<circle cx="' + x + '" cy="' + y + '" r="' + rr + '" fill="' + (f || 'none') + '" stroke="' + (c || G) + '" stroke-width="' + (e || 2.5) + '"/>'; }
  function leg(x, y, txt, a) { return t(x, y, txt, { s: 12, c: G, a: a }); }
  function titre(x, y, txt, c) { return t(x, y, txt, { s: 13, w: 800, c: c }); }
  /* Barre vue de face, main et avant-bras. */
  function main(x, y) { return r(x - 17, y - 10, 34, 26, { r: 9, f: '#232a33', c: B }) + l(x - 6, y - 8, x - 6, y + 4, L) + l(x + 5, y - 8, x + 5, y + 4, L) + p('M' + (x - 11) + ' ' + (y + 16) + 'l-3 46M' + (x + 11) + ' ' + (y + 16) + 'l3 46', B); }
  function sangle(x, y) { return p('M' + (x - 14) + ' ' + (y + 30) + 'h28', C, 8) + p('M' + (x + 8) + ' ' + (y + 28) + 'C' + (x + 34) + ' ' + (y + 4) + ' ' + (x + 26) + ' ' + (y - 26) + ' ' + x + ' ' + (y - 20) + 's-18 26 6 22', C, 5); }
  function haltere(x, y, c) { return l(x - 16, y, x + 16, y, c, 4) + r(x - 26, y - 12, 9, 24, { r: 3, c: c }) + r(x + 17, y - 12, 9, 24, { r: 3, c: c }); }
  function chaussure(x, y, molle) {
    return p('M' + x + ' ' + (y + 44) + 'V' + (y + 8) + 'q18 -4 28 4l18 18q34 2 40 18v4z', B, 2.5, F) +
      (molle ? p('M' + (x - 4) + ' ' + (y + 52) + 'q48 20 94 0q4 -10 -2 -4q-44 8 -90 0z', G, 2.5, 'rgba(255,255,255,.12)') : r(x - 2, y + 46, 90, 9, { r: 2, f: C, c: C }));
  }
  function genou(x, y) { return p('M' + x + ' ' + y + 'q6 40 4 70q-8 34 4 70M' + (x + 46) + ' ' + y + 'q-2 40 4 66q6 30 -16 74', G); }

  Object.assign(V, {
    K005: function () {
      return svg(170, l(20, 62, 300, 62, G, 7) + r(30, 44, 12, 36, { r: 3, c: G }) + r(278, 44, 12, 36, { r: 3, c: G }) + main(160, 62) + sangle(160, 62) +
        fleche(232, 100, 196, 62) + leg(236, 116, 'la bande') + leg(236, 130, 'sur la barre') + fleche(90, 112, 144, 93) + leg(70, 116, 'la boucle') + leg(70, 130, 'au poignet') +
        titre(160, 20, 'Poignet, barre, puis la main'), 'Sangle de tirage enroulée autour de la barre');
    },
    K160: function () {
      return svg(150, l(14, 52, 146, 52, G, 6) + main(80, 52) + l(174, 52, 306, 52, G, 6) + main(240, 52) + sangle(240, 52) +
        titre(80, 134, 'Sans sangles') + titre(240, 134, 'Avec sangles', C) + leg(160, 149, 'Note-le à côté de la série'), 'Comparer une série avec et sans sangles');
    },
    K016: function () {
      return svg(176, o(160, 22, 15, B) + p('M138 46q22 -10 44 0q-10 40 -2 70h-40q8 -30 -2 -70z', B, 2.5, F) + r(134, 92, 52, 17, { r: 5, f: C, c: C }) +
        fleche(160, 82, 127, 92) + fleche(160, 82, 193, 92) + fleche(160, 82, 160, 62) + leg(70, 66, 'tu inspires') + leg(70, 80, 'et tu bloques') + fleche(96, 84, 140, 74, G) +
        leg(254, 92, 'les abdos') + leg(254, 106, 'poussent dessus') + p('M146 118l-6 36M174 118l6 36', B) + titre(160, 172, 'Un appui, pas une protection'), 'La ceinture donne un appui à la pression du ventre');
    },
    K025: function () {
      return svg(132, chaussure(30, 20, false) + chaussure(196, 20, true) + l(12, 76, 150, 76, G, 3) + l(168, 92, 308, 92, L, 3) +
        titre(76, 108, 'Plate et ferme', C) + leg(76, 124, 'appuis stables') + titre(240, 108, 'Très amortie') + leg(240, 124, 's’écrase sous la charge'), 'Semelle ferme ou semelle amortissante');
    },
    K051: function () {
      return svg(172, genou(136, 8) + p('M135 58q24 8 50 0l1 50q-25 8 -51 0z', C, 2.5, 'rgba(120,160,255,.25)') + l(140, 70, 180, 70, C, 1.5) + l(140, 96, 180, 96, C, 1.5) +
        fleche(236, 82, 192, 82) + leg(268, 79, 'chaleur et') + leg(268, 93, 'compression') + leg(62, 79, 'ne soigne pas') + leg(62, 93, 'une douleur') + titre(160, 168, 'Confort, pas protection'), 'Manchon en néoprène autour du genou');
    },
    K077: function () {
      function av(x, plie) { return p(plie ? 'M' + x + ' 130V82l-30 -22' : 'M' + x + ' 130V40', B, 14) + (plie ? o(x - 34, 56, 12, B, '#232a33') : o(x, 34, 12, B, '#232a33')); }
      return svg(166, av(240, false) + r(227, 62, 26, 24, { r: 4, f: C, c: C }) + av(100, true) + l(48, 50, 96, 50, G, 6) + l(214, 24, 266, 24, G, 6) +
        titre(84, 152, 'Poignet plié') + titre(240, 152, 'Poignet aligné', C), 'Bande de poignet : garder le poignet aligné sur les poussées');
    },
    K099: function () {
      return svg(150, l(30, 16, 30, 118) + l(92, 16, 92, 118) + l(30, 16, 92, 16) + r(46, 76, 30, 34, { r: 3, c: G }) + l(61, 16, 61, 76, C) + haltere(232, 62, B) + fleche(232, 84, 232, 112) + fleche(206, 40, 190, 24, G) + fleche(258, 40, 274, 24, G) +
        titre(61, 138, 'Machine : guidée') + titre(232, 138, 'Libre : tu guides'), 'Machine guidée ou poids libre');
    },
    K148: function () {
      return svg(132, l(22, 14, 22, 92) + l(82, 14, 82, 92) + r(34, 46, 36, 18, { r: 4, c: C }) + fleche(52, 84, 52, 68) + fleche(52, 42, 52, 20) +
        o(132, 22, 10) + p('M141 26L188 66', C) + r(183, 62, 14, 20, { r: 4, c: B }) + fleche(146, 46, 134, 34, G) + haltere(268, 36, B) + fleche(268, 56, 268, 90) +
        titre(52, 112, 'Machine') + leg(52, 127, 'trajet guidé') + titre(160, 112, 'Poulie') + leg(160, 127, 'direction au choix') + titre(268, 112, 'Haltère') + leg(268, 127, 'vers le sol'), 'Trois sources de résistance');
    },
    K100: function () {
      return svg(150, o(70, 30, 12, B) + p('M70 44v48l-18 34M70 92l18 34M70 56l34 -6', B) + p('M104 50Q112 100 88 126', C, 4) + p('M104 50Q90 98 88 126', C, 4) + fleche(120, 80, 120, 40) +
        r(196, 56, 100, 70, { r: 16, c: G }) + p('M224 56q0 -18 22 -18t22 18', G) + o(246, 92, 20, C, 'none', 5) + titre(246, 144, 'Tient dans un sac') + titre(78, 146, 'Tirer, pousser, jambes'), 'Élastique de résistance pour s’entraîner partout');
    },
    K153: function () {
      return svg(148, p('M20 30l18 -14h12q8 10 16 0h12l18 14l-12 14l-8 -6v36H40V38l-8 6z', B) + p('M118 72V46q14 -4 22 4l12 14q24 2 26 14v4h-60z', B) + r(206, 26, 24, 56, { r: 8, c: B }) + r(211, 16, 14, 10, { r: 2, c: B }) + r(207, 50, 22, 18, { r: 2, f: C, c: C }) +
        r(256, 30, 46, 50, { r: 4, c: B }) + l(256, 40, 302, 40, C, 4) + leg(58, 102, 'tenue') + leg(148, 102, 'chaussures') + leg(218, 102, 'eau') + leg(279, 102, 'serviette') +
        titre(160, 132, '+ programme, sangles, trépied si prévus', C), 'Contenu du sac de salle');
    },
    K154: function () {
      return svg(176, l(70, 20, 70, 150) + l(40, 150, 150, 150) + r(92, 58, 16, 56, { r: 6, c: B }) + r(92, 112, 60, 14, { r: 6, c: B }) + l(110, 126, 110, 150) + fleche(176, 134, 176, 104) + fleche(176, 104, 176, 134) + rond(196, 119, '1') + leg(214, 124, 'siège', 'start') +
        r(30, 86, 30, 56, { r: 3, c: G }) + l(30, 100, 60, 100, L) + l(30, 114, 60, 114, L) + l(30, 128, 60, 128, L) + l(20, 114, 44, 114, C, 5) + rond(16, 92, '2') + leg(36, 168, 'goupille') +
        l(70, 20, 200, 20) + l(200, 20, 214, 66, C) + l(204, 68, 228, 66, B, 6) + rond(246, 60, '3') + leg(262, 64, 'poignée', 'start') + leg(230, 168, 'note tes crans'), 'Régler le siège, la goupille puis tester la trajectoire');
    },
    K155: function () {
      return svg(170, l(40, 150, 230, 24, G, 5) + l(20, 154, 280, 154) + r(108, 70, 54, 34, { r: 8, f: '#232a33', c: B }) + o(121, 112, 6, B) + o(150, 92, 6, B) + r(178, 66, 20, 10, { r: 2, f: C, c: C }) + r(82, 128, 20, 10, { r: 2, f: C, c: C }) +
        rond(216, 82, '1') + leg(232, 79, 'crochet :', 'start') + leg(232, 93, 'décrocher', 'start') + rond(120, 138, '2') + leg(176, 142, 'butées basses') + leg(80, 40, 'Teste d’abord') + leg(80, 56, 'à vide'), 'Repérer crochet et butées du hack squat');
    },
    K156: function () {
      return svg(160, l(70, 4, 70, 52, G, 4) + o(70, 58, 7, G) + p('M70 66q-18 4 -18 30q0 26 18 26t18 -26V84', C, 5) + l(88, 84, 74, 68, B, 3) + o(70, 130, 8, G) + p('M70 138L44 154h52z', B) +
        fleche(150, 34, 82, 34, G) + leg(158, 38, 'câble sans dommage', 'start') + fleche(150, 76, 92, 78) + leg(158, 74, 'le doigt se referme', 'start') + leg(158, 90, 'complètement', 'start') + fleche(150, 142, 100, 148, G) + leg(158, 146, 'accessoire bien relié', 'start'), 'Mousqueton fermé entre câble et poignée');
    },
    K158: function () {
      function m(x, double) { return o(x, 24, 11, G) + (double ? o(x + 4, 66, 11, C) : '') + l(x - 11, 24, x - 11, 88) + p(double ? 'M' + (x + 11) + ' 24L' + (x + 15) + ' 66M' + (x - 7) + ' 66L' + (x - 4) + ' 100' : 'M' + (x + 11) + ' 24V100', G, 2) + r(x - 27, 88, 32, 30, { r: 3, c: C }) + t(x - 11, 108, '40', { s: 13, w: 800 }) + l(x - 2, 100, x + 26, 100, B, 6); }
      return svg(152, m(72, false) + m(236, true) + titre(72, 138, 'Machine A') + titre(236, 138, 'Machine B') + t(160, 66, '≠', { s: 30, c: C, w: 800 }) + leg(160, 150, 'Même chiffre, autre effort'), 'Deux montages de câble différents');
    },
    K159: function () {
      return svg(184, l(40, 158, 280, 158) + l(110, 158, 176, 82, G, 6) + l(212, 158, 176, 82, G, 6) + p('M154 96l26 22', C, 16) + l(84, 140, 108, 156, G, 8) +
        p('M94 138L166 92', B, 9) + p('M166 92L232 60', B, 9) + o(250, 50, 13, B) + p('M232 64q22 22 12 46', G, 2) + fleche(246, 92, 244, 112) +
        fleche(100, 54, 160, 96) + leg(92, 34, 'coussin sous') + leg(92, 48, 'les hanches') + leg(52, 176, 'pieds calés') + leg(264, 144, 'buste libre'), 'Banc à 45 degrés : coussin sous les hanches');
    },
    K239: function () {
      return svg(160, o(42, 34, 12) + l(52, 40, 150, 92, G) + o(160, 98, 8, B) + p('M176 108L292 70', B, 16) + r(178, 90, 30, 26, { r: 6, f: C, c: C }) + o(304, 66, 11, B, '#232a33') +
        leg(56, 14, 'poulie') + leg(146, 72, 'mousqueton') + leg(196, 138, 'sangle au poignet') + titre(160, 158, 'Tension sans serrer de poignée'), 'Sangle de poignet reliée à la poulie');
    },
    K240: function () {
      return svg(170, l(90, 8, 90, 152, G, 5) + l(70, 152, 130, 152) + [22, 40, 58, 76, 94, 112, 130].map(function (y) { return o(90, y, 3, L); }).join('') + r(76, 26, 28, 24, { r: 5, c: L }) + o(114, 38, 9, L) + r(76, 100, 28, 24, { r: 5, f: C, c: C }) + o(114, 112, 9, C) +
        fleche(146, 40, 146, 108) + leg(216, 42, 'trop haut') + leg(216, 116, 'à ta portée') + leg(232, 140, 'verrou réengagé'), 'Abaisser le chariot de la poulie');
    },
    K241: function () {
      return svg(150, l(30, 132, 290, 132) + p('M50 132L58 108', C, 6) + haltere(58, 100, B) + p('M160 132L168 70', C, 4) + haltere(168, 62, B) + p('M262 132L270 32', C, 2) + haltere(270, 24, B) +
        fleche(84, 86, 128, 66) + fleche(194, 48, 238, 28) + leg(58, 148, 'peu tendu') + leg(168, 148, 'plus tendu') + leg(264, 148, 'très tendu') + titre(84, 26, 'Plus il s’étire,') + titre(84, 42, 'plus il tire', C), 'Un élastique tire davantage en s’allongeant');
    },
    K242: function () {
      return svg(170, l(40, 150, 230, 24, G, 5) + l(20, 154, 280, 154) + r(108, 70, 54, 34, { r: 8, f: '#232a33', c: B }) + o(224, 14, 6, B) + p('M224 14L156 74', C, 4) + fleche(96, 76, 128, 54) +
        leg(276, 20, 'ancrage') + leg(276, 34, 'prévu') + leg(70, 34, 'il aide à') + leg(70, 48, 'remonter') + leg(236, 122, 'plus étiré : plus d’aide'), 'Élastique qui aide le chariot à remonter');
    },
    K243: function () {
      return svg(132, r(30, 86, 260, 12, { r: 5, f: 'rgba(120,160,255,.18)', c: G }) + p('M60 46L150 50L158 84M150 50L214 82', B, 9) + o(44, 40, 12, B) + r(166, 56, 34, 28, { r: 4, f: C, c: C }) + fleche(246, 34, 204, 60) + leg(262, 26, 'bloc = repère') +
        titre(160, 122, 'Même position à chaque fois'), 'Bloc de yoga comme repère du genou');
    },
    K249: function () {
      return svg(162, p('M300 148L214 112L160 88', B, 20) + o(134, 74, 24, C, 'rgba(120,160,255,.25)') + p('M160 74q-6 -28 -30 -24M162 92q-20 22 -40 6M158 84q-14 4 -24 -2', B, 7) +
        fleche(84, 74, 104, 74) + fleche(134, 24, 134, 46) + leg(54, 70, 'tu serres') + leg(54, 84, 'la balle') + leg(250, 66, 'l’épaule') + leg(250, 80, 's’engage autrement') + fleche(262, 90, 288, 130, G), 'Serrer une balle pendant le mouvement');
    },
    K272: function () {
      return svg(160, r(30, 26, 26, 46, { r: 5, c: B }) + o(43, 34, 2.5, C, C) + l(43, 72, 43, 100) + p('M43 100L24 146M43 100L62 146M43 100v46', G) + fleche(64, 50, 146, 50) +
        o(236, 40, 12, B) + p('M236 54v44l-16 46M236 98l16 46', B) + l(196, 62, 276, 62, G, 5) + r(186, 46, 10, 32, { r: 3, c: G }) + r(276, 46, 10, 32, { r: 3, c: G }) + r(152, 14, 150, 138, { f: 'none', c: C, r: 8 }) +
        leg(108, 92, 'cadre :') + leg(108, 106, 'pieds, corps,') + leg(108, 120, 'charge'), 'Trépied : toute la série dans le cadre');
    },
    K273: function () {
      return svg(140, l(16, 68, 122, 68, C, 9) + l(194, 68, 304, 68, C, 9) + r(122, 52, 72, 32, { r: 7, c: B }) + o(150, 68, 9, B) + p('M150 68L186 26', B, 6) + fleche(214, 40, 196, 24, G) + leg(262, 32, 'cliquet :') + leg(262, 46, 'serrer, relâcher') +
        leg(84, 108, 'usage validé par la salle') + leg(246, 108, 'sécurités libres') + titre(160, 134, 'Sache la relâcher avant de commencer'), 'Sangle à cliquet et son levier');
    },
    K507: function () {
      return svg(132, p('M36 82C18 62 22 22 52 20s34 40 8 62M36 82h26', C, 5) + p('M118 46q42 -14 84 0v28q-42 14 -84 0z', B) + r(150, 46, 20, 24, { r: 3, c: C }) + p('M254 14q22 8 44 0v72q-22 8 -44 0z', B) + l(258, 30, 294, 30, C, 1.5) + l(258, 70, 294, 70, C, 1.5) +
        titre(48, 108, 'Sangles') + leg(48, 123, 'prise qui lâche') + titre(160, 108, 'Ceinture') + leg(160, 123, 'charges lourdes') + titre(276, 108, 'Manchons') + leg(276, 123, 'confort'), 'Sangles, ceinture et manchons');
    }
  });
  /* ---------- Positions et tensions : dessins au trait ---------- */
  function haltere(x, y) { return o(x, y, 9, C, C); }
  function poids(x, y) { return fleche(x, y + 12, x, y + 40); }
  function vitamine(lettre, aliments, genre) {
    return svg(150, o(52, 74, 36, C) + titre(52, 80, lettre) + aliments.map(function (a, i) { var y = 30 + i * 44; return fleche(96, 74, 150, y) + r(158, y - 17, 154, 34) + leg(235, y + 4, a); }).join(''), (genre || 'Vitamine') + ' ' + lettre + ' : ' + aliments.join(', '));
  }
  function zones(a, b) {
    return svg(120, [1, 2, 3, 4, 5].map(function (n) { var x = 10 + (n - 1) * 61, on = n === a || n === b; return (on ? '<rect x="' + x + '" y="30" width="55" height="50" rx="8" fill="' + C + '"/>' : r(x, 30, 55, 50)) + titre(x + 27, 102, 'Z' + n); }).join('') + leg(40, 20, 'facile') + leg(285, 20, 'très dur'), 'Cinq zones d’effort, zone ' + a + (b ? ' et ' + b : '') + ' mise en avant');
  }
  function silhouettes(femme, valeurs) {
    return svg(186, valeurs.map(function (n, k) {
      var x = 55 + k * 105, e = femme ? 22 : 28, ventre = 11 + k * 7, h = femme ? 20 + k * 4 : 15 + k * 3;
      return o(x, 22, 12, B) + p('M' + (x - e) + ' 46Q' + x + ' 38 ' + (x + e) + ' 46Q' + (x + ventre) + ' 82 ' + (x + h) + ' 108L' + (x + 12) + ' 158H' + (x + 3) + 'L' + x + ' 118L' + (x - 3) + ' 158H' + (x - 12) + 'L' + (x - h) + ' 108Q' + (x - ventre) + ' 82 ' + (x - e) + ' 46Z', C, 3) + titre(x, 180, '≈ ' + n + ' %');
    }).join(''), 'Silhouettes approximatives à ' + valeurs.join(', ') + ' % de masse grasse');
  }
  Object.assign(V, {
    K574: function () { return silhouettes(false, [10, 18, 28]); },
    K575: function () { return silhouettes(true, [20, 28, 38]); },
    K576: function () {
      return svg(150, r(60, 14, 40, 122) + l(48, 75, 112, 75, C, 3) + titre(210, 62, 'Tour de taille') + leg(210, 84, 'moins de la moitié') + leg(210, 102, 'de ta taille'), 'Tour de taille inférieur à la moitié de la taille');
    },
    K577: function () {
      return svg(160, [[80, 'Forme en V', 56, 24], [240, 'Plus droite', 42, 36]].map(function (c) { var x = c[0]; return l(x - c[2], 34, x + c[2], 34, C, 6) + l(x - c[2], 34, x - c[3], 112, G, 3) + l(x + c[2], 34, x + c[3], 112, G, 3) + l(x - c[3], 112, x + c[3], 112, C, 6) + titre(x, 142, c[1]); }).join(''), 'Rapport entre la largeur des clavicules et celle du bassin');
    },
    K578: function () {
      return svg(150, [[40, 'Courte', 176], [110, 'Longue', 208]].map(function (c) { var y = c[0]; return l(70, y, 270, y, G, 4) + p('M90 ' + y + 'Q' + ((90 + c[2] + 30) / 2) + ' ' + (y - 36) + ' ' + (c[2] + 30) + ' ' + y, C, 6) + o(270, y, 6, B) + leg(40, y + 4, c[1]); }).join('') + leg(270, 140, 'coude'), 'Ventre du biceps court ou long par rapport au coude');
    },
    K579: function () {
      return svg(150, [0, 1, 2, 3, 4].map(function (k) { return r(30 + k * 54, 110 - k * 22, 44, 24 + k * 22); }).join('') + fleche(40, 84, 268, 12), 'Petites marches qui montent');
    },
    K580: function () {
      return svg(130, ['Lieu', 'Geste', 'Obstacle', 'Action'].map(function (n, i) { var x = 6 + i * 80; return r(x, 46, 66, 36) + leg(x + 33, 69, n) + (i < 3 ? fleche(x + 68, 64, x + 78, 64) : ''); }).join(''), 'Visualiser le lieu, le geste, l’obstacle puis l’action');
    },
    K581: function () {
      return svg(196, ['Training', 'Repas', 'Tracking', 'Progression', 'Connaissances'].map(function (n, i) { var y = 4 + i * 38; return r(70, y, 180, 32) + leg(160, y + 21, n); }).join(''), 'Training, Repas, Tracking, Progression, Connaissances');
    },
    K569: function () {
      return svg(150, ['Même réglage', 'Même amplitude', 'Descente contrôlée', 'Sans élan'].map(function (n, i) { var y = 6 + i * 36; return r(50, y, 220, 30) + leg(160, y + 20, n); }).join(''), 'Réglage, amplitude, descente contrôlée, sans élan');
    },
    K570: function () {
      return svg(150, [['40 %', 28], ['60 %', 48], ['80 %', 70], ['Travail', 90]].map(function (c, i) { var x = 24 + i * 72; return r(x, 116 - c[1], 56, c[1]) + leg(x + 28, 136, c[0]); }).join(''), 'Montée progressive des charges avant la série de travail (exemple)');
    },
    K571: function () {
      return svg(140, r(8, 14, 148, 112) + r(164, 14, 148, 112) + titre(82, 50, '150–300') + leg(82, 74, 'min modérées') + leg(82, 104, 'par semaine') + titre(238, 50, '2 jours') + leg(238, 74, 'de renforcement') + leg(238, 104, 'au minimum'), '150 à 300 minutes modérées et 2 jours de renforcement par semaine');
    },
    K572: function () { return zones(2); },
    K573: function () { return zones(3, 4); },
    K564: function () {
      return svg(150, [['Repos', 1], ['Marche', 3], ['Pente', 5]].map(function (c, i) { var x = 40 + i * 100, h = c[1] * 18; return r(x, 110 - h, 60, h) + titre(x + 30, 102 - h, c[1] + ' MET') + leg(x + 30, 132, c[0]); }).join(''), 'Repos 1 MET, marche 3 MET, marche en pente 5 MET');
    },
    K565: function () {
      return svg(130, titre(50, 66, '10 000') + leg(50, 86, 'pas') + fleche(96, 68, 136, 68) + titre(180, 66, '7,5 km') + leg(180, 86, 'à 0,75 m') + fleche(224, 68, 250, 68) + titre(284, 66, '300') + leg(284, 86, 'kcal (80 kg)'), '10 000 pas font environ 300 kcal pour 80 kg');
    },
    K566: function () {
      return svg(200, ['Métabolisme de base', '× vie quotidienne', '+ musculation et sport', '+ cardio prévu', '+ digestion'].map(function (n, i) { var y = 6 + i * 38; return r(40, y, 240, 32) + leg(160, y + 21, n); }).join(''), 'Les cinq briques de la dépense journalière');
    },
    K567: function () {
      return svg(196, ['Roadmap', 'Calculer mon activité', 'Choisir mon activité', 'Lire la durée'].map(function (n, i) { var y = 6 + i * 50; return r(50, y, 220, 30) + leg(160, y + 20, n) + (i < 3 ? fleche(160, y + 32, 160, y + 48) : ''); }).join(''), 'Roadmap, Calculer mon activité, Choisir mon activité, lire la durée');
    },
    K568: function () {
      return svg(150, r(14, 40, 292, 30) + '<rect x="14" y="40" width="146" height="30" rx="6" fill="' + C + '"/>' + titre(160, 26, 'Repère : 10 000 pas ≈ 300 kcal') + leg(87, 96, '5 000 pas faits') + leg(233, 96, 'reste 150 kcal') + leg(233, 118, '≈ 24 min de tapis'), 'La moitié du repère faite, le reste en environ 24 minutes');
    },
    K553: function () { return vitamine("Ca", ["Laitages", "Légumineuses", "Eaux dures"], 'Minéral'); },
    K554: function () { return vitamine("Mg", ["Oléagineux", "Chocolat", "Complet"], 'Minéral'); },
    K555: function () { return vitamine("Fe", ["Viande", "Lentilles", "Poisson"], 'Minéral'); },
    K556: function () { return vitamine("Zn", ["Viande", "Fromage", "Fruits de mer"], 'Minéral'); },
    K557: function () { return vitamine("I", ["Poisson", "Sel iodé", "Œuf"], 'Minéral'); },
    K558: function () { return vitamine("Se", ["Noix Brésil", "Poisson", "Œuf"], 'Minéral'); },
    K559: function () { return vitamine("K", ["Légumes", "Banane", "Laitages"], 'Minéral'); },
    K560: function () { return vitamine("Na", ["Sel", "Charcuterie", "Fromage"], 'Minéral'); },
    K561: function () { return vitamine("P", ["Laitages", "Viande", "Poisson"], 'Minéral'); },
    K562: function () { return vitamine("Cu", ["Abats", "Coquillages", "Noix"], 'Minéral'); },
    K563: function () { return vitamine("…", ["Chlore", "Fluor", "Molybdène"], 'Minéral'); },
    K540: function () { return vitamine("A", ["Foie", "Carotte", "Patate douce"]); },
    K541: function () { return vitamine("D", ["Sardine", "Jaune d’œuf", "Soleil"]); },
    K542: function () { return vitamine("E", ["Huiles", "Noix", "Amandes"]); },
    K543: function () { return vitamine("K", ["Épinard", "Chou", "Huiles"]); },
    K544: function () { return vitamine("C", ["Cassis", "Agrume", "Poivron"]); },
    K545: function () { return vitamine("B1", ["Céréales", "Porc", "Graines"]); },
    K546: function () { return vitamine("B2", ["Foie", "Lait", "Œuf"]); },
    K547: function () { return vitamine("B3", ["Viande", "Poisson", "Céréales"]); },
    K548: function () { return vitamine("B5", ["Viande", "Pain", "Laitages"]); },
    K549: function () { return vitamine("B6", ["Céréales", "Soja", "Poisson"]); },
    K550: function () { return vitamine("B8", ["Foie", "Œuf cuit", "Champignon"]); },
    K551: function () { return vitamine("B9", ["Lentilles", "Salade", "Foie"]); },
    K552: function () { return vitamine("B12", ["Poisson", "Œuf", "Laitages"]); },
    K536: function () {
      return svg(150, titre(160, 26, 'Sur 2 000 kcal par jour') + r(14, 56, 292, 30) + '<rect x="14" y="56" width="29" height="30" rx="6" fill="' + C + '"/>' + leg(60, 110, '10 % : 22 g (OMS)') + leg(220, 110, 'le reste de l’énergie') + leg(160, 136, 'saturées : un maximum, pas un objectif'), 'Les graisses saturées : environ un dixième de l’énergie au maximum');
    },
    K537: function () {
      return svg(140, [['Olive', 56], ['Colza', 160], ['Amandes', 264]].map(function (c) { return o(c[1], 58, 30, C) + titre(c[1], 118, c[0]); }).join(''), 'Sources : huile d’olive, huile de colza, amandes');
    },
    K538: function () {
      return svg(150, r(8, 8, 148, 132) + r(164, 8, 148, 132) + titre(82, 36, 'Oméga-6') + leg(82, 66, 'tournesol') + leg(82, 86, 'maïs') + leg(82, 120, 'environ 9 g / jour') + titre(238, 36, 'Oméga-3 (ALA)') + leg(238, 66, 'colza, noix') + leg(238, 86, 'lin') + leg(238, 120, 'environ 2 g / jour'), 'Oméga-6 et oméga-3 : sources et repères');
    },
    K539: function () {
      return svg(150, titre(56, 60, 'ALA') + leg(56, 82, 'végétaux') + fleche(96, 66, 196, 66) + leg(146, 52, 'très peu') + titre(256, 60, 'EPA, DHA') + leg(256, 82, 'ton corps') + p('M58 122C98 96 184 96 222 122C184 148 98 148 58 122ZM222 122L252 104V140Z', C, 3) + leg(140, 127, 'poisson gras') + fleche(256, 108, 258, 92), 'Peu de transformation de l’ALA ; le poisson gras apporte directement EPA et DHA');
    },
    K531: function () {
      var cas = [['Étiré', 'M14 34C34 34 46 84 96 88'], ['Mi-course', 'M14 88C36 88 40 34 55 34S74 88 96 88'], ['Contracté', 'M14 88C64 84 76 34 96 34']];
      return svg(128, cas.map(function (c, i) { var x = i * 107; return r(x + 4, 8, 99, 112) + '<g transform="translate(' + x + ' 0)">' + titre(54, 28, c[0]) + p(c[1], C, 4) + l(14, 96, 96, 96, L, 1.5) + leg(22, 110, 'début') + leg(90, 110, 'fin') + '</g>'; }).join(''), 'Effort le plus fort au début, au milieu ou à la fin du geste');
    },
    K532: function () {
      function bras(x, cx, cy, mx, my, nom, long) { return o(x, 30, 11, B) + l(x, 42, x, 112, G, 7) + p('M' + x + ' 52L' + cx + ' ' + cy, B, 8) + p('M' + cx + ' ' + cy + 'L' + mx + ' ' + my, C, 7) + haltere(mx, my) + titre(x, 138, nom) + leg(x, 154, long); }
      return svg(164, bras(50, 24, 84, 34, 116, 'Derrière', 'plus étiré') + bras(150, 154, 92, 186, 90, 'Le long', 'moyen') + bras(250, 290, 46, 280, 14, 'Devant', 'plus court'), 'Position du coude : derrière, le long du corps, devant');
    },
    K533: function () {
      return svg(170, p('M70 62L158 140', L, 22) + o(64, 26, 12, B) + p('M66 40L74 108', G, 9) + p('M70 52L132 114', B, 9) + p('M132 114L186 152', C, 8) + haltere(186, 152) + poids(220, 108) + titre(250, 40, 'Curl pupitre') + leg(250, 60, 'le plus dur') + leg(250, 76, 'en bas,') + leg(250, 92, 'muscle long') , 'Curl au pupitre : effort fort bras presque tendu');
    },
    K534: function () {
      return svg(176, o(74, 26, 12, B) + l(74, 40, 74, 112, G, 8) + l(74, 112, 60, 164, G, 7) + l(74, 112, 90, 164, G, 7) + p('M74 52L80 100', B, 9) + p('M80 100L146 100', C, 8) + haltere(146, 100) + poids(146, 108) + l(80, 84, 146, 84, C, 1.5) + leg(113, 76, 'levier long') + titre(244, 60, 'Curl debout') + leg(244, 80, 'le plus dur quand') + leg(244, 96, 'l’avant-bras est') + leg(244, 112, 'à l’horizontale'), 'Curl debout : effort fort avant-bras à l’horizontale');
    },
    K535: function () {
      return svg(176, o(110, 30, 13, B) + l(110, 46, 110, 114, G, 12) + l(110, 114, 92, 164, G, 8) + l(110, 114, 128, 164, G, 8) + p('M110 56L40 60', C, 8) + p('M110 56L180 60', C, 8) + haltere(36, 60) + haltere(184, 60) + poids(36, 68) + poids(184, 68) + titre(262, 60, 'Élévation') + leg(262, 80, 'le plus dur') + leg(262, 96, 'en haut,') + leg(262, 112, 'bras à plat'), 'Élévation latérale : effort fort bras à l’horizontale');
    }
  });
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
    K003: ['e', ['Lever à heure régulière', 'Lumière naturelle au réveil', 'Éclairage bas le soir', 'Dernier café 8 h avant le coucher']],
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
    K502: ['e', ['Faim, fatigue ou stress', 'Repas de midi rassasiant', 'Collation si besoin']],
    K503: ['t', [['🌅', 'Repas 1', 'protéines'], ['☀️', 'Repas 2', 'protéines'], ['🌙', 'Repas 3', 'protéines']], 'Repère moyen ≈ 1,6 g/kg/jour'],
    K504: ['e', ['Atteins le haut de la fourchette', 'Sur toutes tes séries', 'Monte un peu la charge', 'Repars en bas de fourchette']],
    K505: ['t', [['😮‍💨', 'Courbatures', 'surtout la', 'nouveauté'], ['📈', 'Logbook', 'un repère', 'utile']]],
    K506: ['e', ['Charge que tu maîtrises', 'Pense aux coudes, pas aux mains', 'Coudes vers les poches', 'Laisse le dos s’étirer']],
    K507: ['t', [['🪢', 'Sangles', 'la prise', 'lâche'], ['➰', 'Ceinture', 'charges', 'lourdes'], ['🦵', 'Manchons', 'confort']], 'Un problème, un accessoire'],
    K508: ['e', ['« Mardi, 18 h, après le travail »', 'Sac prêt la veille', '66 jours : médiane de l’étude']],
    K509: ['e', ['Un écart', 'Repas suivant : normal', 'La semaine continue']],
    K510: ['b', [['À la prise', 100, '100 %'], ['Environ 5 h après', 50, '≈ 50 %'], ['Environ 10 h après', 25, '≈ 25 %']], 'Caféine restante : très variable'],
    K511: ['e', ['Horaires assez réguliers', 'Sommeil suffisant', 'Lumière au réveil']],
    K512: ['b', [['10 g d’huile', 90, '≈ 90 kcal'], ['20 g d’huile', 180, '≈ 180 kcal']], 'Repères de quantité, pas des objectifs'],
    K521: ['t', [['🦠', 'Fermentation', 'gaz possibles'], ['🍽️', 'Repas', 'volume'], ['💨', 'Transit', 'sensibilité']], 'Causes possibles, parfois associées'],
    K522: ['e', ['Depuis quand ?', 'À quels moments ?', 'Sommeil, repas, stress, séances', 'Montre-le à ton médecin']],
    K523: ['t', [['🥶', 'Frileux', 'fatigue'], ['🐢', 'Transit', 'constipation'], ['⚖️', 'Poids', 'un peu,', 'dont de l’eau']], 'TSH : souvent le premier examen'],
    K524: ['e', ['Menace : le corps accélère', 'Stress persistant : fatigue possible', 'Bouger, expirer lentement', 'En parler à un professionnel']],
    K525: ['t', [['👃', 'Inspire', '4 temps'], ['👄', 'Expire', '6 temps']], 'Quelques minutes si confortable'],
    K526: ['e', ['Suspicion de maladie cœliaque', 'Avis médical avant exclusion', 'Examens puis décision']],
    K527: ['t', [['🥛', 'Un grand verre', '≈ 12 g', 'souvent toléré'], ['🧀', 'Yaourts, affinés', 'souvent', 'mieux']]],
    K528: ['e', ['Repas', 'Le sucre monte', 'Courte marche si adaptée', 'Les muscles en utilisent']],
    K529: ['t', [['⚪', 'Oxyde', 'absorption', 'souvent moindre'], ['🔵', 'Citrate', 'souvent', 'mieux absorbé'], ['🟣', 'Bisglycinate', 'moins', 'd’études']]],
    K530: ['t', [['🍷', 'Alcool', 'en excès'], ['🍔', 'Calories', 'en excès'], ['📏', 'Gras', 'du ventre']], 'Facteurs de risque possibles']
  });
})();
