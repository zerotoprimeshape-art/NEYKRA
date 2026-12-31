/* Effets sonores NEYKRA : retour sonore sur les gestes (boutons, cases, photo, synchronisation, ouverture). Se coupe avec le réglage Son (nk_son). */
(function () {
  'use strict';
  var AC = null, VOL = 0.9, PF = 0.8, ouvert = false, der = {}, ouvPlay = false, retourApp = false, masque = false, derMol = 0, molOk = 0, derErr = 0;
  var busOuverture = null, ouvertureAnnulee = false;
  function arreterOuverture() {
    ouvertureAnnulee = true;
    if (busOuverture) { try { busOuverture.disconnect(); } catch (e) {} busOuverture = null; }
  }
  function on() { try { if (document.body && document.body.classList.contains('nk-nosnd')) return false; return localStorage.getItem((window.NK_PRIVATE?.key('nk_son')||'nk_son')) !== '0'; } catch (e) { return true; } }
  function ctx() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); try { var d0 = AC.destination, cp = AC.createDynamicsCompressor(); cp.threshold.value = -10; cp.knee.value = 12; cp.ratio.value = 8; cp.attack.value = 0.003; cp.release.value = 0.25; cp.connect(d0); Object.defineProperty(AC, 'destination', { get: function () { return cp; } }); } catch (e2) {} } catch (e) { AC = null; } }
    return AC;
  }
  function ton(f, t0, d, ty, v, f2) {
    f = f * PF; if (f2) f2 = f2 * PF;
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
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = fc * PF; f.Q.value = 1.2;
    g.gain.setValueAtTime((v || 0.3) * VOL, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }
  function pad(f, t0, d, v, att) {
    var a = AC, o = a.createOscillator(), g = a.createGain(), lp = a.createBiquadFilter(), t = a.currentTime + t0;
    o.type = 'triangle'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 900;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * VOL), t + att); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(lp); lp.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  function cloche(f, t0, d, v) {
    var a = AC, c = a.createOscillator(), m = a.createOscillator(), mg = a.createGain(), g = a.createGain(), t = a.currentTime + t0;
    c.type = 'sine'; c.frequency.value = f; m.type = 'sine'; m.frequency.value = f * 1.41;
    mg.gain.setValueAtTime(f * 1.1, t); mg.gain.exponentialRampToValueAtTime(0.01, t + d * 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * VOL, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    m.connect(mg); mg.connect(c.frequency); c.connect(g); g.connect(a.destination); m.start(t); c.start(t); m.stop(t + d + 0.05); c.stop(t + d + 0.05);
  }
  function balayage(t0, d, f1, f2, v) {
    var a = AC, n = Math.max(1, Math.floor(a.sampleRate * d)), b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0), i;
    for (i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * VOL, t + d * 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t);
  }
  function gronde(t0, d) { ton(48, t0, d, 'sine', 0.5, 30); bruit(t0, d, 110, 0.28); ton(70, t0 + d * 0.6, d * 0.5, 'sine', 0.45, 40); }
  function vibra(t0) { [175, 220, 262, 349].forEach(function (f, i) { ton(f * 1.25, t0 + i * 0.13, 1.2, 'sine', 0.2); ton(f * 5, t0 + i * 0.13, 0.15, 'sine', 0.03); }); }
  function scint(t0, n) { var k; for (k = 0; k < n; k++) ton(2000 + Math.random() * 2200, t0 + k * 0.07, 0.25, 'sine', 0.07 - k * 0.004); }
  var S = {
    departRepos: function () {
      ton(825, 0, .145, 'sine', .82, 875);
      ton(1150, .105, .225, 'sine', .91, 1180);
    },
    menu: function () { S.caseOn(); },
    ouvreSel: function () { balayage(0, 0.2, 320, 950, 0.05); ton(520, 0, 0.09, 'sine', 0.35, 800); },
    fermeSel: function () { ton(700, 0, 0.09, 'sine', 0.25, 430); },
    choixSel: function () { ton(660, 0, 0.07, 'sine', 0.4); ton(990, 0.055, 0.1, 'sine', 0.28); },
    tic: function () { ton(1500, 0, 0.035, 'sine', 0.3, 1100); },
    nav: function () { ton(440, 0, 0.1, 'sine', 0.5, 520); ton(660, 0.035, 0.09, 'sine', 0.2); },
    eau: function () { var k, r; for (k = 0; k < 3; k++) { r = 1 + Math.random() * 0.1; ton((250 + k * 45) * r, k * 0.12, 0.12, 'sine', 0.22, (600 + k * 50) * r); } balayage(0.2, 1.3, 260, 900, 0.07); ton(80, 0, 1.2, 'sine', 0.25, 140); vibra(1.3); },
    flamme: function () { bruit(0, 1.2, 700, 0.12); balayage(0, 1.4, 180, 1100, 0.07); ton(70, 0, 1.2, 'sine', 0.3, 130); for (var q = 0; q < 6; q++) bruit(0.3 + q * 0.17, 0.04, 2500, 0.07); vibra(1.2); },
    tampon: function () { ton(70, 0, 0.35, 'sine', 0.55, 38); bruit(0, 0.09, 900, 0.3); balayage(0, 0.35, 900, 200, 0.06); vibra(0.9); },
    logoIn: function () { ton(55, 0, 1.6, 'sine', 0.5, 110); balayage(0.1, 1.2, 200, 1400, 0.08); [262, 330, 392, 523].forEach(function (f, i) { ton(f, 0.9 + i * 0.1, 1.3, 'sine', 0.12); }); },
    logoUp: function () { balayage(0, 1.1, 300, 1800, 0.07); ton(196, 0, 0.9, 'sine', 0.2, 392); },
    logoPulse: function () { ton(110, 0, 0.5, 'sine', 0.14, 82); ton(330, 0.02, 0.4, 'sine', 0.04); },
    frappeFin: function () { var r = 0.92 + Math.random() * 0.2; bruit(0, 0.012, 2400 * r, 0.035); ton(170 * r, 0.002, 0.035, 'sine', 0.022, 105); },
    fuseeAllume: function () { ton(46, 0, 2.4, 'sawtooth', 0.07, 64); bruit(0, 2.2, 380, 0.09); ton(92, 0.4, 2.0, 'sine', 0.1, 120); },
    fuseeDecolle: function () { ton(58, 0, 3.4, 'sawtooth', 0.1, 150); bruit(0, 3.2, 650, 0.12); balayage(0, 3.4, 140, 1300, 0.07); },
    fuseeEtoile: function () { ton(1568, 0, 1.6, 'sine', 0.05, 2093); ton(2349, 0.25, 1.4, 'sine', 0.025, 2637); },
    clic: function () { ton(330, 0, 0.07, 'sine', 0.16, 240); bruit(0, 0.012, 1500, 0.05); },
    maladie: function () { ton(440,0,0.4,'sine',0.15,392);ton(349,0.22,0.5,'sine',0.14,330);ton(262,0.5,0.9,'sine',0.15,247);cloche(660,0.55,0.8,0.035); },
    retablissement: function () { ton(523,0,0.28,'sine',0.18);ton(659,0.14,0.3,'sine',0.16);ton(880,0.34,0.7,'sine',0.19);cloche(1320,0.4,0.65,0.055); },
    caseOn: function () { ton(1500, 0, 0.05, 'sine', 0.22); ton(750, 0, 0.13, 'sine', 0.2); ton(1125, 0, 0.09, 'sine', 0.06); },
    menu: function () { ton(392, 0, 0.08, 'sine', 0.12, 440); ton(587, 0.06, 0.12, 'sine', 0.09); },
    caseOff: function () { ton(1125, 0, 0.05, 'sine', 0.18); ton(562, 0, 0.12, 'sine', 0.16); },
    frappe: function () { var r = 0.92 + Math.random() * 0.2; bruit(0, 0.012, 2400 * r, 0.14); ton(170 * r, 0.002, 0.035, 'sine', 0.09, 105); },
    frappeEsp: function () { bruit(0, 0.02, 1300, 0.15); ton(115, 0.002, 0.06, 'sine', 0.11, 70); },
    frappeRet: function () { bruit(0, 0.012, 2000, 0.1); ton(200, 0.002, 0.03, 'sine', 0.06, 130); },
    frappeEntree: function () { bruit(0, 0.016, 1700, 0.2); ton(135, 0.002, 0.08, 'sine', 0.14, 80); bruit(0.05, 0.01, 1300, 0.1); },
    vitre: function () { ton(600, 0, 0.1, 'sine', 0.13, 300); balayage(0, 0.12, 2200, 600, 0.05); },
    impact: function () { bruit(0, 0.05, 3000, 0.5); ton(140, 0, 0.14, 'sine', 0.4, 60); ton(2600, 0, 0.05, 'square', 0.05); },
    fiole: function () { ton(2600, 0, 0.09, 'sine', 0.09, 2450); ton(3900, 0.012, 0.06, 'sine', 0.04); balayage(0.06, 0.22, 450, 950, 0.06); ton(520, 0.1, 0.08, 'sine', 0.1, 820); },
    aiguille: function () { bruit(0, 0.02, 6200, 0.2); ton(2100, 0, 0.02, 'square', 0.03); balayage(0.08, 0.5, 280, 720, 0.07); ton(1180, 0.62, 0.06, 'sine', 0.08); },
    goutte: function () { ton(950, 0, 0.07, 'sine', 0.13, 420); ton(1550, 0.045, 0.04, 'sine', 0.04); },
    photoOk: function () { ton(784, 0, 0.1, 'triangle', 0.14); ton(988, 0.08, 0.1, 'triangle', 0.14); ton(1319, 0.16, 0.14, 'triangle', 0.14); cloche(2093, 0.26, 0.7, 0.07); bruit(0.26, 0.05, 6500, 0.12); },
    bilanImpact: function () { gronde(0, 0.62); ton(94, 0.24, 0.22, 'triangle', 0.14, 43); bruit(0.35, 0.36, 600, 0.12); [220, 277, 330, 440].forEach(function (f, i) { cloche(f, 0.24 + i * 0.15, 0.55, 0.065); }); },
    bilanOk: function () { bruit(0, 0.05, 2400, 0.3); ton(90, 0, 0.18, 'sine', 0.36, 55); bruit(0.14, 0.12, 5200, 0.1); ton(523, 0.3, 0.14, 'triangle', 0.14); ton(659, 0.42, 0.14, 'triangle', 0.14); ton(784, 0.54, 0.14, 'triangle', 0.14); ton(1047, 0.66, 0.6, 'sine', 0.16); cloche(1568, 0.7, 0.9, 0.08); },
    seringue: function () {
      var k; gronde(0, 0.6); bruit(0.4, 0.03, 4200, 0.25); ton(900, 0.42, 0.04, 'sine', 0.1, 400);
      balayage(0.6, 1.2, 300, 900, 0.09);
      for (k = 0; k < 7; k++) ton(520 + k * 40, 0.65 + k * 0.16, 0.1, 'sine', 0.12, 900 + k * 30);
      for (k = 0; k < 6; k++) ton(1800 + Math.random() * 900, 0.8 + k * 0.17, 0.03, 'sine', 0.05);
      bruit(1.82, 0.03, 2500, 0.3); ton(180, 1.82, 0.08, 'triangle', 0.3, 120);
      vibra(1.95);
    },
    ajout: function () { ton(330, 0, 0.09, 'triangle', 0.22, 520); ton(660, 0.09, 0.22, 'sine', 0.2); },
    valide: function () { bruit(0, 0.04, 3000, 0.25); ton(130, 0, 0.1, 'sine', 0.25, 70); ton(523, 0, 0.12, 'triangle', 0.15); ton(659, 0.09, 0.12, 'triangle', 0.15); ton(784, 0.18, 0.14, 'triangle', 0.15); ton(1047, 0.28, 0.5, 'sine', 0.17); },
    photo: function () { bruit(0, 0.035, 3600, 0.55); ton(1800, 0, 0.02, 'square', 0.05); bruit(0.075, 0.07, 2200, 0.45); ton(1100, 0.075, 0.03, 'square', 0.04); },
    glou: function () { var k, r; for (k = 0; k < 3; k++) { r = 1 + Math.random() * 0.12; ton((250 + k * 45) * r, k * 0.115, 0.11, 'sine', 0.22, (600 + k * 50) * r); } for (k = 0; k < 5; k++) ton(700 + k * 130, 0.12 + k * 0.17, 0.05, 'sine', 0.1); ton(1175, 0.98, 0.3, 'sine', 0.15); ton(1568, 1.03, 0.4, 'sine', 0.1); },
    repas: function () {
      gronde(0, 0.55); ton(90, 0, 0.4, 'sine', 0.42, 55); bruit(0, 0.18, 280, 0.25); ton(220, 0.35, 0.3, 'sawtooth', 0.06, 330);
      vibra(0.7);
    },
    carnet: function () {
      var i; gronde(0, 0.5); bruit(0, 0.08, 2500, 0.32); bruit(0.18, 0.08, 2200, 0.32);
      for (i = 0; i < 5; i++) ton(900 + i * 60, 0.4 + i * 0.07, 0.02, 'square', 0.04);
      ton(98, 1.0, 0.35, 'sine', 0.34, 60); vibra(1.0);
    },
    molette: function () { ton(95, 0, 0.2, 'sine', 0.22, 50); ton(80, 0.2, 0.24, 'sine', 0.16, 45); },
    cardio: function () { ton(100, 0, 0.22, 'sine', 0.34, 50); bruit(0, 0.05, 250, 0.08); ton(82, 0.21, 0.28, 'sine', 0.26, 44); },
    syncOk: function () { ton(660, 0, 0.12, 'sine', 0.14); ton(990, 0.1, 0.32, 'sine', 0.14); },
    err: function () { ton(392, 0, 0.16, 'triangle', 0.14); ton(294, 0.15, 0.32, 'triangle', 0.14); },
    facteurPas: function () {
      var variation = 0.9 + Math.random() * 0.2;
      ton(152 * variation, 0, 0.095, 'sine', 0.13, 74);
      bruit(0, 0.075, 870 * variation, 0.17);
      bruit(0.028, 0.055, 1730 * variation, 0.08);
    },
    facteurLettre: function () {
      balayage(0, 0.12, 3400, 1300, 0.17);
      bruit(0.075, 0.08, 2700, 0.14);
      bruit(0.12, 0.04, 1060, 0.16);
      ton(460, 0.12, 0.16, 'triangle', 0.12, 290);
    },
    facteurFlexion: function () { balayage(0, 0.13, 1100, 430, 0.15); ton(125, 0.02, 0.12, 'sine', 0.09, 68); },
    facteurBanc: function () { ton(158, 0, 0.19, 'triangle', 0.15, 73); bruit(0, 0.065, 720, 0.21); ton(451, 0.027, 0.11, 'sine', 0.065, 282); },
    facteurSouffle: function () { balayage(0, 0.24, 630, 2300, 0.14); bruit(0.10, 0.16, 1100, 0.055); },
    facteurTissu: function () { balayage(0, 0.18, 2400, 700, 0.15); bruit(0.044, 0.12, 1500, 0.10); },
    facteurFront: function () { bruit(0, 0.15, 1050, 0.15); balayage(0.07, 0.15, 900, 1700, 0.10); },
    facteurEnvol: function () { balayage(0, 0.19, 650, 3100, 0.11); ton(145, 0, 0.075, 'sine', 0.08, 235); },
    facteurReception: function () { ton(158, 0, 0.14, 'sine', 0.21, 65); bruit(0, 0.10, 850, 0.20); bruit(0.038, 0.065, 2260, 0.12); },
    facteurPoids: function () { bruit(0, 0.045, 2600, 0.15); ton(460, 0.018, 0.16, 'triangle', 0.12, 350); },
    facteurStructure: function () { ton(340, 0, 0.13, 'triangle', 0.10, 295); bruit(0.018, 0.075, 1150, 0.13); },
    facteurParole: function () { ton(255, 0, 0.08, 'triangle', 0.10, 328); ton(315, 0.105, 0.13, 'triangle', 0.10, 210); },
    facteurReponse: function () { ton(410, 0, 0.09, 'triangle', 0.10, 460); ton(505, 0.11, 0.12, 'triangle', 0.09, 390); },
    facteurMiaou: function () {
      ton(520, 0, 0.16, 'triangle', 0.18, 840); ton(840, 0.11, 0.36, 'triangle', 0.17, 430);
      ton(1570, 0.045, 0.27, 'sine', 0.041, 920); balayage(0.055, 0.30, 1250, 640, 0.038);
    },
    facteurMiaouDoux: function () {
      ton(610, 0, 0.13, 'triangle', 0.11, 790); ton(790, 0.09, 0.23, 'triangle', 0.10, 480);
      bruit(0.04, 0.19, 1050, 0.04);
    },
    facteurCaresse: function () { balayage(0, 0.24, 1550, 610, 0.085); bruit(0.11, 0.17, 720, 0.047); },
    facteurRonron: function () {
      for (var pulsation = 0; pulsation < 6; pulsation++) bruit(pulsation * 0.063, 0.062, 190, 0.12);
      ton(118, 0, 0.26, 'sine', 0.07, 96);
    },
    facteurArrivee: function () {
      ton(660, 0, 0.2, 'triangle', 0.12);
      ton(990, 0.105, 0.28, 'sine', 0.16);
    },
    envoye: function () {
      bruit(0, 0.35, 1800, 0.05); ton(300, 0, 0.3, 'sine', 0.08, 1500);
      [523, 659, 784, 1047].forEach(function (f, i) { ton(f, 0.25 + i * 0.11, 0.5, 'triangle', 0.15); });
      ton(1568, 0.75, 0.9, 'sine', 0.12); ton(2093, 0.85, 0.8, 'sine', 0.06);
    },
    /* Signature sonore NEYKRA, version Minimal premium hybride (≈ 11 s) : bourdon grave, cinq notes cristallines (une par lettre) avec écho stéréo, montée au chevron, impact grave, accord large qui tourne lentement, deux cloches gauche et droite. Indépendante de PF et de VOL. */
    ouverture: function () {
      var a = AC, T0 = a.currentTime + 0.05, i, c, d, LT = [0.9, 2.0, 3.1, 4.2, 5.3];
      function nf(m) { return 440 * Math.pow(2, (m - 69) / 12); }
      var mg = a.createGain(); mg.gain.value = 2.0; mg.connect(a.destination); busOuverture = mg;
      var rv = a.createConvolver(), nn = Math.floor(a.sampleRate * 3.2), bf = a.createBuffer(2, nn, a.sampleRate);
      for (c = 0; c < 2; c++) { d = bf.getChannelData(c); for (i = 0; i < nn; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nn, 2.4); }
      rv.buffer = bf; var rg = a.createGain(); rg.gain.value = 0.5; rv.connect(rg); rg.connect(mg);
      function bus(w) { var g = a.createGain(); g.connect(mg); var s = a.createGain(); s.gain.value = w; g.connect(s); s.connect(rv); return g; }
      function tn(f, t, du, o) {
        o = o || {}; var T = T0 + t, os = a.createOscillator(), g = a.createGain(), v = Math.max(o.vol == null ? 0.2 : o.vol, 0.0002), at = o.a || 0.01;
        os.type = 'sine'; os.frequency.setValueAtTime(f, T); if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, T + (o.glide || du)); if (o.det) os.detune.value = o.det;
        g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(v, T + Math.min(at, du * 0.9)); g.gain.exponentialRampToValueAtTime(0.0001, T + du);
        os.connect(g); var dest = bus(o.rv == null ? 0.4 : o.rv);
        if ((o.pan != null || o.pl) && a.createStereoPanner) { var pn = a.createStereoPanner(); pn.pan.value = o.pan || 0; g.connect(pn); pn.connect(dest); if (o.pl) { var lf = a.createOscillator(), lg = a.createGain(); lf.frequency.value = o.pl[0]; lg.gain.value = o.pl[1]; lf.connect(lg); lg.connect(pn.pan); lf.start(T); lf.stop(T + du + 0.1); } } else g.connect(dest);
        os.start(T); os.stop(T + du + 0.1);
      }
      function nz(t, du, f0, f1, vol) {
        var T = T0 + t, len = Math.ceil(a.sampleRate * du), b2 = a.createBuffer(1, len, a.sampleRate), dt = b2.getChannelData(0), k;
        for (k = 0; k < len; k++) dt[k] = Math.random() * 2 - 1;
        var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
        s.buffer = b2; f.type = 'highpass'; f.frequency.setValueAtTime(f0, T); f.frequency.exponentialRampToValueAtTime(f1, T + du);
        g.gain.setValueAtTime(0.0001, T); g.gain.exponentialRampToValueAtTime(vol, T + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, T + du);
        s.connect(f); f.connect(g); g.connect(bus(0.2)); s.start(T);
      }
      function cl(m, t, v, du, pan) { var f = nf(m); tn(f, t, du, { vol: v, a: 0.004, rv: 0.8, pan: pan }); tn(f * 2.76, t, du * 0.3, { vol: v * 0.4, a: 0.004, rv: 0.8, pan: pan }); }
      tn(nf(38), 0, 9.5, { vol: 0.12, a: 5, rv: 0.2 }); tn(nf(50), 1, 8, { vol: 0.025, a: 5, rv: 0.5 });
      [86, 88, 90, 93, 95].forEach(function (m, k) { var f = nf(m), pn = -0.6 + k * 0.3, x = LT[k]; tn(f, x, 1.4, { vol: 0.07, a: 0.003, rv: 0.9, pan: pn }); tn(f * 2, x, 0.5, { vol: 0.018, a: 0.003, rv: 0.9, pan: pn }); tn(f, x + 0.33, 1, { vol: 0.022, a: 0.003, rv: 0.9, pan: -pn }); });
      nz(6.46, 0.03, 4000, 6000, 0.1);
      tn(300, 6.46, 1.5, { f2: 1500, glide: 1.5, vol: 0.045, a: 1, rv: 0.6, pan: -0.3 }); tn(450, 6.46, 1.5, { f2: 2250, glide: 1.5, vol: 0.025, a: 1, rv: 0.6, pan: 0.3 });
      tn(65, 8, 1.2, { f2: 36, glide: 0.4, vol: 0.5, a: 0.004, rv: 0.1 });
      [50, 57, 62, 66, 69, 74].forEach(function (m, k) { var f = nf(m); tn(f, 8.05, 5, { vol: 0.07, a: 0.2, rv: 0.9, det: -4, pl: [0.12 * (0.8 + k * 0.12), 0.6] }); tn(f, 8.05, 5, { vol: 0.05, a: 0.2, rv: 0.9, det: 4, pl: [0.12 * (1 + k * 0.1), 0.51] }); });
      cl(98, 8.35, 0.05, 3, -0.7); cl(105, 8.7, 0.035, 3, 0.7);
    }
  };
  function jouer(n, geste) {
    if (!on() || !S[n]) return;
    if ((n === 'molette' || n === 'cardio') && document.getElementById('nk-splash')) return;
    var a = ctx(); if (!a) return;
    if (a.state !== 'running') { if (geste || ouvert) { try { var pr = a.resume(); if (pr && pr.then) pr.then(function () { if (a.state === 'running') lancer(n); }).catch(function () {}); } catch (e) {} } return; }
    lancer(n);
  }
  function lancer(n) {
    if (n === 'ouverture' && (ouvertureAnnulee || !document.querySelector('#nk-splash:not(.out)'))) return;
    var m = Date.now(); if (der[n] && m - der[n] < 45) return; der[n] = m;
    var vs = VOL; if (n === 'ouverture' || n === 'syncOk') VOL = vs * 4; else if (n === 'menu') VOL = vs * 9;
    try { S[n](); } catch (e) {}
    VOL = vs;
  }
  function debloquer() {
    if (!on()) return;
    if (!ouvert) { ouvert = true; }
    if (retourApp && AC && AC.state !== 'running') { retourApp = false; try { AC.close().catch(function () {}); } catch (e) {} AC = null; } else if (AC && AC.state === 'running') retourApp = false;
    var a = ctx(); if (a && a.state !== 'running') { try { a.resume().catch(function () {}); } catch (e) {} }
    
  }
  ['touchend', 'click', 'keydown'].forEach(function (e) { document.addEventListener(e, debloquer, { capture: true, passive: true }); });

  /* Ouverture : si le navigateur autorise déjà le son, on le joue tout de suite ; sinon au premier toucher pendant l'écran d'accueil. */
  if (document.getElementById('nk-splash')) {
    var a0 = ctx();
    if (a0 && a0.state === 'running') { ouvPlay = true; jouer('ouverture', false); }
  }

  /* Boutons */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { masque = true; } else if (masque) { masque = false; retourApp = true; var a = AC; if (a && a.state !== 'running') { try { a.resume().catch(function () {}); } catch (x) {} } } });
  window.addEventListener('pageshow', function () { retourApp = true; });
  document.addEventListener('click', function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest('button,a[href],summary,select,[role="button"],.aj-action') : null;
    if (!b || b.disabled) return;
    if (b.closest('.sc-ov,.sc-scene,#nk-splash,#nk-acc-scene') || b.hasAttribute('data-qi')) return;
    var t = (b.tagName === 'BUTTON' ? (b.textContent || '') : '').trim().toLowerCase(), n = null;
    if (b.closest('#tabs')) n = 'menu';
    else if (b.hasAttribute('data-ok')) return;
    else if (/^(\+|ajouter|insérer|créer|nouvel)|ajouter à la banque/.test(t)) n = 'ajout';
    else if (/supprimer|retirer|effacer/.test(t) || /^(✕|×|x)$/.test(t) || b.classList.contains('md-x')) n = 'vitre';
    else if (/valider|envoyer|enregistrer|clôturer|cloturer|terminer|confirmer|publier/.test(t)) n = 'valide';
    else if (b.classList.contains('p')) n = 'clic';
    else if (b.classList.contains('s')) n = 'nav';
    else n = 'clic';
    if (n) jouer(n, true);
  }, true);

  /* Fêtes : animation plein écran quand on valide ses repas ou son tracking (l'écran « bouscule » sur les côtés). */
  var CSSF = '#nk-fete{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99990;pointer-events:none;display:flex;align-items:center;justify-content:center;transition:opacity .4s}#nk-fete .nf-bords{position:absolute;top:0;left:0;right:0;bottom:0;box-shadow:inset 0 0 70px 6px rgba(7,112,249,.55);animation:nfB 1.2s ease-out forwards}@keyframes nfB{0%{opacity:0}20%{opacity:1}100%{opacity:0}}#nk-fete .nf-c{position:relative;text-align:center;color:#fff;font:800 20px Manrope,system-ui,sans-serif;background:rgba(11,12,13,.92);border:1px solid rgba(7,112,249,.35);border-radius:22px;padding:18px 30px 16px;box-shadow:0 0 40px rgba(7,112,249,.35);animation:nfP .45s cubic-bezier(.2,1.4,.4,1) both}@keyframes nfP{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}#nk-fete svg{width:170px;height:150px;display:block;margin:0 auto 6px;overflow:visible}.nf-lid{transform-origin:16px 46px;animation:nfLid .5s .35s ease-out forwards}@keyframes nfLid{to{transform:rotate(-105deg)}}.nf-plat{animation:nfUp .6s .6s cubic-bezier(.2,1,.3,1) both}@keyframes nfUp{0%{transform:translateY(34px);opacity:0}100%{transform:none;opacity:1}}.nf-chk{stroke-dasharray:60;stroke-dashoffset:60;animation:nfD .5s 1.1s ease-out forwards}@keyframes nfD{to{stroke-dashoffset:0}}.nf-pop{transform-box:fill-box;transform-origin:center;animation:nfPop .4s 1s cubic-bezier(.2,1.6,.4,1) both}@keyframes nfPop{0%{transform:scale(0)}100%{transform:scale(1)}}.nf-ln{stroke-dasharray:30;stroke-dashoffset:30;animation:nfD2 .5s ease-out forwards}@keyframes nfD2{to{stroke-dashoffset:0}}#vue.nf-sh{animation:nfS .6s ease-out}@keyframes nfS{0%,100%{transform:none}15%{transform:translateX(-9px)}30%{transform:translateX(8px)}45%{transform:translateX(-6px)}60%{transform:translateX(4px)}80%{transform:translateX(-2px)}}' +
    '.nf-sy{animation:nfSy .55s cubic-bezier(.2,1,.3,1) both}@keyframes nfSy{0%{transform:translateY(-34px);opacity:0}100%{transform:none;opacity:1}}' +
    '.nf-pl{animation:nfPl 1.2s .6s cubic-bezier(.4,0,.3,1) both}@keyframes nfPl{0%{transform:translateY(0)}100%{transform:translateY(-22px)}}' +
    '.nf-oi{transform-box:fill-box;transform-origin:50% 100%;animation:nfOi 1.2s .6s cubic-bezier(.4,0,.3,1) both}@keyframes nfOi{0%{transform:scaleY(.04)}100%{transform:scaleY(1)}}' +
    '.nf-vi{transform-box:fill-box;transform-origin:50% 100%;animation:nfVi 1.2s .6s cubic-bezier(.4,0,.3,1) both}@keyframes nfVi{0%{transform:scaleY(1)}100%{transform:scaleY(.5)}}' +
    '.nf-bu{animation:nfBu 1.1s ease-in infinite}@keyframes nfBu{0%{transform:translateY(0);opacity:0}20%{opacity:.9}100%{transform:translateY(-14px);opacity:0}}' +
    '.nf-ar{animation:nfAr 1s cubic-bezier(.3,.8,.3,1) both}@keyframes nfAr{from{stroke-dashoffset:100}to{stroke-dashoffset:var(--v)}}.nf-bar{transform-box:fill-box;transform-origin:50% 100%;animation:nfBr .7s cubic-bezier(.2,1.2,.3,1) both}@keyframes nfBr{from{transform:scaleY(0)}to{transform:scaleY(1)}}.nf-tl{stroke-dasharray:130;stroke-dashoffset:130;animation:nfTl 1s 1s ease-out forwards}@keyframes nfTl{to{stroke-dashoffset:0}}' +
    '#nk-fete .nf-fl{position:absolute;top:0;left:0;right:0;bottom:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.85),rgba(7,112,249,.55) 40%,transparent 75%);animation:nfFl .8s ease-out forwards}@keyframes nfFl{0%{opacity:0}12%{opacity:1}100%{opacity:0}}#nk-fete .nf-rg{position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:3px solid rgba(120,180,255,.9);box-shadow:0 0 24px rgba(7,112,249,.8);opacity:0;animation:nfRg 1.4s cubic-bezier(.1,.7,.3,1) forwards}@keyframes nfRg{0%{transform:scale(.2);opacity:.95}100%{transform:scale(16);opacity:0}}#nk-fete .nf-bords{animation-duration:2.4s}#vue.nf-sh{animation:nfS2 1s ease-out}@keyframes nfS2{0%,100%{transform:none}8%{transform:translate(-14px,4px)}16%{transform:translate(12px,-4px)}26%{transform:translate(-10px,3px)}38%{transform:translate(8px,-2px)}52%{transform:translate(-5px,1px)}70%{transform:translate(3px,0)}}';
  var SVG_PHYSIO = '<svg viewBox="0 -24 100 124" aria-hidden="true"><rect x="28" y="62" width="44" height="34" rx="7" fill="rgba(159,180,214,.12)" stroke="#9fb4d6" stroke-width="2"/><rect class="nf-vi" x="30.5" y="64.5" width="39" height="29" rx="5" fill="#F2C14E" opacity=".92"/><circle class="nf-bu" style="animation-delay:.7s" cx="40" cy="88" r="2" fill="#fff3c4"/><circle class="nf-bu" style="animation-delay:1.1s" cx="58" cy="90" r="1.6" fill="#fff3c4"/><circle class="nf-bu" style="animation-delay:1.5s" cx="50" cy="86" r="1.8" fill="#fff3c4"/><rect x="32" y="54" width="36" height="9" rx="2.5" fill="#2a2f35" stroke="#0770F9" stroke-width="1.5"/><g class="nf-sy"><line x1="50" y1="56" x2="50" y2="82" stroke="#cfd6e0" stroke-width="1.6" stroke-linecap="round"/><rect x="44" y="26" width="12" height="30" rx="2" fill="rgba(255,255,255,.08)" stroke="#cfd6e0" stroke-width="1.6"/><rect class="nf-oi" x="45.2" y="28" width="9.6" height="26" fill="#F2C14E"/><rect x="39" y="24" width="22" height="3" rx="1.5" fill="#cfd6e0"/><g class="nf-pl"><rect x="49" y="6" width="2" height="48" fill="#cfd6e0"/><rect x="44.5" y="50" width="11" height="4" rx="1" fill="#0770F9"/><rect x="42" y="2" width="16" height="4" rx="2" fill="#cfd6e0"/></g></g><circle class="nf-pop" style="animation-delay:1.9s" cx="84" cy="20" r="13" fill="#2fbf6b"/><path class="nf-chk" style="animation-delay:2s" d="M77 20 L82 25 L91 14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SVG_REPAS = "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><circle cx=\"50\" cy=\"52\" r=\"34\" fill=\"none\" stroke=\"#2a2f35\" stroke-width=\"4\"/><g transform=\"rotate(-90 50 52)\"><circle class=\"nf-ar\" style=\"--v:0;animation-delay:.1s\" cx=\"50\" cy=\"52\" r=\"34\" fill=\"none\" stroke=\"#0770F9\" stroke-width=\"4\" stroke-linecap=\"round\" pathLength=\"100\" stroke-dasharray=\"100\" stroke-dashoffset=\"100\"/></g><circle cx=\"50\" cy=\"52\" r=\"24\" fill=\"none\" stroke=\"#1d2228\" stroke-width=\"3\"/><g class=\"nf-pop\" style=\"animation-delay:.5s\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M10 30v40M6 30v12M14 30v12M10 42v28\"/><path d=\"M90 30c-6 6-6 20 0 26v14M90 30v40\"/></g><path class=\"nf-chk\" style=\"animation-delay:.9s\" d=\"M38 52 L47 61 L63 42\" fill=\"none\" stroke=\"#2fbf6b\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
  var SVG_CARNET = '<svg viewBox="0 0 100 90" aria-hidden="true"><line x1="6" y1="80" x2="94" y2="80" stroke="#2a2f35" stroke-width="2"/><rect class="nf-bar" style="animation-delay:.15s" x="10" y="62" width="12" height="18" rx="3" fill="#0770F9" opacity=".55"/><rect class="nf-bar" style="animation-delay:.3s" x="28" y="52" width="12" height="28" rx="3" fill="#0770F9" opacity=".65"/><rect class="nf-bar" style="animation-delay:.45s" x="46" y="56" width="12" height="24" rx="3" fill="#0770F9" opacity=".75"/><rect class="nf-bar" style="animation-delay:.6s" x="64" y="42" width="12" height="38" rx="3" fill="#0770F9" opacity=".88"/><rect class="nf-bar" style="animation-delay:.75s" x="82" y="30" width="12" height="50" rx="3" fill="#0770F9"/><path class="nf-tl" d="M16 52 L34 42 L52 46 L70 32 L88 20" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle class="nf-pop" style="animation-delay:1.8s" cx="22" cy="20" r="13" fill="#2fbf6b"/><path class="nf-chk" style="animation-delay:1.9s" d="M15 20 L20 25 L29 14" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var CSSX = '.nf-rise{animation:nfRs 1.5s ease-in-out both}@keyframes nfRs{from{transform:translateY(64px)}to{transform:translateY(0)}}.nf-fl2{transform-box:fill-box;transform-origin:50% 100%;animation:nfFl 1.6s ease-out both}@keyframes nfFl{0%{transform:scale(0);opacity:0}30%{transform:scale(.55);opacity:1}60%{transform:scale(1.15,1.28)}100%{transform:scale(1)}}.nf-em{animation:nfEm 1.2s ease-out both}@keyframes nfEm{from{transform:translateY(0);opacity:1}to{transform:translateY(-36px);opacity:0}}.nf-st{transform-box:fill-box;transform-origin:center;animation:nfSt .35s cubic-bezier(.5,0,.3,1) 1s both}@keyframes nfSt{0%{transform:rotate(-12deg) scale(3.2);opacity:0}70%{transform:rotate(-12deg) scale(.94);opacity:1}100%{transform:rotate(-12deg) scale(1);opacity:1}}.nf-ath{animation:nfAth .5s ease-in-out infinite alternate}@keyframes nfAth{from{transform:translateY(0)}to{transform:translateY(-3px)}}.nf-sk{transform-box:fill-box;transform-origin:center;animation:nfSk .8s ease-out 1.25s both}@keyframes nfSk{from{transform:scale(.6);opacity:.9}to{transform:scale(2.2);opacity:0}}';
  var SVG_PAS='<svg viewBox="0 0 100 100" aria-hidden="true"><g class="nf-ath"><text x="50" y="62" text-anchor="middle" font-size="54">👟</text></g><circle class="nf-pop" cx="76" cy="76" r="15" fill="#287d69"/><path class="nf-chk" d="M66 76 L73 83 L86 69" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function FTf() { return { retablissement: ['<div class="nf-retabli" aria-hidden="true">🌿<b>✓</b></div>', 'Rétablissement signalé · prends soin de toi'], maladie: ['<div class="nf-malade" aria-hidden="true">🤒</div>', 'Épisode signalé · prends soin de toi'], pas: [SVG_PAS, 'Repère hebdomadaire de pas atteint'], physio: [SVG_PHYSIO, 'Physio terminée'], repas: [SVG_REPAS, 'Repas validés'], tracking: [SVG_CARNET, 'Tracking terminé'], eau: [SVG_EAU, 'Objectif d’eau atteint'], flamme: [SVG_FLAMME, 'Repère d’activité atteint'], seance: [SVG_SEANCE, 'Séance validée'] }; }
  var SVG_EAU = "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><defs><clipPath id=\"nfcp\"><circle cx=\"50\" cy=\"50\" r=\"34\"/></clipPath></defs><circle cx=\"50\" cy=\"50\" r=\"37\" fill=\"none\" stroke=\"#2a2f35\" stroke-width=\"3\"/><g clip-path=\"url(#nfcp)\"><g class=\"nf-rise\"><rect x=\"10\" y=\"32\" width=\"80\" height=\"80\" fill=\"#0770F9\"/><path d=\"M10 32 Q22 24 34 32 T58 32 T82 32 T106 32 V42 H10Z\" fill=\"#3b8cff\"/></g></g><path class=\"nf-chk\" style=\"animation-delay:1.4s\" d=\"M36 50 L46 60 L65 38\" fill=\"none\" stroke=\"#fff\" stroke-width=\"6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>";
  var SVG_FLAMME = '<div class="nf-emoji-fire" aria-hidden="true"><span>🔥</span><span class="nf-fire-fill">🔥</span><b class="nf-fire-check">✓</b></div>';
  var SVG_SEANCE = "<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\"><circle class=\"nf-sk\" cx=\"50\" cy=\"20\" r=\"24\" fill=\"none\" stroke=\"#0770F9\" stroke-width=\"3\"/><g class=\"nf-ath\" stroke=\"#fff\" stroke-width=\"3.5\" stroke-linecap=\"round\" fill=\"none\"><circle cx=\"50\" cy=\"57\" r=\"5.5\" fill=\"#fff\" stroke=\"none\"/><path d=\"M50 63v16M50 79L43 95M50 79L57 95M50 66L36 48M50 66L64 48M24 47h52\"/><circle cx=\"24\" cy=\"47\" r=\"6\" fill=\"#0770F9\" stroke=\"none\"/><circle cx=\"76\" cy=\"47\" r=\"6\" fill=\"#0770F9\" stroke=\"none\"/></g><g class=\"nf-st\"><rect x=\"12\" y=\"8\" width=\"76\" height=\"26\" rx=\"5\" fill=\"rgba(11,12,13,.85)\" stroke=\"#0770F9\" stroke-width=\"3.5\"/><text x=\"50\" y=\"27\" text-anchor=\"middle\" font-size=\"16\" font-weight=\"800\" fill=\"#0770F9\" font-family=\"sans-serif\" letter-spacing=\"1.5\">VALIDÉ</text></g></svg>";
  function etincelles(o, type) {
    var k, n = 30, cx = innerWidth / 2, cy = innerHeight / 2, cols = type==='repas'?['#58b9b2','#b4e8e4','#ffffff','#2fbf6b']:type==='tracking'?['#e6b955','#ffe0a0','#ffffff','#2fbf6b']:['#0770F9', '#6aa9ff', '#ffffff', type === 'physio' ? '#F2C14E' : '#2fbf6b'];
    for (k = 0; k < n; k++) {
      var p = document.createElement('i'), a = Math.random() * 6.283, d = 90 + Math.random() * 200, z = 3 + Math.random() * 5, col = cols[k % 4];
      p.style.cssText = 'position:absolute;left:' + cx + 'px;top:' + cy + 'px;width:' + z + 'px;height:' + z + 'px;border-radius:50%;background:' + col + ';box-shadow:0 0 8px ' + col;
      o.appendChild(p);
      if (p.animate) p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 60) + 'px) scale(.2)', opacity: 0 }], { duration: 900 + Math.random() * 900, delay: Math.random() * 250, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
    }
  }
  var fileFetes=[], feteActive=false;
  function valideFete(detail){try{return typeof detail.valide!=='function'||detail.valide();}catch(_){return false;}}
  function prochaineFete(){
    if(feteActive)return;
    while(fileFetes.length){
      var detail=fileFetes.shift();
      if(!valideFete(detail)||!['flamme','maladie','retablissement','repas','tracking'].includes(detail.type)&&!on())continue;
      fete(detail.type,detail);return;
    }
  }
  function fete(type,detail) {
    try {
      feteActive=true;
      if (!document.getElementById('nk-fete-st')) { var st = document.createElement('style'); st.id = 'nk-fete-st'; st.textContent = CSSF + CSSX + '.nf-emoji-fire{position:relative;width:140px;height:140px;margin:0 auto 8px;display:grid;place-items:center;font-size:105px;line-height:1}.nf-emoji-fire>span{position:absolute;filter:grayscale(1);opacity:.28}.nf-emoji-fire>span.nf-fire-fill{filter:none;opacity:1;animation:nfFireFill 1.15s .15s ease-out both}@keyframes nfFireFill{from{clip-path:inset(100% 0 0)}to{clip-path:inset(0)}}.nf-fire-check{position:absolute;right:4px;bottom:9px;background:#269b61;color:white;border:2px solid white;border-radius:50%;width:35px;height:35px;display:grid;place-items:center;font-size:25px;animation:nfPop .3s 1.3s both}@media(prefers-reduced-motion:reduce){#nk-fete *,#vue.nf-sh{animation:none!important}#nk-fete .nf-rg,#nk-fete .nf-fl,#nk-fete .nf-bords,#nk-fete i{display:none!important}}#nk-fete.nf-flamme .nf-c{border-color:#e6b955;background:#211a12;box-shadow:0 0 30px #e6b95540}#nk-fete.nf-flamme .nf-bords{box-shadow:inset 0 0 44px 3px #e6b95565}#nk-fete.nf-flamme .nf-rg{border-color:#e6b955;box-shadow:0 0 12px #e6b95570}#vue.nf-sh.nf-sh-doux{animation:nfShDoux .38s ease-out}@keyframes nfShDoux{0%,100%{transform:none}20%{transform:translateX(-4px)}45%{transform:translateX(4px)}70%{transform:translateX(-2px)}}@media(prefers-reduced-motion:reduce){#vue.nf-sh.nf-sh-doux{animation:none!important}}'; document.head.appendChild(st); }
      var rep = type === 'repas', o = document.createElement('div'); o.id = 'nk-fete';o.setAttribute('role','status');o.dataset.type=type;if(type==='flamme')o.className='nf-flamme';if(type==='repas'||type==='tracking'||type==='pas'||type==='seance'||type==='maladie'||type==='retablissement')o.classList.add('nf-family-'+type);
      var FT = FTf(), ft = FT[type] || FT.tracking; o.innerHTML = (['pas','flamme','maladie','retablissement'].includes(type)?'':'<div class="nf-fl"></div>')+'<div class="nf-rg"></div><div class="nf-rg" style="animation-delay:.18s"></div><div class="nf-bords"></div><div class="nf-c">' + (type==='repas'?ft[0].replace(/#0770F9/g,'#58b9b2'):type==='tracking'||type==='pas'?ft[0].replace(/#0770F9/g,'#e6b955'):ft[0]) + '<span>' + ft[1] + '</span></div>';
      document.body.appendChild(o); if(!['pas','flamme','maladie','retablissement'].includes(type)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)etincelles(o, type);
      var vu = document.getElementById('vue'); if (vu && !['pas','maladie','retablissement'].includes(type)) { vu.classList.remove('nf-sh'); void vu.offsetWidth; vu.classList.toggle('nf-sh-doux',type==='flamme');vu.classList.add('nf-sh'); setTimeout(function () { vu.classList.remove('nf-sh','nf-sh-doux'); }, 1000); }
      if(type==='flamme'){
        if(on())jouer('flamme',true);
        setTimeout(function(){if(o.isConnected&&valideFete(detail)&&on())jouer('caseOn',true);},matchMedia('(prefers-reduced-motion:reduce)').matches?80:1350);
      }else if(on())jouer(type==='tracking'?'carnet':type==='seance'||type==='pas'?'tampon':type,true);
      setTimeout(function () { o.style.opacity = 0; setTimeout(function () { o.remove();feteActive=false;prochaineFete(); }, 420); }, type === 'physio' ? 4800 : type==='flamme'?3850:type==='maladie'||type==='retablissement'?3000:3600);
    } catch (e) {feteActive=false;prochaineFete();}
  }

  /* Menus déroulants et horloges : retour sonore (ouverture, défilement, choix, fermeture) */
  (function () {
    var dernierChoix = 0, tm = 'INPUT';
    function horloge(t) { return t && t.tagName === 'INPUT' && /^(time|date|datetime-local|month|week)$/.test(t.type); }
    document.addEventListener('focusin', function (e) { var t = e.target; if (!on() || !t) return; if (t.tagName === 'SELECT' || horloge(t)) jouer('ouvreSel', true); }, true);
    document.addEventListener('focusout', function (e) { var t = e.target; if (!on() || !t) return; if ((t.tagName === 'SELECT' || horloge(t)) && Date.now() - dernierChoix > 350) jouer('fermeSel', true); }, true);
    document.addEventListener('input', function (e) { var t = e.target; if (!on() || !t) return; if (horloge(t)) jouer('tic', true); }, true);
    document.addEventListener('change', function (e) { var t = e.target; if (!on() || !t) return; if (t.tagName === 'SELECT' || horloge(t)) { dernierChoix = Date.now(); jouer('choixSel', true); } }, true);
  })();

  window.addEventListener('nk-fete', function(e){var d=e.detail;if(!d?.type||!valideFete(d)||!['flamme','maladie','retablissement','repas','tracking'].includes(d.type)&&!on())return;fileFetes.push(d);prochaineFete();});

  window.addEventListener('nk-valid',function(e){var d=e.detail;if(d?.valide===true&&['repas','tracking'].includes(d.id)&&document.querySelector('#vue')?.dataset.tab===d.id){fileFetes.push({type:d.id,valide:()=>document.querySelector('#vue')?.dataset.tab===d.id});prochaineFete();}});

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

  /* Frappe au clavier : bruit de machine à écrire pour chaque caractère saisi */
  document.addEventListener('input', function (ev) {
    var t = ev.target; if (!t || !t.tagName) return;
    if (!(t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && /^(text|search|number|tel|email|url|password|)$/i.test(t.type || '')))) return;
    var it = ev.inputType || '';
    var tb0 = document.getElementById('vue'), tb1 = tb0 && tb0.getAttribute('data-tab'); if (tb1 === 'physio' || tb1 === 'protocole') { jouer('goutte', true); return; }
    jouer(/^delete/.test(it) ? 'frappeRet' : /insertLineBreak|insertParagraph/.test(it) ? 'frappeEntree' : (ev.data === ' ' ? 'frappeEsp' : 'frappe'), true);
  }, true);

  /* Son de confirmation après l’envoi réussi d’une photo. */
  if (window.fetch && !window.fetch.nkSon) {
    var F0 = window.fetch;
    window.fetch = function (u, o) {
      var p = F0.apply(this, arguments), b = o && typeof o.body === 'string' ? o.body : '', son = '';
      try {
        if (b.indexOf('"a":"photo_ajout"') > 0) son = 'photoOk';
        if (son) p.then(function (r) { return r.clone().json(); }).then(function (j) { if (j && j.ok !== false && !j.err) jouer(son, true); }).catch(function () {});
      } catch (e) {}
      return p;
    };
    window.fetch.nkSon = true;
  }

  /* Cases à cocher et photos */
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || !t.tagName) return;
    if (t.type === 'file') {
      if (t.files && t.files.length && (/image|video/i.test(t.accept || '') || t.hasAttribute('capture') || /image|video/i.test(t.files[0].type || ''))) jouer('photo', true);
      return;
    }
    if (t.tagName === 'SELECT' || t.type === 'radio') { jouer('menu', true); return; }
    if (t.type !== 'checkbox') return;
    var lab = (t.getAttribute('aria-label') || '');
    if (!lab && t.id) { var l = document.querySelector('label[for="' + t.id + '"]'); if (l) lab = l.textContent || ''; }
    if (!lab && t.closest('label')) lab = t.closest('label').textContent || '';
    if (t.id === 'rp-validation' || t.hasAttribute('data-tk-validation')) { debloquer();if(!t.checked)jouer('caseOff',true);return; }
    if (t.id === 'ph-validation') { if (t.checked) { jouer('seringue', true); fete('physio'); } else jouer('caseOff', true); return; }

    if (/hydrat|\beau\b|boisson|0,5 ?l/i.test(lab)) { if (t.checked) { jouer('glou', true); animEau(t); } else jouer('caseOff', true); return; }
    var tv = document.getElementById('vue'), tt = tv && tv.getAttribute('data-tab');
    if (tt === 'physio' || tt === 'protocole') { jouer(t.checked ? (/injection|pique|aiguille|seringue/i.test(lab) ? 'aiguille' : 'fiole') : 'caseOff', true); return; }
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
  /* Alarme de repos indépendante des bruitages d’interface : 3, 2, 1, fin.
     La planification utilise l’horloge audio et l’échéance réelle, pas setTimeout.
     Le contexte est repris depuis le geste qui démarre le chrono (iOS). */
  function sonRepos(fin) {
    var a = ctx(), annule = false, sons = [], programme = false;
    if (!a) return function () {};
    function effacer() {
      sons.forEach(function (n) {
        n.o.onended = null;
        try { n.o.stop(); } catch (e) {}
        try { n.o.disconnect(); n.g.disconnect(); } catch (e) {}
      });
      sons = []; programme = false;
    }
    function arreter() {
      if (annule) return;
      annule = true; a.removeEventListener('statechange', changement); effacer();
    }
    function planifier() {
      if (annule || programme || a.state !== 'running') return;
      programme = true;
      var maintenant = Date.now(), t0 = a.currentTime;
      // Décompte, puis son 05 « Réveil à quartz » : deux salves de quatre bips.
      var sequence = [3, 2, 1].map(function (r) {
        return {offset:-r, duree:.18, hz:620, niveau:.46};
      });
      var quartz;
      try {
        quartz = a.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, 0, .14]), {disableNormalization:true});
      } catch (e) {} // Conserver un bip sinusoïdal sur les anciens navigateurs.
      [0, .79].forEach(function (debut) {
        for (var i = 0; i < 4; i++) {
          sequence.push({offset:debut + i * .115, duree:.073, hz:1950, niveau:.365});
        }
      });
      sequence.forEach(function (bip) {
        var dt = (fin - maintenant) / 1000 + bip.offset;
        if (dt < (bip.offset > 0 ? -.005 : -.15)) return;
        try {
          var t = t0 + Math.max(.005, dt), d = bip.duree;
          var niveau = bip.niveau;
          var o = a.createOscillator(), g = a.createGain(), n = { o: o, g: g };
          var finRepos = bip.offset >= 0;
          if (finRepos && quartz) o.setPeriodicWave(quartz);
          else o.type = 'sine';
          o.frequency.setValueAtTime(bip.hz, t);
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(niveau, t + (finRepos ? .006 : .018));
          if (finRepos) g.gain.setValueAtTime(niveau, t + d - .014);
          else g.gain.linearRampToValueAtTime(niveau * .80, t + d * .48);
          g.gain.linearRampToValueAtTime(0, t + d);
          o.connect(g); g.connect(a.destination);
          sons.push(n);
          o.onended = function () {
            try { o.disconnect(); g.disconnect(); } catch (e) {}
            sons = sons.filter(function (x) { return x !== n; });
            if (!sons.length) arreter();
          };
          o.start(t); o.stop(t + d + 0.02);
        } catch (e) {}
      });
      if (!sons.length) arreter();
    }
    function changement() {
      if (annule) return;
      if (a.state === 'running') planifier();
      else if (a.state === 'closed') arreter();
      else effacer(); // l’horloge audio peut se figer en arrière-plan sur iOS
    }
    a.addEventListener('statechange', changement);
    if (a.state === 'running') planifier();
    else {
      try { a.resume().then(planifier).catch(function () {}); } catch (e) {}
    }
    return arreter;
  }
  /* Feu d’artifice de bienvenue : sifflements ascendants et bouquets crépitants.
     Volume modéré, bus indépendant et annulable (y compris lors du passage). */
  function sonFeuArtifice(tirs) {
    var a=ctx(), stop=false, bus=null, sources=[], debut=Date.now();
    if(!a || !on())return function(){};
    function arreter() {
      if(stop)return;stop=true;
      sources.forEach(function(s){try{s.stop();}catch(e){}try{s.disconnect();}catch(e){}});
      sources=[];if(bus){try{bus.disconnect();}catch(e){}bus=null;}
    }
    function jouerScene() {
      if(stop || bus || a.state!=='running' || !on())return;
      var retard=(Date.now()-debut)/1000, base=a.currentTime-retard;
      bus=a.createGain();bus.gain.value=.62;bus.connect(a.destination);
      function route(g,pan) {
        if(a.createStereoPanner){var p=a.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus);}
        else g.connect(bus);
      }
      function bip(depart,d,f1,f2,vol,pan,type) {
        if(depart<retard-.025)return;
        var t=Math.max(a.currentTime+.005,base+depart), o=a.createOscillator(), g=a.createGain();
        o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(f2,t+d*.92);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.075,d*.25));g.gain.exponentialRampToValueAtTime(.0001,t+d);
        o.connect(g);route(g,pan);sources.push(o);o.start(t);o.stop(t+d+.03);
      }
      function souffle(depart,d,fc,vol,pan,crepite) {
        if(depart<retard-.025)return;
        var t=Math.max(a.currentTime+.005,base+depart), n=Math.max(1,Math.floor(a.sampleRate*d)), b=a.createBuffer(1,n,a.sampleRate), x=b.getChannelData(0);
        for(var i=0;i<n;i++) {
          var env=crepite ? (.13+.87*Math.pow(Math.sin(i/a.sampleRate*53)*.5+.5,5)) : 1;
          x[i]=(Math.random()*2-1)*env;
        }
        var src=a.createBufferSource(), filtre=a.createBiquadFilter(), g=a.createGain();
        src.buffer=b;filtre.type=crepite?'bandpass':'lowpass';filtre.frequency.value=fc;filtre.Q.value=crepite ? .8 : .6;
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
        src.connect(filtre);filtre.connect(g);route(g,pan);sources.push(src);src.start(t);
      }
      tirs.forEach(function(q,i) {
        var pan=Math.max(-.8,Math.min(.8,(q.x-.5)*1.6)), note=i%7, vol=i>=5 ? .115 : .105;
        // La salve finale est plus dense, pas plus agressive : réduction du gain par fusée.
        var niveau=q.final ? .63 : 1;
        bip(q.depart,q.fin-q.depart-.025,660+note*40,2180+note*55,.067*niveau,pan,'sine');
        bip(q.depart+.06,q.fin-q.depart-.09,990+note*30,2800+note*25,.014*niveau,pan,'triangle');
        souffle(q.fin,.34,1100,vol*niveau,pan,false);
        bip(q.fin,.36,105,47,.125*niveau,pan,'sine');
        souffle(q.fin+.08,q.final ? 1.05 : .78,3050,.075*niveau,pan,true);
        if(q.grand) {
          bip(q.fin,.68,78,42,.13,0,'sine');
          souffle(q.fin+.21,1.35,3800,.052,0,true);
        }
      });
    }
    try { if(a.state==='running')jouerScene();else a.resume().then(jouerScene).catch(function(){}); }catch(e){}
    return arreter;
  }
  /* Son de chargement : une pulsation douce dont la hauteur monte avec l'avancement (0 à 1) ; renvoie la fonction d'arrêt. */
  function boucle(getP) {
    var id = setInterval(function () {
      if (!on() || !AC || AC.state !== 'running') return;
      var p = 0; try { p = Math.max(0, Math.min(1, +getP() || 0)); } catch (e) {}
      var f = 440 * Math.pow(2, p);
      try { ton(f, 0, 0.16, 'sine', 0.28); ton(f * 1.5, 0.1, 0.14, 'sine', 0.16); } catch (e) {}
    }, 750);
    return function () { clearInterval(id); };
  }
  /* Lot 8 : motif NEYKRA original, synthèse locale et bus déconnectable.
     Aucun réveil tardif d'AudioContext : si iOS bloque le son, présentation silencieuse. */
  var motifsAccomplissement={
    exercices:[[110,0,.24,.14,'sine'],[330,.09,.22,.11,'triangle'],[660,.23,.37,.09,'sine']],
    effort:[[130,0,.28,.13,'sine'],[392,.08,.23,.10,'triangle'],[523,.21,.24,.09,'triangle'],[784,.38,.45,.10,'sine']],
    record:[[196,0,.41,.13,'sine'],[587.33,.06,.22,.11,'triangle'],[739.99,.18,.23,.09,'sine'],[987.77,.31,.52,.11,'sine'],[1480,.32,.28,.025,'sine']],
    charge:[[146.83,0,.25,.13,'sine'],[293.66,.08,.19,.12,'triangle'],[440,.23,.37,.11,'triangle']],
    repetitions:[[392,0,.13,.09,'triangle'],[392,.15,.13,.09,'triangle'],[587.33,.30,.34,.11,'sine']],
    volume:[[196,0,.28,.09,'sine'],[293.66,.10,.26,.09,'triangle'],[392,.21,.27,.11,'sine'],[587.33,.34,.42,.09,'sine']],
    seance_complete:[[293.66,0,.23,.10,'triangle'],[440,.13,.22,.09,'sine'],[587.33,.26,.48,.11,'sine'],[739.99,.26,.40,.035,'sine']],
    seance_partielle:[[293.66,0,.28,.075,'sine'],[440,.18,.36,.065,'sine']]
  };
  function sonAccomplissement(type){
    if(!on()||document.hidden||!AC||AC.state!=='running'||!Object.prototype.hasOwnProperty.call(motifsAccomplissement,type))return function(){};
    var a=AC,bus=a.createGain(),oscs=[],timer=0,fini=false;
    bus.gain.value=.65;bus.connect(a.destination);
    function stop(){if(fini)return;fini=true;clearTimeout(timer);for(var o of oscs)try{o.stop();}catch(_){}try{bus.disconnect();}catch(_){}}
    try{
      var t0=a.currentTime+.015;
      for(var n of motifsAccomplissement[type]){
        var o=a.createOscillator(),g=a.createGain(),t=t0+n[1];oscs.push(o);o.type=n[4];o.frequency.value=n[0];
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(n[3],t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+n[2]);
        o.connect(g);g.connect(bus);o.start(t);o.stop(t+n[2]+.025);
      }
      timer=setTimeout(stop,1100);
    }catch(_){stop();}
    return stop;
  }
  function reglerSon(actif){
    try{localStorage.setItem((window.NK_PRIVATE?.key('nk_son')||'nk_son'),actif?'1':'0');}catch(_){}
    if(actif)debloquer();
    window.dispatchEvent(new CustomEvent('nk-son-change'));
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
      if (!ouvert) { reglerSon(true); dessiner(); b.classList.remove('nkp'); return; }
      reglerSon(!on()); dessiner(); if (on()) jouer('caseOn', true);
    };
    dessiner(); window.addEventListener('nk-son-change',dessiner); document.body.appendChild(b);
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
  window.NK_SON = { accomplissement: sonAccomplissement, estActif: on, regler: reglerSon, feuArtifice: sonFeuArtifice, repos: sonRepos, preparer: debloquer, jouer: function (n) { jouer(n, true); }, jouerSiActif: function (n) {
    if (!document.hidden && on() && AC && AC.state === 'running') lancer(n);
  }, boucle: boucle, activer: function () { try { localStorage.setItem((window.NK_PRIVATE?.key('nk_son')||'nk_son'), '1'); } catch (e) {} debloquer(); var b = document.getElementById('nk-snd'); if (b) b.classList.remove('nkp'); }, go: function () { window.NK_GO = true; ouvertureAnnulee = false; if (ouvert && !ouvPlay) { ouvPlay = true; jouer('ouverture', true); } }, arreterOuverture: arreterOuverture,
    /* Synchronisation : cliquetis d'engrenage + pulsation grave au rythme de la barre bleue. Retourne la fonction d'arrêt. */
    sync: function () {
      var stop = false;
      (function tic() {
        if (stop) return;
        var a = ctx();
        /* pulsation cardio retirée : l'ouverture reste pure, sans battement sous les lettres */
        setTimeout(tic, 1100);
      })();
      return function () { stop = true; };
    } };
})();
