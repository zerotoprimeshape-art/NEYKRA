/* NEYKRA — Sélecteur maison : roues centrées à l'écran (listes, heures, durées), avec un son à chaque cran. */
(function () {
  'use strict';
  var H = 46, PV = 0.5, ouvert = null, dernierTactile = 0, tx = 0, ty = 0, tt = 0, tcible = null;
  var st = document.createElement('style');
  st.textContent = '#nk-sel{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;font-family:Manrope,system-ui,sans-serif}' +
    '#nk-sel .nk-sb{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(0,0,0,.6);opacity:0;transition:opacity .2s}' +
    '#nk-sel .nk-sx{position:absolute;left:50%;top:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;width:min(88vw,380px);background:#0b0c0d;border:1px solid #23262b;border-radius:18px;overflow:hidden;opacity:0;transform:translate(-50%,26px) scale(.96);transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1);box-shadow:0 20px 60px rgba(0,0,0,.6)}' +
    '#nk-sel.on .nk-sb{opacity:1}#nk-sel.on .nk-sx{opacity:1;transform:translate(-50%,0) scale(1)}' +
    '#nk-sel .nk-st{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-bottom:1px solid #1b1e22}' +
    '#nk-sel .nk-st b{flex:1;text-align:center;color:#9aa3ad;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#nk-sel .nk-st button{background:none;border:0;color:#fff;font-family:inherit;font-weight:700;font-size:16px;min-height:44px;min-width:80px;padding:0 8px}' +
    '#nk-sel .nk-st button.ok{color:#0770F9;text-align:right}' +
    '#nk-sel .nk-sw{position:relative;flex:1;min-height:0;display:flex}' +
    '#nk-sel .nk-sl{position:relative;flex:1;min-width:0;height:100%;scroll-padding-top:' + (H * PV) + 'px;overflow-y:auto;scroll-snap-type:y mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}' +
    '#nk-sel .nk-sl::-webkit-scrollbar{display:none}' +
    '#nk-sel .nk-pd{height:' + (H * PV) + 'px;flex:none}#nk-sel.nk-pt .nk-it{font-size:12px;font-weight:700;line-height:1.2}' +
    '#nk-sel .nk-it{height:' + H + 'px;display:flex;align-items:center;justify-content:center;scroll-snap-align:start;color:#6b737c;font-size:18px;font-weight:600;padding:0 12px;text-align:center;box-sizing:border-box}' +
    '#nk-sel .nk-it.c{color:#fff}#nk-sel .nk-it.d{opacity:.35}' +
    '#nk-sel .nk-sd{position:absolute;left:12px;right:12px;top:' + (H * PV) + 'px;height:' + H + 'px;border-top:1px solid #0770F9;border-bottom:1px solid #0770F9;background:rgba(7,112,249,.10);pointer-events:none;border-radius:10px}' +
    '#nk-sel .nk-sp{position:absolute;left:50%;top:' + (H * PV) + 'px;height:' + H + 'px;display:flex;align-items:center;transform:translateX(-50%);color:#fff;font-weight:800;font-size:20px;pointer-events:none;z-index:1}' +
    '#nk-sel .nk-sfoot{display:flex;gap:10px;padding:8px 14px 10px;border-top:1px solid #1b1e22}' +
    '#nk-sel .nk-sfoot button{min-height:40px;border-radius:12px;font-family:inherit;font-size:15px;font-weight:800;border:0}' +
    '#nk-sel .nk-sfoot .rz{flex:1;background:#1b1e22;color:#fff;border:1px solid #2a2f36;font-weight:700;font-size:14px}' +
    '#nk-sel .nk-sfoot .nk-ok{flex:2;background:#0770F9;color:#fff}' +
    '#nk-sel .nk-sf{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;background:linear-gradient(#0b0c0d,rgba(11,12,13,0) 8%,rgba(11,12,13,0) 90%,#0b0c0d)}';
  document.head.appendChild(st);

  function son(n) { try { if (window.NK_SON && window.NK_SON.jouer) window.NK_SON.jouer(n, true); } catch (e) {} }
  function titre(s) {
    var l = s.id ? document.querySelector('label[for="' + s.id + '"]') : null;
    if (!l && s.closest) l = s.closest('label');
    if (!l) return '';
    var c = l.cloneNode(true), x = c.querySelectorAll('select,input,textarea,small,.ph-u'), i;
    for (i = 0; i < x.length; i++) x[i].parentNode.removeChild(x[i]);
    return (c.textContent || '').replace(/[\n\t ]+/g, ' ').trim();
  }
  function p2(n) { return (n < 10 ? '0' : '') + n; }

  /* Roue générique : cfg = { titre, sep, cols:[{items:[texte], dis:[bool], cur}], ok(curs) -> true si changé } */
  function roue(cfg) {
    if (ouvert) return;
    var root = document.createElement('div'); root.id = 'nk-sel';
    var h = '<div class="nk-sb"></div><div class="nk-sx"><div class="nk-st"><button type="button" class="an">Annuler</button><b></b><span style="min-width:80px"></span></div><div class="nk-sw">';
    cfg.cols.forEach(function (c, k) {
      h += '<div class="nk-sl" data-k="' + k + '"><div class="nk-pd"></div>';
      c.items.forEach(function (t, i) { h += '<div class="nk-it' + (c.dis && c.dis[i] ? ' d' : '') + '" data-i="' + i + '"></div>'; });
      h += '<div class="nk-pd"></div></div>';
    });
    h += (cfg.sep ? '<div class="nk-sp"></div>' : '') + '<div class="nk-sd"></div><div class="nk-sf"></div></div><div class="nk-sfoot"><button type="button" class="rz">Réinitialiser</button><button type="button" class="ok nk-ok">Valider</button></div></div>';
    root.innerHTML = h;
    root.querySelector('.nk-st b').textContent = cfg.titre || '';
    if (cfg.sep) root.querySelector('.nk-sp').textContent = cfg.sep;
    var O = { root: root, init: true, cur: [] }, sls = [].slice.call(root.querySelectorAll('.nk-sl'));
    ouvert = O;
    var listes = sls.map(function (sl, k) {
      var its = [].slice.call(sl.querySelectorAll('.nk-it'));
      its.forEach(function (el, i) { el.textContent = cfg.cols[k].items[i]; });
      O.cur[k] = Math.max(0, Math.min(its.length - 1, cfg.cols[k].cur || 0));
      return its;
    });
    function maj(k) { listes[k].forEach(function (el, i) { el.classList.toggle('c', i === O.cur[k]); }); }
    function fermer() { root.classList.remove('on'); setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 280); ouvert = null; }
    function valider() {
      var bon = cfg.cols.every(function (c, k) { return !(c.dis && c.dis[O.cur[k]]); });
      if (!bon) { son('fermeSel'); fermer(); return; }
      if (!cfg.ok(O.cur)) son('fermeSel');
      fermer();
    }
    function annuler() { son('fermeSel'); fermer(); }
    root.querySelector('.ok').onclick = valider;
    root.querySelector('.rz').onclick = function () { if (cfg.reset) cfg.reset(); son('fermeSel'); fermer(); };
    root.querySelector('.an').onclick = annuler;
    root.querySelector('.nk-sb').onclick = annuler;
    var tk = 0;
    sls.forEach(function (sl, k) {
      listes[k].forEach(function (el, i) { el.onclick = function () { try { sl.scrollTo({ top: i * H, behavior: 'smooth' }); } catch (e) { sl.scrollTop = i * H; } }; });
      var raf = 0;
      sl.addEventListener('scroll', function () {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = 0;
          var i = Math.min(listes[k].length - 1, Math.max(0, Math.round(sl.scrollTop / H)));
          if (i !== O.cur[k]) {
            O.cur[k] = i; maj(k);
            var t = Date.now();
            if (!O.init && t - tk > 30) { tk = t; son('tic'); }
          }
        });
      });
    });
    document.body.appendChild(root);
    if (cfg.petit) root.classList.add('nk-pt');
    sls.forEach(function (sl) { var pds = sl.querySelectorAll('.nk-pd'); pds[1].style.height = Math.max(0, sl.clientHeight - H * (PV + 1)) + 'px'; });
    sls.forEach(function (sl, k) { maj(k); sl.scrollTop = O.cur[k] * H; });
    requestAnimationFrame(function () { root.classList.add('on'); sls.forEach(function (sl, k) { sl.scrollTop = O.cur[k] * H; }); });
    setTimeout(function () { O.init = false; }, 450);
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
      reset: function () {
        var i = 0; opts.some(function (o, k) { if (o.value === '') { i = k; return true; } return false; });
        if (s.selectedIndex !== i) { s.selectedIndex = i; evt(s); }
      },
      petit: /exercice/i.test(titre(s)),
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
      titre: t, sep: ':',
      reset: function () { if (inp.value) { inp.value = ''; evt(inp); } },
      cols: [{ items: hs, cur: Math.min(23, hh) }, { items: ms, cur: Math.min(59, mm) }],
      ok: function (c) {
        var v = p2(c[0]) + ':' + p2(c[1]);
        if (inp.value === v) return false;
        inp.value = v; evt(inp); return true;
      }
    });
  }

  function ouvrirDuree(inp) {
    var tot = Math.round(parseFloat(String(inp.value || '').replace(',', '.')) || 0), i, hs = [], ms = [];
    for (i = 0; i < 10; i++) hs.push(i + ' h');
    for (i = 0; i < 60; i++) ms.push(i + ' min');
    roue({
      titre: titre(inp) || 'Durée',
      reset: function () { if (inp.value) { inp.value = ''; evt(inp); } },
      cols: [{ items: hs, cur: Math.min(9, Math.floor(tot / 60)) }, { items: ms, cur: tot % 60 }],
      ok: function (c) {
        var n = c[0] * 60 + c[1], v = n > 0 ? String(n) : '';
        if (String(inp.value || '') === v) return false;
        inp.value = v; evt(inp); return true;
      }
    });
  }

  function ouvrir(s) {
    if (ouvert || s.disabled) return;
    if (s.tagName === 'SELECT') ouvrirSelect(s);
    else if (s.type === 'time') ouvrirHeure(s);
    else ouvrirDuree(s);
  }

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
  document.addEventListener('mousedown', function (e) { var s = cible(e); if (s && !natif(s)) e.preventDefault(); }, true);
  document.addEventListener('click', function (e) {
    var s = cible(e);
    if (!s || natif(s) || s.disabled) return;
    e.preventDefault(); e.stopPropagation();
    if (Date.now() - dernierTactile > 600) ouvrir(s);
  }, true);
})();
