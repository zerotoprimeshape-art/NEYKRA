/* Succès NEYKRA : score, rang (A coloré), pseudo, boîtes à ouvrir et animations. Module autonome. */
(function () {
  'use strict';
  var CAT = { entrainement: ['Entraînement', '#0770F9'], nutrition: ['Nutrition', '#4CC38A'], pas: ['Pas', '#2FD0C8'], sommeil: ['Sommeil', '#A78BFA'], assiduite: ['Assiduité', '#F2C14E'], partage: ['Partage', '#FF6B8B'] };
  var ORDRE = ['entrainement', 'nutrition', 'pas', 'sommeil', 'assiduite', 'partage'];
  var RANG = ['bronze', 'argent', 'or', 'platine', 'sommet'];
  var RCOL = ['#CD7F32', '#C9D1D9', '#F2C14E', '#B58CFF', '#0770F9'];
  var SEUILS = [100, 400, 900, 1500, 2942];
  var D = null, dernier = 0, enCours = null, ecran = null;
  var reduit = false; try { reduit = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function tok() { try { return JSON.parse(localStorage.getItem('nk_token')) || ''; } catch (e) { return ''; } }
  function appel(a, extra) {
    if (!window.NEKRA_API || !tok()) return Promise.reject({ err: 'CONFIG' });
    return fetch(window.NEKRA_API, { method: 'POST', body: JSON.stringify(Object.assign({ a: a, k: tok() }, extra || {})), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.ok) throw j; return j; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nb(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'); }
  function son() { try { return localStorage.getItem('nk_son') !== '0'; } catch (e) { return true; } }

  /* ---------- Badge : le A du logo, seule la couleur change ---------- */
  function badgeA(i, w) {
    var c = i >= 0 ? RCOL[i] : '#4a4f55', s = i >= 0 ? '<polygon points="3,26 25.6,0 48,26 41.3,26 25.6,7 9.7,26" fill="' + c + '"/>' : '<polygon points="3,26 25.6,0 48,26 41.3,26 25.6,7 9.7,26" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="3 2.5"/>';
    if (i === 4) s += '<polygon points="25.6,-17 27.6,-11.5 33.4,-11.5 28.7,-8.2 30.5,-2.6 25.6,-6 20.7,-2.6 22.5,-8.2 17.8,-11.5 23.6,-11.5" fill="#fff"/>';
    return '<svg width="' + (w || 44) + '" viewBox="-4 -20 58 50" aria-hidden="true">' + s + '</svg>';
  }
  function rangIdx(r) { return RANG.indexOf(r); }
  function suivant(score) { for (var i = 0; i < SEUILS.length; i++) if (score < SEUILS[i]) return { seuil: SEUILS[i], i: i, avant: i ? SEUILS[i - 1] : 0 }; return null; }

  /* ---------- Chargement ---------- */
  function charger(force) {
    if (!tok()) return Promise.resolve(null);
    var t = Date.now();
    if (!force && enCours) return enCours;
    if (!force && D && t - dernier < 20000) return Promise.resolve(D);
    enCours = appel('succes').then(function (j) { D = j; dernier = Date.now(); enCours = null; if (j.besoinPseudo) pseudoEcran(); majTuiles(); return j; })
      .catch(function (e) { enCours = null; return null; });
    return enCours;
  }
  function nbBoites() { return D && D.succes ? D.succes.filter(function (x) { return x.gagne && !x.ouvert; }) : []; }

  /* ---------- Style ---------- */
  var st = document.createElement('style');
  st.textContent = '.sc-tuile{display:flex;align-items:center;gap:14px;width:100%;margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#0770F91a;border:1px solid #0770F955;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
    '.sc-tuile .sc-a{width:54px;flex:none}.sc-tuile b{display:block;font-size:19px}.sc-tuile small{display:block;color:#9fb0c2;font-size:12.5px;margin-top:2px}.sc-bar{height:5px;border-radius:3px;background:#ffffff1f;margin-top:7px;overflow:hidden}.sc-bar i{display:block;height:100%;background:#0770F9;border-radius:3px}' +
    '.sc-pastille{display:inline-block;margin-top:6px;padding:2px 10px;border-radius:99px;background:#F2C14E;color:#241a00;font-size:12px;font-weight:800}' +
    '.sc-ov{position:fixed;inset:0;z-index:99990;background:#0b0c0d;color:#E4E5E7;overflow:auto;padding:calc(env(safe-area-inset-top) + 14px) 16px 40px;font-family:var(--font,Manrope,system-ui,sans-serif)}' +
    '.sc-ov h2{font-size:22px;margin:0 0 4px}.sc-ov p{margin:0 0 10px;line-height:1.55;color:#C3C9CF;font-size:14.5px}.sc-x{position:absolute;right:12px;top:calc(env(safe-area-inset-top) + 8px);width:40px;height:40px;border-radius:50%;border:1px solid #34373B;background:#202225;color:#fff;font-size:20px}' +
    '.sc-btn{display:block;width:100%;padding:14px;border:0;border-radius:12px;background:#0770F9;color:#fff;font:inherit;font-weight:800;font-size:16px;margin:10px 0}.sc-btn.sec{background:#202225;border:1px solid #34373B;font-weight:600}' +
    '.sc-in{width:100%;padding:13px;border-radius:12px;border:1px solid #34373B;background:#141516;color:#fff;font:inherit;font-size:18px;letter-spacing:.04em}.sc-err{color:#ff7a59;font-size:13.5px;min-height:20px;margin:6px 0}' +
    '.sc-cat{margin:18px 0 6px;font-size:15px;font-weight:800;display:flex;align-items:center;gap:8px}.sc-cat i{width:10px;height:10px;border-radius:50%}.sc-cat span{margin-left:auto;color:#8B939B;font-weight:600;font-size:13px}' +
    '.sc-ligne{display:flex;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #1b1f23}.sc-ligne b{display:block;font-size:14.5px}.sc-ligne small{color:#9fa6ad;font-size:12.5px}.sc-ico{width:34px;height:34px;flex:none;border-radius:50%;border:2px solid;display:grid;place-items:center;font-size:14px;font-weight:800}' +
    '.sc-fiche{margin-top:22px;border:1px solid #2a2f35;border-radius:14px;padding:14px}.sc-niv{display:flex;align-items:center;gap:12px;padding:6px 0;font-size:14px}.sc-niv .sc-a{width:42px;flex:none}' +
    '.sc-scene{position:fixed;inset:0;z-index:99995;background:#0b0c0d;display:flex;flex-direction:column;align-items:center;justify-content:center}.sc-svg{width:min(82vw,340px);height:min(82vw,340px);overflow:visible}' +
    '.sc-carte{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom) + 20px);max-width:460px;margin:0 auto;padding:16px;border-radius:16px;background:#15171a;border:1px solid var(--cc);opacity:0;transform:translateY(24px);transition:.5s}.sc-carte.on{opacity:1;transform:none}' +
    '.sc-carte small.k{display:block;color:var(--cc);font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.sc-carte b{display:block;font-size:20px;margin:4px 0}.sc-carte p{margin:0 0 6px;color:#C3C9CF;font-size:14.5px;line-height:1.5}.sc-carte .pt{color:#fff;font-weight:800;font-size:14px}' +
    '.sc-carte .rg{display:flex;gap:8px}.sc-carte .rg button{flex:1;margin:8px 0 0}' +
    '.sc-att .core{transform-box:fill-box;transform-origin:center;animation:scPulse var(--pv,1.1s) ease-in-out infinite}.sc-ouv .core{animation:scOuv .7s ease-in forwards}.sc-rev .core{animation:scIn .9s ease-out both}' +
    '@keyframes scPulse{50%{transform:scale(1.13)}}@keyframes scShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes scOuv{to{transform:scale(3.2);opacity:0}}' +
    '.sc-svg .fx{opacity:0}.sc-rev .fx{animation:scIn .8s ease-out forwards;animation-delay:var(--d,0s)}@keyframes scIn{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}' +
    '.sc-svg .fx,.sc-svg .tb{transform-box:fill-box;transform-origin:center}.sc-spin{animation:scSpin 14s linear infinite}.sc-spin2{animation:scSpin 9s linear infinite reverse}@keyframes scSpin{to{transform:rotate(360deg)}}' +
    '.sc-rev .draw{stroke-dasharray:var(--l,400);stroke-dashoffset:var(--l,400);animation:scDraw 1.2s ease-out forwards;animation-delay:var(--d,0s);opacity:1}@keyframes scDraw{to{stroke-dashoffset:0}}' +
    '.sc-rev .sweep{animation:scSpin 2.4s linear infinite}.sc-rev .blink{animation:scBlink 1.4s ease-in-out infinite;animation-delay:var(--d,0s)}@keyframes scBlink{0%,100%{opacity:1}50%{opacity:.25}}' +
    '.sc-flash{position:absolute;inset:0;background:var(--cc);opacity:0;pointer-events:none}.sc-flash.on{animation:scFlash .6s ease-out}@keyframes scFlash{0%{opacity:.55}100%{opacity:0}}' +
    '.sc-svg .draw,.sc-svg .blink,.sc-svg .irisg{opacity:0}.sc-rev .irisg{animation:scIrisO 1.2s cubic-bezier(.2,.8,.2,1) forwards}@keyframes scIrisO{from{opacity:0;transform:scale(.45) rotate(-50deg)}to{opacity:1;transform:none}}';
  document.head.appendChild(st);

  /* ---------- Sons (WebAudio) : attente, ouverture et révélation propres à chaque animation ---------- */
  var AC = null, VOL = 0.4;
  function ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function ton(f, t0, d, type, v, f2) {
    var a = ctx(); if (!a || !son()) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((v || 0.3) * VOL, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  var SONS = {
    porte: { att: function () { [0, 0.5, 1.0].forEach(function (x) { ton(110, x, 0.4, 'sine', 0.6); ton(55, x, 0.4, 'sine', 0.5); }); }, ouv: function () { ton(180, 0, 0.9, 'sawtooth', 0.22, 900); ton(90, 0, 0.9, 'sine', 0.5, 450); }, rev: function () { ton(392, 0, 1.4, 'triangle', 0.35); ton(494, 0.06, 1.4, 'triangle', 0.3); ton(587, 0.12, 1.5, 'triangle', 0.3); ton(784, 0.2, 1.6, 'sine', 0.2); } },
    hexa: { att: function () { for (var i = 0; i < 6; i++) ton(660, i * 0.22, 0.07, 'square', 0.12); }, ouv: function () { [440, 554, 659, 880].forEach(function (f, i) { ton(f, i * 0.11, 0.3, 'triangle', 0.32); }); }, rev: function () { ton(880, 0, 1.2, 'sine', 0.3); ton(1109, 0.08, 1.2, 'sine', 0.25); ton(1319, 0.16, 1.3, 'sine', 0.2); } },
    radar: { att: function () { [0, 0.6, 1.2].forEach(function (x) { ton(1000, x, 0.5, 'sine', 0.3); ton(1000, x + 0.15, 0.4, 'sine', 0.12); }); }, ouv: function () { ton(300, 0, 0.8, 'sine', 0.4, 1600); }, rev: function () { ton(1200, 0, 0.7, 'sine', 0.35); ton(1600, 0.25, 0.9, 'sine', 0.3); ton(2000, 0.5, 1.1, 'sine', 0.2); } },
    orbites: { att: function () { ton(220, 0, 1.6, 'sine', 0.3); ton(331, 0.1, 1.6, 'sine', 0.2); ton(224, 0.8, 1.2, 'sine', 0.2); }, ouv: function () { ton(500, 0, 0.45, 'triangle', 0.35, 250); ton(250, 0.45, 0.5, 'triangle', 0.35, 1000); }, rev: function () { [523, 659, 784, 1046].forEach(function (f, i) { ton(f, i * 0.14, 1.3, 'sine', 0.3); }); } },
    iris: { att: function () { for (var i = 0; i < 4; i++) { ton(1500, i * 0.4, 0.04, 'square', 0.14); ton(900, i * 0.4 + 0.07, 0.05, 'square', 0.1); } }, ouv: function () { ton(1500, 0, 0.05, 'square', 0.25); ton(300, 0.05, 0.7, 'sawtooth', 0.14, 1200); }, rev: function () { ton(1568, 0, 2, 'sine', 0.38); ton(2349, 0, 1.6, 'sine', 0.15); ton(784, 0, 2, 'sine', 0.2); } },
    cristal: { att: function () { [1800, 2400, 2100, 2700, 1900].forEach(function (f, i) { ton(f, i * 0.28, 0.35, 'sine', 0.12); }); }, ouv: function () { ton(130, 0, 0.35, 'square', 0.3, 55); ton(2200, 0.1, 0.8, 'sine', 0.25); }, rev: function () { [2093, 2637, 3136, 4186].forEach(function (f, i) { ton(f, i * 0.1, 1.2, 'sine', 0.22); }); } }
  };
  function dingCarte() { ton(1318, 0, 0.9, 'sine', 0.35); ton(1976, 0.12, 1.0, 'sine', 0.25); }

  /* ---------- Scènes : une animation par forme ---------- */
  function scene(forme, c) {
    var core = '<g class="core"><rect x="-16" y="-16" width="32" height="32" rx="3" transform="rotate(45)" fill="none" stroke="' + c + '" stroke-width="2.2"/><rect x="-7" y="-7" width="14" height="14" transform="rotate(45)" fill="' + c + '" fill-opacity=".4"/></g>';
    var g = '', i, a;
    if (forme === 'porte') {
      g += '<g class="fx tb" style="--d:.1s"><g class="sc-spin"><circle r="92" fill="none" stroke="' + c + '" stroke-width="3" stroke-dasharray="36 14"/></g></g><g class="fx" style="--d:.3s"><circle r="66" fill="none" stroke="' + c + '" stroke-width="1.2"/></g>';
      for (i = 0; i < 9; i++) { a = i * 40; g += '<g class="fx" style="--d:' + (0.2 + i * 0.09) + 's"><g transform="rotate(' + a + ') translate(0,-78)"><path d="M-7 5 L0 -5 L7 5" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></g>'; }
      g += '<g class="fx tb" style="--d:.9s"><g class="sc-spin2"><circle r="50" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-dasharray="6 8"/></g></g><g class="fx" style="--d:1s"><circle r="28" fill="' + c + '" fill-opacity=".18" stroke="' + c + '" stroke-width="2"/></g>';
    } else if (forme === 'hexa') {
      [32, 54, 76].forEach(function (r, k) { var p = []; for (var j = 0; j < 6; j++) { var t = Math.PI / 6 + j * Math.PI / 3; p.push((r * Math.cos(t)).toFixed(1) + ',' + (r * Math.sin(t)).toFixed(1)); } g += '<polygon class="draw" style="--l:' + Math.round(r * 6.2) + ';--d:' + (k * 0.25) + 's" points="' + p.join(' ') + '" fill="' + (k === 0 ? c + '2e' : 'none') + '" stroke="' + c + '" stroke-width="' + (3 - k * 0.6) + '" stroke-linejoin="round"/>'; });
      for (i = 0; i < 6; i++) { a = i * 60; g += '<g class="fx" style="--d:' + (0.6 + i * 0.07) + 's"><circle cx="' + (76 * Math.cos((30 + a) * Math.PI / 180)).toFixed(1) + '" cy="' + (76 * Math.sin((30 + a) * Math.PI / 180)).toFixed(1) + '" r="3.4" fill="' + c + '"/></g>'; }
    } else if (forme === 'radar') {
      g += '<circle class="fx" style="--d:0s" r="30" fill="none" stroke="' + c + '" stroke-width="1.4"/><circle class="fx" style="--d:.15s" r="56" fill="none" stroke="' + c + '" stroke-width="1.4"/><circle class="fx" style="--d:.3s" r="82" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-dasharray="30 8"/>';
      g += '<g class="fx" style="--d:.4s"><path d="M-92 0H92M0-92V92" stroke="' + c + '" stroke-width="1" opacity=".5"/></g><g class="fx tb" style="--d:.5s"><g class="sweep"><path d="M0 0L82 0" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><path d="M0 0L82 0A82 82 0 0 0 69 -44Z" fill="' + c + '" fill-opacity=".22"/></g></g>';
      g += '<circle class="blink" style="--d:.2s" cx="38" cy="-22" r="4" fill="' + c + '"/><circle class="blink" style="--d:.7s" cx="-30" cy="40" r="3.4" fill="' + c + '"/><circle class="blink" style="--d:1s" cx="-52" cy="-30" r="3" fill="' + c + '"/>';
    } else if (forme === 'orbites') {
      [0, 60, 120].forEach(function (r, k) { g += '<g transform="rotate(' + r + ')"><ellipse class="fx" style="--d:' + (k * 0.2) + 's" rx="84" ry="30" fill="none" stroke="' + c + '" stroke-width="1.8"/><circle class="fx" style="--d:' + (0.5 + k * 0.2) + 's" r="5.5" fill="' + c + '"><animateMotion dur="' + (3 + k * 0.7) + 's" repeatCount="indefinite" path="M84 0A84 30 0 1 1 -84 0A84 30 0 1 1 84 0"/></circle></g>'; });
      g += '<circle class="fx" style="--d:.7s" r="16" fill="' + c + '" fill-opacity=".3" stroke="' + c + '" stroke-width="2.4"/>';
    } else if (forme === 'iris') {
      var bl = ''; for (i = 0; i < 6; i++) bl += '<g transform="rotate(' + i * 60 + ')"><path d="M0 0 L62 -22 L72 14 Z" fill="' + c + '" fill-opacity=".32" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/></g>';
      g += '<g class="irisg tb">' + bl + '</g><circle class="fx" style="--d:.1s" r="88" fill="none" stroke="' + c + '" stroke-width="2.4" stroke-dasharray="3 7"/><circle class="fx" style="--d:.6s" r="14" fill="' + c + '"/>';
    } else {
      var pts = [[0, -78], [44, -40], [44, 36], [0, 78], [-44, 36], [-44, -40]].map(function (p) { return p.join(','); }).join(' ');
      g += '<polygon class="fx" style="--d:0s" points="' + pts + '" fill="' + c + '" fill-opacity=".2" stroke="' + c + '" stroke-width="3" stroke-linejoin="round"/><g class="fx" style="--d:.35s"><path d="M0-78V78M-44-40L44 36M44-40L-44 36M-44-40H44M-44 36H44" stroke="' + c + '" stroke-width="1.4" opacity=".8" fill="none"/></g>';
      for (i = 0; i < 8; i++) { a = i * 45; g += '<g class="fx" style="--d:' + (0.8 + i * 0.05) + 's"><path d="M' + (96 * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (96 * Math.sin(a * Math.PI / 180)).toFixed(1) + 'L' + (110 * Math.cos(a * Math.PI / 180)).toFixed(1) + ' ' + (110 * Math.sin(a * Math.PI / 180)).toFixed(1) + '" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/></g>'; }
    }
    return '<svg class="sc-svg sc-att" viewBox="-110 -110 220 220" aria-hidden="true">' + core + g + '</svg>';
  }

  /* ---------- Ouverture d'une boîte ---------- */
  function ouvrirBoite(s, suite) {
    var col = (CAT[s.cat] || CAT.entrainement)[1], forme = s.forme || 'iris', so = SONS[forme] || SONS.iris;
    var sc = document.createElement('div'); sc.className = 'sc-scene'; sc.style.setProperty('--cc', col);
    sc.innerHTML = '<div class="sc-flash"></div>' + scene(forme, col) + '<div style="margin-top:14px;color:#8B939B;font-size:14px" class="sc-aide">Touche pour ouvrir</div>' +
      '<div class="sc-carte"><small class="k">Succès débloqué</small><b>' + esc(s.titre) + '</b><p>' + esc(s.desc) + '</p><div class="pt">+ ' + s.pts + ' points</div><div class="rg"><button class="sc-btn sec" data-p>Partager</button><button class="sc-btn" data-c>' + (suite ? 'Suivant' : 'Continuer') + '</button></div></div>';
    document.body.appendChild(sc);
    var svg = sc.querySelector('.sc-svg'), carte = sc.querySelector('.sc-carte'), fl = sc.querySelector('.sc-flash'), lance = false, tim = [];
    function fin() { tim.forEach(clearTimeout); try { sc.remove(); } catch (e) {} }
    function go() {
      if (lance) return; lance = true; sc.querySelector('.sc-aide').remove(); ctx();
      appel('succes_ouvrir', { id: s.id }).then(function () { s.ouvert = true; }).catch(function () {});
      if (reduit) { svg.setAttribute('class', 'sc-svg sc-rev'); carte.classList.add('on'); return; }
      svg.style.setProperty('--pv', '.9s'); so.att();
      tim.push(setTimeout(function () { svg.setAttribute('class', 'sc-svg sc-ouv'); so.ouv(); fl.classList.add('on'); }, 1500));
      tim.push(setTimeout(function () { svg.setAttribute('class', 'sc-svg sc-rev'); so.rev(); }, 2250));
      tim.push(setTimeout(function () { carte.classList.add('on'); dingCarte(); }, 3900));
    }
    svg.parentNode.addEventListener('click', function (e) { if (e.target.closest('.sc-carte')) return; go(); });
    carte.querySelector('[data-c]').onclick = function () { fin(); if (suite) suite(); else rafraichir(); };
    carte.querySelector('[data-p]').onclick = function () {
      var txt = 'Succès débloqué sur NEYKRA : ' + s.titre;
      if (navigator.share) navigator.share({ title: 'NEYKRA', text: txt }).then(function () { appel('succes_partage').catch(function () {}); }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { appel('succes_partage').catch(function () {}); });
    };
  }
  function ouvrirSuivante() {
    var b = nbBoites(); if (!b.length) { rafraichir(); return; }
    ouvrirBoite(b[0], b.length > 1 ? ouvrirSuivante : null);
  }
  function rafraichir() { charger(true).then(function () { majTuiles(); if (ecran) dessinerEcran(); }); }

  /* ---------- Pseudo ---------- */
  var ERR = { FORMAT: 'Entre 3 et 16 caractères : lettres et chiffres seulement.', INTERDIT: 'Ce pseudo n’est pas possible. Essaie un autre.', PRIS: 'Ce pseudo est déjà pris. Essaie un autre.', DEJA: 'Tu as déjà un pseudo.' };
  var pseudoOuvert = false;
  function pseudoEcran() {
    if (pseudoOuvert) return; pseudoOuvert = true;
    var ov = document.createElement('div'); ov.className = 'sc-ov';
    ov.innerHTML = '<h2 style="margin-top:50px">Choisis ton pseudo</h2><p>C’est le nom qui t’accompagne dans NEYKRA et dans la communauté, si tu décides de partager. Pas de nom ni de prénom : 3 à 16 caractères, lettres et chiffres.</p><p style="color:#F2C14E"><b>Attention :</b> une fois validé, tu ne pourras plus le modifier toi-même. Choisis-le bien.</p><input class="sc-in" id="sc-ps" maxlength="16" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="Ton pseudo"><div class="sc-err" id="sc-er"></div><button class="sc-btn" id="sc-ok">Valider mon pseudo</button>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('#sc-ps'), er = ov.querySelector('#sc-er');
    ov.querySelector('#sc-ok').onclick = function () {
      var p = inp.value.trim(); er.textContent = '';
      if (!/^[A-Za-z0-9 ]{3,16}$/.test(p)) { er.textContent = ERR.FORMAT; return; }
      if (!ov._conf) { ov._conf = true; er.style.color = '#F2C14E'; er.textContent = 'Tu confirmes « ' + p + ' » ? Tu ne pourras plus le changer. Touche encore « Valider » pour confirmer.'; inp.oninput = function () { ov._conf = false; er.textContent = ''; }; return; }
      er.style.color = '';
      appel('pseudo', { pseudo: p }).then(function () { ov.remove(); pseudoOuvert = false; return charger(true); }).then(function () { majTuiles(); })
        .catch(function (e) { er.textContent = ERR[e && e.err] || 'Impossible pour le moment. Réessaie dans un instant.'; });
    };
  }

  /* ---------- Tuile Accueil ---------- */
  var tuiles = [];
  function tuileHtml() {
    if (!D) return ''; if (D.besoinPseudo) return '<button class="sc-tuile" data-sc><span class="sc-a">' + badgeA(-1, 54) + '</span><div><b>Ton score</b><small>Choisis ton pseudo pour démarrer.</small></div></button>';
    var r = rangIdx(D.rang), n = suivant(D.score || 0), b = nbBoites().length;
    var pct = n ? Math.max(3, Math.round(((D.score - n.avant) / (n.seuil - n.avant)) * 100)) : 100;
    var info = n ? 'Encore ' + nb(n.seuil - D.score) + ' point' + (n.seuil - D.score > 1 ? 's' : '') + ' pour le prochain niveau.' : 'Tu as atteint le sommet.';
    return '<button class="sc-tuile" data-sc style="border-color:' + (r >= 0 ? RCOL[r] + '88' : '#0770F955') + '"><span class="sc-a">' + badgeA(r, 54) + '</span><div style="flex:1"><b>' + nb(D.score || 0) + ' point' + ((D.score || 0) > 1 ? 's' : '') + '</b><small>' + info + '</small>' + (n ? '<div class="sc-bar"><i style="width:' + pct + '%"></i></div>' : '') + (b ? '<span class="sc-pastille">' + b + ' succès à ouvrir</span>' : '') + '</div></button>';
  }
  function majTuiles() {
    tuiles = tuiles.filter(function (el) { return el.isConnected; });
    tuiles.forEach(function (el) { el.innerHTML = tuileHtml(); var bt = el.querySelector('[data-sc]'); if (bt) bt.onclick = ouvrirEcran; });
  }
  function tuile(el) { if (tuiles.indexOf(el) < 0) tuiles.push(el); majTuiles(); charger(false); }

  /* ---------- Écran « Mes récompenses » ---------- */
  function ouvrirEcran() {
    if (D && D.besoinPseudo) { pseudoEcran(); return; }
    if (ecran) return;
    ecran = document.createElement('div'); ecran.className = 'sc-ov'; document.body.appendChild(ecran); dessinerEcran(); charger(true).then(function () { if (ecran) dessinerEcran(); });
  }
  function fermerEcran() { if (ecran) { ecran.remove(); ecran = null; } }
  function dessinerEcran() {
    if (!ecran) return;
    if (!D) { ecran.innerHTML = '<button class="sc-x" data-x aria-label="Fermer">×</button><h2 style="margin-top:50px">Mes récompenses</h2><p>Chargement…</p>'; ecran.querySelector('[data-x]').onclick = fermerEcran; return; }
    var r = rangIdx(D.rang), n = suivant(D.score || 0), b = nbBoites(), h = '<button class="sc-x" data-x aria-label="Fermer">×</button>';
    h += '<div style="display:flex;align-items:center;gap:14px;margin-top:46px"><div style="width:76px">' + badgeA(r, 76) + '</div><div><h2>' + nb(D.score || 0) + ' points</h2><p style="margin:0">' + esc(D.pseudo || '') + '</p></div></div>';
    if (n) h += '<div class="sc-bar" style="height:7px;margin:12px 0 4px"><i style="width:' + Math.max(3, Math.round(((D.score - n.avant) / (n.seuil - n.avant)) * 100)) + '%"></i></div><p style="font-size:13px">Encore ' + nb(n.seuil - D.score) + ' points pour le prochain niveau.</p>';
    if (b.length) h += '<button class="sc-btn" data-o>Ouvrir un succès (' + b.length + ')</button>';
    var sr = D.compteurs && D.compteurs.trkSuite; if (sr) h += '<p style="font-size:13px">Ta plus longue série de journées validées : ' + sr + '.</p>';
    ORDRE.forEach(function (k) {
      var tous = D.succes.filter(function (x) { return x.cat === k; }), g = tous.filter(function (x) { return x.gagne; }), col = CAT[k][1];
      h += '<div class="sc-cat"><i style="background:' + col + '"></i>' + CAT[k][0] + '<span>' + g.length + ' / ' + tous.length + '</span></div>';
      var ouv = g.filter(function (x) { return x.ouvert; }), att = g.length - ouv.length;
      ouv.forEach(function (x) { h += '<div class="sc-ligne"><div class="sc-ico" style="border-color:' + col + ';color:' + col + '">✓</div><div><b>' + esc(x.titre) + '</b><small>' + esc(x.desc) + '</small></div></div>'; });
      if (att) h += '<div class="sc-ligne"><div class="sc-ico" style="border-color:' + col + ';color:' + col + '">' + att + '</div><div><b>' + att + ' succès à ouvrir</b></div></div>';
      if (!g.length) h += '<div class="sc-ligne"><div class="sc-ico" style="border-color:#34373B;color:#6b727a">?</div><div><small>À découvrir au fil de ton parcours.</small></div></div>';
    });
    h += '<div class="sc-fiche"><h2 style="font-size:18px">Ton score</h2><p>Chaque succès débloqué te rapporte des points. Tout compte : ce que tu fais à l’entraînement, à table, au quotidien, ta régularité, et même ce que tu partages. Il n’y a pas un chemin unique : ton score reflète l’ensemble de ton engagement.</p><p>Certains succès se découvrent en route. Reviens, explore, et laisse-toi surprendre. Ton score ne baisse jamais.</p>';
    SEUILS.forEach(function (s, i) { h += '<div class="sc-niv"><span class="sc-a">' + badgeA(i, 42) + '</span><span>' + (i < 4 ? 'À partir de ' + nb(s) + ' points' : nb(s) + ' points : l’altitude du Coma Pedrosa, point culminant d’Andorre') + '</span></div>'; });
    h += '<p style="font-size:12.5px;color:#8B939B;margin-top:8px">Ton pseudo et ton score ne sont visibles dans la communauté que si tu choisis de les partager.</p></div>';
    h += '<button class="sc-btn sec" data-s style="margin-top:18px">Son : ' + (son() ? 'activé' : 'coupé') + '</button>';
    ecran.innerHTML = h;
    ecran.querySelector('[data-x]').onclick = fermerEcran;
    var o = ecran.querySelector('[data-o]'); if (o) o.onclick = function () { fermerEcran(); ouvrirSuivante(); };
    ecran.querySelector('[data-s]').onclick = function () { try { localStorage.setItem('nk_son', son() ? '0' : '1'); } catch (e) {} dessinerEcran(); };
  }

  setTimeout(function () { if (tok()) charger(false); }, 1500);
  window.NK_SUCCES = { pret: function () { return !!D; }, tuile: tuile, charger: charger, ouvrir: ouvrirEcran, boite: ouvrirBoite, badge: badgeA, savoirLu: function () { if (D && !D.besoinPseudo) appel('savoir_lu').catch(function () {}); } };
})();
