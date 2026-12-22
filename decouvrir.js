/* Découvrir : sujets courts à faire défiler vers le haut, une idée par écran. */
(function () {
  'use strict';
  var CACHE = 'nk_dc_cache', VUS = 'nk_dc_vus', dlg = null;
  var COUL = { Nutrition: '#4ade80', 'Entraînement': '#5aa2ff', Corps: '#f59eb5', Sommeil: '#a5b4fc', Mindset: '#c4b5fd', 'Matériel': '#fbbf24', 'Santé': '#5eead4' };
  var HUE = { Nutrition: -80, 'Entraînement': 0, Corps: 120, Sommeil: 15, Mindset: 35, 'Matériel': -175, 'Santé': -50 };
  var EMO = { Nutrition: '🥗', 'Entraînement': '🏋️', Corps: '🫀', Sommeil: '😴', Mindset: '🧠', 'Matériel': '🧰', 'Santé': '🌿' };
  var PROCHE = { Corps: ['Corps', 'Santé'], Nutrition: ['Nutrition', 'Santé'], 'Santé': ['Santé', 'Corps'] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lire(k, d) { try { var x = JSON.parse(localStorage.getItem(k)); return x == null ? d : x; } catch (e) { return d; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function visibles(liste, etat) {
    return liste.filter(function (x) { var s = (etat[x.id] || {}).st; return s === 'g' || (!s && x.v === 1); })
      .map(function (x) { return Object.assign({}, x, (etat[x.id] || {}).ed || {}); });
  }
  function charger() {
    return Promise.all([
      fetch('decouvrir.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }),
      Promise.resolve(window.nkApi({ a: 'kn_public' })).then(function (j) { if (!j || !j.d) throw 0; return j.d; })
    ]).then(function (r) { var l = visibles(r[0], r[1]); ecrire(CACHE, l); return l; })
      .catch(function () { return lire(CACHE, []); });
  }
  /* Jamais vus d'abord, puis le thème de la fiche d'où l'on vient, puis au hasard. */
  function ordonner(l, rub) {
    var vus = lire(VUS, []), th = PROCHE[rub] || [rub], rang = function (x) { var i = th.indexOf(x.r); return (vus.indexOf(x.id) < 0 ? 0 : 10) + (i < 0 ? 5 : i); };
    return l.map(function (x) { return { x: x, k: rang(x), h: Math.random() }; }).sort(function (a, b) { return a.k - b.k || a.h - b.h; }).map(function (o) { return o.x; });
  }
  function pages(x, i, n) {
    var st = ' style="--dc:' + (COUL[x.r] || '#5aa2ff') + ';--dh:' + (HUE[x.r] || 0) + 'deg"';
    var h = '<section class="dc-p dc-une" data-s="' + i + '" data-n="0"' + st + '><div class="dc-in"><span class="dc-rub">' + (EMO[x.r] || '✨') + ' ' + esc(x.r) + '</span><h2>' + esc(x.t) + '</h2>' +
      (x.ac ? '<p>' + esc(x.ac) + '</p>' : '') + '</div><span class="dc-glisse" aria-hidden="true"><i></i>Glisse vers le haut</span></section>';
    (x.p || []).forEach(function (t, k) {
      var c = t.indexOf('\n'), titre = c > 0 ? t.slice(0, c).trim() : '', txt = c > 0 ? t.slice(c + 1).trim() : t;
      h += '<section class="dc-p" data-s="' + i + '" data-n="' + (k + 1) + '"' + st + '><div class="dc-in">' + (titre ? '<h3>' + esc(titre) + '</h3>' : '') + '<p>' + esc(txt) + '</p></div>' +
        (k === x.p.length - 1 && i < n - 1 ? '<span class="dc-glisse" aria-hidden="true"><i></i>Sujet suivant</span>' : '') + '</section>';
    });
    return h;
  }
  function montrer(liste, options) {
    options = options || {};
    if (dlg) dlg.close();
    var retour = document.activeElement, d = dlg = document.createElement('dialog'), courant = -1;
    d.className = 'dc'; d.setAttribute('aria-label', 'Découvrir');
    d.innerHTML = '<div class="dc-haut"><div class="dc-barres" aria-hidden="true"></div><div class="dc-ligne"><span data-dc-theme></span><button type="button" data-dc-suivant>Passer ce sujet</button><button type="button" class="dc-x" data-dc-fermer aria-label="Fermer">✕</button></div></div><div class="dc-fil" tabindex="0"></div>';
    document.body.append(d); d.showModal();
    var fil = d.querySelector('.dc-fil'), barres = d.querySelector('.dc-barres'), suivant = d.querySelector('[data-dc-suivant]'), theme = d.querySelector('[data-dc-theme]');
    var garde = options.apercu ? 0 : setInterval(function () { if (window.NK_ACCESS_READY && window.NK_ACCESS_READY() !== true) d.close(); }, 1000), oeil = null;
    d.addEventListener('close', function () { clearInterval(garde); if (oeil) oeil.disconnect(); d.remove(); if (dlg === d) dlg = null; if (retour && retour.isConnected) retour.focus({ preventScroll: true }); }, { once: true });
    d.querySelector('[data-dc-fermer]').onclick = function () { d.close(); };
    function aller(el) { if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    suivant.onclick = function () { aller(fil.querySelector('[data-s="' + (courant + 1) + '"]') || fil.querySelector('.dc-fin')); };
    function remplir(l) {
      if (!d.isConnected) return;
      fil.scrollTop = 0; courant = -1;
      suivant.hidden = true;
      if (!l.length) { fil.innerHTML = '<section class="dc-p dc-une"><div class="dc-in"><h2>Rien à lire pour le moment</h2><p>Vérifie ta connexion, puis reviens un peu plus tard.</p></div></section>'; return; }
      fil.innerHTML = l.map(function (x, i) { return pages(x, i, l.length); }).join('') +
        '<section class="dc-p dc-une dc-fin" style="--dc:#5aa2ff"><div class="dc-in"><span class="dc-rub">✨ C’est tout</span><h2>Tu as fait le tour</h2><p>Choisis une seule idée et essaie-la cette semaine.</p>' +
        (options.apercu ? '' : '<button type="button" data-dc-encore>Revoir les sujets</button>') + '</div></section>';
      var encore = fil.querySelector('[data-dc-encore]'); if (encore) encore.onclick = function () { remplir(ordonner(l)); };
      if (oeil) oeil.disconnect();
      oeil = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var s = e.target, fin = s.classList.contains('dc-fin'), i = fin ? l.length : +s.dataset.s, n = +s.dataset.n;
          if (i !== courant) {
            courant = i; var x = l[i];
            barres.innerHTML = x ? new Array(x.p.length + 2).join('<i></i>') : '';
            theme.textContent = x ? x.r : ''; suivant.hidden = !x;
            suivant.textContent = i === l.length - 1 ? 'Terminer' : 'Passer ce sujet';
            if (x && !options.apercu) { var v = lire(VUS, []); if (v.indexOf(x.id) < 0) ecrire(VUS, v.concat(x.id).slice(-400)); }
          }
          Array.prototype.forEach.call(barres.children, function (b, k) { b.className = k <= n ? 'on' : ''; });
        });
      }, { root: fil, threshold: .6 });
      fil.querySelectorAll('.dc-p').forEach(function (s) { oeil.observe(s); });
      fil.focus({ preventScroll: true });
    }
    if (Array.isArray(liste)) remplir(liste);
    else { fil.innerHTML = '<section class="dc-p dc-une"><div class="dc-in"><p role="status">Chargement…</p></div></section>'; liste.then(remplir); }
  }
  function ouvrir(rub) {
    document.querySelectorAll('dialog[open]').forEach(function (x) { if (x.id === 'nk-savoir-dialog') x.close(); });
    if (document.querySelector('dialog[open]')) return;
    montrer(charger().then(function (l) { return ordonner(l, rub); }));
  }
  function bouton(rub) { return '<button type="button" class="dc-plus" data-decouvrir="' + esc(rub || '') + '"><strong>Tu veux plus de savoir ?</strong><small>Glisse et découvre d’autres sujets</small></button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-decouvrir]'); if (b) { e.preventDefault(); ouvrir(b.dataset.decouvrir); } });
  var css = document.createElement('style');
  css.textContent = 'dialog.dc{box-sizing:border-box;position:fixed;inset:0;width:100%;max-width:100%;height:100vh;height:100dvh;max-height:none;margin:0;padding:0;border:0;overflow:hidden;color:#fff;background:#030818}' +
    '.dc::backdrop{background:#030818}.dc [hidden]{display:none!important}' +
    '.dc-fil{height:100%;overflow-y:auto;overscroll-behavior:contain;scroll-snap-type:y mandatory;scrollbar-width:none;outline:0;-webkit-overflow-scrolling:touch}.dc-fil::-webkit-scrollbar{display:none}' +
    '.dc-p{position:relative;box-sizing:border-box;min-height:100%;scroll-snap-align:start;scroll-snap-stop:always;display:flex;align-items:center;justify-content:center;padding:calc(92px + env(safe-area-inset-top)) 26px calc(88px + env(safe-area-inset-bottom));}' +
    '.dc-p::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:url("images/accueil-cosmos-etoiles.webp?v=1") center/cover;filter:hue-rotate(var(--dh,0deg))}.dc-p::after{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(90% 45% at 50% 50%,color-mix(in srgb,var(--dc,#5aa2ff) 16%,transparent),transparent)}.dc-in{position:relative;z-index:1}.dc-glisse{z-index:1}' +
    '.dc-in{width:100%;max-width:520px}.dc-in p{margin:0;font-size:clamp(20px,5.6vw,25px);line-height:1.45;font-weight:500;text-wrap:pretty}' +
    '.dc-in h3{margin:0 0 18px;font-size:16px;line-height:1.3;font-weight:800;color:var(--dc)}.dc-in h3::before{content:"";display:block;width:34px;height:4px;border-radius:4px;margin-bottom:14px;background:var(--dc)}' +
    '.dc-une .dc-in{text-align:center}.dc-une h2{margin:18px 0;font-size:clamp(31px,9vw,44px);line-height:1.1;letter-spacing:-.025em;font-weight:800;color:#fff;text-wrap:balance}.dc-une p{font-size:18px;color:#c9d4ea}' +
    '.dc-rub{display:inline-block;padding:7px 15px;border:1px solid color-mix(in srgb,var(--dc) 55%,transparent);border-radius:99px;font-size:14px;font-weight:700;color:var(--dc)}' +
    '.dc-glisse{position:absolute;left:0;right:0;bottom:calc(26px + env(safe-area-inset-bottom));text-align:center;font-size:14px;font-weight:600;color:#c9d4ea}.dc-glisse i{display:block;width:11px;height:11px;margin:0 auto 6px;border:solid #fff;border-width:3px 0 0 3px;transform:rotate(45deg);animation:dc-g 1.6s ease-in-out infinite}@keyframes dc-g{50%{transform:translateY(-7px) rotate(45deg)}}' +
    '.dc-haut{position:absolute;z-index:2;inset:0 0 auto;padding:calc(10px + env(safe-area-inset-top)) 14px 0;pointer-events:none}.dc-barres{display:flex;gap:4px;height:3px}.dc-barres i{flex:1;border-radius:3px;background:rgba(255,255,255,.25)}.dc-barres i.on{background:#fff}' +
    '.dc-ligne{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:14px;font-weight:700}.dc-ligne span{flex:1}.dc-ligne button{pointer-events:auto;min-height:44px;padding:0 14px;border:0;border-radius:99px;background:rgba(255,255,255,.12);color:#fff;font:600 14px/1 inherit;font-family:inherit}.dc-ligne .dc-x{width:44px;padding:0;font-size:17px}' +
    '.dc-in button{min-height:50px;margin-top:26px;padding:0 24px;border:0;border-radius:99px;background:#0770f9;color:#fff;font:inherit;font-weight:700}.dc button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.dc-plus{box-sizing:border-box;display:block;width:100%;min-height:58px;margin:14px 0 0;padding:11px 16px;border:1px solid #3f7fe0;border-radius:14px;text-align:left;font:inherit;color:#fff;background:#071533 url("images/accueil-cosmos-etoiles.webp?v=1") center/cover}.dc-plus strong{display:block;font-size:16px}.dc-plus small{display:block;margin-top:2px;font-size:13px;color:#c9d4ea}' +
    '@media(prefers-reduced-motion:reduce){.dc-glisse i{animation:none}}@media(max-height:560px){.dc-in p{font-size:18px}.dc-une h2{font-size:28px}}';
  document.head.append(css);
  window.NK_DECOUVRIR = { ouvrir: ouvrir, montrer: montrer, bouton: bouton, visibles: visibles };
})();
