/* Coach V4 — ambiance : ouverture animée et sons d’action. Le réglage muet reste celui de sons.js (bouton haut-parleur). */
(function () {
  'use strict';
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const actif = () => { try { return window.NK_SON ? window.NK_SON.estActif() !== false : false; } catch (_) { return false; } };
  let ac = null;
  function contexte() { if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } return ac; }
  // iOS n’autorise le son qu’après un premier toucher.
  ['touchend','click'].forEach(e => document.addEventListener(e,() => { if (!actif()) return; const a = contexte(); if (a && a.state !== 'running') a.resume().catch(() => {}); },{ capture:true, passive:true }));
  function note(f, t, d, v, type, f2) {
    const a = ac, o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + .01 + t;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f,t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2,t0 + d * .8);
    g.gain.setValueAtTime(.0001,t0); g.gain.exponentialRampToValueAtTime(v,t0 + .012); g.gain.exponentialRampToValueAtTime(.0001,t0 + d);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .03);
  }
  const SONS = {
    argent:() => { note(1318.5,0,.12,.13,'triangle'); note(1975.5,.08,.5,.15,'triangle'); note(3951,.08,.3,.03); },
    seance:() => { note(140,0,.22,.3,'sine',60); note(587,.1,.16,.09,'triangle'); note(880,.2,.4,.11,'triangle'); },
    story:() => { [659,831,988,1319].forEach((f,i) => note(f,i * .07,.34,.08,'triangle')); },
    annule:() => { note(520,0,.16,.09,'triangle',330); note(330,.12,.24,.08,'triangle',220); },
    erreur:() => { note(220,0,.16,.12,'triangle'); note(196,.15,.28,.12,'triangle'); },
    feuille:() => note(420,0,.13,.045,'sine',760),
    ouvre:() => { note(72,0,1.5,.22,'sine',52); [392,523,659,784,1047].forEach((f,i) => { note(f,.18 + i * .15,1.2,.07); note(f * 2,.18 + i * .15,.6,.018); }); note(1568,1.15,1.3,.05); note(262,1.1,1.6,.07); }
  };
  function jouer(n) { if (!SONS[n] || !actif() || window.NK_REC) return; const a = contexte(); if (!a) return; const go = () => { try { SONS[n](); } catch (_) {} }; if (a.state === 'running') go(); else a.resume().then(go).catch(() => {}); }

  /* ---------- Ouverture ---------- */
  const LETTRES = ['N','E','Y','K','R','A'];
  function ouverture() {
    if (calme() || document.getElementById('v4-ouverture')) return;
    try { if (sessionStorage.getItem('nk_v4_ouverture')) return; sessionStorage.setItem('nk_v4_ouverture','1'); } catch (_) {}
    const d = document.createElement('div'); d.id = 'v4-ouverture'; d.setAttribute('role','img'); d.setAttribute('aria-label','NEYKRA Coach');
    let n = 11; const alea = () => (n = (n * 16807) % 2147483647) / 2147483647;
    d.innerHTML = '<div class="ciel">' + Array.from({ length:46 },() => '<i style="left:' + (alea() * 100).toFixed(1) + '%;top:' + (alea() * 100).toFixed(1) + '%;--t:' + (1 + alea() * 2.4).toFixed(1) + 'px;animation-delay:' + (alea() * -2).toFixed(2) + 's"></i>').join('') + '</div>' +
      '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="b" cx="100" cy="100" r="74"/></svg><div class="mot">' + LETTRES.map((l,i) => '<b style="--i:' + i + '">' + l + '</b>').join('') + '</div><p>Coach</p><small>Touche pour passer</small>';
    document.body.append(d); jouer('ouvre');
    let fini = false; const fin = () => { if (fini) return; fini = true; d.classList.add('fin'); setTimeout(() => d.remove(),420); };
    d.onclick = fin; setTimeout(fin,2700);
  }
  ouverture();
  window.NK_AMBIANCE = { jouer };
})();
