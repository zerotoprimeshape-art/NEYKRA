/* NEYKRA — Sélecteur maison : roues centrées à l'écran (listes, heures, durées), avec un son à chaque cran. */
(function () {
  'use strict';
  var H = 46, PV = 0.5, ouvert = null, dernierTactile = 0, tx = 0, ty = 0, tt = 0, tcible = null;
  var st = document.createElement('style');
  st.textContent = '#nk-sel{position:fixed;left:0;right:0;top:0;bottom:0;margin:0;padding:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;color:#fff;border:0;overflow:visible;font-family:Manrope,system-ui,sans-serif}#nk-sel::backdrop{background:transparent}' +
    '#nk-sel .nk-sb{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(0,0,0,.6);opacity:0;transition:opacity .2s}' +
    '#nk-sel .nk-sx{position:absolute;left:50%;top:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));min-height:min(260px,calc(100dvh - 24px));display:flex;flex-direction:column;width:min(88vw,380px);background:#0b0c0d;border:1px solid #23262b;border-radius:18px;overflow:hidden;opacity:0;transform:translate(-50%,26px) scale(.96);transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1);box-shadow:0 20px 60px rgba(0,0,0,.6)}' +
    '#nk-sel.on .nk-sb{opacity:1}#nk-sel.on .nk-sx{opacity:1;transform:translate(-50%,0) scale(1)}' +
    '#nk-sel .nk-st{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-bottom:1px solid #1b1e22}' +
    '#nk-sel .nk-st h2{flex:1;margin:0;text-align:center;color:#9aa3ad;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#nk-sel .nk-st button{background:none;border:0;color:#fff;font-family:inherit;font-weight:700;font-size:16px;min-height:44px;min-width:80px;padding:0 8px}' +
    '#nk-sel .nk-st button.ok{color:#0770F9;text-align:right}' +
    '#nk-sel .nk-sw{position:relative;flex:1;min-height:0;display:flex}' +
    '#nk-sel .nk-sl{position:relative;flex:1;min-width:0;height:100%;scroll-padding-top:' + (H * PV) + 'px;overflow-y:auto;scroll-snap-type:y mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}' +
    '#nk-sel .nk-sl::-webkit-scrollbar{display:none}' +
    '#nk-sel .nk-pd{height:' + (H * PV) + 'px;flex:none}#nk-sel.nk-pt .nk-it{font-size:12px;font-weight:700;line-height:1.2}' +
    '#nk-sel .nk-it{height:' + H + 'px;display:flex;align-items:center;justify-content:center;scroll-snap-align:start;color:#6b737c;font-size:18px;font-weight:600;padding:0 12px;text-align:center;box-sizing:border-box;overflow-wrap:anywhere;line-height:1.15}' +
    '#nk-sel.nk-seance .nk-it{font-size:var(--nk-seance-fs,15px);white-space:nowrap;overflow-wrap:normal;-webkit-text-size-adjust:100%;text-size-adjust:100%}#nk-sel.nk-seance .nk-lib-seance{display:block;flex:none;min-width:0;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#nk-sel .nk-it.c{color:#fff}#nk-sel .nk-it.d{opacity:.35}' +
    '#nk-sel .nk-sd{position:absolute;left:12px;right:12px;top:' + (H * PV) + 'px;height:' + H + 'px;border-top:1px solid #0770F9;border-bottom:1px solid #0770F9;background:rgba(7,112,249,.10);pointer-events:none;border-radius:10px}' +
    '#nk-sel .nk-sp{position:absolute;left:50%;top:' + (H * PV) + 'px;height:' + H + 'px;display:flex;align-items:center;transform:translateX(-50%);color:#fff;font-weight:800;font-size:20px;pointer-events:none;z-index:1}' +
    '#nk-sel .nk-sfoot{display:flex;gap:10px;padding:8px 14px 10px;border-top:1px solid #1b1e22}' +
    '#nk-sel .nk-sfoot button{min-height:40px;border-radius:12px;font-family:inherit;font-size:15px;font-weight:800;border:0}' +
    '#nk-sel .nk-sfoot .rz{flex:1;background:#1b1e22;color:#fff;border:1px solid #2a2f36;font-weight:700;font-size:14px}' +
    '#nk-sel .nk-sfoot .nk-ok{flex:2;background:#0770F9;color:#fff}#nk-sel .nk-ok:disabled{opacity:.45}' +
    '#nk-sel .nk-sf{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;background:linear-gradient(#0b0c0d,rgba(11,12,13,0) 8%,rgba(11,12,13,0) 90%,#0b0c0d)}' +
    '#nk-sel .nk-consigne{margin:0;padding:10px 14px 4px;text-align:center;color:#ffc46b;font-size:16px;font-weight:800}' +
    '#nk-sel .nk-val{margin:0;padding:6px 14px;text-align:center;font-size:32px;font-weight:800;min-height:44px}' +
    '#nk-sel .nk-pave{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:6px 14px 10px;flex:1;min-height:0;overflow-y:auto}' +
    '#nk-sel .nk-pave button{min-height:48px;border-radius:12px;border:1px solid #2a2f36;background:#1b1e22;color:#fff;font-family:inherit;font-size:22px;font-weight:700;touch-action:manipulation}' +

    '#nk-sel.nk-np .nk-sx{top:auto;max-height:calc(100dvh - 24px)}' +    '#nk-sel :is(button,.nk-sl):focus-visible{outline:2px solid #90aed6;outline-offset:-3px}@media(prefers-reduced-motion:reduce){#nk-sel :is(.nk-sx,.nk-sb){transition:none}}';
  document.head.appendChild(st);

  function son(n) { try { if (window.NK_SON && window.NK_SON.jouer) window.NK_SON.jouer(n, true); } catch (e) {} }
  function titre(s) {
    var label = s.getAttribute('aria-label');
    if (label?.trim()) return label.trim();
    var references = (s.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean);
    var nom = references.map(function (id) { return document.getElementById(id)?.textContent.trim(); }).filter(Boolean).join(' ');
    if (nom) return nom;
    var l = s.labels?.[0] || s.closest('label');
    if (!l) return '';
    var c = l.cloneNode(true), x = c.querySelectorAll('select,input,textarea,small,.ph-u'), i;
    for (i = 0; i < x.length; i++) x[i].parentNode.removeChild(x[i]);
    return (c.textContent || '').replace(/[\n\t ]+/g, ' ').trim();
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }

  /* Roue générique : cfg = { titre, sep, cols:[{items:[texte], dis:[bool], cur}], ok(curs) -> true si changé } */
  function roue(cfg) {
    if (ouvert) return;
    var root = document.createElement('dialog'); root.id = 'nk-sel';
    root.setAttribute('aria-labelledby', 'nk-sel-titre');
    var h = '<div class="nk-sb" aria-hidden="true"></div><div class="nk-sx"><div class="nk-st"><button type="button" class="an">Annuler</button><h2 id="nk-sel-titre"></h2><span style="min-width:80px" aria-hidden="true"></span></div><div class="nk-sw">';
    cfg.cols.forEach(function (c, k) {
      h += '<div class="nk-sl" role="listbox" tabindex="0" data-k="' + k + '"><div class="nk-pd"></div>';
      c.items.forEach(function (t, i) {
        h += '<div class="nk-it' + (c.dis && c.dis[i] ? ' d' : '') + '" id="nk-sel-' + k + '-' + i +
          '" role="option" aria-selected="false"' + (c.dis && c.dis[i] ? ' aria-disabled="true"' : '') + ' data-i="' + i + '"></div>';
      });
      h += '<div class="nk-pd"></div></div>';
    });
    h += (cfg.sep ? '<div class="nk-sp" aria-hidden="true"></div>' : '') + '<div class="nk-sd" aria-hidden="true"></div><div class="nk-sf" aria-hidden="true"></div></div><div class="nk-sfoot"><button type="button" class="rz">Réinitialiser</button><button type="button" class="ok nk-ok">Valider</button></div></div>';
    root.innerHTML = h;
    var nom = cfg.titre || 'Choisir une option';
    root.querySelector('#nk-sel-titre').textContent = nom;
    if (cfg.consigne) { var cs = document.createElement('p'); cs.className = 'nk-consigne'; cs.textContent = cfg.consigne; root.querySelector('.nk-st').after(cs); }
    if (cfg.sep) root.querySelector('.nk-sp').textContent = cfg.sep;
    var O = { root: root, cur: [], fermeture: false }, sls = Array.from(root.querySelectorAll('.nk-sl')), resizeSeance = null;
    ouvert = O;
    var validation = root.querySelector('.nk-ok');
    var listes = sls.map(function (sl, k) {
      sl.setAttribute('aria-label', cfg.cols[k].titre || nom);
      var its = Array.from(sl.querySelectorAll('.nk-it'));
      its.forEach(function (el, i) {
        var texte = cfg.cols[k].items[i];
        if (!cfg.seance) { el.textContent = texte; return; }
        var span = document.createElement('span');
        span.className = 'nk-lib-seance';
        span.textContent = texte;
        el.setAttribute('aria-label', texte);
        el.title = texte;
        el.appendChild(span);
      });
      O.cur[k] = Math.max(0, Math.min(its.length - 1, cfg.cols[k].cur || 0));
      return its;
    });
    // Une taille homogène pour toutes les séances, ajustée au libellé le plus long.
    function ajusterSeances() {
      if (!cfg.seance || O.fermeture) return;
      var libelles = Array.from(root.querySelectorAll('.nk-lib-seance'));
      for (var taille = 15; taille >= 10; taille -= .5) {
        root.style.setProperty('--nk-seance-fs', taille + 'px');
        if (libelles.every(function (el) { return el.scrollWidth <= el.clientWidth; })) break;
      }
    }
    function maj(k) {
      listes[k].forEach(function (el, i) {
        el.classList.toggle('c', i === O.cur[k]);
        el.setAttribute('aria-selected', String(i === O.cur[k]));
      });
      sls[k].setAttribute('aria-activedescendant', listes[k][O.cur[k]].id);
      validation.disabled = cfg.cols.some(function (c, n) { return c.dis?.[O.cur[n]]; });
    }
    function fermer() {
      if (O.fermeture) return;
      O.fermeture = true;
      if (resizeSeance) resizeSeance.disconnect();
      root.classList.remove('on');
      setTimeout(function () {
        root.close();
        root.remove();
        ouvert = null;
        if (cfg.origine?.tagName === 'SELECT' && cfg.origine.isConnected) cfg.origine.focus({preventScroll:true});
      }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
    }
    function valider() {
      if (O.fermeture || validation.disabled) return;
      if (!cfg.ok(O.cur)) son('fermeSel');
      fermer();
    }
    function annuler() { son('fermeSel'); fermer(); }
    validation.onclick = valider;
    root.querySelector('.rz').onclick = function () { if (!O.fermeture) { if (cfg.reset) cfg.reset(); annuler(); } };
    root.querySelector('.an').onclick = annuler;
    root.addEventListener('cancel', function (e) { e.preventDefault(); annuler(); });
    root.addEventListener('click', function (e) { if (e.target === root || e.target.classList.contains('nk-sb')) annuler(); });
    var tk = 0;
    sls.forEach(function (sl, k) {
      function selectionner(i) {
        if (cfg.cols[k].dis?.[i]) return;
        O.cur[k] = i;
        sl.scrollTop = i * H;
        maj(k);
      }
      listes[k].forEach(function (el, i) { el.onclick = function () { selectionner(i); }; });
      sl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); valider(); return; }
        var dernier = listes[k].length - 1;
        var limites = {Home:0, End:dernier, ArrowUp:O.cur[k]-1, ArrowDown:O.cur[k]+1};
        if (!(e.key in limites)) return;
        e.preventDefault();
        var i = limites[e.key], pas = e.key === 'ArrowUp' || e.key === 'End' ? -1 : 1;
        while (i >= 0 && i <= dernier && cfg.cols[k].dis?.[i]) i += pas;
        if (i >= 0 && i <= dernier) selectionner(i);
      });
      var raf = 0;
      sl.addEventListener('scroll', function () {
        if (raf || O.fermeture) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var i = Math.min(listes[k].length - 1, Math.max(0, Math.round(sl.scrollTop / H)));
          if (i !== O.cur[k]) {
            O.cur[k] = i; maj(k);
            var t = Date.now();
            if (t - tk > 30) { tk = t; son('tic'); }
          }
        });
      });
    });
    document.body.appendChild(root);
    if (cfg.petit) root.classList.add('nk-pt');
    if (cfg.seance) root.classList.add('nk-seance');
    root.showModal();
    if (cfg.seance) {
      ajusterSeances();
      if (window.ResizeObserver) {
        resizeSeance = new ResizeObserver(ajusterSeances);
        resizeSeance.observe(sls[0]);
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusterSeances);
    }
    sls.forEach(function (sl, k) {
      var pds = sl.querySelectorAll('.nk-pd');
      pds[1].style.height = Math.max(0, sl.clientHeight - H * (PV + 1)) + 'px';
      maj(k); sl.scrollTop = O.cur[k] * H;
    });
    sls[0].focus({preventScroll:true});
    requestAnimationFrame(function () { if (!O.fermeture) root.classList.add('on'); });
    son('ouvreSel');
  }

  function evt(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function ouvrirSelect(s) {
    var opts = [].slice.call(s.options);
    if (!opts.length) return;
    roue({
      titre: titre(s),
      origine: s,
      reset: function () {
        var i = opts.findIndex(function (o) { return o.value === '' && !o.disabled; });
        if (i < 0) i = opts.findIndex(function (o) { return !o.disabled; });
        if (i >= 0 && s.selectedIndex !== i) { s.selectedIndex = i; evt(s); }
      },
      petit: /exercice/i.test(titre(s)),
      seance: s.id === 'log-seance',
      cols: [{ items: opts.map(function (o) { return o.text.replace(/^[\u{1F534}\u{1F535}\u{1F7E0}-\u{1F7EB}\u26AB\u26AA]\uFE0F?\s*/u, ''); }), dis: opts.map(function (o) { return o.disabled; }), cur: s.selectedIndex }],
      ok: function (c) {
        if (s.selectedIndex === c[0]) return false;
        s.selectedIndex = c[0]; evt(s); return true;
      }
    });
  }

  function ouvrirHeure(inp) {
    var m = /^(\d{1,2}):(\d{2})/.exec(inp.value || ''), t = titre(inp), hh = 0, mm = 0, i, hs = [], ms = [];
    if (m) { hh = +m[1]; mm = +m[2]; }
    else if (/coucher/i.test(t)) hh = 22;
    else if (/veil|lever/i.test(t)) hh = 7;
    for (i = 0; i < 24; i++) hs.push(p2(i));
    for (i = 0; i < 60; i++) ms.push(p2(i));
    roue({
      titre: t || 'Choisir une heure', sep: ':',
      consigne: /coucher/i.test(t) ? '1/2 · Choisis ton heure de coucher' : /veil|lever/i.test(t) ? '2/2 · Choisis ton heure de réveil' : '',
      reset: function () { if (inp.value) { inp.value = ''; evt(inp); } },
      cols: [{ titre: 'Heures', items: hs, cur: Math.min(23, hh) }, { titre: 'Minutes', items: ms, cur: Math.min(59, mm) }],
      ok: function (c) {
        var v = p2(c[0]) + ':' + p2(c[1]);
        if (inp.value === v) return false;
        inp.value = v; evt(inp); return true;
      }
    });
  }

  /* Pavé numérique maison : il s'ouvre seul, contrairement au clavier du téléphone. */
  function pave(inp, nom, consigne) {
    if (ouvert || inp.disabled) return;
    var root = document.createElement('dialog'), v = '', ferme = false;
    root.id = 'nk-sel'; root.className = 'nk-np'; root.setAttribute('aria-labelledby', 'nk-sel-titre');
    root.innerHTML = '<div class="nk-sb" aria-hidden="true"></div><div class="nk-sx"><div class="nk-st"><button type="button" class="an">Annuler</button><h2 id="nk-sel-titre"></h2><span style="min-width:80px" aria-hidden="true"></span></div>' +
      '<p class="nk-consigne"></p><p class="nk-val" aria-live="polite">–</p><div class="nk-pave">' +
      ['1','2','3','4','5','6','7','8','9','00','0','⌫'].map(function (k) { return '<button type="button" data-k="' + k + '"' + (k === '⌫' ? ' aria-label="Effacer un chiffre"' : '') + '>' + k + '</button>'; }).join('') +
      '</div><div class="nk-sfoot"><button type="button" class="nk-ok" disabled>Valider</button></div></div>';
    root.querySelector('h2').textContent = nom;
    root.querySelector('.nk-consigne').textContent = consigne;
    var val = root.querySelector('.nk-val'), ok = root.querySelector('.nk-ok');
    ouvert = root;
    function fermer() {
      if (ferme) return;
      ferme = true; root.classList.remove('on');
      setTimeout(function () { root.close(); root.remove(); ouvert = null; }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
    }
    root.querySelectorAll('.nk-pave button').forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.k;
        v = k === '⌫' ? v.slice(0, -1) : (v + k).replace(/^0+(?=\d)/, '').slice(0, 6);
        val.textContent = v || '–'; ok.disabled = !v; son('tic');
      };
    });
    ok.onclick = function () { if (ferme || !v) return; fermer(); if (inp.isConnected) { inp.value = v; evt(inp); } };
    function annuler() { son('fermeSel'); fermer(); }
    root.querySelector('.an').onclick = annuler;
    root.addEventListener('cancel', function (e) { e.preventDefault(); annuler(); });
    root.addEventListener('click', function (e) { if (e.target === root || e.target.classList.contains('nk-sb')) annuler(); });
    document.body.appendChild(root);
    root.showModal();
    requestAnimationFrame(function () { if (!ferme) root.classList.add('on'); });
    son('ouvreSel');
  }
  window.NK_PAVE_OUVRIR = pave;

  function ouvrirDuree(inp) {
    var tot = Math.round(parseFloat(String(inp.value || '').replace(',', '.')) || 0), i, hs = [], ms = [];
    for (i = 0; i < 10; i++) hs.push(i + ' h');
    for (i = 0; i < 60; i++) ms.push(i + ' min');
    roue({
      titre: titre(inp) || 'Durée',
      reset: function () { if (inp.value) { inp.value = ''; evt(inp); } },
      cols: [{ titre: 'Heures', items: hs, cur: Math.min(9, Math.floor(tot / 60)) }, { titre: 'Minutes', items: ms, cur: tot % 60 }],
      ok: function (c) {
        var n = c[0] * 60 + c[1], v = n > 0 ? String(n) : '';
        if (String(inp.value || '') === v) return false;
        inp.value = v; evt(inp); return true;
      }
    });
  }

  function ouvrir(s) {
    if (ouvert || s.disabled) return;
    if (s.tagName === 'SELECT' && window.NK_CHOIX_SPORT?.(s)) return;
    if (s.tagName === 'SELECT') ouvrirSelect(s);
    else if (s.type === 'time') ouvrirHeure(s);
    else ouvrirDuree(s);
  }

  window.NK_SELECTEUR_OUVRIR = function (el) { if (natif(el)) return false; ouvrir(el); return true; };
  function cible(e) { var t = e.target; return t && t.closest ? t.closest('select,input[type="time"],input[data-duree]') : null; }
  function natif(s) { return !s || s.hasAttribute('data-natif'); }
  document.addEventListener('touchstart', function (e) {
    var s = cible(e);
    if (!s || ouvert || natif(s) || !e.touches || !e.touches.length) { tcible = null; return; }
    var p = e.touches[0]; tx = p.clientX; ty = p.clientY; tt = Date.now(); tcible = s;
  }, { capture: true, passive: true });
  document.addEventListener('touchend', function (e) {
    var s = tcible; tcible = null;
    if (!s || s.disabled || !e.changedTouches || !e.changedTouches.length) return;
    var p = e.changedTouches[0];
    if (Math.abs(p.clientX - tx) > 10 || Math.abs(p.clientY - ty) > 10 || Date.now() - tt > 700) return;
    e.preventDefault(); dernierTactile = Date.now(); ouvrir(s);
  }, { capture: true, passive: false });
  document.addEventListener('keydown', function (e) {
    var s = cible(e);
    if (!s || natif(s) || s.disabled || ouvert) return;
    if (e.key !== 'Enter' && e.key !== ' ' && !(e.altKey && e.key === 'ArrowDown')) return;
    e.preventDefault(); ouvrir(s);
  }, true);
  document.addEventListener('mousedown', function (e) { var s = cible(e); if (s && !natif(s)) e.preventDefault(); }, true);
  document.addEventListener('click', function (e) {
    var s = cible(e);
    if (!s || natif(s) || s.disabled) return;
    e.preventDefault(); e.stopPropagation();
    if (Date.now() - dernierTactile > 600) ouvrir(s);
  }, true);
})();
