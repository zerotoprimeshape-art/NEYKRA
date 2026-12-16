/* Animation d'ouverture et guide de premier lancement NEYKRA. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = "#nk-splash{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#0b0c0d;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .45s ease .22s}#nk-splash.out{opacity:0;pointer-events:none}#nk-splash.out>*{opacity:0!important;transition:opacity .22s}#nk-splash img{mix-blend-mode:lighten;width:min(64vw,300px);height:auto;margin-bottom:-30px;opacity:0;transform:scale(.92);animation:nkLogo 1s .15s cubic-bezier(.2,.8,.2,1) forwards}#nk-splash .nk-ligne{height:2px;width:0;margin:0 0 14px;background:linear-gradient(90deg,transparent,#0770F9,transparent);box-shadow:0 0 14px #0770F9;animation:nkLigne .8s .8s ease-out forwards}#nk-splash p{margin:0;padding:0 28px;text-align:center;color:#e8eefb;font:700 17px/1.4 Manrope,system-ui,sans-serif;letter-spacing:.04em;opacity:0;transform:translateY(8px);animation:nkTxt .7s 1.15s ease-out forwards}@keyframes nkLogo{to{opacity:1;transform:none}}@keyframes nkLigne{to{width:min(70vw,320px)}}@keyframes nkTxt{to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){#nk-splash img,#nk-splash p,#nk-splash .nk-ligne{animation-duration:.01s;animation-delay:0s}}#nk-tuto{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99998;background:rgba(8,9,10,.94);display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity .3s}#nk-tuto.in{opacity:1}#nk-tuto .nk-c{width:100%;max-width:420px;background:#17191b;border:1px solid #2a2f35;border-radius:20px;padding:28px 22px 20px;text-align:center;color:#fff;font-family:Manrope,system-ui,sans-serif;box-shadow:0 0 0 1px rgba(7,112,249,.15),0 20px 60px rgba(0,0,0,.6)}#nk-tuto .nk-i{font-size:46px;line-height:1;margin-bottom:14px}#nk-tuto h2{margin:0 0 10px;font-size:21px;font-weight:800}#nk-tuto .nk-x{margin:0;color:#c3cbd6;font-size:15.5px;line-height:1.55;min-height:96px}#nk-tuto .nk-p{display:flex;gap:7px;justify-content:center;margin:18px 0 16px}#nk-tuto .nk-p i{width:8px;height:8px;border-radius:50%;background:#3a4048}#nk-tuto .nk-p i.on{background:#0770F9;width:22px;border-radius:4px}#nk-tuto .nk-b{display:flex;gap:10px}#nk-tuto button{flex:1;min-height:46px;border-radius:12px;border:0;font:700 15px Manrope,system-ui,sans-serif;cursor:pointer}#nk-tuto .nk-s{background:#23272c;color:#aeb7c2}#nk-tuto .nk-n{background:#0770F9;color:#fff;flex:2}#nk-splash .nk-sync{margin-top:12px;font:600 13px Manrope,system-ui,sans-serif;color:#8b95a5;opacity:0;transition:opacity .4s}#nk-splash.att .nk-sync,#nk-splash.sy .nk-sync{opacity:1}#nk-splash.ok .nk-sync{color:#2fbf6b}#nk-splash.att .nk-ligne{width:min(70vw,320px);animation:nkPulse 1.3s ease-in-out infinite}@keyframes nkPulse{50%{opacity:.3}}.nk-perime{opacity:.4}.nk-sq{padding:4px 0}.nk-sq i{display:block;height:58px;border-radius:12px;margin:0 0 10px;background:linear-gradient(90deg,#1d2228 25%,#2e353d 50%,#1d2228 75%);background-size:200% 100%;animation:nkSh 1.4s linear infinite}.nk-sq i.t{height:26px;width:55%;margin-bottom:16px}@keyframes nkSh{to{background-position:-200% 0}}@media (prefers-reduced-motion:reduce){.nk-sq i{animation:none}}.nk-guide{display:block;margin:6px auto 0;background:none;border:0;color:#7f8a97;font:600 12px Manrope,system-ui,sans-serif;text-decoration:underline;padding:6px}#nk-splash:not(.go) .nk-mot,#nk-splash:not(.go) img,#nk-splash:not(.go) .nk-ligne,#nk-splash:not(.go) p,#nk-splash:not(.go) .nk-sync{display:none}.nk-snd0{width:84px;height:84px;border-radius:50%;border:1.5px solid #0770F9;background:rgba(7,112,249,.12);color:#e8eefb;display:flex;align-items:center;justify-content:center;padding:0;animation:nkS0 1.3s ease-in-out infinite}#nk-splash.go .nk-snd0{display:none}@keyframes nkS0{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(7,112,249,.55)}50%{transform:scale(1.12);box-shadow:0 0 0 18px rgba(7,112,249,0)}}.nk-gear{width:16px;height:16px;margin-right:8px;vertical-align:-3px;animation:nkG 1.6s linear infinite}@keyframes nkG{to{transform:rotate(360deg)}}.nk-mot{display:flex;align-items:flex-end;gap:.5em;font:300 clamp(28px,9.5vw,44px)/1 Manrope,system-ui,sans-serif;color:#fff;margin-bottom:26px}.nk-mot span{display:block;opacity:0;filter:blur(14px);transform:translateX(-8px);animation:nkL .7s calc(.25s + var(--i) * .3s) ease-out forwards}@keyframes nkL{to{opacity:1;filter:blur(0);transform:none}}.nk-A{width:.95em;height:.76em;overflow:visible;transform-origin:50% 100%;animation:nkAs 2s 1.75s cubic-bezier(.3,.7,.2,1) both}.nk-A path{fill:none;stroke:#0770F9;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 5px #0770F9);animation:nkAd 1.05s 1.75s ease-in-out forwards,nkAc .5s 3.2s ease-out forwards}@keyframes nkAs{0%{transform:scale(3.4)}55%{transform:scale(3.4)}100%{transform:scale(1)}}@keyframes nkAd{to{stroke-dashoffset:0}}@keyframes nkAc{to{stroke:#fff;filter:none}}#nk-splash .nk-ligne{animation:nkLigne .8s 3.1s ease-out forwards,nkPulse 1.3s 3.9s ease-in-out infinite}#nk-splash p{animation-delay:3.6s}";
  document.head.appendChild(st);

  function lire(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Blocs de chargement (remplacent les textes Chargement…) ---------- */
  function squelette(n) { var h = '<div class="nk-sq" role="status" aria-label="Chargement"><i class="t"></i>'; for (var k = 0; k < n; k++) h += '<i></i>'; return h + '</div>'; }
  var vueSq = document.getElementById('vue');
  if (vueSq) new MutationObserver(function () {
    var el = vueSq.querySelector(':scope > .vide, :scope > p[role="status"]');
    if (!el) return;
    var t = (el.textContent || '').trim();
    if (t === 'Chargement…') el.outerHTML = squelette(5);
    else if (t === 'Chargement de ton suivi…') el.outerHTML = squelette(4);
  }).observe(vueSq, { childList: true });

  /* ---------- Animation d'ouverture (une fois par session) ---------- */
  var splash = null, splashFini = false;
  function fermerSplash() {
    if (splashFini) return;
    splashFini = true;
    try { if (window.__nkStopB) window.__nkStopB(); } catch (e) {}
    if (splash) { splash.classList.add('out'); setTimeout(function () { if (splash && splash.parentNode) splash.parentNode.removeChild(splash); }, 900); }
  }
  var dejaVu = false;
  try { dejaVu = sessionStorage.getItem('nk_splash') === '1'; } catch (e) {}
  if (dejaVu) { splashFini = true; }
  else {
    try { sessionStorage.setItem('nk_splash', '1'); } catch (e) {}
    splash = document.createElement('div');
    splash.id = 'nk-splash';
    splash.innerHTML = '<button class="nk-snd0" type="button" aria-label="Activer le son"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg></button><div class="nk-mot" role="img" aria-label="NEYKRA"><span style="--i:0">N</span><span style="--i:1">E</span><span style="--i:2">Y</span><span style="--i:3">K</span><span style="--i:4">R</span><svg class="nk-A" viewBox="0 0 30 24" aria-hidden="true"><path d="M3 22 L15 3 L27 22" pathLength="1"/></svg></div><div class="nk-ligne"></div><p>La précision au service de ta transformation.</p><div class="nk-sync"><svg class="nk-gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8" stroke-dasharray="3.1 3.14" stroke-width="3.5"/></svg><span>Synchronisation de ton suivi…</span></div>';
    splash.onclick = function (e) { e.stopPropagation(); };
    document.body.appendChild(splash);
    var boot = document.getElementById('nk-boot'); if (boot && boot.parentNode) boot.parentNode.removeChild(boot);
    var MINI = 7500, t0 = Date.now(), msg = false, syEl = splash.querySelector('.nk-sync'), syTx = syEl.querySelector('span');
    /* Premier toucher (son débloqué) : on rejoue l'animation depuis le début, avec le son, et le minimum d'affichage repart de zéro. */
    window.NK_SPLASH = { rejouer: function () {
      return;
      t0 = Math.max(t0, Date.now() - 3000); msg = false; splash.classList.remove('att', 'sy', 'ok');
      [].forEach.call(splash.querySelectorAll('img,.nk-ligne,p'), function (e) { e.style.animation = 'none'; });
      void splash.offsetWidth;
      [].forEach.call(splash.querySelectorAll('img,.nk-ligne,p'), function (e) { e.style.animation = ''; });
      setTimeout(function () { if (splash) splash.classList.add('sy'); }, 1600);
    } };
    /* Page noire avec l'icône son qui pulse, puis (1,5 s) l'affichage NEYKRA, quoi qu'il arrive. */
    var bs = splash.querySelector('.nk-snd0');
    if (bs) bs.onclick = function (e) { e.stopPropagation(); try { if (window.NK_SON && window.NK_SON.activer) window.NK_SON.activer(); } catch (x) {} bs.style.animation = 'none'; };
    function go() {
      if (!splash || splashFini) return;
      splash.classList.add('go'); t0 = Date.now();
      try { if (window.NK_SON && window.NK_SON.go) window.NK_SON.go(); } catch (x) {}
      setTimeout(function () {
        if (!splash) return; splash.classList.add('sy');
        try { if (window.NK_SON && window.NK_SON.sync) window.__nkStopB = window.NK_SON.sync(); } catch (x) {}
      }, 3900);
    }
    setTimeout(go, 1500);
    (function attendre() {
      if (splashFini) return;
      var age = Date.now() - t0, pret = window.NK_PRET2 === true || !lire('nk_token') || navigator.onLine === false;
      if (age >= MINI && pret) { splash.classList.add('ok'); if (syTx && lire('nk_token')) syTx.textContent = 'Suivi à jour ✓'; setTimeout(fermerSplash, 450); return; }
      if (age >= MINI + 7000) { fermerSplash(); return; }
      if (age >= MINI && !msg) { msg = true; splash.classList.add('att'); }
      setTimeout(attendre, 200);
    })();
  }

  /* ---------- Guide de premier lancement ---------- */
  function standalone() {
    return window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }
  function pages() {
    var p = [
      { i: '🚀', t: 'Bienvenue sur NEYKRA', x: 'La précision au service de ta transformation. Voici l’essentiel, en 30 secondes.' },
      { i: '🏠', t: 'Ton Accueil', x: 'Chaque jour, tes tâches apparaissent ici : À faire, En cours ou Fait. Le chiffre rouge indique ce qu’il te reste à faire aujourd’hui.' },
      { i: '✅', t: 'Valider ta journée', x: 'Remplis tes repas et ton tracking, puis coche « J’ai fini ». Tu peux décocher à tout moment si tu veux corriger.' },
      { i: '🏋️', t: 'Tes séances', x: 'Tu choisis quand tu t’entraînes. L’application te montre simplement combien de séances il te reste avant la fin de la semaine.' },
      { i: '📅', t: 'Ta semaine', x: 'Une semaine va du dimanche au samedi. Le samedi, tu fais ton bilan : ton coach prépare ensuite la semaine suivante.' }
    ];
    if (!standalone()) p.push({ i: '📲', t: 'Installe l’application', x: 'Sur iPhone : touche le bouton Partager, puis « Sur l’écran d’accueil ». Tu retrouveras NEYKRA comme une vraie application.' });
    return p;
  }
  function tuto(force) {
    if (document.getElementById('nk-tuto')) return;
    var liste = pages(), n = 0;
    var o = document.createElement('div');
    o.id = 'nk-tuto';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    function fin() {
      ecrire('nk_tuto', '1');
      o.classList.remove('in');
      setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 320);
    }
    function dessiner() {
      var p = liste[n], dots = '';
      liste.forEach(function (x, k) { dots += '<i' + (k === n ? ' class="on"' : '') + '></i>'; });
      o.innerHTML = '<div class="nk-c"><div class="nk-i">' + p.i + '</div><h2>' + p.t + '</h2><p class="nk-x">' + p.x + '</p><div class="nk-p">' + dots + '</div><div class="nk-b">' +
        (n < liste.length - 1 ? '<button type="button" class="nk-s">Passer</button><button type="button" class="nk-n">Suivant</button>' : '<button type="button" class="nk-n">C’est parti</button>') + '</div></div>';
      var s = o.querySelector('.nk-s'); if (s) s.onclick = fin;
      o.querySelector('.nk-n').onclick = function () { if (n < liste.length - 1) { n++; dessiner(); } else fin(); };
    }
    dessiner();
    document.body.appendChild(o);
    setTimeout(function () { o.classList.add('in'); }, 20);
  }
  window.NK_TUTO = function () { tuto(true); };

  var essais = 0, minuteur = setInterval(function () {
    essais++;
    if (lire('nk_tuto') === '1' || essais > 40) { clearInterval(minuteur); return; }
    var tabs = document.getElementById('tabs');
    if (splashFini && lire('nk_token') && tabs && tabs.getClientRects().length > 0) { clearInterval(minuteur); tuto(false); }
  }, 700);

  /* Lien discret pour revoir le guide */
  var pied = document.querySelector('footer.signature-client');
  if (pied) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'nk-guide'; b.textContent = 'Revoir le guide';
    b.onclick = function () { tuto(true); };
    pied.appendChild(b);
  }
})();
