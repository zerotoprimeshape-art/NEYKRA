/* Récap de séance partageable (story 1080x1920) : 5 modèles, dont un calque PNG transparent. */
(function () {
  'use strict';
  var W = 1080, H = 1920, BLEU = '#0770f9', GRIS = '#d9d9d9';
  var MODELES = [['liste', 'Liste'], ['comparaison', 'Comparaison'], ['chiffres', 'Chiffres'], ['minimal', 'Minimal'], ['transparent', 'Transparent']];
  var etat = null;
  var ANTON = function (s) { return s + 'px Anton,"Barlow Condensed",Impact,sans-serif'; };
  var MONT = function (s, w) { return (w || 700) + ' ' + s + 'px Montserrat,Manrope,Arial,sans-serif'; };
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  // Texte : al = 'l' | 'c' | 'r', y = ligne de base ; pench = inclinaison façon Druk ; sp = espacement des lettres.
  function T(x, t, px, y, font, fill, al, o) {
    o = o || {}; x.save(); x.font = font; x.fillStyle = fill; x.textBaseline = 'alphabetic';
    x.textAlign = al === 'c' ? 'center' : al === 'r' ? 'right' : 'left';
    try { x.letterSpacing = (o.sp || 0) + 'px'; } catch (e) {}
    x.translate(px, y); if (o.pench) x.transform(1, 0, -o.pench, 1, 0, 0);
    if (o.max) { var w = x.measureText(t).width; if (w > o.max) x.scale(o.max / w, 1); }
    if (o.glow) { x.shadowColor = 'rgba(7,112,249,.75)'; x.shadowBlur = o.glow; }
    x.fillText(t, 0, 0); x.restore();
  }
  function grad(x, y0, y1) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#2896ff'); g.addColorStop(1, '#004bd2'); return g; }
  function carte(x, a, b, w, h) { rr(x, a, b, w, h, 22); x.fillStyle = '#0e1628'; x.fill(); x.lineWidth = 3; x.strokeStyle = BLEU; x.stroke(); }
  function fond(x) {
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#082078'); g.addColorStop(0.47, '#000c28'); g.addColorStop(1, '#000c28');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function photoCadre(x, img, a, b, w, h) {
    x.save(); rr(x, a, b, w, h, 14); x.clip();
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    x.imageSmoothingQuality = 'high'; x.drawImage(img, a + (w - dw) / 2, b + (h - dh) * 0.3, dw, dh); x.restore();
    rr(x, a + 2, b + 2, w - 4, h - 4, 13); x.lineWidth = 5; x.strokeStyle = BLEU; x.stroke();
  }
  function totaux(o) {
    var r = { ton: 0, ser: 0, rep: 0, exo: 0, prev: 0, avecPrev: 0, lignes: [] };
    o.exos.forEach(function (e) {
      var v = 0, rp = 0, n = 0, det = [];
      e.series.forEach(function (s) { n++; rp += s.reps; v += s.kg != null ? s.reps * s.kg : 0; det.push(s.reps + '×' + (s.kg != null ? String(s.kg).replace('.', ',') : '—')); });
      r.ton += v; r.ser += n; r.rep += rp; r.exo++;
      if (e.prev != null) { r.prev += e.prev; r.avecPrev += v; }
      r.lignes.push({ nom: e.nom, v: v, det: det, prev: e.prev });
    });
    return r;
  }
  function duree(o) { if (!o.duree) return ''; var h = Math.floor(o.duree / 60), m = o.duree % 60; return h ? h + ' H ' + (m < 10 ? '0' : '') + m : m + ' MIN'; }
  function entete(x, o, t, photo, petites) {
    T(x, o.titre.toUpperCase() + (o.num ? '  ' + o.num + '/' + o.total : ''), W / 2, photo ? 330 : 345, ANTON(photo ? 118 : 140), '#fff', 'c', { pench: 0.2, max: 940 });
    T(x, o.dateTxt + (duree(o) ? '  ·  ' + duree(o) : ''), W / 2, 395, MONT(32, 700), GRIS, 'c', { sp: 4 });
    if (photo) {
      if (etat.photo) photoCadre(x, etat.photo, 70, 450, 440, 540); else { carte(x, 70, 450, 440, 540); T(x, 'PHOTO', 290, 730, MONT(30, 800), '#5b6a88', 'c', { sp: 6 }); }
      T(x, 'KG SOULEVÉS', 780, 530, MONT(26, 700), GRIS, 'c', { sp: 5 });
      T(x, fmt(t.ton), 780, 660, ANTON(120), grad(x, 570, 665), 'c', { pench: 0.2, glow: 14, max: 460 });
      if (petites) [[t.ser, 'SÉRIES'], [t.rep, 'RÉPS']].forEach(function (c, i) { var a = 560 + i * 215; carte(x, a, 720, 195, 130); T(x, String(c[0]), a + 97, 790, ANTON(54), '#fff', 'c', { pench: 0.2 }); T(x, c[1], a + 97, 828, MONT(20, 700), BLEU, 'c', { sp: 3 }); });
      else T(x, t.exo + ' EXERCICES', 780, 760, MONT(26, 700), GRIS, 'c', { sp: 4 });
      return 1030;
    }
    T(x, 'KG SOULEVÉS', W / 2, 530, MONT(34, 700), GRIS, 'c', { sp: 8 });
    T(x, fmt(t.ton), W / 2, 760, ANTON(230), grad(x, 570, 765), 'c', { pench: 0.2, glow: 18, max: 920 });
    if (petites) [[t.ser, 'SÉRIES'], [t.rep, 'RÉPÉTITIONS'], [t.exo, 'EXERCICES']].forEach(function (c, i) { var a = 70 + i * 313; carte(x, a, 800, 290, 130); T(x, String(c[0]), a + 145, 872, ANTON(60), '#fff', 'c', { pench: 0.2 }); T(x, c[1], a + 145, 912, MONT(22, 700), BLEU, 'c', { sp: 3 }); });
    return 1010;
  }
  function pied(x) {
    var V = window.visuelsPhotos;
    if (V && V.logoCanva) { V.logoCanva(x, W / 2, 1685, 335); V.devise(x, W / 2, 1745, 390); }
    else T(x, 'NEYKRA', W / 2, 1700, MONT(40, 800), '#fff', 'c', { sp: 14 });
  }
  function modeleListe(x, o, t, photo) {
    var y = entete(x, o, t, photo, true), k = photo ? 1 : 1.2, n = t.lignes.length, h = Math.min(photo ? 105 : 120, (1640 - y - 20) / n);
    y += photo ? 50 : 40;
    t.lignes.forEach(function (l) {
      T(x, l.nom, 80, y, MONT(30 * k, 700), '#fff', 'l', { max: 640 });
      T(x, fmt(l.v) + ' kg', 1000, y - 2, ANTON(38 * k), '#fff', 'r');
      T(x, l.det.slice(0, 6).join(' · ') + (l.det.length > 6 ? ' …' : ''), 80, y + 38 * k, MONT(22 * k, 500), GRIS, 'l', { max: 700 });
      T(x, (t.ton ? Math.round(100 * l.v / t.ton) : 0) + ' %', 1000, y + 38 * k, MONT(24 * k, 800), BLEU, 'r');
      x.fillStyle = '#28303f'; x.fillRect(80, y + 62 * k, 920, 2); y += h;
    });
  }
  function modeleComparaison(x, o, t, photo) {
    var y = entete(x, o, t, photo, true), k = photo ? 1 : 1.2, d = t.prev ? (t.avecPrev - t.prev) / t.prev * 100 : 0, ok = '#3cdc82', ko = '#ff785a';
    carte(x, 70, y + 10, 940, photo ? 100 : 130);
    T(x, 'VS SÉANCE PRÉCÉDENTE', 110, y + (photo ? 70 : 85), MONT(24 * k, 700), GRIS, 'l', { sp: 3 });
    T(x, (d >= 0 ? '+' : '') + Math.round(d) + ' %', 970, y + (photo ? 82 : 100), ANTON(64 * k), d >= 0 ? ok : ko, 'r', { pench: 0.2 });
    y += photo ? 175 : 205;
    var h = Math.min(photo ? 100 : 112, (1640 - y) / t.lignes.length);
    t.lignes.forEach(function (l) {
      T(x, l.nom, 80, y, MONT(28 * k, 700), '#fff', 'l', { max: 700 });
      if (l.prev != null && l.prev > 0) {
        var p = (l.v - l.prev) / l.prev * 100, c = p >= 0 ? ok : ko;
        T(x, fmt(l.prev) + ' → ' + fmt(l.v) + ' kg', 80, y + 38 * k, MONT(22 * k, 500), GRIS, 'l');
        rr(x, 830, y - 30 * k, 170, 54 * k, 27 * k); x.fillStyle = '#0e1628'; x.fill(); x.lineWidth = 3; x.strokeStyle = c; x.stroke();
        T(x, (p >= 0 ? '+' : '') + Math.round(p) + ' %', 915, y + 10 * k, ANTON(36 * k), c, 'c', { pench: 0.2 });
      } else T(x, fmt(l.v) + ' kg', 80, y + 38 * k, MONT(22 * k, 500), GRIS, 'l');
      y += h;
    });
  }
  function modeleChiffres(x, o, t, photo) {
    var y = entete(x, o, t, photo, false), k = photo ? 1 : 1.15, ch = photo ? 215 : 290;
    var cs = [[duree(o) || '—', 'DURÉE'], [String(t.ser), 'SÉRIES'], [String(t.rep), 'RÉPÉTITIONS'], [String(t.exo), 'EXERCICES']];
    y += photo ? 20 : 10;
    cs.forEach(function (c, i) {
      var a = 70 + (i % 2) * 480, b = y + Math.floor(i / 2) * (ch + 22);
      carte(x, a, b, 460, ch); T(x, c[0], a + 230, b + ch * 0.55, ANTON(86 * k), '#fff', 'c', { pench: 0.2 }); T(x, c[1], a + 230, b + ch * 0.82, MONT(26, 700), BLEU, 'c', { sp: 4 });
    });
  }
  function modeleMinimal(x, o, t, photo) {
    T(x, o.titre.toUpperCase() + (o.num ? '  ' + o.num + '/' + o.total : ''), W / 2, 330, ANTON(120), '#fff', 'c', { pench: 0.2, max: 940 });
    T(x, o.dateTxt + (duree(o) ? '  ·  ' + duree(o) : ''), W / 2, 395, MONT(32, 700), GRIS, 'c', { sp: 4 });
    var y, it, vs = t.prev ? ((t.avecPrev >= t.prev ? '+' : '') + Math.round((t.avecPrev - t.prev) / t.prev * 100) + ' %') : null;
    if (photo && etat.photo) { photoCadre(x, etat.photo, 90, 450, 900, 1010); y = 1555; it = [[fmt(t.ton), 'KG'], [String(t.ser), 'SÉRIES'], [vs || String(t.rep), vs ? 'VS DERNIÈRE' : 'RÉPS']]; }
    else {
      T(x, fmt(t.ton), W / 2, 880, ANTON(300), grad(x, 640, 885), 'c', { pench: 0.2, glow: 18, max: 920 }); T(x, 'KG SOULEVÉS', W / 2, 970, MONT(36, 700), GRIS, 'c', { sp: 8 });
      y = 1230; it = [[String(t.ser), 'SÉRIES'], [String(t.rep), 'RÉPS'], [vs || String(t.exo), vs ? 'VS DERNIÈRE' : 'EXERCICES']];
    }
    it.forEach(function (c, i) { var cx = 210 + i * 330; T(x, c[0], cx, y, ANTON(78), c[0].charAt(0) === '+' ? '#3cdc82' : (c[0].charAt(0) === '-' ? '#ff785a' : '#fff'), 'c', { pench: 0.2 }); T(x, c[1], cx, y + 62, MONT(24, 700), BLEU, 'c', { sp: 4 }); });
  }
  function calque(o, t) {
    var c = document.createElement('canvas'); c.width = W; c.height = 444;
    var x = c.getContext('2d');
    rr(x, 6, 6, 1068, 432, 40);
    x.fillStyle = 'rgba(5,16,34,.82)'; x.fill();
    x.lineWidth = 3; x.strokeStyle = 'rgba(107,177,255,.82)'; x.stroke();
    x.fillStyle = '#6bb1ff'; x.fillRect(46, 49, 42, 4);
    T(x, 'NEYKRA', 102, 62, MONT(24, 800), '#9fcbff', 'l', { sp:7 });
    T(x, o.dateTxt, 1026, 62, MONT(24, 700), '#d9e8ff', 'r', { max:330 });
    T(x, o.titre, 48, 131, MONT(45, 800), '#fff', 'l', { max:975 });
    T(x, fmt(t.ton) + ' kg', 44, 251, ANTON(110), '#fff', 'l', { max:730 });
    T(x, 'TONNAGE', 1026, 247, MONT(24, 800), '#9fcbff', 'r', { sp:3 });
    x.fillStyle = 'rgba(157,192,232,.4)'; x.fillRect(48, 286, 978, 2);
    var stats = [[t.ser, 'SÉRIES'], [t.exo, 'EXERCICES'], [o.duree ? duree(o) : t.rep, o.duree ? 'DURÉE' : 'RÉPÉTITIONS']];
    stats.forEach(function (stat, i) {
      var a = 48 + i * 340;
      T(x, String(stat[0]), a, 359, MONT(48, 800), '#fff', 'l', { max:300 });
      T(x, stat[1], a, 402, MONT(22, 700), '#c1d9fa', 'l', { sp:3 });
    });
    return c;
  }
  var FN = { liste: modeleListe, comparaison: modeleComparaison, chiffres: modeleChiffres, minimal: modeleMinimal };
  function dessiner() {
    var o = etat.o, t = totaux(o), c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d');
    if (etat.m === 'transparent') {
      var sticker = calque(o, t);
      if (!etat.photo || !etat.avec) return sticker;
      var k = Math.max(W / etat.photo.naturalWidth, H / etat.photo.naturalHeight);
      var w = etat.photo.naturalWidth * k, h = etat.photo.naturalHeight * k;
      x.drawImage(etat.photo, (W - w) / 2, (H - h) / 2, w, h);
      x.drawImage(sticker, 48, 1250, 984, 404);
      return c;
    }
    fond(x);
    FN[etat.m](x, o, t, !!etat.photo && etat.avec); pied(x);
    return c;
  }
  function maj() {
    var c = dessiner(), transparent = etat.m === 'transparent', png = transparent && !(etat.avec && etat.photo);
    etat.c = c; etat.png = png;
    var im = etat.el.querySelector('#rc-img');
    im.src = c.toDataURL(png ? 'image/png' : 'image/jpeg', 0.85);
    im.classList.toggle('rc-alpha', png);
    etat.el.querySelector('#rc-png').hidden = !transparent;
    etat.el.querySelectorAll('[data-m]').forEach(function (b) { b.classList.toggle('on', b.dataset.m === etat.m); });
    var ph = etat.el.querySelector('#rc-av'); ph.textContent = etat.photo ? (etat.avec ? 'Photo : oui' : 'Photo : non') : 'Sans photo';
  }
  function exporter(c, png, partage) {
    var mime = png ? 'image/png' : 'image/jpeg', nom = png ? 'neykra-seance-transparent.png' : 'neykra-seance.jpg';
    c.toBlob(function (b) {
      if (!b) return;
      var f; try { f = new File([b], nom, { type:mime }); } catch (e) { f = null; }
      if (partage && f && navigator.canShare && navigator.canShare({ files:[f] })) {
        navigator.share({ files:[f] }).catch(function (e) { if (e.name !== 'AbortError') telecharger(); }); return;
      }
      telecharger();
      function telecharger() {
        var u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(u); }, 20000);
      }
    }, mime, 0.92);
  }
  function partager() { exporter(etat.c, etat.png, true); }
  var st = document.createElement('style');
  st.textContent = '.rc{position:fixed;top:0;left:0;right:0;bottom:0;z-index:200;background:#05080f;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top) + 10px) 12px calc(env(safe-area-inset-bottom) + 10px)}' +
    '.rc-v{flex:1;min-height:0;display:grid;place-items:center}.rc-v img{max-width:100%;max-height:100%;border-radius:12px;border:1px solid #28303f}' +
    '.rc-r{display:flex;gap:6px;margin:8px 0 0;overflow-x:auto}.rc-r button{flex:1 0 auto;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #28303f;background:#0e1628;color:#fff;font:700 15px Manrope,sans-serif}' +
    '.rc-r button.on{border-color:#0770f9;background:#0a2a66}.rc-r button.p{background:#0770f9;border-color:#0770f9}.rc-r button[disabled]{opacity:.35}.rc-r button[hidden]{display:none}.rc-v .rc-alpha{background:repeating-conic-gradient(#2c364a 0% 25%,#192334 0% 50%) 0 0/24px 24px}';
  document.head.appendChild(st);
  function ouvrir(o) {
    var polices = window.visuelsPhotos && window.visuelsPhotos.polices ? window.visuelsPhotos.polices() : Promise.resolve();
    var fam = ['800 20px Montserrat', '700 20px Montserrat', '500 20px Montserrat', '20px Anton'].map(function (f) { return document.fonts && document.fonts.load ? document.fonts.load(f, 'ÉÈ0123') : null; });
    Promise.all([polices].concat(fam)).catch(function () {}).then(function () {
      var t = totaux(o), aPrev = t.prev > 0;
      var el = document.createElement('div'); el.className = 'rc';
      el.innerHTML = '<div class="rc-v"><img id="rc-img" alt="Récap de la séance"></div>' +
        '<div class="rc-r" id="rc-m">' + MODELES.map(function (m) { return '<button data-m="' + m[0] + '"' + (m[0] === 'comparaison' && !aPrev ? ' disabled' : '') + '>' + m[1] + '</button>'; }).join('') + '</div>' +
        '<div class="rc-r"><button id="rc-ph">📷 Photo</button><button id="rc-av" style="flex:0 1 auto">Sans photo</button><button id="rc-x">Fermer</button><button id="rc-png" hidden>Télécharger le PNG</button><button class="p" id="rc-sh">Partager</button></div>' +
        '<input type="file" accept="image/*" id="rc-f" hidden>';
      document.body.appendChild(el);
      etat = { o: o, el: el, m: 'liste', photo: null, avec: false };
      el.querySelectorAll('[data-m]').forEach(function (b) { b.onclick = function () { if (!b.disabled) { etat.m = b.dataset.m; maj(); } }; });
      el.querySelector('#rc-ph').onclick = function () { el.querySelector('#rc-f').click(); };
      el.querySelector('#rc-av').onclick = function () { if (etat.photo) { etat.avec = !etat.avec; maj(); } };
      el.querySelector('#rc-x').onclick = function () { el.remove(); etat = null; };
      el.querySelector('#rc-sh').onclick = partager;
      el.querySelector('#rc-png').onclick = function () { exporter(calque(etat.o, totaux(etat.o)), true, false); };
      el.querySelector('#rc-f').onchange = function () {
        var f = this.files && this.files[0]; if (!f) return; var u = URL.createObjectURL(f), im = new Image();
        im.onload = function () { URL.revokeObjectURL(u); if (etat && etat.el === el) { etat.photo = im; etat.avec = true; maj(); } };
        im.onerror = function () { URL.revokeObjectURL(u); }; im.src = u; this.value = '';
      };
      maj();
    });
  }
  window.recapSeance = { ouvrir: ouvrir };
})();
