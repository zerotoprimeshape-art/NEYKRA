/* Éditeur de correction du coach : annotations au stylet ou au doigt sur la vidéo du client,
   voix et bulle caméra, le tout enregistré en UNE vidéo (canvas + micro). Fonctionne sur iPad/iPhone (MP4) et ordinateur (WebM). */
(function () {
  'use strict';
  var COULEURS = ['#ff3b30', '#ffd60a', '#0770F9', '#ffffff'];
  var VITESSES = [0.25, 0.5, 1, 2];
  var OUTILS = [['stylo', 'Stylo'], ['fleche', 'Flèche'], ['cercle', 'Cercle']];
  var MIMES = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];

  var st = document.createElement('style');
  st.textContent =
    '.ed{position:fixed;inset:0;z-index:30;background:#0b0c0d;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}' +
    '.ed-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;color:#fff}' +
    '.ed-info{white-space:pre-line;font-size:13px;color:var(--mut);padding:0 12px 6px;max-height:84px;overflow:auto}' +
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
    '.ed .pt-rec{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ff3b30;margin-right:6px;animation:cl 1s steps(2) infinite}';
  document.head.appendChild(st);

  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }

  window.ouvrirEditeur = function (cfg) {
    var E = { outil: 'stylo', couleur: COULEURS[0], traits: [], vit: 1, cour: null, penVu: false, cam: true, rec: false, t0: 0, blob: null, apercuUrl: '', occupe: false, conf: false };
    var vivant = true, raf = 0, recorder = null, chunks = [], camStream = null, camVid = null, mime = '', verrou = null, W = 0, H = 0;

    var ov = document.createElement('div');
    ov.className = 'ed';
    ov.innerHTML =
      '<div class="ed-haut"><button id="ed-x">Fermer</button><b>Correction annotée</b><span class="ed-t" id="ed-chr"></span></div>' +
      '<div class="ed-zone" id="ed-zone"><canvas id="ed-c" width="720" height="1280"></canvas></div>' +
      '<div class="ed-bas" id="ed-bas">' +
        '<div class="ed-ligne" id="ed-outils"></div>' +
        '<div class="ed-ligne"><button id="ed-pp" style="min-width:56px">▶</button><button id="ed-m5">−5 s</button><input type="range" id="ed-seek" min="0" max="1000" value="0"><button id="ed-p5">+5 s</button><span class="ed-t" id="ed-tps">0:00</span></div>' +
        '<div class="ed-ligne" id="ed-vit"></div>' +
        '<div class="ed-ligne"><label><input type="checkbox" id="ed-cam" checked>Ma caméra</label><button class="rec" id="ed-rec" style="flex:1">● Enregistrer ma correction</button></div>' +
        '<div class="lib" id="ed-msg">Dessine sur la vidéo, puis appuie sur Enregistrer et explique à voix haute : tout est capturé dans une seule vidéo.</div>' +
      '</div>';
    document.body.appendChild(ov);
    if (cfg.info) { var di = document.createElement('div'); di.className = 'ed-info'; di.textContent = cfg.info; ov.insertBefore(di, ov.children[1]); }
    var $ = function (s) { return ov.querySelector(s); };

    var c = $('#ed-c'), ctx = c.getContext('2d');
    var vd = document.createElement('video');
    vd.muted = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.preload = 'auto';
    vd.style.cssText = 'position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0';
    ov.appendChild(vd);
    vd.src = cfg.url;

    function msg(t, ko) { var m = $('#ed-msg'); if (m) { m.textContent = t; m.style.color = ko ? '#ff6b6b' : ''; } }

    /* ----- Outils ----- */
    function barreOutils() {
      var h = OUTILS.map(function (o) { return '<button data-o="' + o[0] + '"' + (E.outil === o[0] ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') +
        COULEURS.map(function (k) { return '<button class="pt' + (E.couleur === k ? ' on' : '') + '" data-k="' + k + '" style="background:' + k + '" aria-label="Couleur"></button>'; }).join('') +
        '<button id="ed-undo">Annuler</button><button id="ed-clr">Effacer</button>';
      $('#ed-outils').innerHTML = h;
      ov.querySelectorAll('[data-o]').forEach(function (b) { b.onclick = function () { E.outil = b.dataset.o; barreOutils(); }; });
      ov.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { E.couleur = b.dataset.k; barreOutils(); }; });
      $('#ed-undo').onclick = function () { E.traits.pop(); };
      $('#ed-clr').onclick = function () { E.traits = []; };
    }
    barreOutils();

    /* ----- Dessin ----- */
    function tracer(t) {
      ctx.strokeStyle = t.c; ctx.fillStyle = t.c; ctx.lineWidth = Math.max(3, W / 120); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      var p = t.p;
      if (!p.length) return;
      ctx.beginPath();
      if (t.o === 'stylo') {
        ctx.moveTo(p[0][0], p[0][1]);
        for (var i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
        if (p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
        ctx.stroke();
      } else if (t.o === 'fleche') {
        var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
        if (L < 4) return;
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        var ang = Math.atan2(dy, dx), tete = Math.min(W / 16, L * 0.5);
        ctx.beginPath();
        ctx.moveTo(b[0], b[1]);
        ctx.lineTo(b[0] - tete * Math.cos(ang - 0.45), b[1] - tete * Math.sin(ang - 0.45));
        ctx.lineTo(b[0] - tete * Math.cos(ang + 0.45), b[1] - tete * Math.sin(ang + 0.45));
        ctx.closePath(); ctx.fill();
      } else {
        var a2 = p[0], b2 = p[p.length - 1];
        ctx.ellipse((a2[0] + b2[0]) / 2, (a2[1] + b2[1]) / 2, Math.max(1, Math.abs(b2[0] - a2[0]) / 2), Math.max(1, Math.abs(b2[1] - a2[1]) / 2), 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    function bulle() {
      if (!E.cam || !camVid || camVid.readyState < 2 || !camVid.videoWidth) return;
      var d = Math.round(W * 0.3), m = Math.round(W * 0.03), x = W - d - m, y = H - d - m;
      var s = Math.min(camVid.videoWidth, camVid.videoHeight);
      ctx.save();
      ctx.beginPath(); ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(camVid, (camVid.videoWidth - s) / 2, (camVid.videoHeight - s) / 2, s, s, x, y, d, d);
      ctx.restore();
      ctx.beginPath(); ctx.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(3, W / 160); ctx.stroke();
    }
    function boucle() {
      if (!vivant) return;
      if (W) {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        try { ctx.drawImage(vd, 0, 0, W, H); } catch (e) {}
        E.traits.forEach(tracer);
        if (E.cour) tracer(E.cour);
        bulle();
      }
      var dur = vd.duration || 0;
      $('#ed-tps') && ($('#ed-tps').textContent = fmt(vd.currentTime) + ' / ' + fmt(dur));
      var sk = $('#ed-seek'); if (sk && dur && document.activeElement !== sk) sk.value = Math.round(vd.currentTime / dur * 1000);
      var pp = $('#ed-pp'); if (pp) pp.textContent = vd.paused ? '▶' : '❚❚';
      if (E.rec) { var ch = $('#ed-chr'); if (ch) ch.innerHTML = '<span class="pt-rec"></span>' + fmt((Date.now() - E.t0) / 1000); }
      raf = requestAnimationFrame(boucle);
    }

    vd.addEventListener('loadedmetadata', function () {
      var vw = vd.videoWidth || 720, vh = vd.videoHeight || 1280, s = Math.min(1, 1280 / Math.max(vw, vh));
      W = Math.max(2, Math.round(vw * s / 2) * 2); H = Math.max(2, Math.round(vh * s / 2) * 2);
      c.width = W; c.height = H;
      vd.playbackRate = E.vit;
      try { vd.currentTime = 0.05; } catch (e) {}
    });
    vd.addEventListener('error', function () { msg('Impossible de lire cette vidéo dans l’éditeur. Ferme et réessaie.', true); });
    boucle();

    function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
    c.addEventListener('pointerdown', function (e) {
      if (E.blob) return;
      if (e.pointerType === 'pen') E.penVu = true;
      if (e.pointerType === 'touch' && E.penVu) return;
      e.preventDefault();
      try { c.setPointerCapture(e.pointerId); } catch (x) {}
      E.cour = { o: E.outil, c: E.couleur, p: [pos(e)], id: e.pointerId };
    });
    c.addEventListener('pointermove', function (e) {
      if (!E.cour || E.cour.id !== e.pointerId) return;
      e.preventDefault();
      var q = pos(e);
      if (E.cour.o === 'stylo') E.cour.p.push(q); else E.cour.p = [E.cour.p[0], q];
    });
    function fin(e) {
      if (!E.cour || (e && E.cour.id !== e.pointerId)) return;
      if (E.cour.p.length) E.traits.push({ o: E.cour.o, c: E.cour.c, p: E.cour.p });
      E.cour = null;
    }
    c.addEventListener('pointerup', fin);
    c.addEventListener('pointercancel', fin);
    c.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* ----- Lecture ----- */
    $('#ed-pp').onclick = function () { if (vd.paused) vd.play().catch(function () {}); else vd.pause(); };
    $('#ed-m5').onclick = function () { vd.currentTime = Math.max(0, vd.currentTime - 5); };
    $('#ed-p5').onclick = function () { vd.currentTime = Math.min(vd.duration || 0, vd.currentTime + 5); };
    $('#ed-seek').oninput = function () { if (vd.duration) vd.currentTime = this.value / 1000 * vd.duration; };
    $('#ed-cam').onchange = function () { E.cam = this.checked; };
    function barreVitesse() {
      $('#ed-vit').innerHTML = '<span class="lib" style="margin-right:2px">Vitesse</span>' + VITESSES.map(function (v) { return '<button data-v="' + v + '"' + (E.vit === v ? ' class="on"' : '') + '>' + (v < 1 ? '÷' + (1 / v) : '×' + v).replace('.', ',') + '</button>'; }).join('');
      ov.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { E.vit = Number(b.dataset.v); vd.playbackRate = E.vit; barreVitesse(); }; });
    }
    barreVitesse();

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
      if (E.rec || E.occupe) return;
      mime = choisirMime();
      if (mime === null || !c.captureStream) { msg('Ce navigateur ne sait pas enregistrer la vidéo. Utilise Safari à jour sur iPad ou iPhone.', true); return; }
      var rb = $('#ed-rec'); rb.disabled = true;
      var md = navigator.mediaDevices;
      var essai = md && md.getUserMedia ? md.getUserMedia({ audio: true, video: E.cam ? { facingMode: 'user', width: { ideal: 640 } } : false })
        .catch(function () { return E.cam ? md.getUserMedia({ audio: true, video: false }) : Promise.reject(); })
        .catch(function () { return null; }) : Promise.resolve(null);
      essai.then(function (s) {
        camStream = s;
        var flux = c.captureStream(30), micOk = false;
        if (s) {
          s.getAudioTracks().forEach(function (t) { flux.addTrack(t); micOk = true; });
          if (s.getVideoTracks().length) { camVid = document.createElement('video'); camVid.muted = true; camVid.playsInline = true; camVid.setAttribute('playsinline', ''); camVid.srcObject = new MediaStream(s.getVideoTracks()); camVid.play().catch(function () {}); }
        }
        if (!micOk) msg('Micro non autorisé : la correction sera enregistrée sans voix. Autorise le micro dans les réglages du navigateur pour parler.', true);
        else msg('Enregistrement en cours. Joue la vidéo, dessine, explique à voix haute.');
        chunks = [];
        try { recorder = new MediaRecorder(flux, mime ? { mimeType: mime, videoBitsPerSecond: 2500000 } : { videoBitsPerSecond: 2500000 }); }
        catch (e) { try { recorder = new MediaRecorder(flux); } catch (e2) { arreterCamera(); rb.disabled = false; msg('Enregistrement impossible sur cet appareil.', true); return; } }
        recorder.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
        recorder.onstop = apercu;
        recorder.start();
        E.rec = true; E.t0 = Date.now();
        try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { verrou = l; }).catch(function () {}); } catch (e) {}
        rb.disabled = false; rb.textContent = '■ Arrêter l’enregistrement';
        $('#ed-cam').disabled = true;
      });
    }
    function arreter() {
      if (!E.rec || !recorder) return;
      E.rec = false; vd.pause();
      try { recorder.stop(); } catch (e) {}
      arreterCamera();
    }
    function apercu() {
      var type = (recorder && recorder.mimeType) || mime || 'video/mp4';
      E.blob = new Blob(chunks, { type: type });
      chunks = [];
      if (!E.blob.size) { E.blob = null; msg('Enregistrement vide. Réessaie.', true); reinit(); return; }
      E.apercuUrl = URL.createObjectURL(E.blob);
      var z = $('#ed-zone');
      z.innerHTML = '<video class="ed-apercu" controls playsinline src="' + E.apercuUrl + '"></video>';
      $('#ed-chr').textContent = '';
      $('#ed-bas').innerHTML =
        '<div class="ed-ligne"><button id="ed-refaire" style="flex:1">Refaire</button><button class="p" id="ed-envoi" style="flex:2">Envoyer au client</button></div>' +
        '<div class="md-barre" id="ed-barre" hidden style="height:10px;background:var(--card2);border-radius:6px;overflow:hidden"><i id="ed-bi" style="display:block;height:100%;width:0;background:var(--acc)"></i></div>' +
        '<div class="lib" id="ed-msg">Revois ta correction (' + Math.max(1, Math.round(E.blob.size / 1048576 * 10) / 10) + ' Mo), puis envoie-la.</div>';
      $('#ed-refaire').onclick = function () { if (E.occupe) return; if (E.apercuUrl) URL.revokeObjectURL(E.apercuUrl); E.apercuUrl = ''; E.blob = null; reinit(); };
      $('#ed-envoi').onclick = envoyer;
    }
    function reinit() {
      /* Retour à l'édition : on reconstruit simplement l'éditeur. */
      var cb = cfg; fermer(true); window.ouvrirEditeur(cb);
    }
    function envoyer() {
      if (E.occupe || !E.blob) return;
      E.occupe = true;
      $('#ed-envoi').disabled = true; $('#ed-refaire').disabled = true;
      var barre = $('#ed-barre'); barre.hidden = false;
      msg('Envoi en cours… garde l’écran allumé.');
      Promise.resolve(cfg.envoyer(E.blob, (E.blob.type || 'video/mp4').split(';')[0], function (p) { var i = $('#ed-bi'); if (i) i.style.width = p + '%'; }))
        .then(function () { fermer(true); if (cfg.fin) cfg.fin(); })
        .catch(function () { E.occupe = false; var e1 = $('#ed-envoi'), e2 = $('#ed-refaire'); if (e1) e1.disabled = false; if (e2) e2.disabled = false; msg('Envoi impossible pour le moment. Vérifie la connexion et réessaie : ta correction est conservée.', true); });
    }

    $('#ed-rec').onclick = function () { if (E.rec) arreter(); else demarrer(); };

    /* ----- Fermeture ----- */
    function fermer(sans) {
      vivant = false; cancelAnimationFrame(raf);
      try { if (recorder && E.rec) { recorder.onstop = null; recorder.stop(); } } catch (e) {}
      E.rec = false; arreterCamera();
      try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch (e) {}
      if (E.apercuUrl) { URL.revokeObjectURL(E.apercuUrl); E.apercuUrl = ''; }
      ov.remove();
    }
    $('#ed-x').onclick = function () {
      var travail = E.rec || E.blob || E.traits.length;
      if (!travail || E.conf) return fermer();
      E.conf = true;
      var b = $('#ed-x'); b.textContent = 'Abandonner ?'; b.className = 'rec';
      setTimeout(function () { E.conf = false; var x = $('#ed-x'); if (x) { x.textContent = 'Fermer'; x.className = ''; } }, 3500);
    };
  };
})();
