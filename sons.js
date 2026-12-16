/* Effets sonores NEYKRA : retour sonore sur les gestes (boutons, cases, photo, synchronisation, ouverture). Se coupe avec le réglage Son (nk_son). */
(function () {
  'use strict';
  var AC = null, VOL = 0.9, ouvert = false, der = {}, ouvPlay = false, derMol = 0, molOk = 0, derErr = 0;
  function on() { try { return localStorage.getItem('nk_son') !== '0'; } catch (e) { return true; } }
  function ctx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
    return AC;
  }
  function ton(f, t0, d, ty, v, f2) {
    var a = AC, o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((v || 0.15) * VOL, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  function bruit(t0, d, fc, v) {
    var a = AC, n = Math.max(1, Math.floor(a.sampleRate * d)), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0), i;
    for (i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = fc; f.Q.value = 1.2;
    g.gain.setValueAtTime((v || 0.3) * VOL, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }
  var S = {
    nav: function () { ton(1000, 0, 0.07, 'triangle', 0.22, 700); },
    clic: function () { ton(700, 0, 0.09, 'triangle', 0.28, 480); },
    caseOn: function () { ton(880, 0, 0.09, 'triangle', 0.28, 1100); ton(1320, 0.05, 0.09, 'sine', 0.12); },
    caseOff: function () { ton(620, 0, 0.09, 'triangle', 0.22, 480); },
    ajout: function () { ton(523, 0, 0.1, 'triangle', 0.16); ton(784, 0.08, 0.24, 'triangle', 0.16); },
    valide: function () { ton(523, 0, 0.12, 'triangle', 0.15); ton(659, 0.09, 0.12, 'triangle', 0.15); ton(784, 0.18, 0.14, 'triangle', 0.15); ton(1047, 0.28, 0.5, 'sine', 0.17); },
    photo: function () { bruit(0, 0.035, 3600, 0.55); ton(1800, 0, 0.02, 'square', 0.05); bruit(0.075, 0.07, 2200, 0.45); ton(1100, 0.075, 0.03, 'square', 0.04); },
    glou: function () { var k, r; for (k = 0; k < 3; k++) { r = 1 + Math.random() * 0.12; ton((250 + k * 45) * r, k * 0.115, 0.11, 'sine', 0.22, (600 + k * 50) * r); } for (k = 0; k < 5; k++) ton(700 + k * 130, 0.12 + k * 0.17, 0.05, 'sine', 0.1); ton(1175, 0.98, 0.3, 'sine', 0.15); ton(1568, 1.03, 0.4, 'sine', 0.1); },
    molette: function () { var t = 0, dt = 0.07, i; for (i = 0; i < 14; i++) { bruit(t, 0.014, 4200, 0.22); ton(1300 + i * 28, t, 0.022, 'square', 0.035); t += dt; dt = Math.max(0.034, dt * 0.93); } },
    syncOk: function () { ton(660, 0, 0.12, 'sine', 0.14); ton(990, 0.1, 0.32, 'sine', 0.14); },
    err: function () { ton(392, 0, 0.16, 'triangle', 0.14); ton(294, 0.15, 0.32, 'triangle', 0.14); },
    envoye: function () {
      bruit(0, 0.35, 1800, 0.05); ton(300, 0, 0.3, 'sine', 0.08, 1500);
      [523, 659, 784, 1047].forEach(function (f, i) { ton(f, 0.25 + i * 0.11, 0.5, 'triangle', 0.15); });
      ton(1568, 0.75, 0.9, 'sine', 0.12); ton(2093, 0.85, 0.8, 'sine', 0.06);
    },
    ouverture: function () {
      bruit(0.1, 0.7, 1500, 0.07);
      ton(320, 0.8, 0.8, 'sine', 0.12, 2200); ton(480, 0.8, 0.8, 'triangle', 0.05, 3300);
      ton(659, 1.6, 1.5, 'triangle', 0.11); ton(988, 1.65, 1.4, 'triangle', 0.09); ton(1319, 1.7, 1.4, 'sine', 0.1);
    }
  };
  function jouer(n, geste) {
    if (!on() || !S[n]) return;
    var a = ctx(); if (!a) return;
    if (geste || ouvert) { if (a.state !== 'running') { try { a.resume(); } catch (e) {} } }
    if (!geste && a.state !== 'running') return;
    var m = Date.now(); if (der[n] && m - der[n] < 45) return; der[n] = m;
    try { S[n](); } catch (e) {}
  }
  function debloquer() {
    if (!ouvert) { ouvert = true; }
    var a = ctx(); if (a && a.state !== 'running') { try { a.resume(); } catch (e) {} }
    if (!ouvPlay && document.getElementById('nk-splash')) { ouvPlay = true; try { if (window.NK_SPLASH) window.NK_SPLASH.rejouer(); } catch (e) {} jouer('ouverture', true); }
  }
  ['touchend', 'click'].forEach(function (e) { document.addEventListener(e, debloquer, { capture: true, passive: true }); });

  /* Ouverture : si le navigateur autorise déjà le son, on le joue tout de suite ; sinon au premier toucher pendant l'écran d'accueil. */
  if (document.getElementById('nk-splash')) {
    var a0 = ctx();
    if (a0 && a0.state === 'running') { ouvPlay = true; jouer('ouverture', false); }
  }

  /* Boutons */
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (!b || b.disabled) return;
    if (b.closest('.sc-ov,.sc-scene,#nk-splash') || b.hasAttribute('data-qi')) return;
    var t = (b.textContent || '').trim().toLowerCase(), n = null;
    if (b.closest('#tabs')) n = 'nav';
    else if (/^(\+|ajouter|insérer|créer|nouvel)|ajouter à la banque/.test(t)) n = 'ajout';
    else if (/valider|envoyer|enregistrer|clôturer|cloturer|terminer|confirmer|publier/.test(t)) n = 'valide';
    else if (b.classList.contains('p')) n = 'clic';
    else if (b.classList.contains('s')) n = 'nav';
    if (n) jouer(n, true);
  }, true);

  /* Hydratation : jauge ronde qui monte de 0 à 0,5 L */
  function animEau(t) {
    try {
      var r = t.getBoundingClientRect(), d = 84, o = document.createElement('div'), C = 2 * Math.PI * 36;
      var x = Math.max(8, Math.min(innerWidth - d - 8, r.left + r.width / 2 - d / 2)), y = Math.max(8, r.top - d - 6);
      o.style.cssText = 'position:fixed;z-index:99998;pointer-events:none;width:' + d + 'px;height:' + d + 'px;left:' + x + 'px;top:' + y + 'px;border-radius:50%;background:rgba(11,12,13,.94);box-shadow:0 0 22px rgba(7,112,249,.55);transition:opacity .35s,transform .35s;transform:scale(.7);opacity:0;font:700 22px/1 system-ui,sans-serif;color:#fff;display:flex;align-items:center;justify-content:center;flex-direction:column';
      o.innerHTML = '<svg viewBox="0 0 84 84" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)"><circle cx="42" cy="42" r="36" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5"/><circle class="nk-ar" cx="42" cy="42" r="36" fill="none" stroke="#0770F9" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg><span class="nk-an" style="position:relative">0,0</span><small style="position:relative;font:600 10px/1 system-ui,sans-serif;color:#0770F9;margin-top:3px">LITRE</small>';
      document.body.appendChild(o);
      var ar = o.querySelector('.nk-ar'), an = o.querySelector('.nk-an'), t0 = performance.now(), D = 950;
      requestAnimationFrame(function () { o.style.opacity = 1; o.style.transform = 'scale(1)'; });
      (function pas(n) {
        var p = Math.min(1, (n - t0) / D), e = 1 - Math.pow(1 - p, 2);
        ar.setAttribute('stroke-dashoffset', C * (1 - e)); an.textContent = (0.5 * e).toFixed(1).replace('.', ',');
        if (p < 1) requestAnimationFrame(pas);
        else { an.textContent = '0,5'; o.style.boxShadow = '0 0 30px rgba(7,112,249,.95)'; setTimeout(function () { o.style.opacity = 0; o.style.transform = 'scale(.85)'; setTimeout(function () { o.remove(); }, 380); }, 450); }
      })(t0);
    } catch (e) {}
  }

  /* Cases à cocher et photos */
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || !t.tagName) return;
    if (t.type === 'file') {
      if (t.files && t.files.length && (/image|video/i.test(t.accept || '') || t.hasAttribute('capture') || /image|video/i.test(t.files[0].type || ''))) jouer('photo', true);
      return;
    }
    if (t.type !== 'checkbox') return;
    var lab = (t.getAttribute('aria-label') || '');
    if (!lab && t.id) { var l = document.querySelector('label[for="' + t.id + '"]'); if (l) lab = l.textContent || ''; }
    if (!lab && t.closest('label')) lab = t.closest('label').textContent || '';
    if (t.id === 'rp-validation') { if (t.checked) jouer('valide', true); return; }
    if (/hydrat|\beau\b|boisson|0,5 ?l/i.test(lab)) { if (t.checked) { jouer('glou', true); animEau(t); } else jouer('caseOff', true); return; }
    jouer(t.checked ? 'caseOn' : 'caseOff', true);
  }, true);

  /* Synchronisation : molette pendant la mise à jour, petit son une fois à jour */
  var el = document.getElementById('sync');
  if (el && window.MutationObserver) {
    var prev = '';
    new MutationObserver(function () {
      var tx = (el.textContent || '').trim(); if (tx === prev) return; prev = tx;
      var m = Date.now();
      if (/^(Mise à jour|Connexion lente)/.test(tx)) { if (m - derMol > 20000) { derMol = m; molOk = m; jouer('molette', false); } }
      else if (/✓/.test(tx)) { if (molOk && m - molOk < 15000) { molOk = 0; jouer('syncOk', false); } }
      else if (/ko/.test(el.className) && m - derErr > 30000) { derErr = m; jouer('err', false); }
    }).observe(el, { childList: true, characterData: true, subtree: true, attributes: true });
  }
  /* Son de chargement : une pulsation douce dont la hauteur monte avec l'avancement (0 à 1) ; renvoie la fonction d'arrêt. */
  function boucle(getP) {
    var id = setInterval(function () {
      if (!on() || !AC || AC.state !== 'running') return;
      var p = 0; try { p = Math.max(0, Math.min(1, +getP() || 0)); } catch (e) {}
      var f = 440 * Math.pow(2, p);
      try { ton(f, 0, 0.16, 'sine', 0.07); ton(f * 1.5, 0.1, 0.14, 'sine', 0.04); } catch (e) {}
    }, 750);
    return function () { clearInterval(id); };
  }
  /* Bouton discret, toujours au même endroit (en bas à droite) : couper / remettre les sons. */
  function bouton() {
    if (document.getElementById('nk-snd') || !document.body) return;
    var b = document.createElement('button'); b.id = 'nk-snd'; b.type = 'button';
    b.style.cssText = 'position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom) + 92px);width:38px;height:38px;min-height:0;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(20,22,24,.72);color:#e8eefb;z-index:30;padding:0;display:flex;align-items:center;justify-content:center;opacity:.75;-webkit-tap-highlight-color:transparent';
    function dessiner() {
      var m = !on();
      b.setAttribute('aria-label', m ? 'Activer les sons' : 'Couper les sons');
      b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/>' + (m ? '<path d="M22 9l-6 6M16 9l6 6"/>' : '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>') + '</svg>';
    }
    b.onclick = function (e) {
      e.stopPropagation();
      if (!ouvert) { try { localStorage.setItem('nk_son', '1'); } catch (x) {} debloquer(); dessiner(); b.classList.remove('nkp'); return; }
      try { localStorage.setItem('nk_son', on() ? '0' : '1'); } catch (x) {} dessiner(); if (on()) jouer('caseOn', true);
    };
    dessiner(); document.body.appendChild(b);
    /* Pendant l'ouverture : le bouton pulse pour inviter à activer le son (indispensable sur iPhone). */
    var sp = document.createElement('style');
    sp.textContent = '@keyframes nkPu{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(7,112,249,.6)}50%{transform:scale(1.16);box-shadow:0 0 0 10px rgba(7,112,249,0)}}#nk-snd.nkp{animation:nkPu 1.4s ease-in-out infinite;opacity:1!important;border-color:#0770F9!important;z-index:100000!important}';
    document.head.appendChild(sp);
    if (document.getElementById('nk-splash') && !ouvert) {
      b.classList.add('nkp');
      var iv = setInterval(function () { if (!document.getElementById('nk-splash')) { b.classList.remove('nkp'); clearInterval(iv); } }, 400);
    }
  }
  bouton();
  window.NK_SON = { jouer: function (n) { jouer(n, true); }, boucle: boucle };
})();
