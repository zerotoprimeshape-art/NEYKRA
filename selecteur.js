/* NEYKRA — Sélecteur maison : remplace la roue native des menus déroulants, avec un son à chaque cran. */
(function () {
  'use strict';
  var H = 46, ouvert = null, dernierTactile = 0, tx = 0, ty = 0, tt = 0, tcible = null;
  var st = document.createElement('style');
  st.textContent = '#nk-sel{position:fixed;left:0;right:0;top:0;bottom:0;z-index:100000;font-family:Manrope,system-ui,sans-serif}' +
    '#nk-sel .nk-sb{position:absolute;left:0;right:0;top:0;bottom:0;background:rgba(0,0,0,.6);opacity:0;transition:opacity .2s}' +
    '#nk-sel .nk-sx{position:absolute;left:0;right:0;bottom:0;background:#0b0c0d;border-top:1px solid #23262b;border-radius:18px 18px 0 0;padding-bottom:env(safe-area-inset-bottom);transform:translateY(100%);transition:transform .25s cubic-bezier(.2,.8,.2,1)}' +
    '#nk-sel.on .nk-sb{opacity:1}#nk-sel.on .nk-sx{transform:none}' +
    '#nk-sel .nk-st{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-bottom:1px solid #1b1e22}' +
    '#nk-sel .nk-st b{flex:1;text-align:center;color:#9aa3ad;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '#nk-sel .nk-st button{background:none;border:0;color:#fff;font-family:inherit;font-weight:700;font-size:16px;min-height:44px;min-width:80px;padding:0 8px}' +
    '#nk-sel .nk-st button.ok{color:#0770F9;text-align:right}' +
    '#nk-sel .nk-sw{position:relative;height:' + (H * 5) + 'px}' +
    '#nk-sel .nk-sl{position:absolute;left:0;right:0;top:0;bottom:0;overflow-y:auto;scroll-snap-type:y mandatory;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;scrollbar-width:none}' +
    '#nk-sel .nk-sl::-webkit-scrollbar{display:none}' +
    '#nk-sel .nk-pd{height:' + (H * 2) + 'px}' +
    '#nk-sel .nk-it{height:' + H + 'px;display:flex;align-items:center;justify-content:center;scroll-snap-align:center;color:#6b737c;font-size:18px;font-weight:600;padding:0 16px;text-align:center;box-sizing:border-box}' +
    '#nk-sel .nk-it.c{color:#fff}#nk-sel .nk-it.d{opacity:.35}' +
    '#nk-sel .nk-sd{position:absolute;left:12px;right:12px;top:' + (H * 2) + 'px;height:' + H + 'px;border-top:1px solid #0770F9;border-bottom:1px solid #0770F9;background:rgba(7,112,249,.10);pointer-events:none;border-radius:10px}' +
    '#nk-sel .nk-sf{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;background:linear-gradient(#0b0c0d,rgba(11,12,13,0) 34%,rgba(11,12,13,0) 66%,#0b0c0d)}';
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

  function ouvrir(s) {
    if (ouvert || s.disabled) return;
    var opts = [].slice.call(s.options);
    if (!opts.length) return;
    var root = document.createElement('div'); root.id = 'nk-sel';
    var h = '<div class="nk-sb"></div><div class="nk-sx"><div class="nk-st"><button type="button" class="an">Annuler</button><b></b><button type="button" class="ok">OK</button></div><div class="nk-sw"><div class="nk-sl"><div class="nk-pd"></div>';
    opts.forEach(function (o, i) { h += '<div class="nk-it' + (o.disabled ? ' d' : '') + '" data-i="' + i + '"></div>'; });
    h += '<div class="nk-pd"></div></div><div class="nk-sd"></div><div class="nk-sf"></div></div></div>';
    root.innerHTML = h;
    var sl = root.querySelector('.nk-sl'), items = [].slice.call(root.querySelectorAll('.nk-it'));
    items.forEach(function (el, i) { el.textContent = opts[i].text; });
    root.querySelector('.nk-st b').textContent = titre(s);
    var O = { s: s, root: root, cur: Math.max(0, s.selectedIndex), init: true };
    ouvert = O;
    function maj() { items.forEach(function (el, i) { el.classList.toggle('c', i === O.cur); }); }
    function fermer() { root.classList.remove('on'); setTimeout(function () { if (root.parentNode) root.parentNode.removeChild(root); }, 280); ouvert = null; }
    function valider() {
      var opt = opts[O.cur];
      if (!opt || opt.disabled) { son('fermeSel'); fermer(); return; }
      if (s.selectedIndex !== O.cur) {
        s.selectedIndex = O.cur;
        s.dispatchEvent(new Event('input', { bubbles: true }));
        s.dispatchEvent(new Event('change', { bubbles: true }));
      } else son('fermeSel');
      fermer();
    }
    function annuler() { son('fermeSel'); fermer(); }
    root.querySelector('.ok').onclick = valider;
    root.querySelector('.an').onclick = annuler;
    root.querySelector('.nk-sb').onclick = annuler;
    items.forEach(function (el, i) { el.onclick = function () { try { sl.scrollTo({ top: i * H, behavior: 'smooth' }); } catch (e) { sl.scrollTop = i * H; } }; });
    var raf = 0, tk = 0;
    sl.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var i = Math.min(opts.length - 1, Math.max(0, Math.round(sl.scrollTop / H)));
        if (i !== O.cur) {
          O.cur = i; maj();
          var t = Date.now();
          if (!O.init && t - tk > 30) { tk = t; son('tic'); }
        }
      });
    });
    document.body.appendChild(root);
    maj();
    sl.scrollTop = O.cur * H;
    requestAnimationFrame(function () { root.classList.add('on'); sl.scrollTop = O.cur * H; });
    setTimeout(function () { O.init = false; }, 450);
    son('ouvreSel');
  }

  function cible(e) { var t = e.target; return t && t.closest ? t.closest('select') : null; }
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
