/* Éditeur de correction du coach : annotations au stylet ou au doigt sur la vidéo du client (zoom à deux doigts, angles, flou de zone),
   voix et bulle caméra, le tout enregistré en UNE vidéo (canvas + micro). Fonctionne sur iPad/iPhone (MP4) et ordinateur (WebM). */
(function () {
  'use strict';
  var COULEURS = ['#ff3b30', '#ffd60a', '#0770F9', '#ffffff'];
  var VITESSES = [0.25, 0.5];
  var OUTILS = [['main', '✋ Main'], ['stylo', 'Stylo'], ['fleche', 'Flèche'], ['pointille', 'Pointillé'], ['cercle', 'Cercle'], ['plomb', 'Plomb'], ['niveau', 'Niveau'], ['angle', 'Angle'], ['texte', 'Texte'], ['flou', 'Flou']];
  var ANGLES = { a90: 90, a45: 45, a15: 15 };
  var ZMAX = 4;
  var MIMES = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];

  var st = document.createElement('style');
  st.textContent =
    '.ed{position:fixed;inset:0;z-index:100;background:#0b0c0d;display:flex;flex-direction:column;padding-top:calc(env(safe-area-inset-top) + 12px);padding-bottom:env(safe-area-inset-bottom)}' +
    '.ed-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;color:#fff}' +
    '.ed-info{white-space:pre-line;font-size:12px;color:var(--mut);padding:0 12px 4px;max-height:34px;overflow:auto}' +
    '.ed-zone{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#000;position:relative}' +
    '.ed-zone canvas,.ed-zone video.ed-apercu{max-width:100%;max-height:100%;touch-action:none;background:#000}' +
    '.ed-bas{padding:8px 12px 10px;display:grid;gap:8px}' +
    '.ed-ligne{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
    '.ed button{min-height:44px;font:700 15px var(--font);border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--txt);padding:0 12px}' +
    '.ed button.on{border-color:var(--acc);color:var(--acc2);box-shadow:inset 0 0 0 1px var(--acc)}' +
    '.ed button.p{background:var(--btn);border-color:var(--btn);color:#fff}.ed button.rec{background:#c62828;border-color:#c62828;color:#fff}' +
    '.ed button:disabled{opacity:.45}' +
    '.ed .pt{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;border:3px solid var(--line)}.ed .pt.on{border-color:#fff}' +
    '.ed input[type=range]{flex:1;min-width:120px;min-height:36px;padding:0;background:none;border:0}' +
    '.ed input[type=checkbox]{width:22px;height:22px;min-height:22px;padding:0;margin:0 6px 0 0}' +
    '.ed label{display:flex;align-items:center;color:var(--txt);font-weight:600}' +
    '.ed .ed-t{font-variant-numeric:tabular-nums;color:var(--mut);min-width:84px;text-align:right}' +
    '.ed .pt-rec{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ff3b30;margin-right:6px;animation:cl 1s steps(2) infinite}' +
    '.ed-cv{flex:1;min-width:0;min-height:0;align-self:stretch;position:relative}' +
    '.ed,.ed *{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.ed{overscroll-behavior:none}.ed select{-webkit-user-select:auto}.ed-zone canvas{touch-action:none}' +
    '.ed-mid{flex:1;min-height:0;display:flex;overflow:hidden}.ed-mid .ed-zone{min-width:0}' +
    '.ed-rail{display:flex;flex-direction:column;gap:6px;padding:6px 4px;overflow-y:auto;scrollbar-width:none;align-items:center;background:#0b0c0d}.ed-rail::-webkit-scrollbar{display:none}' +
    '.ed .ed-rail button{min-height:36px;width:100%;padding:0 4px;font-size:12px;flex:0 0 auto}.ed .ed-rail.g{width:50px}.ed .ed-rail.d{width:76px}' +
    '.ed .ed-rail .pt{width:32px;height:32px;min-height:32px;padding:0;border-width:2px}' +
    '.ed-bas{padding:4px 8px 6px;gap:4px}.ed-ligne{flex-wrap:nowrap;overflow-x:auto;gap:6px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ed-ligne::-webkit-scrollbar{display:none}' +
    '.ed-ligne>*{flex:0 0 auto}.ed .ed-ligne button{min-height:38px;padding:0 10px;font-size:13px}.ed .ed-ligne .pt{width:28px;height:28px;min-height:28px;padding:0;border-width:2px}' +
    '.ed .ed-ligne input[type=range]{flex:1 0 90px;min-width:90px;min-height:30px}.ed .ed-t{min-width:0;font-size:12px}' +
    '.ed-bas .lib{font-size:11px;line-height:1.25;max-height:2.5em;overflow:hidden}.ed-haut{padding:4px 10px}.ed .ed-haut button{min-height:34px;font-size:13px}' +
    '.ed-cv canvas{position:absolute;inset:0;margin:auto}' +
    '.ed-zone.tuto{flex-direction:row;gap:3px}' +
    '@media (orientation:portrait){.ed-zone.tuto{flex-direction:column}}' +
    '.ed-zone.tuto.mh{flex-direction:row}.ed-zone.tuto.mv{flex-direction:column}.ed-zone.tuto.mh.inv{flex-direction:row-reverse}.ed-zone.tuto.mv.inv{flex-direction:column-reverse}' +
    '.ed-tuto{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;background:#111;padding:4px;gap:4px;align-self:stretch}' +
    '.ed-tf{flex:1;min-height:0;position:relative;background:#000}.ed-tf iframe{position:absolute;inset:0;width:100%;height:100%;border:0}' +
    '.ed-tuto select{min-height:40px;border-radius:10px;background:var(--card2);color:var(--txt);border:1px solid var(--line);font:600 14px var(--font);padding:0 8px;width:100%}' +
    '.ed-tuto button{min-height:40px;padding:0 8px;font-size:14px}' +
    '.ed-tuto input{min-height:40px;border-radius:10px;background:var(--card2);color:var(--txt);border:1px solid var(--line);font:600 14px var(--font);padding:0 10px;width:100%;box-sizing:border-box}' +
    '#ed-vit label{display:inline-flex;align-items:center;gap:4px}#ed-vit select{font:inherit;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:8px;min-height:44px;padding:4px 6px}' +
    '.ed-bas #ed-msg{max-height:none;overflow:visible}.ed-points{max-height:28dvh;overflow:auto;overscroll-behavior:contain}.ed-points input,.ed-points textarea{display:block;width:100%;box-sizing:border-box;font-size:16px;min-height:38px;margin:4px 0;user-select:text;-webkit-user-select:text}';
  document.head.appendChild(st);

  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function dist(a, b) { var x = a[0] - b[0], y = a[1] - b[1]; return Math.sqrt(x * x + y * y); }

  window.ouvrirEditeur = function (cfg) {
    var E = { outil: 'main', couleur: COULEURS[0], traits: [], ang: { p: [] }, sens: 1, vue: { k: 1, x: 0, y: 0 }, pts: {}, geste: null, vit: 1, cour: null, penVu: false, cam: true, rec: false, t0: 0, blob: null, apercuUrl: '', occupe: false, conf: false, lastT: -1, fige: 0, marks: [], segment: null };
    var PREF = {}; try { PREF = JSON.parse(localStorage.getItem('nk_ed_pref') || '{}') || {}; } catch (e) {}
    if (COULEURS.indexOf(PREF.c) >= 0) E.couleur = PREF.c; if (PREF.cam === false) E.cam = false;
    function savePref() { try { localStorage.setItem('nk_ed_pref', JSON.stringify({ c: E.couleur, cam: E.cam, m: TU.m, inv: TU.inv })); } catch (e) {} }
    var vivant = true, raf = 0, recorder = null, chunks = [], camStream = null, camVid = null, mime = '', verrou = null, W = 0, H = 0, veille = 0;
    var finVoulue = false, erreurCapture = '', sauvegarde = Promise.resolve(), disqueOk = true;
    var imageSale = true, frameId = null, dernierRendu = -Infinity, prochaineInterface = 0;
    var modeFluide = false, cadenceReduite = false, debitVideo = null, surcharge = 0;
    var pointeurSouris = null;
    var stockage = window.neykraVideoCoach;
    var px = document.createElement('canvas'), pctx = px.getContext('2d');

    var ov = document.createElement('div');
    ov.className = 'ed';
    /* Le zoom à deux doigts ne doit agir que dans l'aperçu : on bloque le zoom de la page (sinon les menus sortent de l'écran). */
    var vpMeta = document.querySelector('meta[name="viewport"]'), vpAvant = vpMeta ? vpMeta.getAttribute('content') : null;
    if (vpMeta) vpMeta.setAttribute('content', 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover');
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (n) { ov.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
    ov.addEventListener('touchmove', function (e) { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    ov.addEventListener('dblclick', function (e) { e.preventDefault(); });
    ov.innerHTML =
      '<div class="ed-haut"><button id="ed-x">Fermer</button><b>Correction annotée</b><button id="ed-tu" hidden>📺 Tutoriel</button><span class="ed-t" id="ed-chr"></span></div>' +
      '<div class="ed-mid"><div class="ed-rail g" id="ed-gauche"></div><div class="ed-zone" id="ed-zone"><div class="ed-cv"><canvas id="ed-c" width="720" height="1280"></canvas></div></div><div class="ed-rail d" id="ed-outils"></div></div>' +
      '<div class="ed-bas" id="ed-bas">' +
                '<div class="ed-ligne"><button id="ed-pp" style="min-width:56px">▶</button><button id="ed-m5" style="display:none">−5 s</button><input type="range" id="ed-seek" min="0" max="1000" value="0"><button id="ed-p5" style="display:none">+5 s</button><span class="ed-t" id="ed-tps">0:00</span></div>' +
        '<div class="ed-ligne" id="ed-vit"></div>' +
        '<div class="ed-ligne"><label><input type="checkbox" id="ed-cam" checked><span id="ed-camt">Caméra + micro</span></label><button class="rec" id="ed-rec" style="flex:1">● Enregistrer ma correction</button><button id="ed-camb" hidden>📷 Caméra</button><button id="ed-camf" hidden>⤢ Plein écran</button></div>' +
        '<div class="lib" id="ed-msg">Dessine sur la vidéo (pince à deux doigts pour zoomer ; avec « Main », un doigt déplace l’image), puis appuie sur Enregistrer et explique à voix haute : tout est capturé dans une seule vidéo.</div>' +
      '</div>';
    document.body.appendChild(ov);
    if (cfg.info) { var di = document.createElement('div'); di.className = 'ed-info'; di.textContent = cfg.info; ov.insertBefore(di, ov.children[1]); }
    var $ = function (s) { return ov.querySelector(s); };

    var c = $('#ed-c'), ctx = c.getContext('2d', { alpha: false });
    var vd = document.createElement('video');
    vd.muted = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.preload = 'auto';
    vd.style.cssText = 'position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0';
    ov.appendChild(vd);
    vd.src = cfg.url;

    function msg(t, ko) { var m = $('#ed-msg'); if (m) { m.textContent = t; m.style.color = ko ? '#ff6b6b' : ''; } }

    /* ----- Outils ----- */
    function barreOutils() {
      var btn = function (o) { return '<button data-o="' + o[0] + '"' + (E.outil === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; };
      var h = OUTILS.map(function (o, i) { return (i === 5 ? '<button id="ed-undo" aria-label="Annuler" style="font-size:22px">↶</button>' : '') + btn(o); }).join('');
      if (ANGLES[E.outil]) h += '<button id="ed-sens">Sens ' + (E.sens > 0 ? '↻' : '↺') + '</button>';
      $('#ed-outils').innerHTML = h;
      $('#ed-gauche').innerHTML = COULEURS.map(function (k) { return '<button class="pt' + (E.couleur === k ? ' on' : '') + '" data-k="' + k + '" style="background:' + k + '" aria-label="Couleur"></button>'; }).join('');
      ov.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { E.outil = b.dataset.o; E.ang.p = []; imageSale = true; barreOutils(); }; });
      ov.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { E.couleur = b.dataset.k; imageSale = true; savePref(); barreOutils(); }; });
      var sn = $('#ed-sens'); if (sn) sn.onclick = function () { E.sens = -E.sens; barreOutils(); };
      $('#ed-undo').onclick = function () { if (E.ang.p.length) E.ang.p.pop(); else E.traits.pop(); imageSale = true; };
    }
    barreOutils();

    /* ----- Dessin (coordonnées « monde » = image de la vidéo ; le zoom ne déplace pas les dessins par rapport à elle) ----- */
    function lw() { return Math.max(3, W / 120) / E.vue.k; }
    function etiquette(txt, x, y) {
      var f = Math.round(W / 22 / E.vue.k);
      ctx.font = '700 ' + f + 'px -apple-system, Helvetica, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = f / 5; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(txt, x, y);
      ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y);
    }
    function secteur(V, A, B, txt, droit, col) {
      var a1 = Math.atan2(A[1] - V[1], A[0] - V[0]), a2 = Math.atan2(B[1] - V[1], B[0] - V[0]), d = a2 - a1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d <= -Math.PI) d += 2 * Math.PI;
      var r = Math.min(Math.min(dist(A, V), dist(B, V)) * 0.45, W / 8), k = E.vue.k;
      ctx.strokeStyle = col; ctx.lineWidth = lw();
      ctx.beginPath();
      if (droit) {
        var s = r * 0.7, u1 = [Math.cos(a1), Math.sin(a1)], u2 = [Math.cos(a2), Math.sin(a2)];
        ctx.moveTo(V[0] + s * u1[0], V[1] + s * u1[1]);
        ctx.lineTo(V[0] + s * u1[0] + s * u2[0], V[1] + s * u1[1] + s * u2[1]);
        ctx.lineTo(V[0] + s * u2[0], V[1] + s * u2[1]);
      } else ctx.arc(V[0], V[1], r, a1, a1 + d, d < 0);
      ctx.stroke();
      var am = a1 + d / 2, rl = r + W / 22 / k * 1.1;
      etiquette(txt, V[0] + rl * Math.cos(am), V[1] + rl * Math.sin(am));
    }
    function flou(a, b) {
      var x0 = Math.max(0, Math.min(a[0], b[0])), y0 = Math.max(0, Math.min(a[1], b[1])), x1 = Math.min(W, Math.max(a[0], b[0])), y1 = Math.min(H, Math.max(a[1], b[1]));
      var w = x1 - x0, h = y1 - y0;
      if (w < 4 || h < 4) return;
      var B = Math.max(6, W / 50), pw = Math.max(2, Math.ceil(w / B)), ph = Math.max(2, Math.ceil(h / B));
      px.width = pw; px.height = ph;
      var vw = vd.videoWidth || W, vh = vd.videoHeight || H;
      try { pctx.drawImage(vd, x0 * vw / W, y0 * vh / H, w * vw / W, h * vh / H, 0, 0, pw, ph); } catch (e) { return; }
      ctx.save(); ctx.beginPath(); ctx.ellipse(x0 + w / 2, y0 + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2); ctx.clip();
      ctx.imageSmoothingEnabled = false; ctx.drawImage(px, x0, y0, w, h); ctx.restore();
    }
    function tracer(t) {
      var p = t.p, L0 = lw(), k = E.vue.k;
      if (!p.length) return;
      ctx.strokeStyle = t.c; ctx.fillStyle = t.c; ctx.lineWidth = L0; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (t.o === 'flou') { flou(p[0], p[p.length - 1]); return; }
      if (t.o === 'texte') { var ft = Math.round(W / 20 / k); ctx.font = '800 ' + ft + 'px sans-serif'; ctx.textBaseline = 'middle'; ctx.lineWidth = Math.max(2, ft / 5); ctx.strokeStyle = '#000'; ctx.strokeText(t.t, p[0][0], p[0][1]); ctx.fillText(t.t, p[0][0], p[0][1]); return; }
      ctx.beginPath();
      if (t.o === 'stylo') {
        ctx.moveTo(p[0][0], p[0][1]);
        for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
        if (p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
        ctx.stroke();
      } else if (t.o === 'pointille') {
        var d0 = p[0], d1 = p[p.length - 1];
        if (dist(d0, d1) < 4) return;
        ctx.setLineDash([L0 * 2.5, L0 * 2.5]); ctx.moveTo(d0[0], d0[1]); ctx.lineTo(d1[0], d1[1]); ctx.stroke(); ctx.setLineDash([]);
      } else if (t.o === 'plomb' || t.o === 'niveau') {
        var q9 = p[p.length - 1]; ctx.lineWidth = Math.max(2, L0 * 0.6);
        if (t.o === 'plomb') { ctx.moveTo(q9[0], 0); ctx.lineTo(q9[0], H); } else { ctx.moveTo(0, q9[1]); ctx.lineTo(W, q9[1]); }
        ctx.stroke();
      } else if (t.o === 'fleche') {
        var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
        if (L < 4) return;
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        var ang = Math.atan2(dy, dx), tete = Math.min(W / 16 / k, L * 0.5);
        ctx.beginPath();
        ctx.moveTo(b[0], b[1]);
        ctx.lineTo(b[0] - tete * Math.cos(ang - 0.45), b[1] - tete * Math.sin(ang - 0.45));
        ctx.lineTo(b[0] - tete * Math.cos(ang + 0.45), b[1] - tete * Math.sin(ang + 0.45));
        ctx.closePath(); ctx.fill();
      } else if (t.o === 'cercle') {
        var a2 = p[0], b2 = p[p.length - 1];
        ctx.ellipse((a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2, Math.max(1, Math.abs(b2[0] - a2[0]) / 2), Math.max(1, Math.abs(b2[1] - a2[1]) / 2), 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (ANGLES[t.o]) {
        var deg = ANGLES[t.o], V = p[0], A = p[p.length - 1], ex = A[0] - V[0], ey = A[1] - V[1], LL = Math.sqrt(ex * ex + ey * ey);
        if (LL < 4) return;
        var a0 = Math.atan2(ey, ex), a1 = a0 + (t.s || 1) * deg * Math.PI / 180, B = [V[0] + LL * Math.cos(a1), V[1] + LL * Math.sin(a1)];
        ctx.moveTo(A[0], A[1]); ctx.lineTo(V[0], V[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
        secteur(V, A, B, deg + '°', deg === 90, t.c);
      } else if (t.o === 'angle') {
        ctx.moveTo(p[0][0], p[0][1]);
        if (p[1]) ctx.lineTo(p[1][0], p[1][1]);
        if (p[2]) ctx.lineTo(p[2][0], p[2][1]);
        ctx.stroke();
        p.forEach(function (q) { ctx.beginPath(); ctx.arc(q[0], q[1], L0 * 1.7, 0, Math.PI * 2); ctx.fill(); });
        if (p.length === 3 && dist(p[0], p[1]) > 2 && dist(p[2], p[1]) > 2) {
          var m = Math.atan2(p[2][1] - p[1][1], p[2][0] - p[1][0]) - Math.atan2(p[0][1] - p[1][1], p[0][0] - p[1][0]);
          while (m > Math.PI) m -= 2 * Math.PI;
          while (m < -Math.PI) m += 2 * Math.PI;
          secteur(p[1], p[0], p[2], Math.round(Math.abs(m) * 180 / Math.PI) + '°', false, t.c);
        }
      }
    }
    function tailleVignette() { return Math.round(Math.min(W * 0.225, H / 2)); }
    function vignetteCamera() {
      if (!E.camOn || !camVid || camVid.readyState < 2 || !camVid.videoWidth) return;
      if (E.camPlein) {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        var kk = Math.min(W / camVid.videoWidth, H / camVid.videoHeight), ww = camVid.videoWidth * kk, hh = camVid.videoHeight * kk;
        ctx.drawImage(camVid, (W - ww) / 2, (H - hh) / 2, ww, hh);
        return;
      }
      var d = tailleVignette(), x = W - d;
      var s = Math.min(camVid.videoWidth, camVid.videoHeight);
      ctx.drawImage(camVid, (camVid.videoWidth - s) / 2, (camVid.videoHeight - s) / 2, s, s, x, 0, d, d);
    }
    function tracerPointeurSouris() {
      if (!pointeurSouris || E.camPlein) return;
      var rayon = Math.max(8, Math.min(W, H) / 46);
      ctx.save();
      ctx.beginPath();
      ctx.arc(pointeurSouris[0], pointeurSouris[1], rayon, 0, Math.PI * 2);
      ctx.strokeStyle = '#05152b'; ctx.lineWidth = rayon * 0.56; ctx.stroke();
      ctx.strokeStyle = '#58baff'; ctx.lineWidth = rayon * 0.32; ctx.stroke();
      ctx.restore();
    }
    function majCamBtn() {
      var b = $('#ed-camb'), f = $('#ed-camf'); if (!b || !f) return;
      b.hidden = f.hidden = !E.rec || !camVid;
      b.textContent = E.camOn ? '📷 Retirer la caméra' : '📷 Afficher la caméra';
      f.textContent = E.camPlein ? '⤡ Réduire' : '⤢ Caméra plein écran';
      f.disabled = !E.camOn; b.classList.toggle('on', !!E.camOn); imageSale = true;
    }
    function tailleCanvas(max) {
      var echelle = Math.min(1, max / Math.max(W, H));
      var w = Math.max(2, Math.round(W * echelle / 2) * 2);
      var h = Math.max(2, Math.round(H * echelle / 2) * 2);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      imageSale = true;
    }

    function peindre() {
      if (!W || vd.readyState < 2) return;
      var v = E.vue, sx = c.width / W, sy = c.height / H;
      ctx.setTransform(sx * v.k, 0, 0, sy * v.k, sx * v.x, sy * v.y);
      try { ctx.drawImage(vd, 0, 0, W, H); } catch (e) { return; }
      E.traits.forEach(function (t) { try { tracer(t); } catch (e) {} });
      try {
        if (E.cour && E.cour.o !== 'angle') tracer(E.cour);
        if (E.ang.p.length || (E.cour && E.cour.o === 'angle')) tracer({ o: 'angle', c: E.couleur, p: E.ang.p.concat(E.cour && E.cour.o === 'angle' ? E.cour.p : []) });
        ctx.setTransform(sx, 0, 0, sy, 0, 0);
        vignetteCamera();
        tracerPointeurSouris();
      } catch (e) {}
    }

    function imageRecue() {
      if (!vivant || E.blob) return;
      imageSale = true;
      frameId = vd.requestVideoFrameCallback(imageRecue);
    }
    function arreterBoucle() {
      cancelAnimationFrame(raf);
      if (frameId !== null) vd.cancelVideoFrameCallback(frameId);
      frameId = null;
    }
    if (vd.requestVideoFrameCallback && vd.cancelVideoFrameCallback) frameId = vd.requestVideoFrameCallback(imageRecue);
    ['loadeddata', 'seeked', 'pause'].forEach(function (n) {
      vd.addEventListener(n, function () { imageSale = true; });
    });

    function boucle(instant) {
      if (!vivant) return;
      var segment = E.segment;
      if (segment && !vd.paused && !vd.seeking && !scrub && !sautRAF &&
          (vd.currentTime < segment.a - 0.03 || vd.currentTime >= segment.b)) {
        E.fige = 0;
        vd.currentTime = segment.a;
      }
      if (instant - dernierRendu >= (E.rec ? (cadenceReduite ? 40 : 31) : 15) &&
          (imageSale || (frameId === null && !vd.paused) || (E.rec && ((camVid && camVid.readyState >= 2) || instant - dernierRendu >= 500)))) {
        dernierRendu = instant;
        imageSale = false;
        peindre();
      }
      if (instant >= prochaineInterface) {
        prochaineInterface = instant + 100;
        var dur = vd.duration || 0, t = $('#ed-tps'), txt = fmt(vd.currentTime) + ' / ' + fmt(dur);
        if (t && t.textContent !== txt) t.textContent = txt;
        var sk = $('#ed-seek'), position = Math.round(vd.currentTime / dur * 1000);
        if (sk && dur && document.activeElement !== sk && !scrub && Number(sk.value) !== position) sk.value = position;
        var pp = $('#ed-pp'), pp2 = $('#ed-pp2'), lecture = vd.paused ? '▶' : '❚❚';
        if (pp && pp.textContent !== lecture) pp.textContent = lecture;
        if (pp2 && pp2.textContent !== lecture) pp2.textContent = lecture;
        var z = $('#ed-zoom'), tz = 'Zoom ×' + E.vue.k.toFixed(1).replace('.', ',');
        if (z && z.textContent !== tz) z.textContent = tz;
        if (E.rec) {
          var chrono = $('#ed-chr'), secondes = fmt((Date.now() - E.t0) / 1000);
          if (Date.now() - (E.derChunk || E.t0) > 8000) { if (!E.alerteFige) { E.alerteFige = true; try { if (recorder && recorder.state === 'recording') recorder.requestData(); } catch (x) {} msg('Attention : la capture ne reçoit plus de données depuis 8 secondes. Arrête l’enregistrement et vérifie la prise : ce qui suit ne sera pas dans la vidéo.', true); } } else E.alerteFige = false;
          if (chrono && E.alerteFige) { chrono.dataset.temps = secondes; chrono.innerHTML = '<span class="pt-rec"></span>⚠ ' + secondes; }
          if (chrono && chrono.dataset.temps !== secondes) {
            chrono.dataset.temps = secondes;
            chrono.innerHTML = '<span class="pt-rec"></span>' + secondes;
          }
        }
      }
      raf = requestAnimationFrame(boucle);
    }

    vd.addEventListener('loadedmetadata', function () {
      var vw = vd.videoWidth || 720, vh = vd.videoHeight || 1280, s = Math.min(1, 1920 / Math.max(vw, vh));
      W = Math.max(2, Math.round(vw * s / 2) * 2); H = Math.max(2, Math.round(vh * s / 2) * 2);
      if (!E.rec) tailleCanvas(1920);
      vd.playbackRate = E.vit;
      var rp = E.reprise; E.reprise = null;
      try { vd.currentTime = rp ? rp.t : 0.05; } catch (e) {}
      if (rp) { if (rp.lect) vd.play().catch(function () {}); msg('Vidéo rechargée ✓ (tes dessins et ta prise sont conservés)'); }
    });
    function recharger() {
      if (E.rech) return; E.rech = true;
      E.reprise = { t: vd.currentTime || 0, lect: !vd.paused };
      msg('Rechargement de la vidéo…');
      try { vd.pause(); vd.removeAttribute('src'); vd.load(); vd.src = cfg.url; vd.load(); } catch (e) {}
      setTimeout(function () { E.rech = false; }, 2500);
    }
    vd.addEventListener('error', function () { msg('Impossible de lire cette vidéo dans l’éditeur. Ferme et réessaie.', true); });
    raf = requestAnimationFrame(boucle);

    /* Si l'app passe en arrière-plan pendant la prise, on met l'enregistrement en pause (sinon l'iPad gèle la capture en silence) puis on reprend. */
    var pauseDepuis = 0;
    function visibilite() {
      if (!vivant || !E.rec || !recorder) return;
      if (document.hidden && recorder.state === 'recording') { try { recorder.pause(); pauseDepuis = Date.now(); } catch (e) {} }
      else if (!document.hidden && recorder.state === 'paused') { try { recorder.resume(); E.t0 += Date.now() - pauseDepuis; msg('Enregistrement repris après une pause de ' + fmt((Date.now() - pauseDepuis) / 1000) + ' (l’app était passée en arrière-plan).', true); } catch (e) {} }
    }
    document.addEventListener('visibilitychange', visibilite);

    /* Surveillance : si la vidéo du client est censée jouer mais n'avance plus, on prévient au lieu de laisser une image figée. */
    veille = setInterval(function () {
      if (!vivant || E.blob) return;
      if (!vd.paused && !vd.ended && Math.abs(vd.currentTime - E.lastT) < 0.01) {
        E.fige++;
        if (E.fige === 2) { vd.play().catch(function () {}); }
        if (E.fige === 3 && (E.auto = (E.auto || 0) + 1) <= 2) { recharger(); }
        else if (E.fige === 3 && !erreurCapture) msg('Lecture source bloquée à ' + fmt(vd.currentTime) + '. Mets la vidéo en pause puis reprends la lecture. La prise peut être arrêtée et sauvegardée.', true);
      } else E.fige = 0;
      E.lastT = vd.currentTime;
      if (cadenceReduite || (!E.rec && modeFluide) || vd.paused || vd.seeking || vd.ended || !vd.getVideoPlaybackQuality) {
        debitVideo = null;
        surcharge = 0;
        return;
      }
      var q = vd.getVideoPlaybackQuality(), precedent = debitVideo;
      debitVideo = q;
      if (!precedent) return;
      var total = q.totalVideoFrames - precedent.totalVideoFrames;
      var perdu = q.droppedVideoFrames - precedent.droppedVideoFrames;
      surcharge = total >= 12 && perdu / total >= 0.18 ? surcharge + 1 : 0;
      if (surcharge >= 2) {
        if (E.rec) {
          cadenceReduite = true;
          if (!erreurCapture) msg('Mode fluide activé. L’enregistrement continue.');
        } else {
          modeFluide = true;
          tailleCanvas(1280);
          msg('Mode fluide activé pour cette vidéo.');
        }
      }
    }, 1500);

    /* ----- Pointeurs : un doigt ou le stylet dessine, deux doigts zooment / déplacent ----- */
    function ecran(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
    function masquerPointeurSouris() {
      if (!pointeurSouris) return;
      pointeurSouris = null;
      imageSale = true;
    }
    function suivrePointeurSouris(e, position) {
      if (e.pointerType !== 'mouse') { masquerPointeurSouris(); return; }
      var x = position[0], y = position[1];
      if (!(x >= 0 && x < W && y >= 0 && y < H)) { masquerPointeurSouris(); return; }
      pointeurSouris = position;
      imageSale = true;
    }
    function monde(s) { var v = E.vue; return [(s[0] - v.x) / v.k, (s[1] - v.y) / v.k]; }
    function borner() {
      var v = E.vue;
      v.k = Math.max(1, Math.min(ZMAX, v.k));
      v.x = Math.min(0, Math.max(W - W * v.k, v.x)); v.y = Math.min(0, Math.max(H - H * v.k, v.y));
    }
    function touches() { return Object.keys(E.pts).filter(function (i) { return E.pts[i].t === 'touch'; }); }
    function debutGeste() {
      var t = touches(); if (t.length < 2) return null;
      var a = E.pts[t[0]].s, b = E.pts[t[1]].s, v = E.vue, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      return { i: [t[0], t[1]], d0: Math.max(10, dist(a, b)), w0: [(m[0] - v.x) / v.k, (m[1] - v.y) / v.k], k0: v.k };
    }
    function majGeste() {
      var g = E.geste; if (!g || !E.pts[g.i[0]] || !E.pts[g.i[1]]) return;
      var a = E.pts[g.i[0]].s, b = E.pts[g.i[1]].s, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], v = E.vue;
      v.k = Math.max(1, Math.min(ZMAX, g.k0 * dist(a, b) / g.d0));
      v.x = m[0] - g.w0[0] * v.k; v.y = m[1] - g.w0[1] * v.k; borner();
    }
    c.addEventListener('pointerdown', function (e) {
      if (E.blob) return;
      var s = ecran(e);
      suivrePointeurSouris(e, s);
      if (E.rec && E.camOn && camVid && camVid.readyState >= 2 && camVid.videoWidth) {
        var d = tailleVignette();
        if (E.camPlein || (s[0] >= W - d && s[1] < d)) {
          e.preventDefault(); E.camPlein = !E.camPlein; majCamBtn(); try { if (window.NK_SON) window.NK_SON.jouer('clic'); } catch (x) {} return;
        }
      }
      imageSale = true;
      if (e.pointerType === 'pen') E.penVu = true;
      e.preventDefault();
      try { c.setPointerCapture(e.pointerId); } catch (x) {}
      E.pts[e.pointerId] = { s: s, t: e.pointerType };
      if (e.pointerType === 'touch' && touches().length >= 2) { E.cour = null; E.geste = debutGeste(); return; }
      if (e.pointerType === 'touch' && E.penVu) return;
      if (E.geste) return;
      if (E.outil === 'main') { E.tap = { id: e.pointerId, s: s, x0: E.vue.x, y0: E.vue.y }; return; }
      if (E.outil === 'texte') { E.tapT = { id: e.pointerId, s: s }; return; }
      if (!E.rec && !vd.paused) vd.pause();
      E.cour = { o: E.outil, c: E.couleur, s: E.sens, p: [monde(s)], id: e.pointerId };
    });
    c.addEventListener('pointermove', function (e) {
      var s = ecran(e);
      suivrePointeurSouris(e, s);
      var q0 = E.pts[e.pointerId]; if (!q0) return;
      e.preventDefault();
      q0.s = s;
      imageSale = true;
      if (E.geste) { majGeste(); return; }
      /* Outil « Main » : un doigt déplace l'image zoomée. */
      if (E.tap && E.tap.id === e.pointerId && E.vue.k > 1.001) {
        var dx = q0.s[0] - E.tap.s[0], dy = q0.s[1] - E.tap.s[1];
        if (E.tap.pan || Math.abs(dx) + Math.abs(dy) > 14) { E.tap.pan = true; E.vue.x = E.tap.x0 + dx; E.vue.y = E.tap.y0 + dy; borner(); }
        return;
      }
      if (!E.cour || E.cour.id !== e.pointerId) return;
      var q = monde(q0.s);
      if (E.cour.o === 'stylo') E.cour.p.push(q); else if (E.cour.o === 'angle' || E.cour.o === 'plomb' || E.cour.o === 'niveau') E.cour.p = [q]; else E.cour.p = [E.cour.p[0], q];
    });
    function fin(e) {
      var t = E.cour;
      if (!t || (e && t.id !== e.pointerId)) return;
      E.cour = null;
      if (t.o === 'angle') {
        E.ang.p.push(t.p[t.p.length - 1]);
        if (E.ang.p.length >= 3) { E.traits.push({ o: 'angle', c: t.c, p: E.ang.p.slice(0, 3) }); E.ang.p = []; }
        return;
      }
      if (t.o === 'plomb' || t.o === 'niveau') { E.traits.push({ o: t.o, c: t.c, p: [t.p[t.p.length - 1]] }); return; }
      if (t.o !== 'stylo' && t.p.length > 1 && dist(t.p[0], t.p[t.p.length - 1]) * E.vue.k < 6) return;
      if (t.o !== 'stylo' && t.p.length < 2) return;
      if (t.p.length) E.traits.push({ o: t.o, c: t.c, s: t.s, p: t.p });
    }
    function relache(e) {
      imageSale = true;
      if (e.type === 'pointercancel') masquerPointeurSouris();
      else if (e.pointerType === 'mouse') suivrePointeurSouris(e, ecran(e));
      if (E.tapT && E.tapT.id === e.pointerId) { var qT = ecran(e), tT = E.tapT; E.tapT = null; if (e.type === 'pointerup' && dist(qT, tT.s) < 14) { var tx = window.prompt('Texte à écrire sur la vidéo :', ''); if (tx && tx.trim()) E.traits.push({ o: 'texte', c: E.couleur, p: [monde(tT.s)], t: tx.trim().slice(0, 40) }); } }
      if (E.tap && E.tap.id === e.pointerId) { var q9 = ecran(e); if (dist(q9, E.tap.s) < 14 && e.type === 'pointerup') { if (vd.paused) vd.play().catch(function () {}); else vd.pause(); } E.tap = null; }
      delete E.pts[e.pointerId];
      if (E.geste) { if (touches().length < 2) E.geste = null; E.cour = null; return; }
      fin(e);
    }
    c.addEventListener('pointerup', relache);
    c.addEventListener('pointercancel', relache);
    c.addEventListener('pointerleave', masquerPointeurSouris);
    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    c.addEventListener('gesturestart', function (e) { e.preventDefault(); });
    c.addEventListener('wheel', function (e) {
      e.preventDefault();
      var s = ecran(e), w = monde(s), v = E.vue;
      v.k = Math.max(1, Math.min(ZMAX, v.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15)));
      v.x = s[0] - w[0] * v.k; v.y = s[1] - w[1] * v.k; borner(); imageSale = true;
    }, { passive: false });

    /* ----- Lecture ----- */
    $('#ed-pp').onclick = function () { if (vd.paused) vd.play().catch(function () {}); else vd.pause(); };
    $('#ed-m5').onclick = function () { vd.currentTime = Math.max(0, vd.currentTime - 5); };
    $('#ed-p5').onclick = function () { vd.currentTime = Math.min(vd.duration || 0, vd.currentTime + 5); };
    var scrub = false, sautRAF = 0;
    var seek = $('#ed-seek');
    seek.addEventListener('pointerdown', function () { scrub = true; });
    seek.addEventListener('lostpointercapture', function () { scrub = false; });
    seek.addEventListener('pointerup', function () { scrub = false; });
    seek.addEventListener('pointercancel', function () { scrub = false; });
    seek.oninput = function () {
      if (!vd.duration || sautRAF) return;
      sautRAF = requestAnimationFrame(function () {
        sautRAF = 0;
        vd.currentTime = seek.value / 1000 * vd.duration;
      });
    };
    $('#ed-camb').onclick = function () { E.camOn = !E.camOn; if (!E.camOn) E.camPlein = false; majCamBtn(); };
    $('#ed-camf').onclick = function () { E.camPlein = !E.camPlein; majCamBtn(); };
    $('#ed-cam').onchange = function () { E.cam = this.checked; $('#ed-camt').textContent = this.checked ? 'Caméra + micro' : 'Micro seul (caméra au toucher)'; savePref(); };
    if (!E.cam) { $('#ed-cam').checked = false; $('#ed-camt').textContent = 'Micro seul (caméra au toucher)'; }
    vd.addEventListener('ended', function () {
      if (!E.segment || !vivant) return;
      E.fige = 0;
      vd.currentTime = E.segment.a;
      vd.play().catch(function () {});
    });
    function repereLisible(t) {
      return fmt(t) + ',' + (Math.floor(t * 10) % 10);
    }

    function barreVitesse() {
      $('#ed-vit').innerHTML = '' + VITESSES.map(function (v) { return '<button data-v="' + v + '"' + (E.vit === v ? ' class="on"' : '') + '>' + (v < 1 ? '÷' + (1 / v) : '×' + v).replace('.', ',') + '</button>'; }).join('');
      $('#ed-vit').insertAdjacentHTML('beforeend', '<button id="ed-i-" aria-label="Image précédente">‹ Img</button><button id="ed-i+" aria-label="Image suivante">Img ›</button><button id="ed-pp2" aria-label="Lecture ou pause" style="min-width:56px">❚❚</button>');
      $('#ed-pp2').onclick = function () { if (vd.paused) vd.play().catch(function () {}); else vd.pause(); };
      $('#ed-vit').insertAdjacentHTML('beforeend', '<button id="ed-mk">⚑ Repère</button>' + E.marks.map(function (t, i) { return '<button data-mk="' + i + '">' + fmt(t) + '</button>'; }).join('') + (E.marks.length ? '<button id="ed-mkx">✕</button>' : '') + '<button id="ed-rl" aria-label="Recharger la vidéo">↻ Vidéo</button>');
      $('#ed-rl').onclick = recharger;
      var bas = $('#ed-vit'), premier = E.marks[0], dernier = E.marks[E.marks.length - 1];
      if (dernier - premier >= 0.1) {
        bas.insertAdjacentHTML('beforeend', '<button id="ed-loop" aria-pressed="' + !!E.segment + '"' +
          (E.segment ? ' class="on">Arrêter la boucle' : '>↻ Boucle A–B') + '</button>');
        $('#ed-loop').onclick = function () {
          var active = !E.segment;
          E.segment = active ? { a: premier, b: E.marks.find(function (t) { return t - premier >= 0.1; }) } : null;
          if (active) {
            vd.currentTime = E.segment.a;
            vd.play().catch(function () {});
          }
          barreVitesse();
          $('#ed-loop').focus({ preventScroll: true });
        };
      }
      if (E.segment) {
        var bornes = [['a', 'Début'], ['b', 'Fin']].map(function (item) {
          var k = item[0];
          var options = E.marks.map(function (t, i) {
            var possible = k === 'a' ? dernier - t >= 0.1 : t - premier >= 0.1;
            return possible ? '<option value="' + i + '"' + (t === E.segment[k] ? ' selected' : '') + '>' + repereLisible(t) + '</option>' : '';
          }).join('');
          return '<label>' + item[1] + ' <select id="ed-loop-' + k + '">' + options + '</select></label>';
        });
        bas.insertAdjacentHTML('beforeend', bornes.join(''));
        ['a', 'b'].forEach(function (k) {
          $('#ed-loop-' + k).onchange = function () {
            var t = E.marks[Number(this.value)];
            E.segment[k] = t;
            if (E.segment.b - E.segment.a < 0.1) {
              var voisin = k === 'a' ? E.marks.find(function (r) { return r - t >= 0.1; }) :
                E.marks.slice().reverse().find(function (r) { return t - r >= 0.1; });
              E.segment[k === 'a' ? 'b' : 'a'] = voisin;
            }
            vd.currentTime = E.segment.a;
            barreVitesse();
            $('#ed-loop-' + k).focus({ preventScroll: true });
          };
        });
      }
      $('#ed-mk').onclick = function () {
        var t = vd.currentTime;
        if (E.marks.some(function (r) { return Math.abs(r - t) < 0.1; })) return;
        E.marks.push(t);
        E.marks.sort(function (a, b) { return a - b; });
        barreVitesse();
      };
      ov.querySelectorAll('[data-mk]').forEach(function (b) { b.onclick = function () { vd.pause(); vd.currentTime = E.marks[Number(b.dataset.mk)]; }; });
      var mx = $('#ed-mkx'); if (mx) mx.onclick = function () { E.marks = []; E.segment = null; barreVitesse(); };
      function pas(d) { vd.pause(); vd.currentTime = Math.max(0, Math.min(vd.duration || 0, vd.currentTime + d / 30)); }
      $('#ed-i-').onclick = function () { pas(-1); }; ov.querySelector('[id="ed-i+"]').onclick = function () { pas(1); };
      ov.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { var vv = Number(b.dataset.v); E.vit = (E.vit === vv) ? 1 : vv; vd.playbackRate = E.vit; barreVitesse(); }; });
    }
    barreVitesse();

    /* ----- Tutoriel YouTube à côté de la vidéo du client (affichage seulement : YouTube interdit de dessiner dessus ou de l'enregistrer) ----- */
    var TU = { i: 0, m: PREF.m || '', inv: !!PREF.inv };
    function norm(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
    function trierTutos(L) {
      var m = /Exercice\s*:\s*([^\n]+)/i.exec(cfg.info || ''), cible = norm(m ? m[1] : ''), jet = cible ? cible.split(' ').filter(function (w) { return w.length > 2; }) : [];
      var sc = L.map(function (t, i) {
        var n = norm(t.exo), s = 0;
        if (cible && n === cible) s = 1000; else if (cible && n && (n.indexOf(cible) >= 0 || cible.indexOf(n) >= 0)) s = 500;
        else jet.forEach(function (w) { if (n.indexOf(w) >= 0) s += 10; });
        t.exact = s >= 500; return { t: t, s: s, i: i };
      });
      sc.sort(function (a, b) { return b.s - a.s || a.i - b.i; });
      return sc.map(function (x) { return x.t; });
    }
    function optsTuto(q) {
      var L = cfg.tutos || [], k = norm(q);
      return L.map(function (t, i) { return [t, i, norm(t.exo)]; }).filter(function (a) { return !k || a[2].indexOf(k) >= 0; })
        .sort(function (a, b) { return (k && b[2].indexOf(k) === 0) - (k && a[2].indexOf(k) === 0) || a[1] - b[1]; })
        .map(function (a) { return '<option value="' + a[1] + '"' + (a[1] === TU.i ? ' selected' : '') + '>' + (a[0].exact ? '★ ' : '') + String(a[0].exo || '').replace(/[&<>"]/g, '') + '</option>'; }).join('');
    }
    function majDispo() { var z = $('#ed-zone'); z.classList.remove('mh', 'mv', 'inv'); if (TU.m) z.classList.add(TU.m); if (TU.inv) z.classList.add('inv'); savePref(); window.dispatchEvent(new Event('resize')); }
    function idYt(u) { var m = String(u || '').match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : ''; }
    function cmdYt(func, args) { var f = ov.querySelector('#ed-tf iframe'); if (f && f.contentWindow) { try { f.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), '*'); } catch (e) {} } }
    function panneauTuto() {
      var z = $('#ed-zone'), p = $('#ed-tuto'), L = cfg.tutos || [];
      if (p) { cmdYt('pauseVideo'); var tb0 = $('#ed-tv'); if (tb0) tb0.remove(); p.remove(); z.classList.remove('tuto', 'mh', 'mv', 'inv'); window.dispatchEvent(new Event('resize')); $('#ed-tu').classList.remove('on'); return; }
      if (!L.length) return;
      p = document.createElement('div'); p.id = 'ed-tuto'; p.className = 'ed-tuto';
      var h = '';
      h += '<input id="ed-tq" type="search" placeholder="Rechercher un tutoriel (nom ou lettres)…" autocomplete="off" autocapitalize="off"><select id="ed-tsel">' + optsTuto('') + '</select>';
      h += '<div class="ed-tf" id="ed-tf"></div>';
      p.innerHTML = h;
      z.insertBefore(p, z.firstChild); z.classList.add('tuto'); $('#ed-tu').classList.add('on');
      var tbar = document.createElement('div'); tbar.className = 'ed-ligne'; tbar.id = 'ed-tv'; tbar.style.cssText = 'padding:2px 8px 4px'; ov.insertBefore(tbar, $('.ed-mid')); majDispo();
      chargeTuto();
      var sl = $('#ed-tsel'); if (sl) sl.onchange = function () { TU.i = Number(this.value) || 0; chargeTuto(); };
      var tq = $('#ed-tq');
      if (tq) {
        tq.oninput = function () { var s2 = $('#ed-tsel'); if (!s2) return; s2.innerHTML = optsTuto(tq.value); s2.size = tq.value ? Math.max(2, Math.min(6, s2.options.length)) : 1; };
        tq.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var s2 = $('#ed-tsel'); if (s2 && s2.options.length) { TU.i = Number(s2.options[0].value) || 0; s2.value = String(TU.i); chargeTuto(); tq.blur(); } } };
      }
    }
    function chargeTuto() {
      var t = (cfg.tutos || [])[TU.i], f = $('#ed-tf'); if (!t || !f) return;
      var id = idYt(t.url);
      f.innerHTML = id ? '<iframe src="https://www.youtube.com/embed/' + id + '?enablejsapi=1&playsinline=1&rel=0&origin=' + encodeURIComponent(location.origin) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>' : '<div class="lib" style="padding:10px">Lien YouTube non reconnu.</div>';
      $('#ed-tv').innerHTML = '<button id="ed-tpp">▶/❚❚</button>' + [0.25, 0.5, 1, 2].map(function (v) { return '<button data-tv="' + v + '">' + (v < 1 ? '÷' + (1 / v) : '×' + v) + '</button>'; }).join('') + '<button id="ed-both">▶▶ Les deux</button><button id="ed-dm">⇄ Côte à côte</button><button id="ed-dv">⇅ Empilées</button><button id="ed-di">↺ Inverser</button><a class="lib" target="_blank" rel="noopener" href="' + String(t.url).replace(/"/g, '') + '" style="align-self:center">Ouvrir sur YouTube</a>';
      var ts = false;
      $('#ed-dm').onclick = function () { TU.m = 'mh'; majDispo(); };
      $('#ed-dv').onclick = function () { TU.m = 'mv'; majDispo(); };
      $('#ed-di').onclick = function () { TU.inv = !TU.inv; if (!TU.m) TU.m = (window.innerHeight > window.innerWidth) ? 'mv' : 'mh'; majDispo(); };
      $('#ed-tpp').onclick = function () { ts = !ts; cmdYt(ts ? 'playVideo' : 'pauseVideo'); };
      ov.querySelectorAll('[data-tv]').forEach(function (b) { b.onclick = function () { cmdYt('setPlaybackRate', [Number(b.dataset.tv)]); }; });
      $('#ed-both').onclick = function () { cmdYt('playVideo'); ts = true; if (vd.paused) vd.play().catch(function () {}); };
    }
    if ($('#ed-tu')) {
      $('#ed-tu').onclick = panneauTuto;
      if (cfg.tutos && cfg.tutos.length) $('#ed-tu').hidden = false;
      Promise.resolve(cfg.tutosP).then(function (l) { if (l && l.length && $('#ed-tu')) { cfg.tutos = trierTutos(l); TU.i = 0; $('#ed-tu').hidden = false; if (!cfg.prise && !$('#ed-tuto') && !E.rec && !E.blob) panneauTuto(); } }).catch(function () {});
    }

    /* ----- Enregistrement ----- */
    function arreterCamera() {
      if (camStream) camStream.getTracks().forEach(function (t) { t.stop(); });
      camStream = null; camVid = null;
      if (verrou) { try { verrou.release(); } catch (e) {} verrou = null; }
    }
    function choisirMime() {
      if (typeof MediaRecorder === 'undefined') return null;
      for (var i = 0; i < MIMES.length; i++) { try { if (MediaRecorder.isTypeSupported(MIMES[i])) return MIMES[i]; } catch (e) {} }
      return '';
    }
    function demarrer() {
      if (E.rec || E.occupe || E.cd) return;
      E.cd = true; vd.pause();
      var rb0 = $('#ed-rec'), n = 3, zc = $('#ed-zone'), cd = document.createElement('div');
      cd.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:800 96px var(--font);color:#fff;text-shadow:0 2px 12px #000;pointer-events:none;z-index:5';
      zc.appendChild(cd); rb0.disabled = true;
      (function tic() { if (!vivant) return; if (n > 0) { cd.textContent = n; n--; setTimeout(tic, 1000); } else { cd.remove(); E.cd = false; rb0.disabled = false; demarrer0(); } })();
    }
    function demarrer0() {
      if (!vivant || E.rec || E.occupe) return;
      if (!W || vd.readyState < 2) { msg('Lecture source : attends que la première image soit disponible.', true); return; }
      mime = choisirMime();
      if (mime === null || !c.captureStream) { msg('Ce navigateur ne sait pas enregistrer la vidéo. Utilise Safari à jour sur iPad ou iPhone.', true); return; }
      var rb = $('#ed-rec'); rb.disabled = true;
      var md = navigator.mediaDevices;
      var essai = md && md.getUserMedia ? md.getUserMedia({ audio: true, video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 24 } } })
        .catch(function () { return md.getUserMedia({ audio: true, video: false }); })
        .catch(function () { return null; }) : Promise.resolve(null);
      essai.then(function (s) {
        if (!vivant) { if (s) s.getTracks().forEach(function (t) { t.stop(); }); return; }
        camStream = s;
        // Réduire la vidéo à la source pour accélérer l’envoi et la lecture côté client.
        tailleCanvas(modeFluide ? 960 : 1280);
        peindre();
        var flux = c.captureStream(30), micOk = false;
        var plafond = modeFluide ? 1050000 : 1650000;
        var debit = Math.min(plafond, Math.max(650000, Math.round(c.width * c.height * 2.1 / 50000) * 50000));
        if (s) {
          s.getAudioTracks().forEach(function (t) { flux.addTrack(t); micOk = true; });
          if (s.getVideoTracks().length) { camVid = document.createElement('video'); camVid.muted = true; camVid.playsInline = true; camVid.setAttribute('playsinline', ''); camVid.srcObject = new MediaStream(s.getVideoTracks()); camVid.play().catch(function () {}); }
        }
        if (!micOk) msg('Micro non autorisé : la correction sera enregistrée sans voix. Autorise le micro dans les réglages du navigateur pour parler.', true);
        else msg('Enregistrement en cours. Joue la vidéo, dessine, explique à voix haute.');
        chunks = [];
        try { recorder = new MediaRecorder(flux, mime ? { mimeType: mime, videoBitsPerSecond: debit, audioBitsPerSecond: 80000 } : { videoBitsPerSecond: debit, audioBitsPerSecond: 80000 }); }
        catch (e) { try { recorder = new MediaRecorder(flux); } catch (e2) { arreterCamera(); rb.disabled = false; msg('Enregistrement impossible sur cet appareil.', true); return; } }
        finVoulue = false; erreurCapture = ''; disqueOk = true;
        var type0 = recorder.mimeType || mime || 'video/mp4';
        sauvegarde = cfg.id ? stockage.debut(cfg.id, type0).catch(function () { disqueOk = false; }) : Promise.resolve();
        recorder.ondataavailable = function (ev) {
          if (!ev.data || !ev.data.size) return;
          E.derChunk = Date.now(); var n = chunks.push(ev.data) - 1;
          if (cfg.id) sauvegarde = sauvegarde.then(function () { if (disqueOk) return stockage.morceau(cfg.id, n, ev.data); }).catch(function () { disqueOk = false; });
        };
        recorder.onerror = function (ev) {
          erreurCapture = 'Capture interrompue : ' + (ev.error && ev.error.name || 'encodeur') + ' à ' + fmt((Date.now() - E.t0) / 1000) + '.';
          msg(erreurCapture, true);
        };
        recorder.onstop = apercu;
        try { recorder.start(2000); }
        catch (err) { arreterCamera(); rb.disabled = false; msg('Capture : démarrage refusé (' + err.name + ').', true); return; }
        E.rec = true; window.NK_REC = true; E.t0 = Date.now(); E.derChunk = Date.now(); E.alerteFige = false; imageSale = true;
        try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { if (vivant && E.rec) verrou = l; else l.release().catch(function () {}); }).catch(function () {}); } catch (e) {}
        rb.disabled = false; rb.textContent = '■ Arrêter l’enregistrement';
        $('#ed-cam').disabled = true;
        E.camOn = !!(E.cam && camVid); E.camPlein = false; majCamBtn();
      }).catch(function () { arreterCamera(); rb.disabled = false; msg('Capture : accès à la caméra ou au micro impossible.', true); });
    }
    function arreter() {
      if (!E.rec || !recorder) return;
      finVoulue = true; vd.pause();
      $('#ed-rec').disabled = true;
      if (recorder.state !== 'inactive') recorder.stop();
    }
    function lienTelechargement(nom) {
      var u = URL.createObjectURL(E.blob), a = document.createElement('a');
      a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      msg('Vidéo téléchargée.');
    }
    /* Menu de partage de l'appareil (« Enregistrer la vidéo », Instagram…) si disponible, sinon téléchargement classique. */
    function donner() {
      if (!E.blob) return;
      var type = (E.blob.type || 'video/mp4').split(';')[0], nom = 'NEYKRA - Correction.' + (/webm/.test(type) ? 'webm' : 'mp4'), fic = null;
      try { fic = new File([E.blob], nom, { type: type }); } catch (e) {}
      if (fic && navigator.share && navigator.canShare && navigator.canShare({ files: [fic] })) {
        navigator.share({ files: [fic] }).catch(function (e) { if (!e || e.name !== 'AbortError') lienTelechargement(nom); });
      } else lienTelechargement(nom);
    }
    function apercu() {
      if (!vivant) return;
      E.rec = false; E.camOn = false; E.camPlein = false;
      vd.pause();
      arreterCamera();
      var type = (recorder && recorder.mimeType) || mime || 'video/mp4';
      var secondes = (Date.now() - E.t0) / 1000; window.NK_REC = false; try { if (window.NK_SON) window.NK_SON.jouer('caseOn'); } catch (e) {}
      E.blob = new Blob(chunks, { type: type });
      chunks = [];
      if (cfg.id) sauvegarde.then(function () { if (disqueOk) return stockage.fin(cfg.id, type, finVoulue && !erreurCapture, secondes); })
        .catch(function () { disqueOk = false; }).then(function () {
          if (disqueOk) cfg.priseSauvee?.();
          if (!disqueOk && vivant) msg('Sauvegarde locale indisponible : télécharge la correction avant de quitter.', true);
        });
      if (!E.blob.size) { E.blob = null; msg('Capture : aucun fichier créé.', true); reinit(); return; }
      afficherPrise(finVoulue && !erreurCapture, secondes);
    }
    function afficherPrise(complete, secondes) {
      arreterBoucle();
      cancelAnimationFrame(sautRAF);
      clearInterval(veille);
      vd.pause();
      vd.removeAttribute('src'); vd.load();
      E.apercuUrl = URL.createObjectURL(E.blob);
      var z = $('#ed-zone');
      z.innerHTML = '<video class="ed-apercu" controls playsinline src="' + E.apercuUrl + '"></video>';
      $('#ed-chr').textContent = secondes ? fmt(secondes) : '';
      $('#ed-bas').innerHTML = (cfg.points ? '<div class="ed-points">' + cfg.points() + '</div>' : '') +
        '<div class="ed-ligne"><button id="ed-refaire" style="flex:1">Refaire</button><button id="ed-dl" style="flex:1">Télécharger</button><button class="p" id="ed-envoi" style="flex:2">Envoyer au client</button></div>' +
        '<div class="md-barre" id="ed-barre" hidden style="height:10px;background:var(--card2);border-radius:6px;overflow:hidden"><i id="ed-bi" style="display:block;height:100%;width:0;background:var(--acc)"></i></div>' +
        '<div class="lib" id="ed-msg" role="status"></div>';
      msg(complete ? 'Revois la correction, puis ajoute tes points clés.' : (erreurCapture || 'Prise récupérée après interruption.') + ' Vérifie la durée avant tout envoi.', !complete);
      if (cfg.pointsSaisis) $('#ed-bas').oninput = e => cfg.pointsSaisis(e.target);
      $('.ed-apercu').onerror = function () { $('#ed-envoi').disabled = true; msg('Lecture de la correction impossible : télécharge la prise pour la vérifier ou refais-la.', true); };
      $('#ed-refaire').onclick = function () {
        if (E.occupe || !window.confirm('Recommencer et effacer cette prise ?')) return;
        E.occupe = true;
        sauvegarde.then(function () { if (cfg.id) return stockage.supprimer(cfg.id); }).catch(function () {}).then(reinit);
      };
      $('#ed-dl').onclick = donner;
      E.dureeSuspecte = false;
      (function () { var av = $('.ed-apercu'); if (!av) return; av.addEventListener('loadedmetadata', function () { var d = av.duration; if (isFinite(d) && secondes > 20 && d < secondes * 0.8) { E.dureeSuspecte = true; msg('⚠ Cette prise ne dure que ' + fmt(d) + ' alors que tu as enregistré ' + fmt(secondes) + '. Une partie de ta correction n’a pas été capturée : refais-la ou télécharge-la pour vérifier avant d’envoyer.', true); } }); })();
      $('#ed-envoi').onclick = function () {
        if (E.dureeSuspecte && !window.confirm('La prise est plus courte que ton enregistrement : une partie manque. L’envoyer quand même ?')) return;
        if (!complete && !window.confirm('Cette prise a été interrompue. As-tu vérifié qu’elle contient toute ta correction ?')) return;
        envoyer();
      };
    }
    function reinit() {
      /* Retour à l'édition : on reconstruit simplement l'éditeur. */
      var cb = cfg; cb.prise = null; fermer(true); window.ouvrirEditeur(cb);
    }
    function envoyer() {
      if (E.occupe || !E.blob) return;
      E.occupe = true;
      $('#ed-envoi').disabled = true; $('#ed-refaire').disabled = true; $('#ed-dl').disabled = true;
      var barre = $('#ed-barre'); barre.hidden = false;
      var recu;
      msg('Envoi en cours… garde l’écran allumé.');
      Promise.resolve().then(function () {
        return cfg.envoyer(E.blob, (E.blob.type || 'video/mp4').split(';')[0], function (p) { var i = $('#ed-bi'); if (i) i.style.width = p + '%'; }, $('#ed-bas'), msg);
      }).then(function (rep) {
        recu = rep;
        return sauvegarde.then(function () { if (cfg.id) return stockage.supprimer(cfg.id); }).catch(function () {});
      }).then(function () { try { if (window.NK_SON) window.NK_SON.jouer('envoye'); } catch (e) {}
        fermer(true); if (cfg.fin) cfg.fin(recu); })
        .catch(function (err) { E.occupe = false; var e1 = $('#ed-envoi'), e2 = $('#ed-refaire'), e3 = $('#ed-dl'); if (e1) e1.disabled = false; if (e2) e2.disabled = false; if (e3) e3.disabled = false; msg(err && err.annule ? 'Envoi annulé : ta correction est conservée.' : (err && err.etape ? err.etape + ' : ' : '') + 'envoi impossible. Vérifie la connexion et réessaie : ta correction est conservée.', !(err && err.annule)); });
    }

    $('#ed-rec').onclick = function () { if (E.rec) arreter(); else demarrer(); };
    if (cfg.prise) {
      E.blob = cfg.prise.blob;
      afficherPrise(cfg.prise.fini, cfg.prise.secondes);
    }

    /* ----- Fermeture ----- */
    function fermer(sans) {
      vivant = false; window.NK_REC = false; arreterBoucle(); cancelAnimationFrame(sautRAF); clearInterval(veille);
      try { if (recorder && E.rec) { recorder.onstop = null; recorder.stop(); } } catch (e) {}
      E.rec = false; arreterCamera();
      try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch (e) {}
      if (E.apercuUrl) { URL.revokeObjectURL(E.apercuUrl); E.apercuUrl = ''; }
      if (vpMeta && vpAvant !== null) vpMeta.setAttribute('content', vpAvant);
      ov.remove();
    }
    $('#ed-x').onclick = function () {
      if (E.occupe) return;
      if (E.rec) { arreter(); return; }
      if (E.blob && cfg.id && disqueOk) { sauvegarde.then(function () { if (disqueOk) fermer(true); }); return; }
      var travail = E.blob || E.traits.length;
      if (!travail || E.conf) return fermer();
      E.conf = true;
      var b = $('#ed-x'); b.textContent = 'Abandonner ?'; b.className = 'rec';
      setTimeout(function () { E.conf = false; var x = $('#ed-x'); if (x) { x.textContent = 'Fermer'; x.className = ''; } }, 3500);
    };
  };
})();
