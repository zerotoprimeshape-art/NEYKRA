/* Connaissances : fiches, citations, astuces, produits, sujets et quiz à faire défiler, une idée par écran. */
(function () {
  'use strict';
  var CACHE = 'nk_dc_cache', VUS = window.NK_PRIVATE.key('nk_dc_vus'), dlg = null;
  var COUL = { Nutrition: '#4ade80', 'Entraînement': '#5aa2ff', Corps: '#f59eb5', Sommeil: '#a5b4fc', Mindset: '#c4b5fd', 'Matériel': '#fbbf24', 'Santé': '#5eead4' };
  var HUE = { Nutrition: -80, 'Entraînement': 0, Corps: 120, Sommeil: 15, Mindset: 35, 'Matériel': -175, 'Santé': -50 };
  var EMO = { Nutrition: '🥗', 'Entraînement': '🏋️', Corps: '🫀', Sommeil: '😴', Mindset: '🧠', 'Matériel': '🧰', 'Santé': '🌿' };
  var PROCHE = { Corps: ['Corps', 'Santé'], Nutrition: ['Nutrition', 'Santé'], 'Santé': ['Santé', 'Corps'] };
  /* Espaces insécables : « g », « » » et les ponctuations doubles ne passent plus seuls à la ligne. */
  function typo(s) { return s.replace(/« /g, '«\u00a0').replace(/ ([»:;?!%])/g, '\u00a0$1').replace(/(\d) (?=(?:g|kg|mg|kcal|ml|cl|cm|h)(?![A-Za-zÀ-ÿ]))/g, '$1\u00a0'); }
  function esc(s) { return typo(String(s == null ? '' : s)).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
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
  function estVu(x) { return lire(VUS, []).indexOf(x.id) >= 0 || !!(window.NK_KN && window.NK_KN.lu(x.id)); }
  /* Les rubriques et les quiz tournent : un tour = un contenu de chaque, dans un ordre tiré au hasard. Jamais vus d'abord. */
  function ordonner(l, rub) {
    var g = {};
    l.map(function (x) { return { x: x, k: estVu(x) ? 1 : 0, h: Math.random() }; }).sort(function (a, b) { return a.k - b.k || a.h - b.h; })
      .forEach(function (o) { var c = o.x.type === 'quiz' ? 'Quiz' : o.x.type === 'citation' ? 'Citation' : o.x.r; (g[c] = g[c] || []).push(o.x); });
    var out = [], dernier = '', premier = rub || '';
    for (;;) {
      var cles = Object.keys(g).filter(function (c) { return g[c].length; }).map(function (c) { return { c: c, h: c === premier ? -1 : Math.random() }; })
        .sort(function (a, b) { return a.h - b.h; }).map(function (o) { return o.c; });
      if (!cles.length) return out;
      premier = '';
      if (cles.length > 1 && cles[0] === dernier) cles.push(cles.shift());
      cles.forEach(function (c) { out.push(g[c].shift()); dernier = c; });
    }
  }
  /* Une fiche : la couverture porte le premier paragraphe. Un sujet : la couverture porte son accroche. Un quiz ou une citation : un seul écran. */
  function suites(x) { if (x.type === 'quiz' || x.type === 'citation') return []; var p = x.p || []; return !x.type || x.type === 'sujet' ? p : p.slice(1); }
  /* Références publiques : les URL restent des liens HTTPS, le reste est du texte inerte. */
  function sources(x) { return x && x.type === 'sujet' && Array.isArray(x.s) ? x.s.filter(function (r) { return typeof r === 'string' && r.trim(); }) : []; }
  function boutonSources(x) { var n = sources(x).length; return n ? '<button type="button" class="dc-src-btn" data-dc-sources aria-haspopup="dialog">Sources et références (' + n + ')</button>' : ''; }
  function ouvrirSources(parent, x, retour) {
    var refs = sources(x); if (!refs.length || parent.querySelector('dialog.dc-sources[open]')) return;
    var d = document.createElement('dialog'); d.className = 'dc-sources'; d.setAttribute('aria-label', 'Sources et références');
    var haut = document.createElement('header'), close = document.createElement('button'), h = document.createElement('h2'), titre = document.createElement('p'), list = document.createElement('ol');
    h.textContent = 'Sources et références'; close.type = 'button'; close.className = 'dc-src-close'; close.textContent = 'Fermer'; close.setAttribute('aria-label', 'Fermer les sources');
    titre.className = 'dc-src-title'; titre.textContent = x.t; haut.append(h, close); d.append(haut, titre, list);
    refs.forEach(function (r) {
      var li = document.createElement('li'), p = document.createElement('p'), m = r.trim().match(/\s+(https:\/\/\S+)$/i), url;
      try { if (m) { var u = new URL(m[1]); if (u.protocol === 'https:' && !u.username && !u.password) url = u.href; } } catch (e) {}
      p.textContent = url ? r.trim().slice(0, m.index).trim() : r.trim(); li.append(p);
      if (url) { var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = 'Consulter la source'; a.setAttribute('aria-label', 'Consulter : ' + p.textContent); li.append(a); }
      list.append(li);
    });
    close.onclick = function () { d.close(); };
    d.addEventListener('close', function () { d.remove(); if (parent.open && retour.isConnected) retour.focus({ preventScroll: true }); }, { once: true });
    parent.append(d); d.showModal(); close.focus({ preventScroll: true });
  }
  function pages(x, i, n) {
    var st = ' style="--dc:' + (COUL[x.r] || '#5aa2ff') + ';--dh:' + (HUE[x.r] || 0) + 'deg"', kn = window.NK_KN, fiche = x.type && x.type !== 'sujet';
    var rubrique = '<span class="dc-rub">' + (EMO[x.r] || '✨') + ' ' + esc(x.r) + '</span>', couv;
    if (x.type === 'quiz') couv = kn ? kn.quiz(x) : '';
    else if (x.type === 'citation') couv = rubrique + '<h2 class="dc-cit">' + (x.a ? '« ' : '') + esc((x.p || [])[0]) + (x.a ? ' »' : '') + '</h2>' +
      (x.a ? '<p>— ' + esc(x.a) + '</p>' : '') + (x.vo ? '<p class="dc-note"><i>' + esc(x.vo) + '</i></p>' : '') + (x.c ? '<p class="dc-note">' + esc(x.c) + '</p>' : '');
    else couv = rubrique + '<h2' + (fiche ? ' class="dc-titre"' : '') + '>' + esc(x.t) + '</h2>' + (fiche && kn ? kn.image(x) : '') +
      (x.ac ? '<p>' + esc(x.ac) + '</p>' : fiche && x.p && x.p[0] ? '<p>' + esc(x.p[0]) + '</p>' : '');
    var schema = x.type !== 'quiz' && x.type !== 'citation' && window.NK_VISUELS ? window.NK_VISUELS(x.id) : '';
    var reste = suites(x), achat = fiche && kn ? kn.achat(x) : '', suivant = i < n - 1 ? '<span class="dc-glisse" aria-hidden="true"><i></i>Sujet suivant</span>' : '';
    var h = '<section class="dc-p dc-une" data-s="' + i + '" data-n="0"' + st + '><div class="dc-in">' + couv + (reste.length ? '' : schema + achat) + boutonSources(x) + '</div>' +
      (reste.length ? '<span class="dc-glisse" aria-hidden="true"><i></i>Glisse vers le haut</span>' : suivant) + '</section>';
    reste.forEach(function (t, k) {
      var c = t.indexOf('\n'), titre = c > 0 ? t.slice(0, c).trim() : '', txt = c > 0 ? t.slice(c + 1).trim() : t, fin = k === reste.length - 1;
      h += '<section class="dc-p' + (!k && schema ? ' dc-avec' : '') + '" data-s="' + i + '" data-n="' + (k + 1) + '"' + st + '><div class="dc-in">' + (titre ? '<h3>' + esc(titre) + '</h3>' : '') + (k ? '' : schema) + '<p>' + esc(txt) + '</p>' + (fin ? achat + boutonSources(x) : '') + '</div>' + (fin ? suivant : '') + '</section>';
    });
    return h;
  }
  function montrer(liste, options) {
    options = options || {};
    if (!options.apercu && window.NK_ACCESS_READY && !window.NK_ACCESS_READY()) return;
    if (dlg) dlg.close();
    var retour = document.activeElement, d = dlg = document.createElement('dialog'), courant = -1, tout = [], vue = 'tout', attente = 0, lecture = false;
    d.className = 'dc';
    if (!document.getElementById('dc-schema-css')) { var css = document.createElement('style'); css.id = 'dc-schema-css'; css.textContent = '.dc .dc-schema{display:block;width:100%;max-width:420px;height:auto;max-height:38dvh;margin:14px auto;flex:none;font-family:Manrope,system-ui,sans-serif}.dc .dc-avec .dc-in>p{font-size:17px;line-height:1.5}'; document.head.append(css); } d.setAttribute('aria-label', 'Connaissances');
    d.innerHTML = '<div class="dc-haut"><div class="dc-barres" aria-hidden="true"></div><div class="dc-ligne"><button type="button" data-dc-vue="tout" aria-pressed="true">Tout</button><button type="button" data-dc-vue="quiz" aria-pressed="false">Quiz</button><span></span><button type="button" data-dc-suivant>Passer</button><button type="button" class="dc-x" data-dc-fermer aria-label="Fermer">✕</button></div></div><div class="dc-fil" tabindex="0"></div>';
    document.body.append(d); d.showModal();
    var fil = d.querySelector('.dc-fil'), barres = d.querySelector('.dc-barres'), suivant = d.querySelector('[data-dc-suivant]'), onglets = d.querySelectorAll('[data-dc-vue]');
    // Une coupure réseau ou une vérification en cours laisse la lecture intacte.
    var oeil = null, cleLecture=null, memoire={}, active=[], generation=0;
    function memoriser(i,n){
      if(!cleLecture||!d.open||!active[i]?.id)return;
      memoire[vue]={id:active[i].id,n:n};
      memoire.vue=vue;
      ecrire(cleLecture,memoire);
    }
    function revoquer() {
      var sources = d.querySelector('dialog.dc-sources[open]');
      if (sources) sources.close();
      if (d.open) d.close();
    }
    if (!options.apercu) window.addEventListener('nk-acces-revoque', revoquer);
    if (options.apercu) Array.prototype.forEach.call(onglets, function (b) { b.hidden = true; });
    d.addEventListener('close', function () { window.removeEventListener('nk-acces-revoque', revoquer); clearTimeout(attente); if (oeil) oeil.disconnect(); d.remove(); if (dlg === d) dlg = null; if (retour && retour.isConnected) retour.focus({ preventScroll: true }); }, { once: true });
    d.querySelector('[data-dc-fermer]').onclick = function () {
      d.close();
      if (options.retour && window.NK_ACCESS_READY?.()) options.retour();
    };
    function aller(el) { if (el) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    suivant.onclick = function () { aller(fil.querySelector('[data-s="' + (courant + 1) + '"]') || fil.querySelector('.dc-fin')); };
    /* Une fiche est comptée lue après 2 secondes sur son dernier écran. */
    function noter(x) {
      if (!d.open || (window.NK_ACCESS_READY && !window.NK_ACCESS_READY()) || options.apercu || !x || x.type === 'quiz') return;
      var v = lire(VUS, []); if (v.indexOf(x.id) < 0) ecrire(VUS, v.concat(x.id).slice(-600));
      if (window.NK_KN) window.NK_KN.marquer(x.id);
      if (!lecture && window.NK_SUCCES) { lecture = true; window.NK_SUCCES.savoirLu(); }
    }
    function remplir(l,position) {
      if (!d.open || !d.isConnected) return;
      clearTimeout(attente); if (oeil) oeil.disconnect();
      const tour=++generation;
      active=l;
      fil.scrollTop = 0; courant = -1; barres.innerHTML = '';
      suivant.hidden = true;
      if (!l.length) { fil.innerHTML = '<section class="dc-p dc-une"><div class="dc-in"><h2>Rien à lire pour le moment</h2><p>Vérifie ta connexion, puis reviens un peu plus tard.</p></div></section>'; return; }
      var rendus = 0;
      fil.innerHTML = '';
      oeil = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (tour!==generation||!e.isIntersecting) return;
          var s = e.target, fin = s.classList.contains('dc-fin'), i = fin ? l.length : +s.dataset.s, n = +s.dataset.n;
          clearTimeout(attente);
          if(fin&&cleLecture){delete memoire[vue];ecrire(cleLecture,memoire);}
          else memoriser(i,n);
          if (i !== courant) {
            courant = i; var x = l[i];
            barres.innerHTML = x ? new Array(suites(x).length + 2).join('<i></i>') : '';
            suivant.hidden = !x; suivant.textContent = i === l.length - 1 ? 'Terminer' : 'Passer';
            if (i >= rendus - 3) ajouter();
          }
          if (l[i] && n === suites(l[i]).length) attente = setTimeout(function () { noter(l[i]); }, 2000);
          Array.prototype.forEach.call(barres.children, function (b, k) { b.className = k <= n ? 'on' : ''; });
        });
      }, { root: fil, threshold: .6 });
      /* Les écrans sont créés par petits lots pour que le téléphone reste fluide. */
      function ajouter() {
        if (rendus >= l.length) return;
        var t = document.createElement('template'), lot = l.slice(rendus, rendus + 8);
        t.innerHTML = lot.map(function (x, k) { return pages(x, rendus + k, l.length); }).join('');
        rendus += lot.length;
        if (rendus >= l.length) t.innerHTML += '<section class="dc-p dc-une dc-fin" style="--dc:#5aa2ff"><div class="dc-in"><span class="dc-rub">✨ C’est tout</span><h2>Tu as fait le tour</h2><p>Choisis une seule idée et essaie-la cette semaine.</p>' +
          (options.apercu ? '' : '<button type="button" data-dc-encore>Revoir depuis le début</button>') + '</div></section>';
        var nouveaux = Array.prototype.slice.call(t.content.children);
        fil.appendChild(t.content);
        nouveaux.forEach(function (s) {
          oeil.observe(s);
          var x = l[+s.dataset.s];
          if (x && x.type === 'quiz' && window.NK_KN) window.NK_KN.brancher(s, x);
        });
        var encore = fil.querySelector('[data-dc-encore]'); if (encore) encore.onclick = function () { remplir(ordonner(l)); };
      }
      ajouter();
      fil.focus({ preventScroll: true });
      if(position&&l.length){
        const cible=fil.querySelector('[data-s="0"][data-n="'+Math.min(position,suites(l[0]).length)+'"]');
        if(cible)fil.scrollTo({top:cible.getBoundingClientRect().top-fil.getBoundingClientRect().top+fil.scrollTop,behavior:'instant'});
      }
    }
    function filtrer() {
      const l=tout.filter(x=>vue!=='quiz'||x.type==='quiz');
      const pos=memoire[vue],i=pos?l.findIndex(x=>x.id===pos.id):-1;
      if(i>0)l.unshift(l.splice(i,1)[0]);
      remplir(l,i>=0&&Number.isInteger(pos.n)&&pos.n>0?pos.n:0);
    }
    Array.prototype.forEach.call(onglets, function (b) {
      b.onclick = function () {
        if (vue === b.dataset.dcVue) return;
        vue = b.dataset.dcVue;
        Array.prototype.forEach.call(onglets, function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        filtrer();
      };
    });
    fil.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-dc-sources]'); if (!b) return;
      var page = b.closest('[data-s]'), l = active;
      if (page) { e.preventDefault(); ouvrirSources(d, l[+page.dataset.s], b); }
    });
    function recevoir(l) {
      if(!d.open)return;
      tout=l;
      if(options.cle){
        cleLecture=options.cle;
        const m=lire(cleLecture,{});
        if(m&&typeof m==='object'&&!Array.isArray(m))memoire=m;
        if(memoire.vue==='quiz'&&l.some(x=>x.type==='quiz'))vue='quiz';
        onglets.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.dcVue===vue)));
      }
      filtrer();
    }
    if (Array.isArray(liste)) recevoir(liste);
    else { fil.innerHTML = '<section class="dc-p dc-une"><div class="dc-in"><p role="status">Chargement…</p></div></section>'; liste.then(recevoir); }
  }
  var attente = null;
  function contenus() {
    return Promise.all([charger(), window.NK_KN ? window.NK_KN.charger() : []]);
  }
  function preparer() {
    var reseau = navigator.connection;
    if (document.hidden || !navigator.onLine || reseau?.saveData || /2g/.test(reseau?.effectiveType || '') ||
        !window.NK_ACCESS_READY?.() || attente) return;
    var lot = attente = { donnees: contenus() };
    function liberer() { if (attente === lot) attente = null; }
    lot.donnees.then(function () { setTimeout(liberer, 15000); }, liberer);
  }
  window.addEventListener('nk-acces-revoque', function () { attente = null; });
  function ouvrir(rub) {
    if (document.querySelector('dialog[open]')) return;
    var requete = attente ? attente.donnees : contenus();
    attente = null;
    const options={
      cle:null,
      retour: function () { window.NK_MINDSET?.choisir(function () { ouvrir(rub); }); }
    };
    const lecture=Promise.resolve(window.NK_CLE_MINDSET?.()).catch(()=>null);
    montrer(Promise.all([requete,lecture]).then(([r,k])=>{
      if(k)options.cle='nk_flux_v1:'+k+':'+(rub||'');
      return ordonner(r[1].concat(r[0]),rub);
    }),options);
  }
  function bouton(rub) { return '<button type="button" class="dc-plus" data-decouvrir="' + esc(rub || '') + '"><strong>📚 Connaissances</strong><small>Fiches, citations, astuces et quiz à faire défiler</small></button>'; }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-decouvrir]'); if (!b) return; e.preventDefault(); var rub = b.dataset.decouvrir; if (window.NK_MINDSET) window.NK_MINDSET.choisir(function () { ouvrir(rub); }); else ouvrir(rub); });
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
    '.dc-ligne button[data-dc-vue][aria-pressed=true]{background:#0770f9}' +
    '.dc-une h2.dc-titre{font-size:clamp(25px,7vw,34px)}.dc-une h2.dc-cit{font-size:clamp(25px,7vw,34px);line-height:1.3}.dc-une p+p{margin-top:12px}.dc-in p.dc-note{font-size:16px}.dc-in img{max-height:28vh;width:auto!important;max-width:100%!important;margin:0 auto 14px!important}' +
    '.dc-p:not(.dc-une) .dc-in>p{white-space:pre-line}' +
    '.dc-in .card{text-align:left}.dc-in .card p{font-size:17px}.dc-in .card button{min-height:48px;margin-top:0;padding:10px 14px;border-radius:12px;border:1px solid color-mix(in srgb,var(--kc,#5aa2ff) 45%,transparent);background:color-mix(in srgb,var(--kc,#5aa2ff) 13%,#12151a);font-weight:600}.dc .card .dc-plus{display:none}' +
    '.dc-in a.s{margin-top:8px}' +
    '.dc-in button.dc-src-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;max-width:100%;margin:16px 0 0;padding:8px 14px;border:1px solid color-mix(in srgb,var(--dc) 60%,transparent);border-radius:12px;background:#111b31;color:#f0f5ff;font-size:14px;font-weight:650;line-height:1.3;text-align:center}' +
    'dialog.dc-sources{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(94vw,560px);max-width:94vw;max-height:calc(100dvh - 2*max(12px,env(safe-area-inset-top),env(safe-area-inset-bottom)));padding:0;overflow:auto;overscroll-behavior:contain;background:#081226;color:#f4f7ff;border:1px solid #526784;border-radius:20px;box-shadow:0 12px 50px #000b;text-align:left;font-family:inherit}' +
    '.dc-sources::backdrop{background:#020716dd}.dc-sources header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;background:#081226;border-bottom:1px solid #526784}.dc-sources h2{margin:0;font-size:19px;line-height:1.2;color:#fff}.dc-src-close{min-width:64px;min-height:44px;padding:6px 12px;border:1px solid #718caf;border-radius:12px;background:#1a2c47;color:#fff;font-size:14px;font-weight:650;line-height:1.2;font-family:inherit;flex:none}' +
    '.dc-sources .dc-src-title{padding:14px 18px 0;margin:0;color:#c9d4ea;font-size:15px;line-height:1.45;font-weight:650;overflow-wrap:anywhere}.dc-sources ol{margin:0;padding:12px 18px 20px 38px}.dc-sources li{padding:12px 0;border-bottom:1px solid #344964;font-size:15px;line-height:1.45;overflow-wrap:anywhere}.dc-sources li:last-child{border-bottom:0}.dc-sources li p{margin:0;color:#f4f7ff;font-size:15px;line-height:1.45}.dc-sources li a{display:inline-flex;align-items:center;min-height:44px;margin-top:3px;color:#a8d1ff;text-decoration:underline;font-size:14px;font-weight:650;overflow-wrap:anywhere}.dc-sources :focus-visible{outline:2px solid #cce4ff;outline-offset:3px}' +
    '@media(prefers-reduced-motion:reduce){.dc-glisse i{animation:none}}@media(max-height:560px){.dc-in p{font-size:18px}.dc-une h2{font-size:28px}}';
  document.head.append(css);
  window.NK_DECOUVRIR = { preparer: preparer, ouvrir: ouvrir, montrer: montrer, bouton: bouton, visibles: visibles };
})();
