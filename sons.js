/* Effets sonores NEYKRA : retour sonore sur les gestes (boutons, cases, photo, synchronisation, ouverture). Se coupe avec le réglage Son (nk_son). */
(function () {
  'use strict';
  var AC = null, VOL = 0.6, ouvert = false, der = {}, ouvPlay = false, derMol = 0, molOk = 0, derErr = 0;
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
    nav: function () { ton(1200, 0, 0.04, 'triangle', 0.08, 900); },
    clic: function () { ton(700, 0, 0.07, 'triangle', 0.13, 500); },
    caseOn: function () { ton(880, 0, 0.06, 'triangle', 0.14, 1040); },
    caseOff: function () { ton(620, 0, 0.06, 'triangle', 0.1, 500); },
    ajout: function () { ton(523, 0, 0.1, 'triangle', 0.16); ton(784, 0.08, 0.24, 'triangle', 0.16); },
    valide: function () { ton(523, 0, 0.12, 'triangle', 0.15); ton(659, 0.09, 0.12, 'triangle', 0.15); ton(784, 0.18, 0.14, 'triangle', 0.15); ton(1047, 0.28, 0.5, 'sine', 0.17); },
    photo: function () { bruit(0, 0.035, 3600, 0.55); ton(1800, 0, 0.02, 'square', 0.05); bruit(0.075, 0.07, 2200, 0.45); ton(1100, 0.075, 0.03, 'square', 0.04); },
    glou: function () { var k, r; for (k = 0; k < 3; k++) { r = 1 + Math.random() * 0.12; ton((250 + k * 45) * r, k * 0.115, 0.11, 'sine', 0.22, (600 + k * 50) * r); } },
    molette: function () { var t = 0, dt = 0.07, i; for (i = 0; i < 14; i++) { bruit(t, 0.014, 4200, 0.22); ton(1300 + i * 28, t, 0.022, 'square', 0.035); t += dt; dt = Math.max(0.034, dt * 0.93); } },
    syncOk: function () { ton(660, 0, 0.12, 'sine', 0.14); ton(990, 0.1, 0.32, 'sine', 0.14); },
    err: function () { ton(392, 0, 0.16, 'triangle', 0.14); ton(294, 0.15, 0.32, 'triangle', 0.14); },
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
    if (!ouvPlay && document.getElementById('nk-splash')) { ouvPlay = true; jouer('ouverture', true); }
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
    if (/hydrat|\beau\b/i.test(lab)) { if (t.checked) jouer('glou', true); else jouer('caseOff', true); return; }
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
  window.NK_SON = { jouer: function (n) { jouer(n, true); } };
})();
