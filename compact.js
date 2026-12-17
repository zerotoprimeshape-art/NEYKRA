/* NEYKRA — Logbook compact : bandeaux fins, bulle chrono, pastilles muscles, vue d'ensemble de la séance. */
(function () {
  'use strict';
  var css = [
    '#vue[data-tab=logbook] .log-choix>span{display:none}',
    '#vue[data-tab=logbook] .log-choix{margin:0 0 6px}',
    '#vue[data-tab=logbook] .row{display:flex;align-items:center;gap:8px;margin:0 0 6px}',
    '#vue[data-tab=logbook] .log-choix select{height:36px!important;min-height:36px!important;padding-top:0!important;padding-bottom:0!important;font-size:14.5px!important}',
    '.vue-b{flex:none;width:36px;height:36px;border-radius:12px;border:1px solid #2c3036;background:#23262b;color:#fff;font-size:16px;padding:0;line-height:1}',
    '#cr-menu{display:none!important}',
    '#vue[data-tab=logbook] .prog{margin:2px 0 6px}',
    '#vue[data-tab=logbook] h1{font-size:17px;margin:4px 0 6px}',
    '#vid,#exo-det{background:#212429!important;border:1px solid #2c3036!important;border-radius:12px!important;margin:0 0 6px!important;padding:0 12px!important}',
    '#exo-det[open]{padding:0 12px 10px!important}',
    '#vid>summary,#exo-det>summary{min-height:28px!important;display:flex;align-items:center;justify-content:space-between;font-size:12.5px!important;margin:0!important}',
    '#exo-det>summary b{font-size:12.5px!important}',
    '#vue[data-tab=logbook] .exo-ligne{display:flex!important;gap:10px;align-items:flex-start;margin:0 0 8px!important}',
    '#vue[data-tab=logbook] .exo-im{flex:none}',
    '.exo-mus{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-content:flex-start}',
    '.mus{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 4px;border-radius:999px;border:1px solid color-mix(in srgb,var(--mc,#0770F9) 70%,transparent);background:color-mix(in srgb,var(--mc,#0770F9) 18%,#1a1d21);font-size:11.5px;font-weight:700;color:#eaf2ff;margin:0 6px 6px 0}',
    '.mus i{font-style:normal;display:inline-flex;width:18px;height:18px;border-radius:50%;background:var(--mc,#0770F9);color:#0b0c0d;align-items:center;justify-content:center;font-size:11px;font-weight:800}',
    '.mus.var{padding:3px 10px;background:#23262b;border-color:#343a42;color:#b8c2cc}',
    '.mus-leg{width:100%;font-size:10px;color:#7d8791;margin-top:2px}',
    '.sr{padding:6px 12px 10px!important;margin:0 0 6px!important}',
    '.sr>summary{min-height:22px!important;margin-bottom:4px!important;font-size:13px!important}',
    '.sr .f input{height:36px!important;min-height:36px!important;padding-top:0!important;padding-bottom:0!important}',
    '.sr>button{min-height:34px!important;height:34px;font-size:13px!important;padding:0 10px!important;border-radius:12px!important}',
    '.sr>button.s{margin-top:6px!important}',
    '.sr .info{font-size:12px}',
    '.rir{color:#eaf2ff;font-weight:800}',
    '#nk-cr-b{position:fixed;width:38px;height:38px;border-radius:50%;z-index:9990;display:none;align-items:center;justify-content:center;font-size:18px;padding:0;cursor:pointer}',
    '#nk-cr-p{position:fixed;z-index:9991;display:none;grid-template-columns:repeat(3,1fr);gap:6px;padding:8px;background:#15171a;border:1px solid #2c3036;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.6);width:min(78vw,260px)}',
    '#nk-cr-p button{min-height:38px;border-radius:10px;border:1px solid #2c3036;background:#23262b;color:#fff;font:700 13px Manrope,system-ui,sans-serif}',
    '#nk-vs{position:fixed;inset:0;z-index:99990;font-family:Manrope,system-ui,sans-serif}',
    '#nk-vs .vs-b{position:absolute;inset:0;background:rgba(0,0,0,.62)}',
    '#nk-vs .vs-x{position:absolute;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 8px);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);background:#0b0c0d;border:1px solid #23262b;border-radius:18px;display:flex;flex-direction:column;overflow:hidden}',
    '#nk-vs .vs-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 12px;border-bottom:1px solid #1b1e22}',
    '#nk-vs .vs-h b{font-size:14px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '#nk-vs .vs-f{background:#0770F9;color:#fff;border:0;border-radius:10px;min-height:32px;padding:0 14px;font-weight:800;font-size:13px;font-family:inherit}',
    '#nk-vs .vs-l{flex:1;overflow-y:auto;padding:8px;display:flex;flex-direction:column;gap:6px;-webkit-overflow-scrolling:touch}',
    '#nk-vs .vs-e{display:flex;align-items:center;gap:10px;text-align:left;background:#15171a;border:1px solid #23262b;border-radius:12px;padding:6px;color:#fff;font-family:inherit}',
    '#nk-vs .vs-e.cur{border-color:#0770F9}',
    '#nk-vs .vs-im{flex:none;width:84px;height:62px;border-radius:8px;background:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center}',
    '#nk-vs .vs-im img{width:100%;height:100%;object-fit:contain}',
    '#nk-vs .vs-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}',
    '#nk-vs .vs-t b{font-size:12px;font-weight:700;line-height:1.2}',
    '#nk-vs .vs-t em{font-style:normal;font-size:13px;font-weight:800;color:#7fb4ff}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var CR = [[30, '30 s'], [60, '1 min'], [90, '1 min 30'], [150, '2 min 30'], [180, '3 min'], [300, '5 min']];
  var b = document.createElement('button'); b.id = 'nk-cr-b'; b.type = 'button'; b.setAttribute('aria-label', 'Chronomètre de repos'); b.textContent = '⏱';
  var p = document.createElement('div'); p.id = 'nk-cr-p';
  p.innerHTML = CR.map(function (c) { return '<button type="button" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('');
  document.body.appendChild(b); document.body.appendChild(p);
  function ferme() { p.style.display = 'none'; }
  b.addEventListener('click', function (e) {
    e.stopPropagation();
    if (p.style.display === 'grid') { ferme(); return; }
    var r = b.getBoundingClientRect();
    p.style.display = 'grid';
    p.style.right = Math.max(8, innerWidth - r.right) + 'px';
    p.style.top = Math.max(8, r.top - p.offsetHeight - 8) + 'px';
  });
  p.addEventListener('click', function (e) {
    var x = e.target.closest ? e.target.closest('[data-v]') : null; if (!x) return;
    var o = document.querySelector('[data-cr="' + x.dataset.v + '"]'); if (o) o.click();
    ferme();
  });
  document.addEventListener('click', function (e) { if (p.style.display === 'grid' && !p.contains(e.target)) ferme(); });
  function placer() {
    var visible = !!document.querySelector('#vue[data-tab=logbook] #cr-menu');
    b.style.display = visible ? 'flex' : 'none';
    if (!visible) { ferme(); return; }
    var g = document.getElementById('nk-gb'), s = document.getElementById('nk-snd'), r = g ? g.getBoundingClientRect() : null;
    if (s) { var cs = getComputedStyle(s); b.style.background = cs.backgroundColor; b.style.border = cs.border; b.style.color = cs.color; b.style.boxShadow = cs.boxShadow; }
    if (r && r.width) { b.style.left = r.left + 'px'; b.style.top = (r.top - 46) + 'px'; b.style.right = 'auto'; b.style.bottom = 'auto'; }
    else { b.style.right = '12px'; b.style.bottom = '184px'; b.style.left = 'auto'; b.style.top = 'auto'; }
  }
  setInterval(placer, 700); addEventListener('resize', placer); placer();
})();
