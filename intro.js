/* Repères de chargement et guide NEYKRA accessible à la demande. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = "#nk-tuto{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99998;background:rgba(8,9,10,.94);display:flex;align-items:center;justify-content:center;padding:20px;opacity:0;transition:opacity .3s}#nk-tuto.in{opacity:1}#nk-tuto .nk-c{width:100%;max-width:420px;background:#17191b;border:1px solid #2a2f35;border-radius:20px;padding:28px 22px 20px;text-align:center;color:#fff;font-family:Manrope,system-ui,sans-serif;box-shadow:0 0 0 1px rgba(7,112,249,.15),0 20px 60px rgba(0,0,0,.6)}#nk-tuto .nk-i{font-size:46px;line-height:1;margin-bottom:14px}#nk-tuto h2{margin:0 0 10px;font-size:21px;font-weight:800}#nk-tuto .nk-x{margin:0;color:#c3cbd6;font-size:15.5px;line-height:1.55;min-height:96px}#nk-tuto .nk-p{display:flex;gap:7px;justify-content:center;margin:18px 0 16px}#nk-tuto .nk-p i{width:8px;height:8px;border-radius:50%;background:#3a4048}#nk-tuto .nk-p i.on{background:#0770F9;width:22px;border-radius:4px}#nk-tuto .nk-b{display:flex;gap:10px}#nk-tuto button{flex:1;min-height:46px;border-radius:12px;border:0;font:700 15px Manrope,system-ui,sans-serif;cursor:pointer}#nk-tuto .nk-s{flex:1.6;background:#23272c;color:#aeb7c2}#nk-tuto .nk-n{background:#0770F9;color:#fff;flex:2}.nk-sq{padding:4px 0}.nk-sq i{display:block;height:58px;border-radius:12px;margin:0 0 10px;background:linear-gradient(90deg,#1d2228 25%,#2e353d 50%,#1d2228 75%);background-size:200% 100%;animation:nkSh 1.4s linear infinite}.nk-sq i.t{height:26px;width:55%;margin-bottom:16px}.nk-guide{display:block;margin:6px auto 0;background:none;border:0;color:#7f8a97;font:600 12px Manrope,system-ui,sans-serif;text-decoration:underline;padding:6px}@media(prefers-reduced-motion:reduce){.nk-sq i{animation:none}}@keyframes nkSh{to{background-position:-200% 0}}.nk-perime{opacity:.55}";
  st.textContent += "#nk-splash{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99999;background:#0b0c0d;display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .45s ease .22s}#nk-splash.out{opacity:0;pointer-events:none}#nk-splash.out>*{opacity:0!important;transition:opacity .22s}#nk-splash img{mix-blend-mode:lighten;width:min(64vw,300px);height:auto;margin-bottom:-30px;opacity:0;transform:scale(.92);animation:nkLogo 1s .15s cubic-bezier(.2,.8,.2,1) forwards}#nk-splash .nk-ligne{height:2px;width:0;margin:0 0 14px;background:linear-gradient(90deg,transparent,#0770F9,transparent);box-shadow:0 0 14px #0770F9;animation:nkLigne .8s .8s ease-out forwards}#nk-splash p{margin:0;padding:0 28px;text-align:center;color:#e8eefb;font:700 17px/1.4 Manrope,system-ui,sans-serif;letter-spacing:.04em;opacity:0;transform:translateY(8px);animation:nkTxt .7s 1.15s ease-out forwards}@keyframes nkLogo{to{opacity:1;transform:none}}@keyframes nkLigne{to{width:min(70vw,320px)}}@keyframes nkTxt{to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){#nk-splash img,#nk-splash p,#nk-splash .nk-ligne{animation-duration:.01s;animation-delay:0s}}#nk-splash .nk-sync{margin-top:12px;font:600 13px Manrope,system-ui,sans-serif;color:#8b95a5;opacity:0;transition:opacity .4s}#nk-splash.att .nk-sync,#nk-splash.sy .nk-sync{opacity:1}#nk-splash.ok .nk-sync{color:#2fbf6b}#nk-splash.att .nk-ligne{width:min(70vw,320px);animation:nkPulse 1.3s ease-in-out infinite}@keyframes nkPulse{50%{opacity:.3}}#nk-splash:not(.go) .nk-mot,#nk-splash:not(.go) img,#nk-splash:not(.go) .nk-ligne,#nk-splash:not(.go) p,#nk-splash:not(.go) .nk-sync{display:none}.nk-snd0{width:84px;height:84px;border-radius:50%;border:1.5px solid #0770F9;background:rgba(7,112,249,.12);color:#e8eefb;display:flex;align-items:center;justify-content:center;padding:0;animation:nkS0 1.3s ease-in-out infinite}#nk-splash.go .nk-snd0{display:none}@keyframes nkS0{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(7,112,249,.55)}50%{transform:scale(1.12);box-shadow:0 0 0 18px rgba(7,112,249,0)}}.nk-gear{width:16px;height:16px;margin-right:8px;vertical-align:-3px;animation:nkG 1.6s linear infinite}@keyframes nkG{to{transform:rotate(360deg)}}.nk-mot{--u:calc(min(76vw,340px)/486);position:relative;width:calc(var(--u)*486);height:calc(var(--u)*50);margin:calc(var(--u)*110) 0 calc(var(--u)*34)}.nk-mot i{position:absolute;top:0;height:calc(var(--u)*50);left:calc(var(--u)*var(--x));width:calc(var(--u)*var(--w));background:#000 url(images/logo-neykra.png) no-repeat;background-size:calc(var(--u)*486) calc(var(--u)*162);background-position:calc(var(--u)*var(--x)*-1) calc(var(--u)*-48);mix-blend-mode:lighten;opacity:0;animation:nkLi 2s calc(.3s + var(--i)*1.1s) ease-in-out forwards}.nk-mot i.a{animation:nkAi 2.2s 5.8s ease-in-out forwards}@keyframes nkLi{0%{opacity:0;filter:blur(22px);transform:translateX(calc(var(--u)*var(--dx)*-1)) scale(3)}30%{opacity:1;filter:blur(0px);transform:translateX(calc(var(--u)*var(--dx)*-1)) scale(3)}40%{opacity:1;filter:blur(0px);transform:translateX(calc(var(--u)*var(--dx)*-1)) scale(3);animation-timing-function:cubic-bezier(.55,0,.25,1)}100%{opacity:1;filter:blur(0px);transform:none}}@keyframes nkAi{0%{opacity:0;filter:blur(22px);transform:translate(calc(var(--u)*var(--dx)*-1),calc(var(--u)*-95)) scale(3)}30%{opacity:1;filter:blur(0px);transform:translate(calc(var(--u)*var(--dx)*-1),calc(var(--u)*-95)) scale(3)}40%{opacity:1;filter:blur(0px);transform:translate(calc(var(--u)*var(--dx)*-1),calc(var(--u)*-95)) scale(3);animation-timing-function:cubic-bezier(.55,0,.25,1)}100%{opacity:1;filter:blur(0px);transform:none}}.nk-bar{width:min(70vw,320px);height:3px;border-radius:2px;background:#1a2230;margin:0 0 14px;overflow:hidden;opacity:0;animation:nkBr .6s .6s forwards}.nk-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#0770F9,#5aa2ff);box-shadow:0 0 12px #0770F9;transition:width .25s linear}#nk-splash.att .nk-bar i{animation:nkPulse 1.3s ease-in-out infinite}@keyframes nkBr{to{opacity:1}}#nk-splash:not(.go) .nk-bar,#nk-splash:not(.go) .nk-mot{display:none}.nk-t0{margin-top:16px;color:#8b95a5;font:600 13px Manrope,system-ui,sans-serif}#nk-splash.go .nk-t0{display:none}body.nk-sp #nk-snd,body.nk-nosnd #nk-snd{display:none!important}#nk-splash p{animation-delay:8.2s}";
  st.textContent += "#nk-splash .nk-skip{position:absolute;right:calc(env(safe-area-inset-right,0px) + 18px);bottom:calc(env(safe-area-inset-bottom,0px) + 24px);z-index:2;min-height:44px;padding:10px 18px;border:1px solid #485569;border-radius:12px;background:#171d25;color:#e8eefb;font:700 14px Manrope,system-ui,sans-serif;cursor:pointer}#nk-splash .nk-skip:focus-visible{outline:2px solid #5aa2ff;outline-offset:3px}";
  st.textContent += "#nk-tuto{padding:12px}#nk-tuto .nk-c{max-height:calc(100dvh - 24px);overflow-y:auto;padding:20px 16px 16px}#nk-tuto .nk-i{font-size:38px;margin-bottom:10px}#nk-tuto .nk-x{min-height:0;font-size:15px;line-height:1.5}#nk-tuto .nk-p{gap:5px;margin:14px 0}#nk-tuto .nk-p i{flex:0 1 8px;min-width:4px}#nk-tuto .nk-p i.on{flex:0 0 20px}#nk-tuto .nk-b{display:grid;grid-template-columns:1fr;gap:8px}#nk-tuto .nk-b button{width:100%;min-height:46px;padding:10px 12px;font-size:15px}#nk-tuto .nk-s{color:#e4e5e7}";
  document.head.appendChild(st);

  function ecrire(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Aucun message de chargement visible par le client, dans toute l’application ----------
     Le texte reste en place (l’application s’en sert), il est seulement rendu invisible. Les envois et les erreurs restent affichés. */
  var ATTENTE = /^(Chargement|Actualisation|Mise à jour|Synchronisation|Vérification|Lecture)\b[^.!?…]{0,60}(…|\.\.\.)(\s*\d+\s*%)?$/;
  function masquerAttente(el) {
    if (!el || el.nodeType !== 1 || el.children.length || /^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)) return;
    el.toggleAttribute('data-nk-attente', ATTENTE.test((el.textContent || '').trim()));
  }
  var stAtt = document.createElement('style'); stAtt.textContent = '[data-nk-attente],.nk-sq{visibility:hidden!important}'; document.head.appendChild(stAtt);
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'characterData') return masquerAttente(m.target.parentNode);
      masquerAttente(m.target);
      m.addedNodes.forEach(function (n) { if (n.nodeType !== 1) return; masquerAttente(n); n.querySelectorAll('*').forEach(masquerAttente); });
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  document.querySelectorAll('body *').forEach(masquerAttente);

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

  /* Animation d’ouverture, une fois par session, pendant le préchargement. */
  var dejaVu = false;
  try {
    dejaVu = localStorage.getItem('nk_splash_v2') === '1';
    localStorage.setItem('nk_splash_v2', '1');
  } catch (e) {}
  function ouverture(apres) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (apres) apres();
      return;
    }
    if (document.getElementById('nk-splash')) return;
    var splash = document.createElement('div'), arreterSon;
    splash.id = 'nk-splash';
    splash.innerHTML = '<button class="nk-snd0" type="button" aria-label="Activer le son"><svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg></button><small class="nk-t0">Touche pour activer le son</small><div class="nk-mot" role="img" aria-label="NEYKRA"><i style="--x:51;--w:50;--dx:-167;--i:0"></i><i style="--x:118;--w:47;--dx:-101.5;--i:1"></i><i style="--x:180;--w:54;--dx:-36;--i:2"></i><i style="--x:250;--w:49;--dx:31.5;--i:3"></i><i style="--x:315;--w:52;--dx:98;--i:4"></i><i class="a" style="--x:378;--w:56;--dx:163"></i></div><div class="nk-bar"><i></i></div><p>La précision au service de ta transformation.</p><div class="nk-sync"><span>Synchronisation de ton suivi…</span></div><button class="nk-skip" type="button" aria-label="Passer l’introduction">Passer le guide</button>';
    document.body.appendChild(splash);
    document.body.classList.add('nk-sp');
    var statut = splash.querySelector('.nk-sync span'), barre = splash.querySelector('.nk-bar i');
    var dureeBarre = 11000, pauseFinale = 2000, dureeConfirmation = 1100;
    var ferme = false, timers = [];
    function T(fn, ms) { timers.push(setTimeout(function () { if (!ferme) fn(); }, ms)); }
    function fermer(passer) {
      if (ferme) return;
      ferme = true;
      timers.forEach(clearTimeout);
      if (arreterSon) arreterSon();
      if (passer === true) window.NK_SON?.arreterOuverture?.();
      document.body.classList.remove('nk-sp');
      splash.classList.add('out'); splash.setAttribute('aria-hidden', 'true');
      function fin() { splash.remove(); if (apres) apres(); }
      if (passer === true) fin();
      else setTimeout(fin, 900);
    }
    splash.querySelector('.nk-skip').onclick = function () { fermer(true); };
    splash.querySelector('.nk-snd0').onclick = function () {
      window.NK_SON?.activer?.();
      this.style.animation = 'none';
    };
    T(function () {
      splash.classList.add('go');
      window.NK_SON?.go?.();
      T(function () {
        splash.classList.add('sy');
        arreterSon = window.NK_SON?.sync?.();
      }, 1500);
      var debut = Date.now();
      function actualiser() {
        var age = Date.now() - debut;
        var progression = Math.floor(Math.min(1, age / dureeBarre) * 100);
        barre.style.width = progression + '%';
        if (age >= dureeBarre + pauseFinale) {
          var etat = window.NK_DEMARRAGE || {};
          var pret = ['training', 'repas', 'tracking'].every(function (id) { return etat[id] === 'pret'; });
          if (pret) {
            splash.classList.add('ok');
            statut.textContent = 'Suivi à jour ✓';
            window.NK_SON?.jouer?.('syncOk');
          } else if (navigator.onLine === false) statut.textContent = 'Connexion indisponible.';
          else if (!etat.avecCode) statut.textContent = 'Bienvenue sur NEYKRA.';
          else statut.textContent = 'Le chargement continue en arrière-plan.';
          T(fermer, dureeConfirmation);
          return;
        }
        statut.textContent = 'Synchronisation de ton suivi… ' + progression + ' %';
        T(actualiser, 200);
      }
      actualiser();
    }, 2800);
  }

  if (!dejaVu) ouverture();

  /* ---------- Guide de premier lancement ---------- */
  function standalone() {
    return window.navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }
  function pages() {
    var p = [
      { i: '🚀', t: 'Bienvenue sur NEYKRA', x: 'La précision au service de ta transformation. Voici l’essentiel en quelques écrans. Tu pourras le revoir quand tu veux avec « Revoir le guide », et chaque écran a son bouton « ? ».' },
      { i: '🏠', t: 'Ton Accueil', x: 'Chaque jour, tes tâches apparaissent ici avec leur pastille : À faire, En cours ou Terminé. Touche une tuile pour y aller directement. La pastille de l’onglet Accueil te montre ce qu’il te reste à faire aujourd’hui.' },
      { i: '🏋️', t: 'Ton entraînement', x: 'Dans Training, ouvre le Logbook, choisis ta séance, valide ton échauffement puis renseigne tes séries. Un chrono de repos t’accompagne et la loupe te montre les exercices de la séance. Tu choisis quand tu t’entraînes : l’application compte simplement les séances restantes de la semaine.' },
      { i: '🎥', t: 'Tes vidéos et corrections', x: 'Au moindre doute sur ta technique, envoie une vidéo depuis une série. Ton coach te répond dans Training → Corrections, avec les consignes pour bien filmer.' },
      { i: '🍽️', t: 'Repas et plan', x: 'Repas enregistre ce que tu manges ; Plan montre ce que ton coach a prévu. Ajoute tes aliments, copie un repas ou utilise Photo du plat pour une estimation à vérifier. Dans Mes recettes, le mode cuisine règle les portions et lance tes minuteurs.' },
      { i: '📊', t: 'Ton tracking', x: 'Renseigne poids, pas, coucher et réveil, puis tes autres indicateurs. Quand tu as fini, coche « J’ai fini mon tracking » : tout est validé instantanément. En cas de maladie, tu peux signaler un épisode à ton coach, et signaler ton rétablissement ensuite.' },
      { i: '✅', t: 'Valider ta journée', x: 'Une fois tes repas et ton tracking remplis, valide ta journée. Tu peux décocher à tout moment pour corriger.' },
      { i: '📈', t: 'Ta progression', x: 'Roadmap rassemble tes objectifs, tes graphiques de poids et de mensurations et ton calendrier. Dans Photos, compare tes poses côte à côte ou par superposition. Chaque samedi, complète ton bilan : ton coach prépare ensuite la semaine suivante.' },
      { i: '🏆', t: 'Succès, score et grades', x: 'Chaque action régulière (séances, repas, pas, sommeil, bilans, photos) débloque des succès et des points. Ton score ne baisse jamais et fait évoluer ton grade, du bronze au diamant. Touche ton score pour voir tous les rangs.' },
      { i: '🎯', t: 'Les défis de la semaine', x: 'Ton coach peut te lancer des défis : un objectif de poids, une performance sur un exercice ou autre chose. Les réussir rapporte des points de succès.' },
      { i: '📅', t: 'Ta semaine', x: 'Une semaine va du dimanche au samedi. Retrouve tes séances dans Training et retrouve-les dans ton calendrier.' },
      { i: '📚', t: 'Connaissances', x: 'Fais défiler vers le haut des fiches, citations et astuces sur la nutrition, l’entraînement, le sommeil et plus encore. L’onglet Quiz te permet de te tester.' },
      { i: '👥', t: 'Ma communauté', x: 'Touche la bulle 👥 à droite pour retrouver les membres NEYKRA et ton score. Tu choisis ce que tu partages : ton profil n’est jamais publié automatiquement.' }
    ];
    if (!standalone()) p.push({ i: '📲', t: 'Installe l’application', x: 'Sur iPhone : touche le bouton Partager, puis « Sur l’écran d’accueil ». Tu retrouveras NEYKRA comme une vraie application.' });
    p.push({ fin: 1 });
    return p;
  }
  var TXT_FIN = [
    'Merci pour ta confiance. Je suis persuadé qu’on va aller très loin ensemble.',
    'N’oublie pas : je suis là pour t’aider. Il n’y a aucune question bête. Si tu t’impliques, tu auras des résultats à la hauteur de ton implication.',
    'Pose tes questions dès que tu en as. Dis-moi tes difficultés. Remplis ton bilan chaque samedi. Travaille ta technique et envoie-moi une vidéo au moindre doute. Ne me cache rien : un écart noté vaut mieux qu’un écart caché.',
    'Applique ton plan avec rigueur, organise-toi chaque semaine et investis dans ta transformation. Partage tes micro-victoires avec moi, ou sur Instagram en me taguant.',
    'Désormais, tu commences l’aventure NEYKRA. Merci pour ta confiance. C’est parti !'
  ];
  // Finale de la première aventure : fusées sifflantes, bouquets de lumière et accueil personnalisé.
  function spectacleFeu(f, sortir) {
    var css = document.getElementById('nk-feu-st');
    if (!css) {
      css = document.createElement('style'); css.id = 'nk-feu-st';
      css.textContent = '#nk-tuto .nk-feu{position:absolute;inset:0;z-index:5;overflow:hidden;background:radial-gradient(ellipse at 50% 20%,#07162b 0%,#03060c 42%,#000 85%);pointer-events:none;animation:nkFeuIn .35s ease both}#nk-tuto .nk-feu canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}#nk-tuto .nk-feu-bienvenue{position:absolute;left:8%;right:8%;top:51%;transform:translateY(-50%) scale(.97);padding:22px 4px;text-align:center;color:#fff;opacity:0;transition:opacity .65s ease,transform .65s ease;filter:drop-shadow(0 0 18px #0770f980);background:radial-gradient(ellipse,rgba(0,0,0,.76) 0%,rgba(0,0,0,.38) 46%,transparent 75%)}#nk-tuto .nk-feu-bienvenue.on{opacity:1;transform:translateY(-50%) scale(1)}#nk-tuto .nk-feu-bienvenue b{display:block;font-size:clamp(23px,6.5vw,36px);font-weight:800;letter-spacing:.025em}#nk-tuto .nk-feu-nom{display:block;color:#a8d1ff;font-size:clamp(22px,6.8vw,40px);font-weight:850;overflow-wrap:anywhere;line-height:1.2;margin-top:8px;text-shadow:0 0 24px #0770F9}#nk-tuto .nk-feu-bienvenue small{display:block;font-size:13px;font-weight:600;letter-spacing:.05em;margin-top:16px;color:#d4e5fc}#nk-tuto .nk-feu-passer{position:absolute;right:calc(env(safe-area-inset-right,0px) + 18px);bottom:calc(env(safe-area-inset-bottom,0px) + 24px);z-index:6;min-height:44px;padding:8px 18px;border:1px solid #485569;border-radius:12px;background:#171d25;color:#e8eefb;font:700 14px Manrope,system-ui,sans-serif;pointer-events:auto;cursor:pointer}@keyframes nkFeuIn{from{opacity:0}to{opacity:1}}@media(prefers-reduced-motion:reduce){#nk-tuto .nk-feu,#nk-tuto .nk-feu-bienvenue{animation:none;transition:none}}';
      document.head.appendChild(css);
    }
    var scene = document.createElement('div'); scene.className = 'nk-feu';
    scene.innerHTML = '<canvas aria-hidden="true"></canvas><div class="nk-feu-bienvenue" role="status"><b>Bienvenue</b><span class="nk-feu-nom"></span><small>Ton aventure NEYKRA commence.</small></div><button type="button" class="nk-feu-passer">Passer le guide</button>';
    f.appendChild(scene);
    var bienvenue = scene.querySelector('.nk-feu-bienvenue'), nom = scene.querySelector('.nk-feu-nom');
    function personnaliser() {
      var p = window.NK_SUCCES && window.NK_SUCCES.profilScore(), pseudo = p && String(p.pseudo || '').trim();
      nom.textContent = pseudo ? pseudo + ' !' : 'dans l’aventure !';
    }
    personnaliser();
    scene.querySelector('.nk-feu-passer').onclick = function (ev) { ev.stopPropagation(); sortir(); };
    var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d'), w = 0, h = 0, particules = [], raf = null, finTimer = null, stop = false, arretSon = null;
    // Un départ ascendant, une explosion et une couleur pour chaque bouquet.
    var tirs = [
      {depart:.12, fin:1.07, sx:.38, x:.22, y:.29, col:['#8bcaff','#0770F9','#f7fbff']},
      {depart:.43, fin:1.50, sx:.62, x:.77, y:.34, col:['#e8c879','#fff3bf','#f7fbff']},
      {depart:.90, fin:1.95, sx:.50, x:.50, y:.18, col:['#f7fbff','#6eaaff','#9ed8ff']},
      {depart:1.55, fin:2.60, sx:.23, x:.19, y:.47, col:['#5b9cff','#b4d7ff','#f7fbff']},
      {depart:1.68, fin:2.80, sx:.79, x:.82, y:.45, col:['#e8c879','#f7fbff','#8bcaff']},
      {depart:2.13, fin:3.26, sx:.43, x:.39, y:.24, col:['#ffffff','#8bcaff','#0770F9']},
      {depart:2.24, fin:3.40, sx:.57, x:.62, y:.25, col:['#ffffff','#ffe5a0','#8bcaff']},
      {depart:2.96, fin:4.08, sx:.35, x:.30, y:.39, col:['#88c5ff','#b4d7ff','#f7fbff']},
      {depart:3.55, fin:4.69, sx:.66, x:.70, y:.30, col:['#ffe5a0','#e8c879','#fff']},
      // Bouquet final, en éventail : les explosions s'enchaînent et se superposent.
      {depart:4.95, fin:6.06, sx:.43, x:.17, y:.32, final:true, col:['#ffffff','#8bcaff','#0770F9']},
      {depart:5.06, fin:6.18, sx:.57, x:.83, y:.32, final:true, col:['#ffffff','#ffe5a0','#e8c879']},
      {depart:5.24, fin:6.39, sx:.45, x:.32, y:.19, final:true, col:['#f7fbff','#6eaaff','#8bcaff']},
      {depart:5.32, fin:6.50, sx:.55, x:.68, y:.19, final:true, col:['#fff3bf','#e8c879','#ffffff']},
      {depart:5.53, fin:6.73, sx:.49, x:.47, y:.37, final:true, col:['#8bcaff','#ffffff','#ffe5a0']},
      {depart:5.70, fin:6.92, sx:.51, x:.52, y:.22, final:true, grand:true, col:['#ffffff','#b4d7ff','#ffe5a0','#0770F9']}
    ];
    var revealAt = 7.15, finAt = 10.1;
    function dimensions() {
      var rect = scene.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width || innerWidth; h = rect.height || innerHeight;
      canvas.width = Math.max(1, Math.round(w * dpr)); canvas.height = Math.max(1, Math.round(h * dpr));
      if (ctx) ctx.setTransform(dpr,0,0,dpr,0,0);
    }
    function bouquet(tir) {
      var facteur = Math.min(w,h)/390, n = tir.grand ? 120 : tir.final ? 92 : 64;
      for (var k=0;k<n;k++) {
        // Les bouquets finaux ont une couronne extérieure et un cœur plus scintillant.
        var cercle=tir.final && k%4===0, a=k/n*Math.PI*2+(Math.random()-.5)*.12;
        var v=(tir.final?(cercle?55+Math.random()*55:122+Math.random()*(tir.grand?125:88)):65+Math.random()*110)*facteur;
        var col=tir.col[k%tir.col.length], vie=tir.final?1.55+Math.random()*1.15:1.05+Math.random()*.95;
        particules.push({x:tir.x*w,y:tir.y*h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,vie:vie,col:col,r:.65+Math.random()*(tir.final?1.55:1.25),final:!!tir.final,phase:Math.random()*Math.PI*2});
      }
    }
    function tracer(ts) {
      if (stop || !scene.isConnected) return;
      var age=(ts-debut)/1000, dt=Math.min(.05,Math.max(0,(ts-dernier)/1000)); dernier=ts;
      ctx.clearRect(0,0,w,h);
      tirs.forEach(function (t) {
        if (age >= t.fin && !t.vu) { t.vu=true; bouquet(t); }
        if (age<t.depart || age>=t.fin) return;
        var p=(age-t.depart)/(t.fin-t.depart), e=1-Math.pow(1-p,1.3), x=(t.sx+(t.x-t.sx)*e)*w, y=(.98+(t.y-.98)*e)*h;
        var y2=y+Math.min(65,22+60*(1-p)), x2=x-(t.x-t.sx)*w*.075;
        var g=ctx.createLinearGradient(x,y,x2,y2); g.addColorStop(0,'#ffffff');g.addColorStop(.24,'#81baff');g.addColorStop(1,'rgba(7,112,249,0)');
        ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();
        ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();
      });
      // Traînées de points, sans flash blanc plein écran.
      particules=particules.filter(function (p) {
        p.age+=dt;if(p.age>=p.vie)return false;
        var x0=p.x,y0=p.y; p.vx*=Math.pow(.985,dt*60);p.vy+=62*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
        var alpha=Math.pow(1-p.age/p.vie,1.4);
        if(p.final)alpha*=.8+.2*Math.sin(p.age*12+p.phase);
        var trainee=p.final ? .055 : .028;
        ctx.globalAlpha=alpha;ctx.strokeStyle=p.col;ctx.lineWidth=p.r;ctx.beginPath();ctx.moveTo(x0-p.vx*trainee,y0-p.vy*trainee);ctx.lineTo(p.x,p.y);ctx.stroke();
        ctx.fillStyle=p.col;ctx.globalAlpha=Math.min(1,alpha*1.25);ctx.fillRect(p.x,p.y,p.r,p.r);
        return true;
      });
      ctx.globalAlpha=1;
      if(age>=revealAt && !bienvenue.classList.contains('on')) { personnaliser(); bienvenue.classList.add('on'); }
      if(age>=finAt) { sortir(); return; }
      raf=requestAnimationFrame(tracer);
    }
    var debut=performance.now(), dernier=debut;
    if (reduit || !ctx) {
      bienvenue.classList.add('on'); finTimer=setTimeout(sortir,2200);
    } else {
      dimensions(); window.addEventListener('resize',dimensions);
      try { if (window.NK_SON && window.NK_SON.feuArtifice) arretSon=window.NK_SON.feuArtifice(tirs); } catch(e) {}
      raf=requestAnimationFrame(tracer);
      // En cas d’onglet masqué, ne pas bloquer l’accès à l’application.
      finTimer=setTimeout(sortir,Math.ceil(finAt*1000)+200);
    }
    return function () {
      if(stop)return;stop=true; if(raf!=null)cancelAnimationFrame(raf); clearTimeout(finTimer);
      window.removeEventListener('resize',dimensions); if(arretSon)arretSon();
    };
  }
  function finale(o, fin) {
    if (!document.getElementById('nk-fin-st')) {
      var sf = document.createElement('style'); sf.id = 'nk-fin-st';
      sf.textContent = '#nk-tuto .nk-f{position:absolute;top:0;left:0;right:0;bottom:0;background:#000;display:flex;flex-direction:column;align-items:center;padding:calc(env(safe-area-inset-top) + 16px) 24px 24px;overflow:hidden;font-family:Manrope,system-ui,sans-serif}#nk-tuto .nk-fl{display:block;width:min(64vw,290px);height:auto;margin-top:34vh;mix-blend-mode:screen;opacity:0;transform:scale(.82);animation:nkFi 1.6s .2s cubic-bezier(.2,.8,.2,1) forwards;transition:margin-top 1.1s cubic-bezier(.5,0,.2,1),width 1.1s cubic-bezier(.5,0,.2,1)}#nk-tuto .nk-fl.up{margin-top:0;width:min(40vw,170px)}#nk-tuto .nk-fli{height:2px;width:0;margin:10px 0 0;background:linear-gradient(90deg,transparent,#0770F9,transparent);box-shadow:0 0 14px #0770F9;animation:nkFl 1.2s 1s ease-out forwards,nkPu 2.4s 2.4s ease-in-out infinite}@keyframes nkPu{0%,100%{box-shadow:0 0 8px rgba(7,112,249,.5);opacity:.75}50%{box-shadow:0 0 26px #0770F9,0 0 44px rgba(7,112,249,.7);opacity:1}}@keyframes nkFi{to{opacity:1;transform:none;filter:blur(0)}}@keyframes nkFg{0%,100%{filter:drop-shadow(0 0 4px rgba(7,112,249,.3))}50%{filter:drop-shadow(0 0 22px rgba(7,112,249,.85))}}@keyframes nkFl{to{width:min(64vw,290px)}}#nk-tuto .nk-ft{margin-top:22px;width:100%;max-width:430px;text-align:left;color:#e8eefb;font-weight:500;font-size:16.5px;line-height:1.6}#nk-tuto .nk-ft p{margin:0 0 14px}#nk-tuto .nk-ft p:last-child{color:#fff;font-weight:800}#nk-tuto .nk-fb{position:absolute;left:24px;right:24px;bottom:calc(env(safe-area-inset-bottom) + 22px);opacity:0;pointer-events:none;transition:opacity .6s;display:flex;justify-content:center}#nk-tuto .nk-fb.on{opacity:1;pointer-events:auto}#nk-tuto .nk-fb button{max-width:420px}#nk-tuto .nk-rk{position:absolute;left:50%;bottom:16vh;width:56px;height:105px;margin-left:-28px;z-index:3;opacity:0}#nk-tuto .nk-rk svg{display:block;width:100%;height:100%;overflow:visible}#nk-tuto .nk-flm{position:absolute;left:50%;top:88%;width:26px;height:90px;margin-left:-13px;transform-origin:50% 0;transform:scaleY(0);opacity:0;background:linear-gradient(#fff,#bcd9ff 22%,#0770F9 62%,rgba(7,112,249,0));border-radius:50% 50% 50% 50%/16% 16% 84% 84%;filter:blur(1px);box-shadow:0 0 18px rgba(7,112,249,.8)}#nk-tuto .nk-pad{position:absolute;left:50%;bottom:calc(16vh - 8px);width:150px;height:16px;margin-left:-75px;border-radius:50%;background:radial-gradient(ellipse at center,rgba(7,112,249,.65),rgba(7,112,249,0) 70%);opacity:0;z-index:2}#nk-tuto .nk-etl{position:absolute;top:0;left:0;right:0;bottom:0;opacity:0;pointer-events:none}#nk-tuto .nk-etl i{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff}';
      document.head.appendChild(sf);
    }
    o.innerHTML = '<div class="nk-f"><img class="nk-fl" src="images/logo-neykra.png" alt="NEYKRA"><div class="nk-fli"></div><div class="nk-ft"></div><div class="nk-fb"><button type="button" class="nk-n nk-fgo">Commencer l’aventure</button></div></div>';
    var img = o.querySelector('.nk-fl'), box = o.querySelector('.nk-ft'), fb = o.querySelector('.nk-fb'), go = o.querySelector('.nk-fgo'), pi = 0, ci = 0, p = null, vite = false;
    var lance = false, fini = false, deco = null;
    function T(fn, ms) { setTimeout(function () { if (o.parentNode && !fini) fn(); }, ms); }
    function sortir() { if (fini) return; fini = true; if (deco) deco(); fin(); }
    function lancer() {
      if (lance) return; lance = true; vite = true;
      var f = o.querySelector('.nk-f');
      [img, o.querySelector('.nk-fli'), box, fb].forEach(function (e) {
        try { e.animate([{ opacity: parseFloat(getComputedStyle(e).opacity) || 0 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }); } catch (x) { e.style.opacity = 0; }
      });
      deco = spectacleFeu(f, sortir);
    }
    go.onclick = lancer;
    o.querySelector('.nk-f').onclick = function (e) { if (e.target === go) return; if (lance) { sortir(); return; } vite = true; };
    function tape() {
      if (!o.parentNode || lance || fini) return;
      if (pi >= TXT_FIN.length) { fb.classList.add('on'); return; }
      if (!p) { p = document.createElement('p'); box.appendChild(p); ci = 0; }
      var txt = TXT_FIN[pi];
      if (vite) { ci = txt.length; p.textContent = txt; }
      else { ci++; p.textContent = txt.slice(0, ci); if (txt.charAt(ci - 1) !== ' ') snd('frappeFin'); }
      if (ci >= txt.length) { pi++; p = null; setTimeout(tape, vite ? 40 : 1200); } else setTimeout(tape, vite ? 0 : 32);
    }
    function snd(n) { try { if (window.NK_SON) window.NK_SON.jouer(n, true); } catch (e) {} }
    snd('logoIn');
    setTimeout(function () { if (o.parentNode) snd('logoUp'); }, 2700);
    setTimeout(function () { img.classList.add('up'); }, 2700);
    setTimeout(tape, 3900);
  }
  var premierGuideLance = false;
  function tuto(reprise) {
    if (!window.NK_SUCCES?.pseudoConfirme?.() || document.getElementById('nk-tuto') || document.getElementById('nk-easter')) return;
    premierGuideLance=true;
    var liste = pages(), n = 0;
    var o = document.createElement('div');
    o.id = 'nk-tuto';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-modal', 'true');
    function fin(cle) {
      if (o.dataset.fin) return;
      o.dataset.fin='1';
      if (reprise !== true) ecrire((window.NK_PRIVATE?.key('nk_tuto')||'nk_tuto'), '1');
      o.classList.remove('in');
      setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o);
        window.dispatchEvent(new CustomEvent('nk-bienvenue-fin',{detail:typeof cle==='string'?cle:null}));
      }, 320);
    }
    function dessiner() {
      var p = liste[n], dots = '';
      if (p.fin) { finale(o, fin); return; }
      liste.forEach(function (x, k) { if(!x.fin)dots += '<i' + (k === n ? ' class="on"' : '') + '></i>'; });
      o.innerHTML = '<div class="nk-c"><div class="nk-i" aria-hidden="true">' + p.i + '</div><h2>' + p.t + '</h2><p class="nk-x">' + p.x + '</p><div class="nk-p" aria-label="Étape '+(n+1)+' sur '+(liste.length-1)+'">' + dots + '</div><div class="nk-b">' +
        '<button type="button" class="nk-n">'+(liste[n+1]?.fin?'Terminer':'Suivant')+'</button><button type="button" class="nk-s">Passer le guide</button>' + '</div></div>';
      var s = o.querySelector('.nk-s'); if (s) s.onclick = fin;
      o.querySelector('.nk-n').onclick = function () { if (n < liste.length - 1) { n++; dessiner(); } else fin(); };
    }
    dessiner();
    document.body.appendChild(o);
    setTimeout(function () { o.classList.add('in'); }, 20);
  }
  window.NK_TUTO = tuto;
  var guideVu = false;
  try { guideVu = localStorage.getItem((window.NK_PRIVATE?.key('nk_tuto')||'nk_tuto')) === '1'; } catch (e) {}
  window.nkBienvenueEnAttente = () => !guideVu && !premierGuideLance;
  // Une visite avec un pseudo manquant prime sur l'ancien témoin de cet appareil.
  window.addEventListener('nk-pseudo-requis',function(){
    if (guideVu && !premierGuideLance) { guideVu=false; attendrePseudo(); }
  });
  if (!guideVu) attendrePseudo();
  function attendrePseudo() {
    var attenteGuide = setInterval(function () {
      if (premierGuideLance) { clearInterval(attenteGuide); return; }
      if (!window.NK_SUCCES?.pseudoConfirme?.() || document.querySelector('#vue')?.dataset.tab!=='aujourdhui' || document.visibilityState === 'hidden' ||
          document.querySelector('#nk-splash,#nk-tuto,#nk-easter,#nk-gf.on,.sc-ov,.sc-scene,dialog[open]')) return;
      clearInterval(attenteGuide);
      tuto(false);
    }, 1400);
  }


  // Parcours d’essai de Jérôme. Les préférences du véritable guide restent côté serveur.
  var finEssai = Date.parse('2026-12-26T00:00:00+01:00');
  var cleEssai = 'nk_aventure_noel_2026:zerotoprimeshape';
  var aventure = null;
  try { aventure = JSON.parse(localStorage.getItem(cleEssai)); } catch (e) {}
  function compteEssai() {
    return window.NK_ACCESS_READY?.() === true && Date.now() < finEssai && window.NK_SUCCES?.profilScore()?.pseudo?.toLowerCase() === 'zerotoprimeshape';
  }
  function guidesEssai() { return compteEssai() ? aventure : null; }
  window.NK_AVENTURE = {
    guides: guidesEssai,
    sauver: function () { if (guidesEssai()) ecrire(cleEssai, JSON.stringify(aventure)); },
    monter: function (el) {
      if (!el) return;
      var proposer = compteEssai() && !aventure;
      el.hidden = !proposer;
      if (!proposer) { el.replaceChildren(); return; }
      if (el.firstElementChild) return;
      var bt = document.createElement('button');
      bt.className = 's'; bt.type = 'button'; bt.textContent = 'Relancer mon aventure';
      bt.onclick = function () {
        if (!compteEssai() || aventure || document.getElementById('nk-splash') || document.getElementById('nk-tuto')) return;
        aventure = { off:false, vus:{}, premiersPas:false };
        window.NK_AVENTURE.sauver();
        el.hidden = true;
        ouverture(function () { if (guidesEssai()) tuto(true); });
        window.dispatchEvent(new Event('nk-aventure'));
      };
      el.appendChild(bt);
    }
  };

  /* Lien discret pour revoir le guide */
  var pied = document.querySelector('footer.signature-client');
  if (pied) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'nk-guide'; b.textContent = 'Revoir le guide';
    b.onclick = function(){tuto();};
    pied.appendChild(b);
  }
})();


