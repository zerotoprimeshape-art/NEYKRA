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
    '#exo-det>summary{min-height:44px!important;font-size:14px!important}',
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
    '#nk-cr-p{position:fixed;z-index:9991;display:none;grid-template-columns:repeat(3,minmax(0,1fr));align-items:center;gap:6px;padding:8px;background:#15171a;border:1px solid #2c3036;border-radius:14px;box-shadow:0 12px 40px rgba(0,0,0,.6);width:min(82vw,300px)}',
    '#nk-cr-p button{min-height:40px;padding:4px 3px;border-radius:10px;border:1px solid #2c3036;background:#23262b;color:#fff;font:700 13px Manrope,system-ui,sans-serif;white-space:nowrap}',
    '#nk-cr-p button.cr-recommande{min-height:47px;font-size:14px;font-weight:800;background:#0770F9;border-color:#509bff}',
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

  var b = document.createElement('button'); b.id = 'nk-cr-b'; b.type = 'button'; b.setAttribute('aria-label', 'Chronomètre de repos'); b.textContent = '⏱';
  var p = document.createElement('div'); p.id = 'nk-cr-p';
  document.body.appendChild(b); document.body.appendChild(p);
  function ferme() { p.style.display = 'none'; }
  b.addEventListener('click', function (e) {
    e.stopPropagation();
    if (p.style.display === 'grid') { ferme(); return; }
    var source = document.querySelector('#vue[data-tab=logbook] #cr-choix'); if (!source) return;
    p.innerHTML = source.innerHTML;
    var r = b.getBoundingClientRect();
    p.style.display = 'grid';
    p.style.right = Math.max(8, innerWidth - r.right) + 'px';
    p.style.top = Math.max(8, r.top - p.offsetHeight - 8) + 'px';
  });
  p.addEventListener('click', function (e) {
    var x = e.target.closest ? e.target.closest('[data-cr]') : null; if (!x) return;
    var o = document.querySelector('#cr-choix [data-cr="' + x.dataset.cr + '"]'); if (o) o.click();
    ferme();
  });
  document.addEventListener('click', function (e) { if (p.style.display === 'grid' && !p.contains(e.target)) ferme(); });
  function placer() {
    var timer = document.getElementById('chrono');
    var visible = !!document.querySelector('#vue[data-tab=logbook] #cr-menu') && (!timer || timer.hidden);
    b.style.display = visible ? 'flex' : 'none';
    if (!visible) { ferme(); return; }
    var g = document.getElementById('nk-nuit'); if(!g||g.hidden)g=document.getElementById('nk-gb'); var s = document.getElementById('nk-snd'), r = g ? g.getBoundingClientRect() : null;
    if (s) { var cs = getComputedStyle(s); b.style.background = cs.backgroundColor; b.style.border = cs.border; b.style.color = cs.color; b.style.boxShadow = cs.boxShadow; }
    if (r && r.width) { b.style.left = r.left + 'px'; b.style.top = (r.top - 46) + 'px'; b.style.right = 'auto'; b.style.bottom = 'auto'; }
    else { b.style.right = '12px'; b.style.bottom = '230px'; b.style.left = 'auto'; b.style.top = 'auto'; }
  }
  var timer = document.getElementById('chrono');
  if (timer && window.MutationObserver) new MutationObserver(placer).observe(timer, { attributes: true, attributeFilter: ['hidden'] });
  setInterval(placer, 700); addEventListener('resize', placer); placer();
})();

/* cmp2 — Repas, Plan, Tracking, Progression, Messages, Accueil compacts + correctifs séries */
(function () {
  'use strict';
  var css = [
    '.sr .f input{height:46px!important;min-height:46px!important;padding-top:17px!important;padding-bottom:2px!important}',
    '.sr:not([open]){padding:0 12px!important}',
    '.sr:not([open])>summary{min-height:34px!important;display:flex;align-items:center;margin:0!important}',
    /* Repas */
    '#vue[data-tab=repas] .log-choix>span{display:none}',
    '#vue[data-tab=repas] .rp-tete h1{font-size:17px;margin:4px 0 6px}',
    '#vue[data-tab=repas] #rp-rec,#vue[data-tab=repas] #rp-cour,#vue[data-tab=repas] #rp-ph,#vue[data-tab=repas] .rp-ajout button,#vue[data-tab=repas] button.rp-ajout{min-height:34px!important;height:34px!important;font-size:12.5px!important;padding:0 8px!important;white-space:nowrap;border-radius:12px!important;line-height:1}',
    '#vue[data-tab=repas] .rp-ajout{min-height:0!important}',
    '#vue[data-tab=repas] select[data-rec]{height:34px!important;min-height:34px!important;font-size:13.5px!important;padding-top:0!important;padding-bottom:0!important}',
    '#vue[data-tab=repas] .card{padding:8px 12px!important;margin:0 0 8px!important}',
    '#vue[data-tab=repas] .rp-ligne{display:flex!important;flex-wrap:wrap;align-items:baseline;gap:0 8px;min-height:0!important;padding:5px 0!important}',
    '#vue[data-tab=repas] .rp-ligne>span:first-child{flex:1;min-width:0;font-size:13.5px}',
    '#vue[data-tab=repas] .rp-ligne>span:last-child{display:contents;font-size:12px}',
    '#vue[data-tab=repas] .rp-ligne .nt-items{order:3;flex:1 0 100%;display:flex!important;flex-wrap:nowrap;gap:10px;font-size:10.5px;margin:1px 0 0;white-space:nowrap}',
    '.rp-validation,.tk-validation,.card:has(#ph-validation){background:linear-gradient(135deg,#183e6a,#090e17 82%)!important;border-color:#416b9a!important}',
    ':is(#rp-validation,#tk-validation,#ph-validation){accent-color:#579ff3}',
    '.rp-validation label,:is(.tk-validation,.card:has(#ph-validation))>label{color:#edf5ff!important;font-weight:700!important;min-height:36px!important}',
    /* Plan */
    '.pl-t{display:flex;align-items:center;flex-wrap:nowrap;gap:8px;margin:6px 0 6px}',
    '.pl-t h1{font-size:15px;margin:0;white-space:nowrap}',
    '.pl-sub{font-size:12px;color:#8a93a3;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pl-z{display:inline-flex;gap:4px;flex:none}',
    '.pl-z button{min-height:26px;padding:0 8px;font-size:11px;border-radius:8px;border:1px solid #2c3036;background:#23262b;color:#fff}',
    '#vue[data-tab=plan] .mc-fr{padding:8px 12px!important;margin:0 0 8px!important}',
    '#vue[data-tab=plan] .mc-fr h1{font-size:15px;margin:0}',
    '#vue[data-tab=plan] .mc-fr table{display:block;width:100%}',
    '#vue[data-tab=plan] .mc-fr tbody{display:block}',
    '#vue[data-tab=plan] .mc-fr tr{display:flex;flex-wrap:wrap;align-items:baseline;gap:0 8px;padding:5px 0;border-top:1px solid rgba(255,255,255,.08)}',
    '#vue[data-tab=plan] .mc-fr td{display:block;padding:0!important;border:0!important}',
    '#vue[data-tab=plan] .mc-fr td:first-child{flex:1;min-width:0;font-size:calc(13px*var(--pz,1))}',
    '#vue[data-tab=plan] .mc-fr td:last-child{display:contents;font-size:calc(12px*var(--pz,1))}',
    '#vue[data-tab=plan] .mc-fr td:last-child .nt-items{order:3;flex:1 0 100%;display:flex!important;flex-wrap:nowrap;gap:10px;font-size:calc(10.5px*var(--pz,1));margin:1px 0 0;white-space:nowrap}',
    /* Tracking */
    '#vue[data-tab=tracking] .tk-g{padding:6px 12px 8px!important;margin:8px 0!important}',
    '#vue[data-tab=tracking] .tk-g>summary{min-height:30px!important;font-size:14px!important;margin:0!important}',
    '#vue[data-tab=tracking] .tk-l{display:flex!important;align-items:center;gap:8px;padding:2px 0!important;min-height:36px!important;flex-wrap:nowrap}',
    '#vue[data-tab=tracking] .tk-l .tk-n{flex:1;min-width:0;font-size:13px!important;margin:0!important;line-height:1.2}',
    '#vue[data-tab=tracking] .tk-l input:not([type=checkbox]),#vue[data-tab=tracking] .tk-l select{width:50%!important;max-width:none;flex:none;height:34px!important;min-height:34px!important;padding-top:0!important;padding-bottom:0!important;font-size:16px!important}',
    '#vue[data-tab=tracking] .tk-l input[type=number]{width:50%!important}',
    '#vue[data-tab=tracking] .tk-l input[type=checkbox]{width:22px!important;height:22px!important;flex:none}',
    '#vue[data-tab=tracking] .tk-l{flex-wrap:wrap!important}',
    '#vue[data-tab=tracking] .tk-l:not(.ro)>:not(.tk-n):not(input):not(select):not(label){flex:1 0 100%;order:5;font-size:11.5px;margin:0;color:#8a93a3}',
    '#vue[data-tab=tracking] .tk-l .tk-n{min-width:38%}',
    '#vue[data-tab=tracking] .tk-l input[type=text]{width:100%!important;max-width:none}',
    '#vue[data-tab=tracking] .tk-l[data-ligne=AW]{flex-wrap:wrap}',
    '#vue[data-tab=tracking] .tk-l[data-ligne=AW]>div{flex-wrap:nowrap!important;gap:3px!important;width:100%;justify-content:space-between}',
    '#vue[data-tab=tracking] .tk-l[data-ligne=AW] input{width:22px!important;height:22px!important;min-height:0!important}',
    /* Progression */
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .rm-box{padding:8px 12px!important;margin:0 0 6px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .rm-box h2{font-size:14px!important;margin:0 0 4px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .rm-grid,#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .rm-poids{gap:6px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .rm-c,#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .rm-macro{padding:5px 8px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .card{padding:10px 12px!important;margin:0 0 8px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .card h2{font-size:15px!important;margin:0 0 6px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .ph-up:not(.ok){border:1.5px dashed var(--nk-prog,#819ec2)!important}',
    '#vue .log-zone{display:flex!important;justify-content:center;align-items:center;gap:6px;padding:0 4px}#vue .log-zone button.s{width:auto!important;flex:0 1 auto;padding:3px 0!important}#vue .log-zone label{border-left:0!important;flex:none;min-width:28px;align-self:stretch}',
    '#vue .log-zone input[type=checkbox]{-webkit-appearance:none;appearance:none;width:22px;height:22px;border-radius:7px;background:#34465b;border:1.5px solid #8ea8c6;display:grid;place-items:center;transition:background .15s,border-color .15s}',
    '#vue .log-zone input[type=checkbox]:checked{background:var(--nk-train,#819ec2);border-color:var(--nk-train-text,#d4e4f6)}',
    '#vue .log-zone input[type=checkbox]:checked::after{content:"";width:6px;height:11px;margin-top:-2px;border:solid #fff;border-width:0 2.5px 2.5px 0;transform:rotate(45deg)}',
    '#ph-s0 input,#ph-s0 select{height:34px!important;min-height:34px!important;font-size:13.5px!important}',
    '#vue:is([data-tab=roadmap],[data-tab=photos],[data-tab=bilan]) .bilan-question{padding:8px 12px!important;margin:0 0 6px!important}',
    '.bl-t{display:flex;align-items:center;gap:10px;margin:4px 0 6px;flex-wrap:nowrap}',
    '.bl-t h1{font-size:17px!important;margin:0!important;white-space:nowrap}',
    '.bl-t .bilan-etat{margin:0!important;padding:3px 10px!important;font-size:11.5px!important;white-space:nowrap}',
    /* Messages */
    '#vue[data-tab=messages] .msg-rappels .card{padding:0 12px!important;margin:0 0 6px!important}',
    '#vue[data-tab=messages] .msg-rappels summary{min-height:36px!important;font-size:13px!important;line-height:1.25;padding:6px 0!important}',
    '#vue[data-tab=messages] button.s{min-height:36px!important;font-size:13px!important}',
    '#kn-bib-btn{white-space:nowrap;padding:0 8px!important;font-size:13px!important}',
    /* Accueil */
    '.aj-entete h1{white-space:nowrap;font-size:clamp(14px,4.8vw,20px)!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'nk-cmp2'; st.textContent = css; document.head.appendChild(st);
  var plan = false;
  function fix() {
    plan = false;
    var v = document.getElementById('vue'); if (!v) return;
    v.querySelectorAll('details.tk-g').forEach(function (d) {
      var s = d.querySelector('summary');
      if (s && /macro-?nutriments/i.test(s.textContent) && d.style.display !== 'none') d.style.display = 'none';
    });
    v.querySelectorAll('.tk-l').forEach(function (l) { if (l.querySelector('#tk-CF') && l.style.display !== 'none') l.style.display = 'none'; });
    var w = document.createTreeWalker(v, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) { if (n.nodeValue.indexOf('📏') >= 0) n.nodeValue = n.nodeValue.replace(/📏\s?/g, ''); }
    var p = document.getElementById('bilan-etat');
    if (p) {
      var h = v.querySelector('h1'), t = p.textContent, mm = t.match(/semaine\s+(\d+)/i);
      if (h && mm && !/^Bilan hebdomadaire S/.test(h.textContent)) h.textContent = 'Bilan hebdomadaire S' + mm[1];
      if (mm) p.textContent = t.replace(/\s*·\s*semaine\s+\d+/i, '');
      if (h && p.parentNode && !p.parentNode.classList.contains('bl-t') && h.parentNode === p.parentNode) {
        var d = document.createElement('div'); d.className = 'bl-t';
        p.parentNode.insertBefore(d, h); d.appendChild(h); d.appendChild(p);
      }
    }
  }
  function plan_() { if (!plan) { plan = true; setTimeout(fix, 40); } }
  function lance() {
    var v = document.getElementById('vue');
    if (!v) { setTimeout(lance, 400); return; }
    new MutationObserver(plan_).observe(v, { childList: true, subtree: true, characterData: true });
    fix();
  }
  lance();
})();

