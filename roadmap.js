/* Onglet « Roadmap » : feuille ROADMAP en lecture seule (action API « roadmap »). */
(function () {
  'use strict';
  var CLE = 'nk_roadmap_v3', R = { data: null, scope: null, lecture:0 };
  var st = document.createElement('style');
  st.textContent =
    '.rm-box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:10px 0}.rm-box h2{margin:0 0 8px;font-size:15px}' +
    '.rm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0}' +
    '.rm-c,.rm-macro{background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:10px}.rm-c b,.rm-macro b{display:block;font-size:12px;color:var(--mut);font-weight:700}.rm-c span{display:block;margin-top:3px;font-size:16px;font-weight:800;overflow-wrap:anywhere}' +
    '.rm-macro{display:grid;align-content:center;min-height:84px;padding:8px;text-align:center;min-width:0;border-color:color-mix(in srgb,var(--rm-macro-accent) 75%,var(--line));background:color-mix(in srgb,var(--rm-macro-accent) 12%,var(--card2))}' +
    '.rm-macro b,.rm-macro .rm-paire span{color:var(--rm-macro-accent)}.rm-macro[data-rm=kcal]{--rm-macro-accent:#ffe9a9}.rm-macro[data-rm=p]{--rm-macro-accent:#fac9c9}.rm-macro[data-rm=g]{--rm-macro-accent:#b6e2d3}.rm-macro[data-rm=l]{--rm-macro-accent:#d8c9f1}' +
    '.rm-paire{display:block;margin-top:4px;font-size:20px;font-variant-numeric:tabular-nums;font-weight:800;color:#fff}.rm-macro .rm-paire{font-size:clamp(15px,4.6vw,23px)}' +
    '.rm-macro-etat{display:block;margin-top:4px;font-size:11px;font-weight:650;color:var(--mut)}.rm-macro-etat.rm-ok{color:#8adca8}.rm-macro-etat.rm-proche{color:#ffd49f}' +
    '.rm-poids{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.rm-poids .rm-c{padding:9px 5px;text-align:center}.rm-poids-groupe+.rm-poids-groupe{border-top:1px solid var(--line);margin-top:12px;padding-top:12px}.rm-poids-groupe h3{margin:0 0 7px;font-size:13px;color:var(--mut)}.rm-poids-groupe .rm-grid{margin-bottom:0}' +
    '.rm-pas{border-top:1px solid var(--line);margin-top:12px;padding-top:8px}.rm-pas summary,.rm-strat summary{cursor:pointer;min-height:44px;align-content:center}.rm-pas .rm-paire{font-size:16px}' +
    '.rm-t{font-size:13px;line-height:1.5;white-space:pre-line}.rm-ph{display:inline-block;font:800 13px var(--font);padding:5px 12px;border-radius:10px;letter-spacing:.3px;background:var(--card2)}';
  st.textContent += '.rm-box>h2{color:var(--txt)}.rm-box .rm-c span{color:var(--txt)}' +
    '.rm-nut-entete{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;margin-bottom:4px}.rm-nut-entete>h2{color:var(--txt)}.rm-nut-entete>.lib{font-size:13px}' +
    '[data-rm=strategie]{--rm-accent:#a78bfa}[data-rm=activite]{--rm-accent:#e6b955}[data-rm=pas]{--rm-accent:#6fcbbc}[data-rm=poids]{--rm-accent:#84adf0}[data-rm=mensurations]{--rm-accent:#ec4899}' +
    '.rm-box[data-rm=strategie],.rm-box[data-rm=activite],.rm-box[data-rm=pas],.rm-box[data-rm=poids],.rm-box[data-rm=mensurations]{border-left:3px solid var(--rm-accent);background:color-mix(in srgb,var(--rm-accent) 6%,var(--card))}' +
    '.rm-box[data-rm=mensurations]{border-color:color-mix(in srgb,#ec4899 55%,var(--line));border-left-color:#ec4899;background:linear-gradient(120deg,rgba(236,72,153,.11),transparent 90%),var(--card)}.rm-box[data-rm=mensurations]>h2{color:#f9a8d4}';
  st.textContent += '.rm-act-custom{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rm-act-dialog [hidden]{display:none!important}.rm-act-open{display:block;width:100%;margin-top:12px;padding:12px;min-height:44px;background:linear-gradient(110deg,#3b3261,var(--card2));color:#fff;border:1px solid #ad96ff;border-radius:12px;font:inherit;font-weight:700;cursor:pointer}.rm-act-dialog{box-sizing:border-box;width:min(92vw,460px);max-height:76vh;max-height:76dvh;padding:16px;background:var(--card);color:var(--txt);border:1px solid #ad96ff;border-radius:18px;overflow:auto;margin:auto}.rm-act-dialog::backdrop{background:rgba(0,0,0,.7)}.rm-act-dialog header{display:flex;align-items:center;justify-content:space-between;gap:8px}.rm-act-dialog h2{font-size:19px;margin:0;color:#fff}.rm-act-close{width:44px;height:44px;border:1px solid var(--line);border-radius:11px;background:var(--card2);color:#fff;font-size:25px;flex-shrink:0}.rm-act-ref{font-size:13px;color:var(--mut);margin:4px 0}.rm-act-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:12px 0}.rm-act-tabs button{min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card2);color:#fff;padding:6px;font:inherit;font-size:13px}.rm-act-tabs button[aria-pressed=true]{background:#403269;border-color:#ad96ff}.rm-act-dialog label{display:block;font-size:13px;font-weight:650;margin:10px 0;color:#fff}.rm-act-dialog label[hidden]{display:none}.rm-act-dialog input,.rm-act-dialog select{display:block;width:100%;box-sizing:border-box;margin-top:5px;min-height:44px;padding:10px;background:var(--card2);color:var(--txt);border:1px solid var(--line);border-radius:10px;font-size:16px}.rm-act-result{padding:13px;background:linear-gradient(115deg,#263a58,var(--card2));border:1px solid #8eadd6;border-radius:12px;text-align:center;color:#fff;font-size:14px}.rm-act-result strong{display:block;font-size:23px;margin:4px 0}.rm-act-result small{display:block;font-size:12px;color:#d5e0ef}.rm-act-note{font-size:11px;color:var(--mut);line-height:1.45;margin:10px 0 0}';
  st.textContent += '.rm-act-picker{margin:10px 0}.rm-act-picker label{margin-bottom:5px}.rm-act-picker button{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;color:#fff;background:var(--card2);border:1px solid var(--line);border-radius:10px;padding:10px;min-height:44px;font:inherit;font-size:14px;cursor:pointer}.rm-act-picker [data-act]{font-size:16px}.rm-act-picker [data-act-search]{margin:8px 0}.rm-act-picker [data-act-list]{max-height:min(34dvh,260px);overflow:auto;overscroll-behavior:contain;display:grid;gap:5px}.rm-act-picker h3{margin:7px 0 2px;color:#d0c0ff;font-size:13px}.rm-act-picker .rm-act-group:nth-child(-n+3){border-color:#ad96ff;background:#403269}.rm-act-picker .rm-act-option[aria-pressed=true]{border-color:#ad96ff;background:#403269}.rm-act-picker [hidden]{display:none}.rm-act-picker .rm-act-back{color:#d0c0ff}';
  st.textContent+='.rm-labo{text-align:center;font-size:48px;padding:12px}.rm-box[open]>.rm-labo{animation:rm-labo 1.15s ease-out both}@keyframes rm-labo{0%{opacity:.35;transform:translateY(12px) rotate(-12deg)}65%{transform:translateY(-3px) rotate(7deg)}100%{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.rm-box[open]>.rm-labo{animation:none}}';
  st.textContent+='.rc-month{display:flex;align-items:center;justify-content:space-between;margin:8px 0;gap:8px}.rc-month button{width:44px;height:44px;font-size:23px}.rc-month strong{text-transform:capitalize}.rc-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;max-width:560px;margin:0 auto}.rc-weekday{text-align:center;font-size:12px;color:var(--mut);padding:4px}.rc-grid button{min-width:0;min-height:44px;display:grid;align-content:center;justify-items:center;gap:2px;background:var(--card2);border:1px solid var(--line);border-radius:8px;color:var(--txt);padding:4px 0;font:700 14px var(--font);cursor:pointer}.rc-grid button small{font-size:11px;line-height:1}.rc-grid button[data-rc-etat=complet]{background:#153b32;color:#9be9c2;border-color:#457965}.rc-grid button[data-rc-etat=partiel]{background:#443924;color:#f5d992;border-color:#7d653e}.rc-grid button[data-rc-etat=repos]{background:#263b57;color:#a8cdfb;border-color:#526f9b}.rc-grid button[data-rc-etat=inconnu],.rc-grid button[data-rc-etat=futur]{color:var(--mut)}.rc-grid button[aria-current=date]{border-color:#73b7f5}.rc-grid button[aria-pressed=true]{outline:2px solid #86baf0;outline-offset:1px}.rc-grid button:focus-visible{outline:2px solid white;outline-offset:1px}.rc-legend{display:flex;flex-wrap:wrap;gap:4px 12px;color:var(--mut);font-size:11px;margin:12px 0}.rc-total{font-weight:700;font-size:13px;margin:8px 0}.rc-detail{background:var(--card2);border-radius:10px;padding:12px;margin:8px 0}.rc-detail h3{margin:0 0 8px;font-size:14px}.rc-detail dl{margin:0 0 8px}.rc-detail dl div{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:6px 0;font-size:13px}.rc-detail dd{text-align:right;margin:0}.rc-detail button{min-height:44px;width:100%}.rc-info{margin:8px 0 0;font-size:12px}';
  // Premium V3 lot 02 : accents propres à Roadmap, sans modifier les données ni les autres onglets.
  st.textContent += "#vue[data-tab=roadmap] .rm-aventure{--rm-s8:#90aed6;--rm-s16:#a78bfa;--rm-s24:#f29ac5;border-color:#485368;border-left:3px solid #90aed6;background:linear-gradient(115deg,rgba(144,174,214,.10),rgba(167,139,250,.05) 62%,rgba(236,72,153,.07)),var(--card);container-type:inline-size}#vue[data-tab=roadmap] .rm-aventure-entete{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:3px 8px;line-height:1.35}#vue[data-tab=roadmap] .rm-aventure-entete h2{margin:0!important;min-width:0;font-size:.875rem!important;font-weight:750;color:var(--txt)}#vue[data-tab=roadmap] .rm-aventure-compte{font-size:.75rem;color:var(--mut);font-weight:600;white-space:normal}#vue[data-tab=roadmap] .rm-aventure-compte strong{font-size:.9rem;color:var(--acc2);font-weight:800;white-space:nowrap}#vue[data-tab=roadmap] .rm-parcours{margin:12px 0 2px;padding:0 15px}#vue[data-tab=roadmap] .rm-parcours-rail{height:8px;position:relative;border-radius:20px;background:#3a404b}#vue[data-tab=roadmap] .rm-parcours-fill{position:absolute;inset:0 auto 0 0;width:var(--rm-pct);border-radius:20px;background:linear-gradient(90deg,#90aed6,#a78bfa,#f29ac5)}#vue[data-tab=roadmap] .rm-parcours-jalons{position:relative;height:32px;margin-top:3px}#vue[data-tab=roadmap] .rm-jalon{position:absolute;left:var(--rm-pos);transform:translateX(-50%);top:0;display:grid;justify-items:center;gap:2px;white-space:nowrap;font-size:.75rem;color:var(--rm-jalon);line-height:1.3}#vue[data-tab=roadmap] .rm-jalon[data-jalon=\"8\"]{--rm-jalon:var(--rm-s8)}#vue[data-tab=roadmap] .rm-jalon[data-jalon=\"16\"]{--rm-jalon:var(--rm-s16)}#vue[data-tab=roadmap] .rm-jalon[data-jalon=\"24\"]{--rm-jalon:var(--rm-s24)}#vue[data-tab=roadmap] .rm-jalon-point{position:absolute;top:-15px;width:16px;height:16px;display:grid;place-items:center;border:2px solid var(--rm-jalon);border-radius:50%;background:#202225;color:#141516;font-size:10px;font-weight:900;line-height:1}#vue[data-tab=roadmap] .rm-jalon[data-atteint=true] .rm-jalon-point{background:var(--rm-jalon)}#vue[data-tab=roadmap] .rm-jalon-label{padding-top:8px;font-weight:700}#vue[data-tab=roadmap] .rm-jalon-texte{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}@container(max-width:18rem){#vue[data-tab=roadmap] .rm-parcours-jalons[data-dense=true]{height:3.5rem}#vue[data-tab=roadmap] .rm-parcours-jalons[data-dense=true] .rm-jalon[data-jalon=\"16\"] .rm-jalon-label{padding-top:2rem}}#vue[data-tab=roadmap] .rm-box[data-rm-bio]{border-left:3px solid #a78bfa;border-color:#65588c;border-left-color:#a78bfa;background:linear-gradient(120deg,rgba(167,139,250,.10),transparent 85%),var(--card)}#vue[data-tab=roadmap] .rm-box[data-rm-bio]>summary{color:#d8c9f1}#vue[data-tab=roadmap] #rm-regularite{border-color:#49658a;border-left:3px solid #84adf0;background:linear-gradient(120deg,rgba(132,173,240,.10),transparent 85%),var(--card)}#vue[data-tab=roadmap] #rm-regularite .rc28-toggle strong,#vue[data-tab=roadmap] #rm-regularite>h2{color:#a7cdff}#vue[data-tab=roadmap] #rm-regularite .rc28-toggle::after{color:#a7cdff}#vue[data-tab=roadmap] .rm-box[data-rm-bio]>summary:focus-visible,#vue[data-tab=roadmap] #rm-regularite .rc28-toggle:focus-visible{outline:2px solid var(--acc2);outline-offset:2px;border-radius:4px}";
  st.textContent += `
    .rm-act-photo{display:inline-block;width:44px;height:44px;flex:none;border-radius:10px;background:#30374a url("images/activites.webp?v=1") no-repeat;background-size:800% 800%;box-shadow:inset 0 0 0 1px #ffffff20}
    .rm-act-picker .rm-act-group,.rm-act-picker .rm-act-option{justify-content:flex-start;padding:6px 10px 6px 6px;gap:12px;line-height:1.28}
    .rm-act-picker .rm-act-group::after{content:"›";margin-left:auto;font-size:21px;color:#c7bbeb}
    .rm-act-picker .rm-act-option[aria-pressed=true]::after{content:"✓";margin-left:auto}
    #rm-act-choice{display:flex;align-items:center;gap:10px;overflow-wrap:anywhere}
    .rm-act-picker [data-act-search]{height:46px;font:inherit;font-size:16px;padding-left:36px;background:var(--card2)}
    .rm-act-picker [data-act-search]::placeholder{color:#babec8;opacity:1}
    .rm-act-picker [data-act-search]:focus{outline:2px solid #ad96ff;outline-offset:1px}
    .rm-act-find{position:relative}
    .rm-act-find svg{position:absolute;left:11px;top:14px;color:#bdaafa;pointer-events:none}
    .rm-act-picker [data-act-list]{grid-template-columns:minmax(0,1fr);max-height:min(37dvh,310px)}
    .rm-act-picker [data-act-list] p{font-size:14px;color:var(--mut);margin:8px 0}
  `;
  st.textContent+=`
  .rm-act-dialog{max-height:90dvh;overscroll-behavior:contain}
  .rm-act-dialog .ac-btn,.ac-row button{display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;margin:0;padding:8px 10px;font:inherit;font-weight:650;font-size:13px;border:1px solid var(--line);border-radius:11px;color:var(--txt);background:var(--card2);cursor:pointer}
  .rm-act-dialog button:disabled{opacity:.52;cursor:default}
  .rm-act-dialog .ac-main,.ac-btn[aria-pressed=true],.ac-row .rm-act-option[aria-pressed=true]{background:#423766;border-color:#a998ea;color:#fff}
  .ac-actions,.ac-top,.ac-suggest,.ac-cart,.ac-scroll{display:grid;grid-template-columns:minmax(0,1fr);gap:7px}
  .ac-guide{font-size:12px;color:var(--mut);text-align:center;line-height:1.4}
  .rm-act-dialog .ac-actions:has(>button:only-child),.rm-act-dialog .ac-actions:has(>button[hidden]){grid-template-columns:1fr}
  .ac-actions{grid-template-columns:repeat(auto-fit,minmax(115px,1fr));margin:9px 0}
  .ac-cart:not(:empty),.ac-top{margin:10px 0}
  .ac-draft[hidden]{display:none}
  .ac-draft{display:grid;gap:6px;padding:12px;border:1px solid #736596;border-radius:14px;margin:10px 0;font-size:14px;overflow-wrap:anywhere}
  .ac-draft textarea{width:100%;box-sizing:border-box}
  .ac-time{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
  .ac-time button.ac-btn{min-width:0;min-height:44px;font-size:13px;padding:4px}
  .ac-time button[aria-pressed=true]{background:#98e9d8;color:#142536}
  .ac-top .ac-suggest:empty{display:none}
  .ac-card{display:flex;align-items:center;gap:12px;padding:12px;border:1px solid #736596;border-radius:16px;background:linear-gradient(125deg,#332d4b,#222734);font-size:14px;color:#fff}
  .ac-card small,.ac-card span{display:block;color:#e3ddfe;font-size:13px;margin-top:4px;line-height:1.35}
  .ac-card span{color:#abdcd9;font-size:12px}
  .ac-ring{position:relative;width:72px;flex:none;display:grid;place-items:center}
  .ac-ring strong{position:absolute;font-size:14px}
  .ac-ring svg{width:100%;transform:rotate(-90deg)}
  .ac-ring circle{fill:none;stroke:#51486c;stroke-width:7}
  .ac-ring .ac-fill{stroke:#8ce4d9;stroke-linecap:round;stroke-dasharray:100;stroke-dashoffset:100;transition:stroke-dashoffset .6s ease}
  @media(prefers-reduced-motion:reduce){.ac-ring .ac-fill{transition:none}}
  .ac-alt span:nth-child(2){flex:1;text-align:left;overflow-wrap:anywhere}
  .ac-alt b{color:#98e9d8;white-space:nowrap}
  .ac-filtres{display:flex;overflow-x:auto;gap:6px;margin:8px 0;max-width:100%;scrollbar-width:thin}
  .ac-filtres .ac-btn{width:auto;flex:none;font-size:12px;min-height:39px}
  .ac-row{display:flex;gap:4px;align-items:center;min-width:0}
  .ac-row .ac-zoom,.ac-row .ac-star{width:44px;height:44px;flex:none;padding:0;background:transparent;border:none;font-size:24px;color:#ffdd85}
  .ac-row .rm-act-option,.ac-row .rm-act-group{flex:1;min-width:0;justify-content:flex-start;text-align:left;overflow-wrap:anywhere}
  .rm-act-dialog.ac-sub{width:min(94vw,440px);max-height:89dvh;overflow:auto}
  dialog.nk-grand.rm-act-dialog .ac-guide-video{display:flex;width:100%;min-height:42px;gap:8px;align-items:center;text-align:left;background:linear-gradient(110deg,#5b3e92,#382664);color:white;border:1px solid #aa89ec;border-radius:13px;font-size:clamp(13px,3.55vw,16px);font-weight:700;line-height:1.24;padding:8px 10px;margin:9px 0}
  .ac-guide-video small{margin-left:auto;white-space:nowrap;color:#eadfff;font-size:12px}
  dialog.rm-act-dialog.ac-video{width:min(96vw,520px);padding:10px;background:#100e21;border:1px solid #8869bb;max-height:96dvh}
  dialog.ac-video header{position:static;margin:0 0 6px}
  dialog.ac-video video{display:block;width:100%;height:auto;max-height:calc(94vh - 100px);max-height:calc(94dvh - 100px);aspect-ratio:9/16;object-fit:contain;background:#060a18;border-radius:11px}
  .ac-trio{margin:12px 0;border-radius:16px;background:#a681ff0e;padding:0 9px;border:1px solid #bc9aff44}
  .ac-trio summary{padding:12px 3px;color:#e3d5ff;font-size:15px;font-weight:700;cursor:pointer}
  .ac-trio .ac-list3{display:grid;grid-template-columns:minmax(0,1fr);gap:7px;padding-bottom:10px}
  dialog.rm-act-dialog .ac-trio button.ac-choice{display:flex;align-items:center;width:100%;gap:8px;min-height:54px;padding:7px;background:linear-gradient(115deg,#342954,#201e3c);color:white;border:1px solid #9b84d450;border-radius:13px;font-size:13px;line-height:1.28}
  .ac-trio .ac-choice .rm-act-photo{width:38px;height:38px;flex:0 0 38px}
  .ac-trio .ac-choice b{font-size:15px}
  .ac-video p{font-size:14px;color:#f5eaff;margin:6px}
  .rm-act-dialog [hidden]{display:none!important}
  .rm-act-dialog .rm-act-result.duo{display:grid;grid-template-columns:1fr;gap:8px;background:none!important;border:none;padding:0}
  .duo .ac-energy,.duo .ac-duration{padding:12px;border-radius:16px;background:linear-gradient(110deg,#3b2338,#241b36);border:1px solid #995971;color:#ffddbe;text-align:center}
  .duo .ac-duration{background:linear-gradient(120deg,#382269,#1a2348);border-color:#9775ea;color:#e3dafd;padding:16px}
  .duo .ac-duration strong{font-size:32px;color:#fff;display:block}
  .duo .ac-energy strong{display:block;color:#ffcc91;font-size:23px}
  .ac-sofar{font-size:14px;color:#ccdef6;display:grid;gap:5px;margin:10px 0}
  .ac-sofar .ac-btn{padding:8px;min-height:42px;width:100%}
  .rm-act-dialog .ac-cart:empty{display:none}
  .ac-sub>.rm-act-photo{display:block;width:min(180px,64vw);height:min(180px,64vw);margin:14px auto}
  .ac-scroll{max-height:48dvh;overflow:auto;overscroll-behavior:contain;margin:10px 0}
  .ac-avis strong{display:flex;gap:10px;align-items:center;font-size:15px}
  .ac-avis .ac-actions{display:flex;flex-wrap:wrap;gap:4px}
  .ac-avis .ac-btn{flex:auto;font-size:12px;padding:5px}
  .ac-sub>.ac-btn{width:100%}
  `;
  document.head.appendChild(st);
  // Pas de cache non cloisonné entre les comptes.

  function vide(x) { return x == null || x === '' || /^[-–—\s]*$/.test(String(x)); }
  var decimal = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
  var entier = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  var macros = [
    ['Calories','kcal','kcal','🔥'], ['Protéines','p','prot','🥩'], ['Glucides','g','gluc','🍚'], ['Lipides','l','lip','🥑']
  ];
  function nombre(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    var m = /^\s*([+−-]?\d[\d\s]*(?:[.,]\d+)?)/.exec(String(v ?? ''));
    return m ? Number(m[1].replace(/\s/g,'').replace(',','.').replace('−','-')) : null;
  }
  function poidsValide(v) {
    var p = nombre(v);
    return p > 0 ? p : null;
  }
  function format(v, unite, signe) {
    if (v == null) return '—';
    var arrondi = Math.round(v * 100) / 100 || 0;
    return (signe && arrondi > 0 ? '+' : '') + decimal.format(arrondi) + ' ' + unite;
  }
  function cellule(esc, titre, valeur, conforme, variante) {
    return '<div class="rm-c"' + (conforme ? ' data-rm-sens="conforme"' : '') + (variante?' data-rm-metric="'+variante+'"':'') + '><b>' + esc(titre) + '</b><span>' + esc(vide(valeur) ? '—' : valeur) + '</span></div>';
  }
  function emoji(symbole) { return '<span class="rm-emoji" aria-hidden="true">' + symbole + '</span>'; }
  function cartes(esc, titre, champs) {
    var mensuration = /mensuration|tour de taille|nombril/i.test(titre);
    var attribut = mensuration ? ' data-rm="mensurations"' : '';
    // Keep unfamiliar/duplicate fields intact; organise only the existing measurement triplet.
    var roles = [/^initial(?:e)?$/i, /^actuel(?:le)?$/i, /^résultat$/i];
    var indexes = mensuration ? roles.map(function (re) { return champs.findIndex(c => re.test(String(c[0]).trim())); }) : [];
    var triplet = mensuration && indexes.some(i => i >= 0);
    var contenu = triplet ? '<div class="rm-poids rm-mensuration-ligne">' +
      ['Initial','Actuel','Résultat'].map(function (l,i) {
        return cellule(esc,l,champs[indexes[i]]?.[1],false,['waist-initial','waist-current','waist-result'][i]);
      }).join('') + '</div>' : '';
    var autres = triplet ? champs.filter((c,i) => !indexes.includes(i)) : champs;
    if(autres.length) contenu += '<div class="rm-grid">' + autres.map(c => cellule(esc,c[0],c[1])).join('') + '</div>';
    return '<section class="rm-box"' + attribut + '><h2 class="rm-metric-heading">' + esc(titre) +
      (mensuration ? '<span class="rm-emoji rm-tape" aria-hidden="true">&nbsp;<svg viewBox="0 0 48 30" fill="none" focusable="false"><path d="M16 23h26V13H19" fill="#f9d1e6" stroke="#e7a5cb" stroke-width="1.8" stroke-linejoin="round"/><circle cx="15" cy="15" r="11.5" fill="#d878ad" stroke="#ffe0ef" stroke-width="2"/><circle cx="15" cy="15" r="4.3" fill="#482c40" stroke="#ffe0ef" stroke-width="1.5"/><path d="M28 14v6m4-6v4m4-4v6m4-6v4" stroke="#69435a" stroke-width="1.7" stroke-linecap="round"/></svg></span>' : '') + '</h2>' + contenu + '</section>';
  }
  function paire(total, cible, flamme, pas) {
    return '<strong class="rm-paire"><span>' + (total == null ? '—' : entier.format(total)) + '</span>' +
      ' / ' + (cible == null ? '—' : entier.format(cible)) + (flamme && cible != null ? ' <span aria-hidden="true">🔥</span>' : '') +
      (pas && cible != null ? ' ' + emoji('👣') : '') + '</strong>';
  }
  function etatMacro(total, cible) {
    if (total == null || !(cible > 0)) return '';
    var ecart = (total - cible) / cible;
    var proche = Math.abs(ecart);
    var classe = proche <= .15 ? ' rm-ok' : proche <= .25 ? ' rm-proche' : '';
    var texte = proche <= .15 ? 'Dans la cible' : proche <= .25 ? 'Proche de la cible' : ecart < 0 ? 'Sous la cible' : 'Au-dessus de la cible';
    return '<small class="rm-macro-etat' + classe + '">' + texte + '</small>';
  }
  function nutrition(objectifs, m) {
    var jours = Math.max(0, Math.min(7, Number(m.jours) || 0));
    return '<section class="rm-box" data-rm="nutrition"><div class="rm-nut-entete"><h2>Nutrition</h2><div class="lib">Moyenne : ' + jours + ' jour' +
      (jours === 1 ? '' : 's') + ' sur 7</div></div><div class="rm-grid">' + macros.map(function (def, i) {
        var valeurs = m.nut?.[i];
        var total = jours ? nombre(valeurs?.[0]) : null;
        var cible = nombre(valeurs?.[1]) ?? nombre(objectifs?.[def[2]]);
        return '<div class="rm-macro" data-rm="' + def[1] + '"><b>' + emoji(def[3]) + ' ' + def[0] + '</b>' +
          paire(total, cible) + etatMacro(total, cible) + '</div>';
      }).join('') + '</div></section>';
  }
  function mesuresActivite(w) {
    var m = w?.mesures || {};
    function valeur(label) {
      return (w?.ch || []).find(function (c) { return label.test(c[0]); })?.[1];
    }
    // ROADMAP reprend le bilan hebdomadaire de TRACKING 7J (BQ / BR), sans rendre le détail.
    var resume = valeur(/^activit[ée]$/i);
    var feuille = /([\d\s,.]+)\/\s*([\d\s,.]+)\s*kcal/i.exec(String(resume || ''));
    var pas = nombre(m.pas?.[0]) ?? nombre(valeur(/^pas$/i));
    var ciblePas = nombre(m.pas?.[1]) ?? nombre(valeur(/^objectif pas$/i));
    var kcalPas = nombre(m.kcalPas), kcalActivites = nombre(m.act?.[0]);
    var reserve = nombre(m.reserve) || 0, ancienTotal = nombre(m.energie?.[0]);
    var estimees = kcalPas != null || kcalActivites > 0 ? (kcalPas || 0) + (kcalActivites || 0) :
      ancienTotal == null ? (reserve > 0 ? reserve : null) : ancienTotal + reserve;
    var calories = m.longueurPasM ? estimees : feuille ? nombre(feuille[1]) : estimees;
    var cible = m.longueurPasM ? nombre(m.energie?.[1]) : feuille ? nombre(feuille[2]) : (nombre(m.energie?.[1]) ?? nombre(valeur(/^objectif kcal d[ée]pens[ée]es$/i)));
    return {pas:pas,ciblePas:ciblePas,calories:calories,cible:cible};
  }
  function activite(w){
    var m=mesuresActivite(w), calories=m.calories,cible=m.cible,pas=m.pas,ciblePas=m.ciblePas;
    var pct=calories!=null&&cible>0?Math.max(0,Math.min(100,Math.floor(calories/cible*100))):null;
    var barre=pct===null?'':'<span class="rm-activite-barre"><progress aria-label="Progression du repère d’activité estimée" value="'+pct+'" max="100"></progress><small>'+pct+' %</small></span>';
    return '<section class="rm-box" data-rm="activite"><h2 class="rm-act-title">Activité hebdomadaire <small>· kcal brûlées estimées</small></h2>' +
      '<div data-rm="global"><div class="rm-activite-chiffres">' + paire(calories, cible, true) + barre + '</div>' + '</div>' +
      '</section><section class="rm-box" data-rm="pas"><h2>Pas</h2>' + paire(pas, ciblePas, false, true) + '</section>';
  }
  function numero(s) {
    var m = /^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(s || '').trim());
    return m ? Number(m[1]) : null;
  }
  // Catalogue de référence NEYKRA : DATA!B:C, H:I, Q:R et CALCU!C25.
  // Les valeurs sont des METs NETS (MET brut - 1), déjà corrigés du repos.
  // Ajouts : Adult Compendium of Physical Activities 2024, sports et activités nautiques. MET renforcé dans DATA = MET brut - 1.
  var activitesMET = {"Machine à escalier":[["Escaliers léger (5.0)",4],["Escaliers modéré (7.0)",6],["Escaliers soutenu (9.0)",8]],"Vélo d’appartement":[["Vélo d’appartement 10-15 km/h • Résistance légère (3.0)",2],["Vélo d’appartement 10-15 km/h • Résistance modérée (4.0)",3],["Vélo d’appartement 10-15 km/h • Résistance soutenue (5.0)",4],["Vélo d’appartement 15-20 km/h • Résistance légère (4.0)",3],["Vélo d’appartement 15-20 km/h • Résistance modérée (5.5)",4.5],["Vélo d’appartement 15-20 km/h • Résistance soutenue (7.0)",6],["Vélo d’appartement 20-25 km/h • Résistance légère (5.0)",4],["Vélo d’appartement 20-25 km/h • Résistance modérée (6.5)",5.5],["Vélo d’appartement 20-25 km/h • Résistance soutenue (8.0)",7],["Vélo d’appartement 25-30 km/h • Résistance légère (6.0)",5],["Vélo d’appartement 25-30 km/h • Résistance modérée (7.5)",6.5],["Vélo d’appartement 25-30 km/h • Résistance soutenue (9.0)",8]],"Marche inclinée":[["Marche inclinée 3.5 km/h 3% (3.5)",2.5],["Marche inclinée 3.5 km/h 6% (4.3)",3.3],["Marche inclinée 3.5 km/h 9% (5.2)",4.2],["Marche inclinée 3.5 km/h 12% (6.2)",5.2],["Marche inclinée 4.0 km/h 3% (3.9)",2.9],["Marche inclinée 4.0 km/h 6% (4.9)",3.9],["Marche inclinée 4.0 km/h 9% (5.9)",4.9],["Marche inclinée 4.0 km/h 12% (6.9)",5.9],["Marche inclinée 4.5 km/h 3% (4.4)",3.4],["Marche inclinée 4.5 km/h 6% (5.5)",4.5],["Marche inclinée 4.5 km/h 9% (6.7)",5.7],["Marche inclinée 4.5 km/h 12% (7.9)",6.9],["Marche inclinée 5.0 km/h 3% (4.9)",3.9],["Marche inclinée 5.0 km/h 6% (6.1)",5.1],["Marche inclinée 5.0 km/h 9% (7.3)",6.3],["Marche inclinée 5.0 km/h 12% (8.6)",7.6],["Marche inclinée 5.5 km/h 3% (5.5)",4.5],["Marche inclinée 5.5 km/h 6% (6.8)",5.8],["Marche inclinée 5.5 km/h 9% (8.2)",7.2],["Marche inclinée 5.5 km/h 12% (9.5)",8.5],["Marche inclinée 6.0 km/h 3% (6.1)",5.1],["Marche inclinée 6.0 km/h 6% (7.5)",6.5],["Marche inclinée 6.0 km/h 9% (9.0)",8],["Marche inclinée 6.0 km/h 12% (10.5)",9.5],["Marche inclinée 4.0 km/h 15% (8.0)",7],["Marche inclinée 4.5 km/h 15% (8.9)",7.9],["Marche inclinée 5.0 km/h 15% (9.8)",8.8],["Marche inclinée 5.5 km/h 15% (10.7)",9.7],["Marche inclinée 4.0 km/h 18% (9.1)",8.1],["Marche inclinée 4.5 km/h 18% (10.1)",9.1],["Marche inclinée 5.0 km/h 18% (11.1)",10.1],["Marche inclinée 5.5 km/h 18% (12.1)",11.1]],"Course":[["Course 6 km/h (6.0)",5],["Course 8 km/h (8.3)",7.3],["Course 10 km/h (10.0)",9],["Course 12 km/h (11.8)",10.8],["Course 14 km/h (13.5)",12.5],["Course 16 km/h (15.0)",14]],"Vélo elliptique":[["Vélo elliptique léger (4.5)",3.5],["Vélo elliptique modéré (5.5)",4.5],["Vélo elliptique soutenu (7.0)",6]],"Rameur":[["Rameur léger (4.5)",3.5],["Rameur modéré (6.5)",5.5],["Rameur soutenu (8.5)",7.5]],"Natation et aquagym":[["Aquagym (4.0)",3],["Natation loisir (6.0)",5],["Natation soutenue (8.0)",7]],"Sports de raquette":[["Tennis loisir (6.0)",5],["Tennis match (8.0)",7],["Padel détente (3.5)",2.5],["Padel loisir (4.5)",3.5],["Padel compétition (6.5)",5.5],["Badminton loisir (4.5)",3.5],["Badminton match (7.0)",6],["Squash (12.0)",11],["Tennis de table / ping-pong (4.0)",3],["Tennis en double (4.5)",3.5]],"Sports collectifs":[["Football loisir (7.0)",6],["Football match (10.0)",9],["Basketball loisir (6.5)",5.5],["Basketball match (8.0)",7],["Volleyball loisir (4.0)",3],["Volleyball match (6.0)",5],["Rugby entraînement (8.0)",7],["Beach-volley (8.0)",7],["Handball en équipe (8.0)",7],["Futsal (7.8)",6.8],["Baseball / Softball (5.0)",4],["Hockey sur gazon (7.8)",6.8],["Hockey sur glace (8.0)",7],["Ultimate frisbee (8.0)",7]],"Sports de combat":[["Boxe loisir (7.0)",6],["Boxe anglaise intensive (10.0)",9],["Kick-boxing (9.5)",8.5],["Jiu-jitsu / Grappling (8.5)",7.5],["Judo (10.0)",9],["MMA (10.0)",9],["Escrime (6.0)",5],["Arts martiaux – pratique débutante (5.3)",4.3],["Kendo – intensité modérée (6.5)",5.5]],"Danse":[["Danse loisir (5.0)",4],["Danse fitness / Zumba (6.0)",5],["Pole dance (6.0)",5]],"Mobilité et bien-être":[["Pilates (3.0)",2],["Yoga (2.5)",1.5],["Stretching / Mobilité (2.3)",1.3],["Tai-chi / Qi gong (3.3)",2.3]],"Sports de plein air":[["Équitation loisir (5.5)",4.5],["Ski alpin (6.5)",5.5],["Ski de fond (9.0)",8],["Snowboard (5.5)",4.5],["VTT loisir (5.5)",4.5],["VTT soutenu (8.5)",7.5],["Roller (7.0)",6],["Longboard – allure tranquille (6.8)",5.8],["Golf (4.5)",3.5]],"Corde à sauter":[["Corde à sauter légère (8.8)",7.8],["Corde à sauter modérée (10.5)",9.5],["Corde à sauter intense (12.0)",11]],"Sports nautiques":[["Surf loisir (3.0)",2],["Surf – rame sur la planche (6.8)",5.8],["Surf compétition (5.0)",4],["Paddle / Stand-up paddle (6.5)",5.5],["Voile / Planche à voile (3.0)",2],["Ski nautique / Wakeboard (6.0)",5],["Snorkeling / Randonnée palmée (5.0)",4],["Plongée sous-marine loisir (6.8)",5.8],["Rafting / Kayak en eau vive (5.0)",4],["Water-polo (10.0)",9]],"Loisirs actifs":[["Bowling (3.0)",2],["Billard (2.5)",1.5],["Pétanque (3.3)",2.3],["Trampoline loisir (6.3)",5.3],["Frisbee loisir (3.0)",2]]};
  function libelleActivite(a){return a[0].replace(/\s*\([\d.]+\)$/,'');}
  function normaliserActivite(x){return String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ').replace(/,/g,'.').replace(/[–—]/g,'-').replace(/[-/]/g,' ');}
  // Une photo locale par discipline, commune à toutes ses intensités.
  var photosActivite = ["marche inclinee","velo d appartement","escaliers","pilates","yoga","stretching","aquagym","natation","danse","pole dance","velo elliptique","rameur","corde","tennis","padel","badminton","squash","football","basketball","volleyball","rugby","boxe","kick boxing","jiu jitsu","judo","mma","equitation","ski alpin","ski de fond","snowboard","vtt","course","tennis de table","beach volley","handball","futsal","baseball","hockey sur gazon","hockey sur glace","ultimate","escrime","arts martiaux","kendo","tai chi","surf","paddle","voile","ski nautique","snorkeling","plongee","rafting","water polo","roller","longboard","golf","bowling","billard","petanque","trampoline","frisbee"];
  function photoActivite(lib) {
    var nom=normaliserActivite(lib).replace(/-/g,' '), index=-1;
    photosActivite.forEach(function(prefix,i){
      if(nom.startsWith(prefix) && (index<0 || prefix.length>photosActivite[index].length)) index=i;
    });
    return index;
  }
  function illustrerActivite(el,lib) {
    var index=photoActivite(lib);
    if(index<0)return;
    var photo=document.createElement('span');
    photo.className='rm-act-photo';
    photo.setAttribute('aria-hidden','true');
    photo.style.backgroundPosition=((index%8)*100/7)+'% '+(Math.floor(index/8)*100/7)+'%';
    el.prepend(photo);
  }
  function rechercherActivites(q,famille){
    var termes=normaliserActivite(q).trim().split(/\s+/).filter(Boolean),out={};
    Object.keys(activitesMET).forEach(function(g){
      if(famille&&g!==famille&&!termes.length)return;
      var aliases=g==='Machine à escalier'?' stairmaster stepper escalier':g==='Vélo d’appartement'?' velo stationnaire bike':g==='Marche inclinée'?' tapis pente incline':'';
      var arr=activitesMET[g].filter(function(a){var hay=normaliserActivite(g+' '+libelleActivite(a)+aliases+({Course:' running jogging',Natation:' piscine nage',Rameur:' rowing',VTT:' velo tout terrain',Football:' foot soccer',Basketball:' basket ball',Volleyball:' volley ball',Stretching:' etirements'}[a[0].split(' ')[0]]||''));return termes.every(function(t){return hay.includes(t);});});
      if(arr.length)out[g]=arr;
    });return out;
  }
  function strategieActivite(lignes) {
    var str = (lignes || []).join(' ').replace(/[\u00a0\u202f]/g,' ');
    var un = /(?:OPTION|STRAT[ÉE]GIE)\s*(?:N[°º]\s*)?1\b([\s\S]*?)(?=(?:OPTION|STRAT[ÉE]GIE)\s*(?:N[°º]\s*)?2\b|$)/i.exec(str);
    var deux = /(?:OPTION|STRAT[ÉE]GIE)\s*(?:N[°º]\s*)?2\b([\s\S]*)/i.exec(str);
    if (!un || !deux) return null;
    var jour = /([\d][\d ]*)\s*pas\s*\/\s*j(?:our)?\b/i.exec(un[1]);
    var sem = /([\d][\d ]*)\s*pas\s*\/\s*sem(?:aine)?\b/i.exec(un[1]);
    var mix = /([\d][\d ]*)\s*pas\s*\/\s*j(?:our)?\b/i.exec(deux[1]);
    var kcal = /([\d][\d ]*(?:[.,]\d+)?)\s*(?:kcal|calories)\b/i.exec(deux[1]);
    var total = jour ? nombre(jour[1]) : sem ? nombre(sem[1]) / 7 : null;
    var base = mix ? nombre(mix[1]) : null;
    if (!(total > 0) || base == null || base < 0 || base > total) return null;
    return {total:total,base:base,kcal:kcal?nombre(kcal[1]):null};
  }
  function longueurPas(taille,sexe) {
    var x=String(taille??'').trim().toLowerCase().replace(',','.'),m=/^(\d)[m ](\d{2})$/.exec(x);var h=m?Number(m[1])*100+Number(m[2]):Number(x.replace(/\s*(cm|m)$/,''));if(h>=1.2&&h<=2.3)h*=100;
    return h>=120&&h<=230 ? h*(/^(m|h|homme|male|masculin)$/i.test(String(sexe||"").trim())?.415:.413)/100 : null;
  }
  function metMarche(vitesse,pente) {
    if(!Number.isFinite(vitesse)||!Number.isFinite(pente)||vitesse<3||vitesse>6||pente<1||pente>20)return null;
    var m=vitesse*1000/60;
    return (0.1*m+1.8*m*pente/100)/3.5; // MET net, sans composante repos
  }
  function calculActivite(plan, poids, pas, met, minutes, taille) {
    if (!plan || !(poids > 0) || !Number.isFinite(poids) || !Number.isFinite(pas) || pas < 0 ||
        !(met > 0) || !Number.isFinite(met) || !Number.isFinite(minutes) || minutes < 0) return null;
    var longueur=longueurPas(taille), facteur = poids * (longueur || .75) / 1000 * .5;
    // Le repère en kcal du coach est prioritaire s'il est fourni. Le poids de
    // la semaine sert au MET; le coefficient des pas suit le repère prescrit.
    if(!longueur && plan.total > plan.base && plan.kcal > 0) facteur = plan.kcal / (plan.total-plan.base);
    if(Number.isFinite(plan.parPas)&&plan.parPas>0)facteur=plan.parPas;
    var cible = plan.total * facteur, realisees = minutes * met * 3.5 * poids / 200;
    var restant = Math.max(0,cible - pas * facteur - realisees);
    if(restant < 1e-8) restant=0;
    return {kcal:restant,minutes:restant/(met*3.5*poids/200),pas:restant/facteur,realisees:realisees};
  }
  // Activités et préférences privées. On ne mémorise que les identifiants du catalogue.
  const disciplines="Marche inclinée|Vélo d’appartement|Escaliers|Pilates|Yoga|Stretching|Aquagym|Natation|Danse|Pole dance|Vélo elliptique|Rameur|Corde à sauter|Tennis|Padel|Badminton|Squash|Football|Basketball|Volleyball|Rugby|Boxe|Kick-boxing|Jiu-jitsu|Judo|MMA|Équitation|Ski alpin|Ski de fond|Snowboard|VTT|Course|Tennis de table|Beach-volley|Handball|Futsal|Baseball|Hockey sur gazon|Hockey sur glace|Ultimate|Escrime|Arts martiaux|Kendo|Tai-chi|Surf|Paddle|Voile|Ski nautique|Snorkeling|Plongée|Rafting|Water-polo|Roller|Longboard|Golf|Bowling|Billard|Pétanque|Trampoline|Frisbee".split('|');
  const catalogue=Object.values(activitesMET).flat();
  const parNom=nom=>catalogue.find(a=>a[0]===nom);
  function noeud(tag,classe,txt){
    const e=document.createElement(tag);e.className=classe;
    if(txt!=null)e.textContent=txt;
    return e;
  }
  function action(txt,fn,classe='ac-btn'){
    const b=noeud('button',classe,txt);b.type='button';b.onclick=fn;return b;
  }
  function prefsSport(scope){
    const key='nk_sports_v1:'+scope;
    function lire(){
      let p={};
      try{if(scope)p=JSON.parse(localStorage.getItem(key))||{}}catch{}
      const noms=x=>Array.isArray(x)?x.filter(parNom):[];
      return {fav:noms(p.fav),recent:noms(p.recent).slice(0,5),avis:p.avis&&typeof p.avis==='object'?p.avis:{}};
    }
    function modifier(fn){
      if(!scope||window.NK_PRIVATE&&!window.NK_PRIVATE.same(scope))return;
      const p=lire();fn(p);
      try{localStorage.setItem(key,JSON.stringify(p));window.NK_PRIVATE?.state?.signal?.();window.NK_SYNC_REFRESH?.()}catch{ return false }
    }
    return {lire,modifier,dernier:a=>modifier(p=>{p.recent=[a[0],...p.recent.filter(x=>x!==a[0])].slice(0,5)})};
  }
  function sousFenetre(titre,origine){
    const dlg=noeud('dialog','rm-act-dialog ac-sub');
    dlg.setAttribute('aria-label',titre);
    const top=noeud('header','');
    const fin=action('×',()=>dlg.close(),'rm-act-close');
    fin.setAttribute('aria-label','Fermer');
    top.append(noeud('h2','',titre),fin);dlg.append(top);
    dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
    dlg.onclose=()=>{dlg.remove();if(origine?.isConnected)origine.focus({preventScroll:true})};
    (origine?.closest('dialog')||document.body).append(dlg);
    dlg.showModal();return dlg;
  }
  function zoomSport(el,nom){
    const dlg=sousFenetre(disciplines[photoActivite(nom)]||nom,el);
    illustrerActivite(dlg,nom);
    dlg.append(dlg.querySelector('.rm-act-photo'));
    dlg.append(noeud('p','rm-act-ref',nom));
  }
  function ligneSport(b,nom,a,prefs){
    const row=noeud('div','ac-row');
    const photo=b.querySelector('.rm-act-photo');
    if(photo){
      const zoom=action('',()=>zoomSport(zoom,nom),'ac-zoom');
      zoom.setAttribute('aria-label','Agrandir · '+nom);
      zoom.append(photo);row.append(zoom);
    }
    row.append(b);
    if(a){
      const star=action('',()=>{
        prefs.modifier(p=>{p.fav=p.fav.includes(a[0])?p.fav.filter(x=>x!==a[0]):[a[0],...p.fav]});
        row.closest('dialog')?.querySelectorAll('[data-star]').forEach(x=>x.actualiser());
        star.dispatchEvent(new Event('nk-favori',{bubbles:true}));
      },'ac-star');
      star.dataset.star='';
      star.actualiser=()=>{
        const on=prefs.lire().fav.includes(a[0]);star.textContent=on?'★':'☆';
        star.setAttribute('aria-pressed',String(on));star.setAttribute('aria-label','Favori · '+nom);
      };star.actualiser();row.append(star);
    }
    return row;
  }
  function questionnaireSport(btn,prefs,refresh){
    const dlg=sousFenetre('Mes activités préférées',btn);
    dlg.append(noeud('p','rm-act-ref','Réponds uniquement pour les sports qui te concernent. Les activités que tu n’aimes pas seront exclues des suggestions.'));
    const q=noeud('input','');q.type='search';q.placeholder='Rechercher un sport';q.setAttribute('aria-label',q.placeholder);
    const box=noeud('div','ac-scroll');dlg.append(q,box);
    const lignes=disciplines.map((nom,i)=>{
      const row=noeud('div','ac-avis'),title=noeud('strong','',nom);
      illustrerActivite(title,nom);row.append(title);
      const group=noeud('div','ac-actions');row.append(group);
      function render(){
        group.replaceChildren();
        const value=prefs.lire().avis[i];
        for(const [v,label] of [[2,'J’adore'],[1,'J’aime'],[-1,'Je n’aime pas']]){
          const b=action(label,()=>{prefs.modifier(p=>{if(value===v)delete p.avis[i];else p.avis[i]=v});render();refresh()});
          b.setAttribute('aria-pressed',String(v===value));b.setAttribute('aria-label',nom+' · '+label);group.append(b);
        }
      }
      render();box.append(row);return row;
    });
    q.oninput=()=>lignes.forEach((row,i)=>row.hidden=!normaliserActivite(disciplines[i]).includes(normaliserActivite(q.value.trim())));
    dlg.append(action('Terminé',()=>dlg.close(),'ac-btn ac-main'));
  }
  // Tracking conserve les valeurs exactes de ses listes et le gestionnaire de changement existant.
  window.NK_CHOIX_SPORT=function(s){
    if(!['Q','U','X','AA'].includes(s.dataset.c)||!s.closest('#vue[data-tab="tracking"]'))return false;
    const prefs=prefsSport(window.NK_PRIVATE?.key('')?.slice(1));
    const dlg=sousFenetre('Choisir une activité',s);
    const q=noeud('input','');q.type='search';q.placeholder='Rechercher une activité…';q.setAttribute('aria-label',q.placeholder);
    const box=noeud('div','ac-scroll');dlg.append(q);
    const accepte=()=>true;
    dlg.append(box);
    function choisir(o){
      if(s.isConnected&&!s.disabled&&o&&!o.disabled&&s.value!==o.value){
        s.value=o.value;const a=parNom(o.value);if(a)prefs.dernier(a);
        s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));
      }
      dlg.close();
    }
    function render(){
      const p=prefs.lire(),matched=new Set(Object.values(rechercherActivites(q.value,'')).flat().map(x=>x[0]));
      const rank=o=>p.fav.includes(o.value)?-10:p.recent.includes(o.value)?p.recent.indexOf(o.value):10;
      box.replaceChildren();
      const items=Array.from(s.options).filter(o=>o.value&&!o.disabled&&accepte(o.value)&&(matched.has(o.value)||normaliserActivite(o.text).includes(normaliserActivite(q.value.trim())))).sort((a,b)=>rank(a)-rank(b));
      for(const o of items){
        const b=action(o.text,()=>choisir(o),'rm-act-option');b.setAttribute('aria-pressed',String(s.value===o.value));illustrerActivite(b,o.value);
        box.append(ligneSport(b,o.value,parNom(o.value),prefs));
      }
      if(!items.length)box.append(noeud('p','rm-act-ref','Aucun résultat avec ces filtres.'));
      box.scrollTop=0;
    }
    q.oninput=render;render();
    const vide=Array.from(s.options).find(o=>!o.value&&!o.disabled);
    if(vide)dlg.append(action('Effacer la sélection',()=>choisir(vide)));
    return true;
  };
  function jourActif(data,sem){
    if(!data?.ok||data.pause||numero(data.sem)!==numero(sem)||!Array.isArray(data.jours))return -1;
    const now=new Date(),date=dateSport(),jour=now.toLocaleDateString('fr-FR',{weekday:'long',timeZone:'Europe/Paris'});
    return data.jours.findIndex(x=>{
      const v=String(x.date||'').trim();
      if(/^\d{2}\/\d{2}\/\d{4}$/.test(v))return v===date;
      if(/^\d{2}\/\d{2}$/.test(v))return v===date.slice(0,5);
      return String(x.nom).toLowerCase().startsWith(jour);
    });
  }
  function strategieSemaine(d,w,scope){
    if(!w)return null;
    const hebdo=mesuresActivite(w).ciblePas;
    if(!(hebdo>0))return null;
    const total=hebdo/7;
    return {total,hebdo,base:Math.floor(total/2),taille:d.tailleCm,sexe:d.sexe,scope,longueur:nombre(w.mesures?.longueurPasM)};
  }
  function coutPas(plan,kg,taille){
    const l=plan.longueur;
    return kg*(l>=.25&&l<=1.5?l:longueurPas(taille,plan.sexe||window.nkSexePas?.(plan.scope))||.75)*.0005;
  }
  function poidsGlissant(data,sem,fallback,cache={}){
    const reg=window.NK_REGULARITE,today=reg?.aujourdHui(),last=today&&reg.ajoute(today,-6);
    if(today){
      for(const date in cache)if(date<last||date>today)delete cache[date];
      for(const [date,value] of Object.entries(data?.recentKg||{}))
        if(reg.valideDate(date)&&date>=last&&date<=today&&poidsValide(value))cache[date]=poidsValide(value);
    }
    const i=data?.champs?.findIndex(x=>x.c==='I');
    if(data?.ok&&i>=0&&numero(data.sem)===numero(sem)&&today){
      const dates=reg.dates(data,today),j=jourActif(data,sem);
      data.v?.forEach((row,n)=>{
        const day=dates?.[n]||reg.dateJour(data.jours?.[n]?.date,today)||(j>=0&&n<=j?reg.ajoute(today,n-j):null);
        if(!day||day<last||day>today)return;
        const kg=poidsValide(row[i]);if(kg)cache[day]=kg;else delete cache[day];
      });
    }
    const vs=Object.values(cache);
    return vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:fallback;
  }
  function suiviActivite(data,j){
    const value=c=>data.v[j][data.champs.findIndex(x=>x.c===c)];
    const p=value('P'),sports=[];let incomplet=false;
    for(const [a,b] of [['Q','R'],['U','V'],['X','Y'],['AA','AB']]){
      const nom=value(a),min=nombre(value(b)),met=parNom(nom)?.[1];
      if(!nom&&!min)continue;
      if(met>0&&min>0)sports.push({nom,min,met});else incomplet=true;
    }
    return {pas:p===''||p==null?null:Number(p),sports,incomplet};
  }
  function preparerSports(data,j,items){
    if(j<0||!data?.v?.[j]||data.validations?.[j])throw Error('Jour indisponible ou déjà validé.');
    const occupe=new Set(),edits=[];
    for(const item of items){
      const pair=[['Q','R'],['U','V'],['X','Y'],['AA','AB']].find(([c])=>data.champs.find(x=>x.c===c)?.o?.includes(item.nom));
      if(!pair)throw Error('Cette variante est disponible en simulation uniquement.');
      if(occupe.has(pair[0]))throw Error('Deux activités utilisent le même emplacement. Enregistre-les séparément dans le Tracking si possible.');
      occupe.add(pair[0]);
      for(const [k,c] of pair.entries()){
        const i=data.champs.findIndex(x=>x.c===c);
        if(i<0||data.champs[i].l||data.champs[i].y!==(k?'num':'list'))throw Error('Champ absent de ton Tracking.');
        const avant=data.v[j][i];
        if(avant!=null&&avant!=='')throw Error('Une activité est déjà saisie à cet emplacement. Aucune valeur remplacée.');
        edits.push({c,i,avant:avant??'',val:k?item.min:item.nom});
      }
    }
    return edits;
  }
  const dateSport=()=>new Date().toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'});
  const cleSport=(scope,sem,date=dateSport())=>'nk_sport_lot:'+scope+':'+sem+':'+date;
  function brouillonsSport(scope){
    const prefix='nk_sport_lot:'+scope+':', result=[];
    const day=s=>/^\d{2}\/\d{2}\/\d{4}$/.test(s)?Date.parse(s.split('/').reverse().join('-')):NaN;
    const today=day(dateSport());
    for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
      try{
        const raw=localStorage.getItem(key),draft=JSON.parse(raw);
        const age=(today-day(draft.date))/86400000;
        const [sem,date]=key.slice(prefix.length).split(':');
        if(!Number.isInteger(age)||age<0||!/^S?\d+$/.test(sem)||date&&date!==draft.date)continue;
        if(age>7){if(localStorage.getItem(key)===raw)localStorage.removeItem(key);continue}
        if(!Array.isArray(draft.items)||!draft.items.length||draft.items.length>4||
           !draft.items.every(x=>x&&parNom(x.nom)&&Number.isFinite(x.min)&&x.min>0&&x.min<=1440))continue;
        // Ancien format, une clé par semaine. Copier puis vérifier avant de retirer.
        const dest=cleSport(scope,sem,draft.date);
        if(!date){
          if(localStorage.getItem(dest)===null)localStorage.setItem(dest,raw);
          if(localStorage.getItem(dest)===raw&&localStorage.getItem(key)===raw)localStorage.removeItem(key);
          else continue;
        }
        if(!result.some(x=>x.key===dest))result.push({key:dest,raw,draft,age,sem});
      }catch{}
    }
    return result.sort((a,b)=>a.age-b.age);
  }
  function correspond(data,j,items){
    if(j<0||!data?.v?.[j])return false;
    const get=c=>data.v[j][data.champs.findIndex(ch=>ch.c===c)];
    return items.every(x=>[['Q','R'],['U','V'],['X','Y'],['AA','AB']].some(([a,b])=>get(a)===x.nom&&Number(get(b))===x.min));
  }
  async function envoyerSports(api,scope,sem,items,actif,date){
    const verifier=()=>{
      if(!actif()||!window.NK_PRIVATE.same(scope)||navigator.onLine===false)throw Error('Connexion requise. Vérifie ton Tracking avant de réessayer.');
      if(window.NK_TRACKING_PENDING?.()||Object.keys(JSON.parse(localStorage.getItem('nk_trk:envois:'+scope+':'+sem)||'{}')).length)throw Error('Synchronise tes saisies en attente avant le transfert.');
    };
    return window.NK_SYNC.locked(scope,async()=>{
      if(!actif()||!window.NK_PRIVATE.same(scope))throw Error('Compte indisponible.');
      const key=cleSport(scope,sem,date);
      const lot={date,items:items.map(({nom,min})=>({nom,min}))};
      if(!items.length||items.length>4||items.some(x=>!parNom(x.nom)||!Number.isFinite(x.min)||x.min<=0||Math.round(x.min*100)/100!==x.min))
        throw Error('Vérifie les activités et les durées (deux décimales maximum).');
      const pending=localStorage.getItem(key);
      if(pending&&JSON.parse(pending).date===date&&pending!==JSON.stringify(lot))throw Error('Vérifie le transfert précédent avant de le remplacer.');
      if(!window.NK_SYNC.durable(localStorage,key,lot,false))throw Error('Stockage local indisponible. Aucun envoi.');
      if(date!==dateSport())throw Error('Jour changé. Brouillon conservé à sa date initiale.');
      verifier();
      const data=await api({a:'tracking'},18000),j=jourActif(data,sem);
      verifier();
      if(data.direct!==1||date!==dateSport())throw Error('Saisie protégée indisponible. Utilise le Tracking.');
      const finish=check=>{
        if(localStorage.getItem(key)===JSON.stringify(lot))localStorage.removeItem(key);
        window.NK_TRACKING_ACTUALISE?.(scope,sem);
        return check;
      };
      if(pending===JSON.stringify(lot)&&correspond(data,j,items))return finish(data);
      try{preparerSports(data,j,items)}
      catch(e){if(!pending&&localStorage.getItem(key)===JSON.stringify(lot))localStorage.removeItem(key);throw e}
      try{
        const rep=await api({a:'tracking_ecrire',c:'SPORTS_LOT',sem:data.sem,j,...lot},30000);
        if(rep?.lot!==1)throw Error();
        verifier();
        const check=await api({a:'tracking'},18000);
        verifier();
        if(jourActif(check,sem)!==j||!correspond(check,j,items))throw Error();
        return finish(check);
      }catch{throw Error('Transfert non confirmé. Brouillon conservé. Vérifie le Tracking avant de réessayer.')}
    });
  }
  var dlgActivite = null;
  function fermerActivite() { if(dlgActivite){var d=dlgActivite;dlgActivite=null;d.close();d.remove();} }
  function ouvrirActivite(plan, poids, sem, esc, origine, taille, scope, api) {
    fermerActivite();
    var d = document.createElement('dialog'); dlgActivite=d;d.dataset.week=sem;d.dataset.goal=plan.hebdo;
    d.className='rm-act-dialog nk-grand';d.setAttribute('aria-labelledby','rm-act-titre');
    var fmt = function(x){return entier.format(Math.round(x));};
    d.innerHTML='<header><h2 id="rm-act-titre">Calculateur d’activité</h2><button type="button" class="rm-act-close" aria-label="Fermer">×</button></header>'+
      '<div class="rm-act-tabs" role="group" aria-label="Mode de calcul"><button type="button" data-mode="plan" aria-pressed="true">Prévoir une activité</button><button type="button" data-mode="fait" aria-pressed="false">Activité réalisée</button></div>'+
      '<label>Pas hors de cette activité<input data-steps type="number" inputmode="numeric" min="0" step="1" value="0"></label>'+
      '<div class="rm-act-picker"><label id="rm-act-label" for="rm-act-search">Activité supplémentaire</label><div class="rm-act-find"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input id="rm-act-search" type="search" data-act-search aria-label="Rechercher une activité" aria-controls="rm-act-panel" enterkeyhint="search" placeholder="Rechercher une activité…" autocomplete="off" autocapitalize="none" spellcheck="false"></div><button type="button" data-act aria-labelledby="rm-act-label rm-act-choice" aria-expanded="false" aria-controls="rm-act-panel"><span id="rm-act-choice">Parcourir les catégories</span><span aria-hidden="true">▾</span></button><div id="rm-act-panel" hidden><div data-act-list></div></div></div>'+
      '<div data-reglage-marche hidden><div class="rm-act-custom"><label>Vitesse (km/h)<input data-vitesse type="number" inputmode="decimal" min="3" max="6" step="0.1" value="4.5"></label><label>Inclinaison (%)<input data-pente type="number" inputmode="decimal" min="1" max="20" step="0.1" value="6"></label></div><small class="rm-act-ref">Estimation sur tapis, sans appui sur les poignées.</small></div>'+
      '<label data-min-label hidden>Durée réalisée (min)<input data-min type="number" inputmode="decimal" min="0" max="1440" step="any" placeholder="0"></label>'+
      '<div class="rm-act-result" aria-live="polite"></div>';
    document.body.appendChild(d);d.showModal();
    var mode='plan',steps=d.querySelector('[data-steps]'),met=d.querySelector('[data-act]'),mins=d.querySelector('[data-min]'),result=d.querySelector('.rm-act-result');
    var liste=d.querySelector('[data-act-list]'), panneau=d.querySelector('#rm-act-panel'), recherche=d.querySelector('[data-act-search]'), choix=d.querySelector('#rm-act-choice');
    var retourListe=0, retourCategorie='', famille='', selection=null, perso=false, reglage=d.querySelector('[data-reglage-marche]'),vitesse=d.querySelector('[data-vitesse]'),pente=d.querySelector('[data-pente]');
    function choisirPerso(){mins.value='';perso=true;selection=null;choix.textContent='Marche inclinée personnalisée';illustrerActivite(choix,choix.textContent);recherche.value='';met.focus();reglage.hidden=false;panneau.hidden=true;met.setAttribute('aria-expanded','false');update();}
    function choisirStandard(a){prefs.dernier(a);mins.value='';perso=false;reglage.hidden=true;selection=a;choix.textContent=libelleActivite(a);illustrerActivite(choix,choix.textContent);recherche.value='';panneau.hidden=true;met.setAttribute('aria-expanded','false');met.focus();update();}
    function afficherActivites(){
      var q=recherche.value.trim();
      var groupes=rechercherActivites(q,famille);
      for(const k in groupes){
        groupes[k]=groupes[k].filter(a=>filtre(a[0]));
        if(!groupes[k].length)delete groupes[k];
      }
      function sport(a){
        const b=bouton(libelleActivite(a),()=>choisirStandard(a),'rm-act-option');
        illustrerActivite(b,a[0]);b.setAttribute('aria-pressed',String(selection===a));
        liste.append(ligneSport(b,libelleActivite(a),a,prefs));
      }
      liste.replaceChildren();
      function bouton(lib,action,classe){
        var b=document.createElement('button');b.type='button';b.textContent=lib;b.className=classe||'';b.addEventListener('click',action);liste.appendChild(b);return b;
      }
      if(famille){bouton('‹ Toutes les catégories',function(){famille='';recherche.value='';afficherActivites();liste.scrollTop=retourListe;var b=Array.from(liste.querySelectorAll('.rm-act-group')).find(function(x){return x.dataset.categorie===retourCategorie;});if(b)b.focus({preventScroll:true});liste.scrollTop=retourListe;},'rm-act-back');}
      if(!q&&!famille&&Object.keys(groupes).length){
        const p=prefs.lire();
        for(const [titre,rows] of [['Favoris',p.fav],['Récents',p.recent]]){
          const choices=rows.map(parNom).filter(a=>a&&filtre(a[0]));
          if(choices.length){liste.append(noeud('h3','',titre));choices.forEach(sport)}
        }
        liste.append(noeud('h3','','Catégories'));
        Object.keys(groupes).forEach(function(g){var b=bouton(g,function(){retourListe=liste.scrollTop;retourCategorie=g;famille=g;afficherActivites();},'rm-act-group');b.dataset.categorie=g;illustrerActivite(b,groupes[g][0][0]);liste.append(ligneSport(b,groupes[g][0][0],null,prefs));});liste.scrollTop=0;return;}
      if(famille==='Marche inclinée'||(q&&/march|inclin|tapis/.test(normaliserActivite(q))))bouton('⚙ Réglage personnalisé',choisirPerso,'rm-act-back');
      if(!Object.keys(groupes).length){var p=document.createElement('p');p.textContent='Aucune activité trouvée.';liste.appendChild(p);return;}
      Object.keys(groupes).forEach(function(g){
        var h=document.createElement('h3');h.textContent=g;liste.appendChild(h);
        groupes[g].forEach(sport);
      });
      liste.scrollTop=0;
    }
    function basculerActivites(){
      panneau.hidden=!panneau.hidden;recherche.value='';met.setAttribute('aria-expanded',String(!panneau.hidden));
      if(!panneau.hidden){retourListe=0;retourCategorie='';famille='';recherche.value='';afficherActivites();}
    }
    met.addEventListener('click',function(){
      if(!panneau.hidden && (famille || recherche.value)){
        recherche.value='';filtrer();
      }else basculerActivites();
    });
    function filtrer(){
      panneau.hidden=false;
      met.setAttribute('aria-expanded','true');
      retourListe=0;retourCategorie='';famille='';afficherActivites();
    }
    recherche.addEventListener('input',filtrer);
    recherche.addEventListener('focus',function(){
      filtrer();
      recherche.scrollIntoView({block:'nearest'});
    });
    recherche.addEventListener('keydown',function(e){
      if(e.isComposing)return;
      if(e.key==='Escape'&&!panneau.hidden){
        e.preventDefault();e.stopPropagation();recherche.value='';basculerActivites();met.focus();
      }else if(e.key==='Enter'||e.key==='ArrowDown'){
        e.preventDefault();
        var options=liste.querySelectorAll('.rm-act-option,.rm-act-group');
        if(e.key==='Enter'&&options.length===1)options[0].click();
        else if(options.length)options[0].focus();
      }
    });
    const prefs=prefsSport(scope),picker=d.querySelector('.rm-act-picker');
    const card=noeud('section','ac-card');
    card.innerHTML='<div class="ac-ring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/><circle class="ac-fill" cx="40" cy="40" r="34" pathLength="100"/></svg><strong>—</strong></div><div><b></b><small></small><span></span></div>';
    const suggestions=noeud('div','ac-suggest');
    const auto=action('Compléter mon objectif',()=>{show=!show;update();if(show)suggestions.scrollIntoView({block:'nearest'})},'ac-btn ac-main');
    const rates=action('♡ Mes préférences sportives',()=>questionnaireSport(rates,prefs,()=>{update();if(!panneau.hidden)afficherActivites()}));
    const top=noeud('div','ac-top');top.append(card,auto,suggestions,rates);
    d.querySelector('.rm-act-tabs').before(top);
    const filtre=()=>true;
    panneau.append(liste);
    const panier=noeud('div','ac-cart'),actions=noeud('div','ac-actions'),msg=noeud('p','rm-act-ref');
    const add=action('+ Cumuler',()=>{
      const x=current();if(!x)return;
      lots[mode].push(x);if(selection)prefs.dernier(selection);
      reset();msg.textContent='';update();
    });
    const send=action('Enregistrer dans le Tracking',confirmer,'ac-btn ac-main');
    actions.append(add,send);result.before(panier);d.append(actions,msg);
    d.addEventListener('input',()=>{msg.textContent=''});
    const lots={plan:[],fait:[]},jourOuverture=dateSport();
    if(scope&&window.NK_PRIVATE?.same(scope)){
      try{
        for(const {key,raw,draft,age,sem:week} of brouillonsSport(scope)){
          const panel=noeud('div','ac-draft'),currentDay=age===0&&numero(week)===numero(sem);
          const valid=()=>visible()&&!busy&&window.NK_PRIVATE.same(scope)&&localStorage.getItem(key)===raw;
          const summary=draft.items.map(x=>libelleActivite([x.nom])+' · '+x.min+' min').join(' / ');
          panel.append(noeud('b','','Transfert à vérifier · '+draft.date),noeud('span','',summary));
          const controls=noeud('div','ac-actions');
          if(currentDay)controls.append(action('Reprendre',()=>{
            if(!valid()||dateSport()!==draft.date)return;
            lots.fait=draft.items.map(x=>({...x,met:parNom(x.nom)[1]}));
            d.querySelector('[data-mode=fait]').click();reset();update();panel.remove();
          }));
          else{
            panel.append(noeud('small','','Vérifie le Tracking du '+draft.date+' avant toute saisie. Aucun report sur aujourd’hui.'));
            controls.append(action('Copier le détail',async e=>{
              if(!valid())return;
              const btn=e.currentTarget,txt=draft.date+' · '+summary;
              try{await navigator.clipboard.writeText(txt);btn.textContent='Copié ✓'}
              catch{const box=noeud('textarea','');box.readOnly=true;box.value=txt;panel.append(box);box.select()}
            }));
          }
          controls.append(action('Ignorer le brouillon',()=>{
            if(valid()&&window.confirm('Retirer ce brouillon du téléphone ? Le Tracking reste inchangé.')){
              localStorage.removeItem(key);panel.remove();
            }
          }));
          panel.append(controls);actions.before(panel);
        }
      }catch{}
    }
    let real=null,show=false,busy=false,edited=false,tracking=null;
    const warning=noeud('div','ac-draft');warning.setAttribute('role','status');
    actions.before(warning);
    function conflit(items){
      if(!items.length)return '';
      if(!tracking){
        const groups=window.NK_TRACKING_ESTIMATION?.catalog;
        if(!groups)return '';
        const slots=items.map(x=>Object.keys(groups).find(k=>groups[k].some(a=>a[0]===x.nom))).filter(Boolean);
        return new Set(slots).size<slots.length?'Deux activités utilisent le même emplacement dans le Tracking.':'';
      }
      const j=jourActif(tracking,sem);
      if(j<0)return '';
      try{
        const pending=JSON.parse(localStorage.getItem(cleSport(scope,sem))||'null');
        if(pending&&JSON.stringify(pending.items)===JSON.stringify(items.map(({nom,min})=>({nom,min})))&&correspond(tracking,j,items))return '';
      }catch{}
      try{preparerSports(tracking,j,items);return ''}catch(e){return e.message}
    }
    function anticiper(){
      warning.hidden=true;warning.replaceChildren();
      if(mode!=='fait')return false;
      const item=selection?{nom:selection[0],min:mins.valueAsNumber}:null;
      const probleme=conflit(item?lots.fait.concat(item):lots.fait);
      if(!probleme)return false;
      warning.hidden=false;
      warning.append(noeud('span','',probleme));
      if(item&&!conflit(lots.fait)&&!tracking?.validations?.[jourActif(tracking,sem)]){
        const p=prefs.lire();
        const alt=catalogue.filter(a=>filtre(a[0])&&p.avis[photoActivite(a[0])]!==-1)
          .sort((a,b)=>(p.avis[photoActivite(b[0])]||0)-(p.avis[photoActivite(a[0])]||0))
          .find(a=>!conflit(lots.fait.concat({nom:a[0],min:1})));
        if(alt)warning.append(action('Si tu l’as pratiquée · '+libelleActivite(alt),()=>choisirStandard(alt)));
        warning.append(action('Retirer cette sélection',()=>{reset();update()}));
      }
      return true;
    }
    const visible=()=>d.isConnected&&dlgActivite===d&&R.scope===scope;
    const info=noeud('div','nc-weight'),caption=noeud('span'),val=noeud('strong');
    const guide=action('',()=>{
      const modal=sousFenetre('Calculateur d’activité',guide);
      modal.classList.add('ac-video');
      const film=noeud('video',''),notice=noeud('p','');
      film.setAttribute('aria-label','Tutoriel du calculateur d’activité avec Alex');
      film.controls=true;film.playsInline=true;film.muted=false;
      notice.setAttribute('role','status');notice.hidden=true;
      const aide=t=>{notice.textContent=t;notice.hidden=false};
      film.onplaying=()=>{notice.hidden=true};
      film.onerror=()=>aide('Vidéo indisponible. Vérifie ta connexion et rouvre le tutoriel.');
      modal.append(film,notice);
      function stop(){
        d.removeEventListener('close',stop);
        film.onplaying=film.onerror=null;film.pause();film.removeAttribute('src');film.load();
        if(modal.open)modal.close();
      }
      modal.addEventListener('close',stop,{once:true});
      d.addEventListener('close',stop,{once:true});
      film.src='videos/activite-alex-v3.mp4';
      film.play()?.catch(()=>{if(modal.open&&!film.error)aide('Appuie sur Lecture pour démarrer avec le son.')});
    },'ac-guide-video');
    const icon=noeud('span','','▶');icon.setAttribute('aria-hidden','true');
    guide.append(icon,noeud('span','','Tutoriel Calculateur d’activité'),noeud('small','','1 min 47'));
    info.append(caption,val);top.before(guide,info);
    const already=noeud('div','ac-sofar');
    const trio=noeud('details','ac-trio');
    trio.open=true;
    const titreTrio=noeud('summary','','Suggestions pour toi');
    const choixTrio=noeud('div','ac-list3');
    trio.append(titreTrio,choixTrio);
    picker.before(already,panier,trio);
    d.addEventListener('nk-favori',update);
    function comparer(reste){
      trio.hidden=mode!=='plan'||auto.disabled||show;
      choixTrio.replaceChildren();
      if(trio.hidden)return;
      const p=prefs.lire();
      const favoris=[...new Set(p.fav)].map(parNom);
      const defauts=['Vélo d’appartement 10-15 km/h • Résistance modérée (4.0)','Escaliers modéré (7.0)','Marche inclinée 4.5 km/h 6% (5.5)'].map(parNom);
      const seen=new Set(favoris.map(a=>photoActivite(a[0])));
      const picks=favoris.slice(0,3);
      for(const a of [...defauts,...catalogue]){
        if(picks.length===3)break;
        if(!a)continue;
        const id=photoActivite(a[0]);
        if(seen.has(id)||p.avis[id]===-1)continue;
        picks.push(a);seen.add(id);
      }
      for(const a of picks){
        const min=ceil(reste/(a[1]*3.5*poids/200));
        const b=action('',()=>{
          trio.open=false;choisirStandard(a);result.scrollIntoView({block:'nearest'});
        },'ac-btn ac-alt ac-choice');
        illustrerActivite(b,a[0]);
        b.append(noeud('span','',(p.fav.includes(a[0])?'★ ':'')+libelleActivite(a).replace('4.5 km/h 6%','4,5 km/h · 6 %')),noeud('b','',min+' min'));
        choixTrio.append(b);
      }
      trio.hidden=!picks.length;
    }
    result.classList.add('duo');
    const plus=action('+ Ajouter une activité déjà réalisée',()=>{d.querySelector('[data-mode=fait]').click();recherche.focus()});
    const fallback=poids;
    let cache={};
    function actualiserPoids(data){
      poids=poidsGlissant(data,sem,fallback,cache);
      const n=Object.keys(cache).length;
      caption.textContent=n>1?'Poids moyen · 7 derniers jours':n?'Dernière pesée':'Dernier poids de référence';
      plan.afficher?.(poids);
      val.textContent=poids?decimal.format(poids)+' kg':'—';
    }
    actualiserPoids(null);
    steps.oninput=()=>{edited=true};
    function lireJour(data){
      actualiserPoids(data);
      const j=jourActif(data,sem);if(j<0){update();return;}
      tracking=data;real=suiviActivite(data,j);
      if(!edited&&real.pas!=null)steps.value=real.pas;
      update();
    }
    if(scope){
      try{lireJour(JSON.parse(localStorage.getItem('nk_trk:'+scope)))}catch{}
      if(api&&navigator.onLine!==false)api({a:'tracking'},18000).then(data=>{
        if(visible()&&!busy&&!window.NK_TRACKING_PENDING?.())lireJour(data);
      }).catch(()=>{});
    }
    function reset(){
      selection=null;perso=false;reglage.hidden=true;mins.value='';choix.textContent='Parcourir les catégories';
    }
    function current(){
      const met=perso?metMarche(vitesse.valueAsNumber,pente.valueAsNumber):selection?.[1];
      const min=mins.valueAsNumber;
      return met>0&&min>0&&min<=1440?{nom:perso?'Tapis '+vitesse.value+' km/h · '+pente.value+' %':selection[0],met,min}:null;
    }
    function confirmer(){
      if(busy||mode!=='fait'||send.disabled||anticiper())return;
      if(jourOuverture!==dateSport()){msg.textContent='Le jour a changé. Rouvre le calculateur.';return}
      const items=lots.fait.concat(current()?[current()]:[]);
      if(!items.length)return;
      const confirm=sousFenetre('Vers le Tracking',send);
      confirm.append(noeud('p','rm-act-ref','Aujourd’hui uniquement • Sans modifier tes pas. Confirme seulement les activités réellement terminées et non encore saisies.'));
      for(const x of items)confirm.append(noeud('p','',libelleActivite([x.nom])+' · '+x.min+' min'));
      const save=action('Confirmer les activités réalisées',async()=>{
        if(busy)return;
        busy=true;save.disabled=true;save.textContent='Enregistrement…';
        confirm.oncancel=e=>e.preventDefault();confirm.onclick=null;confirm.querySelector('.rm-act-close').disabled=true;
        try{
          if(jourOuverture!==dateSport())throw Error('Le jour a changé. Rouvre le calculateur.');
          const checked=await envoyerSports(api,scope,sem,items,visible,jourOuverture);
          lots.fait.length=0;reset();lireJour(checked);
          msg.textContent='Activités vérifiées dans le Tracking. Pas inchangés.';
        }catch(e){msg.textContent=e instanceof Error?e.message:'Tracking indisponible. Réessaie après synchronisation.'}
        finally{busy=false;confirm.close();update();msg.scrollIntoView({block:'nearest'})}
      },'ac-btn ac-main');
      confirm.append(save);
    }
    let temps=null;
    function proposer(reste,facteur){
      suggestions.replaceChildren();auto.setAttribute('aria-expanded',String(show));
      if(!show||auto.disabled)return;
      const options=noeud('div','ac-time');
      options.setAttribute('role','group');options.setAttribute('aria-label','Temps disponible');
      for(const minutes of [10,15,20,30,45,null]){
        const b=action(minutes?minutes+' min':'Libre',()=>{
          temps=minutes;update();
          suggestions.querySelector('.ac-time [aria-pressed=true]')?.focus({preventScroll:true});
        });
        b.setAttribute('aria-pressed',String(temps===minutes));options.append(b);
      }
      suggestions.append(noeud('small','','Combien de temps as-tu devant toi ?'),options);
      const cout=a=>a[1]*3.5*poids/200;
      const complet=a=>!temps||temps*cout(a)>=reste;
      const p=prefs.lire(),scores=a=>{
        const i=photoActivite(a[0]);
        return (p.avis[i]||0)*100+(p.fav.includes(a[0])?60:0)+(p.recent.includes(a[0])?25:0)
          +([1,0,11,7,10,31].includes(i)?8:0)-Math.abs(a[1]-4);
      };
      const vus=new Set();
      const choixAuto=catalogue.filter(a=>filtre(a[0])&&p.avis[photoActivite(a[0])]!==-1)
        .sort((a,b)=>Number(complet(b))-Number(complet(a))||scores(b)-scores(a)).filter(a=>{
          const i=photoActivite(a[0]);if(vus.has(i))return false;vus.add(i);return true;
        }).slice(0,4);
      suggestions.append(noeud('small','', 'Au choix • '+fmt(Math.ceil(reste/facteur))+' pas de plus ou une activité ci-dessous'));
      for(const [i,a] of choixAuto.entries()){
        const minutes=Math.min(temps||Infinity,Math.ceil(reste/cout(a)));
        if(minutes>1440)continue;
        const manque=Math.max(0,reste-minutes*cout(a));
        const b=action('',()=>{
          if(mode!=='plan')d.querySelector('[data-mode=plan]').click();
          d.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode==='plan')));
          show=false;choisirStandard(a);update();result.scrollIntoView({block:'nearest'});
        },'ac-btn ac-alt');
        illustrerActivite(b,a[0]);b.append(noeud('span','',(i===0?'★ Suggestion · ':'')+libelleActivite(a)),noeud('b','',minutes+' min'));
        suggestions.append(b);
        if(temps)suggestions.append(noeud('small','ac-guide',manque>0?
          '≈ '+fmt(minutes*cout(a))+' kcal · reste '+fmt(Math.ceil(manque))+' kcal (≈ '+fmt(Math.ceil(manque/facteur))+' pas)':
          'Objectif atteignable en '+minutes+' min'));

      }
      if(!choixAuto.length)suggestions.append(noeud('p','','Aucun sport avec ces filtres. Ajuste tes choix.'));
    }
    const ceil=x=>Math.ceil(Math.max(0,x-1e-8));
    function update(){
      const planifie=mode==='plan',active=!!selection||perso;
      const pas=steps.valueAsNumber,okPas=Number.isInteger(pas)&&pas>=0&&pas<=100000;
      const x=planifie?null:current(),items=lots.fait;
      const known=real?.sports||[],rate=poids*3.5/200,facteur=coutPas(plan,poids,taille),total=plan.total*facteur;
      const pending=x?items.concat(x):items;
      const fresh=pending.filter(a=>!known.some(b=>a.nom===b.nom&&a.min===b.min));
      const all=known.concat(fresh);
      const minutes=all.reduce((s,y)=>s+y.min,0);
      const sport=all.reduce((s,y)=>s+y.min*y.met*rate,0);
      const spent=(okPas?pas:0)*facteur+sport;
      const reste=Math.max(0,total-spent);
      const ok=total>0&&okPas&&minutes<=1440;
      const pct=ok?Math.min(100,Math.floor(spent/total*100+1e-8)):0;
      card.querySelector('.ac-fill').style.strokeDashoffset=100-pct;
      card.querySelector('strong').textContent=ok?pct+' %':'—';
      card.querySelector('b').textContent='Objectif · '+fmt(plan.total)+' pas / jour';
      card.querySelector('small').textContent=ok?fmt(spent)+' / '+fmt(total)+' kcal estimées':'—';
      card.querySelector('span').textContent=real?.incomplet?'Activité incomplète exclue du calcul':!ok?'':reste<1e-8?'Objectif atteint':fmt(ceil(reste/facteur))+' pas restants';
      steps.parentNode.firstChild.nodeValue=planifie?'Nombre de pas déjà réalisés':'Pas hors de cette activité';
      d.querySelector('#rm-act-label').textContent=planifie?'Activité pour atteindre mon objectif':'Activité réalisée';
      d.querySelector('[data-min-label]').hidden=planifie;
      add.hidden=planifie||!active;
      actions.hidden=planifie;
      const incompatible=anticiper();
      add.disabled=incompatible||!x||minutes>1440;
      send.hidden=planifie;send.disabled=planifie||incompatible||busy||!scope||!api||minutes>1440||(!items.length&&!x)||active&&!x||perso||items.some(y=>!parNom(y.nom));
      already.replaceChildren();
      if(known.length||items.length)already.append(noeud('b','','Activités déjà réalisées'));
      for(const y of known)already.append(noeud('span','','✓ '+libelleActivite([y.nom])+' · '+y.min+' min · Tracking'));
      if(planifie)already.append(plus);
      panier.replaceChildren();
      items.forEach((y,i)=>{
        const b=action(libelleActivite([y.nom])+' · '+y.min+' min   ×',()=>{items.splice(i,1);update()});
        b.setAttribute('aria-label','Retirer '+b.textContent);panier.append(b);
      });
      auto.hidden=!planifie;auto.disabled=!ok||reste<1e-8;
      auto.textContent=ok&&reste<1e-8?'Objectif atteint':'Compléter mon objectif';
      comparer(reste);
      proposer(reste,facteur);
      result.replaceChildren();
      if(!ok){result.textContent=minutes>1440?'La durée dépasse 24 h.':!okPas?'Renseigne tes pas de 0 à 100 000.':'Poids indisponible';return;}
      const met=perso?metMarche(vitesse.valueAsNumber,pente.valueAsNumber):selection?.[1];
      if(perso&&!met){result.textContent='Vitesse de 3 à 6 km/h et pente de 1 à 20 %.';return}
      if(!planifie&&active&&!x){result.textContent='Renseigne la durée réalisée.';return}
      const tile=(classe,label,value)=>{
        const t=noeud('div',classe);t.append(noeud('span','',label),noeud('strong','',value));result.append(t);
      };
      if(planifie){
        tile('ac-energy','🔥 Calories restantes à brûler',fmt(reste>1e-8?Math.max(1,reste):0)+' kcal');
        if(met)tile('ac-duration','Durée à prévoir',fmt(ceil(reste/(met*rate)))+' min');
      }else{
        tile('ac-energy','🔥 Pas et activités · estimation',fmt(spent)+' kcal');
        tile('ac-duration','Pas restants',fmt(ceil(reste/facteur))+' pas');
        result.append(action('Prévoir la suite',()=>d.querySelector('[data-mode=plan]').click()));
      }
    }
    d.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{
      if(mode===b.dataset.mode||busy)return;
      if(mode==='fait'&&(selection||perso)){
        const x=current();
        if(x&&!add.disabled)lots.fait.push(x);
        else if(mins.value){msg.textContent='Corrige la durée ou retire la sélection avant de changer de mode.';return}
      }
      mode=b.dataset.mode;trio.open=true;
      d.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===mode)));
      reset();show=false;panneau.hidden=true;met.setAttribute('aria-expanded','false');recherche.value='';msg.textContent='';update();
    }));
    d.addEventListener('input',function(e){if(e.target!==recherche)update();});
    d.querySelector('.rm-act-close').onclick=fermerActivite;
    
    window.addEventListener('nk-profil-pas',update);
    d.addEventListener('close',function(){window.removeEventListener('nk-profil-pas',update);if(dlgActivite===d){dlgActivite=null;d.remove();if(origine?.isConnected)origine.focus();}});
    update();
  }
  window.NK_ROADMAP_ACTIVITE = {strategie:strategieActivite,calcul:calculActivite,activites:activitesMET,rechercher:rechercherActivites,longueurPas:longueurPas,metMarche:metMarche,fermer:fermerActivite};
  function dernierPoids(d,n){
    for(let i=Math.min(n,104);i>0;i--){const p=poidsSemaine(d,i);if(p)return p;}
    const fields=d.cartes?.find(x=>/^poids$/i.test(x.t))?.champs;return poidsValide(fields?.find(x=>/^poids actuel$/i.test(x[0]))?.[1])??poidsValide(fields?.find(x=>/^poids initial$/i.test(x[0]))?.[1]);
  }
  function poidsSemaine(d, sem) {
    if (sem == null) return null;
    var p = (d.poids || []).find(function (x) { return numero(x.s) === sem; });
    var w = (d.semaines || []).find(function (x) { return numero(x.s) === sem; });
    var ligne = (w?.ch || []).find(function (c) { return /^(?:dernier )?poids(?: moyen)?$/i.test(c[0]); });
    return poidsValide(p?.p) ?? poidsValide(ligne?.[1]);
  }
  // Indicateur directionnel uniquement : aucune validation de l'amplitude.
  function sensPhase(phase, delta) {
    if (!Number.isFinite(delta)) return false;
    var valeur = Math.round(delta * 100) / 100;
    var ph = normPh(phase);
    if (/^(DEFICIT(?: CALORIQUE)?|PERTE DE GRAS)$/.test(ph)) return valeur < 0;
    if (/^(SURPLUS(?: CALORIQUE)?|PRISE DE MASSE)$/.test(ph)) return valeur > 0;
    return false;
  }
  function poids(esc, d, w) {
    var carte = (d.cartes || []).find(function (c) { return /^poids$/i.test(c.t); });
    function valeur(label) {
      return poidsValide(carte?.champs?.find(function (p) { return label.test(p[0]); })?.[1]);
    }
    var sem = numero(w?.s);
    var precedent = poidsSemaine(d, sem > 1 ? sem - 1 : null), actuel = poidsSemaine(d, sem);
    var initial = valeur(/^poids initial$/i);
    var dernier = valeur(/^dernier poids$/i) ?? actuel;
    if (dernier == null && sem != null) {
      for (var n = sem - 1; n >= 1 && dernier == null; n--) dernier = poidsSemaine(d, n);
    }
    var ecart = precedent != null && actuel != null ? actuel - precedent : null;
    var ecartPct = ecart != null ? ecart / precedent * 100 : null;
    var variation = initial != null && dernier != null ? dernier - initial : null;
    var pourcentage = variation != null ? variation / initial * 100 : null;
    var phase = w && /COURS/i.test(w.st || '') ? phaseDe(w) : '';
    return '<section class="rm-box" data-rm="poids"><section class="rm-poids-groupe"><h2 class="rm-metric-heading">Poids cette semaine&nbsp;' + emoji('⚖️') + '</h2><div class="rm-grid">' +
      cellule(esc, 'Poids S−1', format(precedent,'kg'),false,'previous') + cellule(esc, 'Poids actuel', format(actuel,'kg'),false,'current') +
      cellule(esc, 'Résultat', format(ecart,'kg',true), sensPhase(phase,ecart),'result') + cellule(esc, 'Variation en %', format(ecartPct,'%',true), sensPhase(phase,ecartPct),'week-percent') + '</div></section>' +
      '<section class="rm-poids-groupe"><h2>Poids depuis le début</h2><div class="rm-grid">' +
      cellule(esc, 'Poids initial', format(initial,'kg'),false,'initial') + cellule(esc, 'Poids actuel', format(dernier,'kg'),false,'latest') +
      cellule(esc, 'Résultat total', format(variation,'kg',true), sensPhase(phase,variation),'total-result') + cellule(esc, 'Variation en %', format(pourcentage,'%',true), sensPhase(phase,pourcentage),'percent-result') +
      '</div></section></section>';
  }

  var PH = { PRIMING: ['#FCE3A6', '#7A4A00'], DEFICIT: ['#F9CFCB', '#8A2A22'], SURPLUS: ['#CDEBCB', '#1F5E2B'], MAINTENANCE: ['#C3E8E6', '#11615C'], DELOAD: ['#E2D4F5', '#5B2A8C'] };
  function normPh(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u200b-\u200d\ufeff]/g,'').toUpperCase().trim().replace(/\s+/g,' '); }
  function pastille(esc, s) { var c = PH[normPh(s)]; return '<span class="rm-ph"' + (c ? ' style="background:' + c[0] + ';color:' + c[1] + '"' : '') + '>' + esc(s) + '</span>'; }
  function phaseDe(w) { var p = ''; (w?.ch || []).forEach(function (c) { if (normPh(c[0]) === 'PHASE') p = c[1]; }); return vide(p) ? '' : String(p).trim(); }
  function phaseBandeau(esc, d) {
    var S = d.semaines || [], cur = -1, i;
    for (i = 0; i < S.length; i++) if (/COURS/i.test(S[i].st)) { cur = i; break; }
    if (cur < 0) for (i = 0; i < S.length; i++) if (!/TERMIN/i.test(S[i].st) && phaseDe(S[i])) { cur = i; break; }
    if (cur < 0) return '';
    var ph = phaseDe(S[cur]); if (!ph) return '';
    var a = cur, b = cur;
    while (a > 0 && normPh(phaseDe(S[a - 1])) === normPh(ph)) a--;
    while (b < S.length - 1 && normPh(phaseDe(S[b + 1])) === normPh(ph)) b++;
    return { ph: ph, pos: cur - a + 1, tot: b - a + 1 };
  }

  // Comparaison des objectifs effectivement enregistrés, jamais une prescription.
  function changementsProgramme(a,b){
    if(!a||!b||!/TERMIN/i.test(a.st)||!/COURS/i.test(b.st)||numero(b.s)!==numero(a.s)+1)return [];
    var out=[];
    function ajout(nom,x,y,unite){if(x!=null&&y!=null&&x>0&&y>0&&x!==y)out.push({nom:nom,avant:x,apres:y,unite:unite});}
    macros.forEach(function(m,i){ajout(m[0],nombre(a.mesures?.nut?.[i]?.[1]),nombre(b.mesures?.nut?.[i]?.[1]),i===0?'kcal/j':'g/j');});
    ajout('Pas',nombre(a.mesures?.pas?.[1]),nombre(b.mesures?.pas?.[1]),'pas/sem');
    return out;
  }
  function heureSommeil(v){
    if(typeof v==='number'&&v>=0&&v<1)return v*1440;
    var m=/^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(v??'').trim());return m?+m[1]*60+ +m[2]:null;
  }
  function tendanceSommeil(d){
    var a=d?.champs?.findIndex(c=>/^coucher$/i.test(c.t)),b=d?.champs?.findIndex(c=>/^(lever|réveil|reveil)$/i.test(c.t));if(!(a>=0&&b>=0))return null;
    var valeurs=(d.v||[]).slice(0,7).map(function(r,i){var x=heureSommeil(r[a]),y=heureSommeil(r[b]);if(!d.validations?.[i]||x==null||y==null)return null;var n=(y-x+1440)%1440;return n>0&&n<=1080?n:null;});
    var debut=valeurs.slice(0,3).filter(x=>x!=null),fin=valeurs.slice(4,7).filter(x=>x!=null);if(debut.length<2||fin.length<2)return null;
    var moy=x=>x.reduce((a,b)=>a+b,0)/x.length;
    return {debut:Math.round(moy(debut)),fin:Math.round(moy(fin)),n:debut.length+fin.length};
  }
  /* Objectif d'activité d'un jour (kcal) : l'objectif hebdomadaire de la Roadmap divisé par 7. */
  function cibleActiviteJour(d,sem){var w=(d?.semaines||[]).find(function(x){return numero(x.s)===sem;}),c=w?mesuresActivite(w).cible:null;return c>0?c/7:null;}
  window.NK_ROADMAP_SUIVI={changementsProgramme,tendanceSommeil,cibleActiviteJour};

  /* ---------- Courbes poids et mensurations (bas de Roadmap) ---------- */
  (function(){var st=document.createElement('style');st.textContent='.rm-graph{--gc:var(--nk-prog,#819ec2)}.rm-graph>h2{margin:0 0 6px}.rm-g{margin:0 0 14px}.rm-g h3{margin:0 0 6px;font-size:14px;color:var(--nk-prog-text,#d4e4f6)}.rm-g svg{display:block;width:100%;height:auto;overflow:visible}.rm-g .ax{stroke:#3e454f;stroke-width:1}.rm-g .ln{fill:none;stroke:var(--gc);stroke-width:2.4;stroke-linejoin:round;stroke-linecap:round}.rm-g .pt{fill:#202225;stroke:var(--gc);stroke-width:2}.rm-g .pt.last{fill:var(--gc)}.rm-g text{fill:#b5b8be;font:600 10px system-ui,sans-serif}.rm-g text.v{fill:#e4e5e7;font-weight:800}.rm-g .ar{fill:var(--gc);opacity:.14}.rm-g-n{margin:6px 0 0;font-size:12.5px;color:#b5b8be}.rm-g-pills{display:flex;flex-wrap:nowrap;gap:3px;margin:0 0 8px}.rm-g-pills button{flex:1 1 auto;min-width:0;white-space:nowrap;letter-spacing:-.02em;min-height:34px;padding:4px 2px;border-radius:99px;border:1px solid var(--nk-prog-line,#6a829e);background:var(--nk-prog-dark,#233143);color:var(--nk-prog-text,#d4e4f6);font:700 11.5px system-ui,sans-serif}.rm-g-pills button[aria-pressed=true]{background:var(--nk-prog-bg,#344b65);border-color:var(--gc)}';document.head.appendChild(st);})();
  function fmtG(n,u){return (Math.round(n*10)/10).toFixed(1).replace('.',',')+(u?'\u00a0'+u:'');}
  function courbe(pts,unit){
    if(!pts.length)return '';
    var W=320,H=170,L=38,Rr=16,T=24,B=28,ys=pts.map(function(p){return p.y;}),mn=Math.min.apply(null,ys),mx=Math.max.apply(null,ys);
    if(mx-mn<0.6){var c=(mx+mn)/2;mn=c-.5;mx=c+.5;}else{var m=(mx-mn)*.12;mn-=m;mx+=m;}
    var xs=pts.map(function(p){return p.n;}),x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs);
    function X(n){return x1===x0?(L+(W-L-Rr)/2):L+(n-x0)/(x1-x0)*(W-L-Rr);}
    function Y(v){return T+(1-(v-mn)/(mx-mn))*(H-T-B);}
    var d=pts.map(function(p,i){return (i?'L':'M')+X(p.n).toFixed(1)+' '+Y(p.y).toFixed(1);}).join(' ');
    var area=pts.length>1?d+' L'+X(x1).toFixed(1)+' '+(H-B)+' L'+X(x0).toFixed(1)+' '+(H-B)+' Z':'';
    var o='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Courbe">';
    [mx,(mx+mn)/2,mn].forEach(function(v){var y=Y(v).toFixed(1);o+='<line class="ax" x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y+'" y2="'+y+'"/><text x="'+(L-4)+'" y="'+(+y+3)+'" text-anchor="end">'+(Math.round(v*10)/10).toFixed(1).replace('.',',')+'</text>';});
    const gid=unit==='kg'?'nc-weight-grad':'nc-size-grad';
    o+='<defs><linearGradient id="'+gid+'" x2="0" y2="1"><stop stop-color="var(--gc)" stop-opacity=".36"/><stop offset="1" stop-color="var(--gc)" stop-opacity="0"/></linearGradient></defs>';
    if(area)o+='<path class="ar" style="fill:url(#'+gid+');opacity:1" d="'+area+'"/>';
    if(pts.length>1)o+='<path class="ln" d="'+d+'"/>';
    var pas=Math.max(1,Math.ceil(pts.length/7));
    pts.forEach(function(p,i){var last=i===pts.length-1;o+='<circle class="pt'+(last?' last':'')+'" cx="'+X(p.n).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="'+(last?4.5:3.2)+'"/>';if((i%pas===0&&i<pts.length-Math.max(2,pas))||last||i===0)o+='<text x="'+X(p.n).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+p.l+'</text>';});
    var lp=pts[pts.length-1];
    return '<div class="nc-key"><strong>'+fmtG(lp.y,unit)+'</strong>'+(pts.length>1?'<span>'+(lp.y>ys[0]?'+':'')+fmtG(lp.y-ys[0],unit)+' depuis '+pts[0].l+'</span>':'')+'</div>'+o+'</svg>';
  }
  function court(l){var r=[[/nombril/i,'Nombril'],[/taille/i,'Taille'],[/pector|poitrine/i,'Pecs'],[/bras/i,'Bras'],[/cuisse/i,'Cuisses'],[/[ée]paule/i,'Épaules'],[/mollet/i,'Mollet']].find(function(x){return x[0].test(l);});return r?r[1]:l;}
  function pointsPoids(d){
    var nums={};(d.poids||[]).forEach(function(x){var n=numero(x.s);if(n!=null)nums[n]=1;});(d.semaines||[]).forEach(function(w){var n=numero(w.s);if(n!=null)nums[n]=1;});
    var pts=[];Object.keys(nums).map(Number).sort(function(a,b){return a-b;}).forEach(function(n){if(n<1)return;var p=poidsSemaine(d,n);if(p!=null)pts.push({n:n,l:'S'+n,y:p});});
    var carte=(d.cartes||[]).find(function(c){return /^poids$/i.test(c.t);});
    var ini=poidsValide(carte?.champs?.find(function(p){return /^poids initial$/i.test(p[0]);})?.[1]);
    if(ini!=null&&!pts.some(function(p){return p.n===0;}))pts.unshift({n:0,l:'S0',y:ini});
    return pts;
  }
  function graphes(v,d,scope,api){
    var box=v.querySelector('[data-rm-graph]');if(!box)return;
    var gp=box.querySelector('[data-rm-g-poids]'),gm=box.querySelector('[data-rm-g-mes]');
    var pp=pointsPoids(d);
    gp.innerHTML=pp.length?courbe(pp,'kg')+(pp.length<2?'<p class="rm-g-n">Ta courbe se dessinera dès ton deuxième poids.</p>':''):'<p class="rm-g-n">Pas encore de poids enregistré.</p>';
    var cle='nk_ph_mes'+scope,sel=null,mes=null;
    try{mes=JSON.parse(localStorage.getItem(cle)||'null');}catch(e){}
    function lignesOk(m){return (m&&Array.isArray(m.jalons)&&Array.isArray(m.lignes))?NK_MES.lignes(m).filter(function(l){return !/^poids/i.test(l.l)&&l.v.some(function(x){return x!=null;});}):[];}
    function tracer(){
      if(!gm.isConnected)return;
      var L=lignesOk(mes);
      if(!L.length){gm.innerHTML='<p class="rm-g-n">Tes mensurations apparaîtront ici après ton premier relevé (S0, S8, S16, S24).</p>';return;}
      if(!sel||!L.some(function(l){return l.l===sel;}))sel=(L.find(function(l){return /nombril|taille/i.test(l.l);})||L[0]).l;
      var l=L.find(function(x){return x.l===sel;}),pts=[];
      mes.jalons.forEach(function(j,i){if(l.v[i]!=null)pts.push({n:j,l:'S'+j,y:Number(l.v[i])});});
      gm.innerHTML='<div class="rm-g-pills">'+L.map(function(x){return '<button type="button" data-g="'+x.l.replace(/"/g,'')+'" aria-label="'+x.l.replace(/["&<>]/g,'')+'" aria-pressed="'+(x.l===sel)+'">'+court(x.l.replace(/[&<>]/g,''))+'</button>';}).join('')+'</div>'+courbe(pts,'cm')+(pts.length<2?'<p class="rm-g-n">Un seul relevé pour l’instant : la courbe se dessinera au prochain.</p>':'');
      gm.querySelectorAll('[data-g]').forEach(function(b){b.onclick=function(){sel=L.find(function(x){return x.l.replace(/"/g,'')===b.dataset.g;}).l;tracer();};});
    }
    tracer();
    /* Mensurations : une seule lecture, seulement quand la zone est visible, sinon le cache de l'onglet Photos. */
    var charge=false;
    function lire(){
      if(charge||(window.__nkMesT&&Date.now()-window.__nkMesT<300000&&mes))return;charge=true;window.__nkMesT=Date.now();
      api({a:'photo_mesures'},18000).then(function(r){if(r&&r.ok){mes=r;try{if(scope)localStorage.setItem(cle,JSON.stringify(r));}catch(e){}tracer();}}).catch(function(){});
    }
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting;})){io.disconnect();lire();}},{rootMargin:'200px'});io.observe(box);}
    else lire();
  }
  function dessiner(v, esc, api, scope, lireTracking, frais) {
    var d = R.data;
    if (!d) { v.innerHTML = '<h1>Roadmap</h1><div class="vide">Chargement…</div>'; return; }
    if (!d.ok) { v.innerHTML = '<h1>Roadmap</h1><div class="vide">Roadmap indisponible pour le moment.</div>'; return; }
    var semaines = d.semaines || [];
    var courante = semaines.find(function (w) { return /COURS/i.test(w.st); });
    var recent = semaines.filter(function (w) { return /TERMIN/i.test(w.st); }).reduce(function (a, b) {
      return !a || numero(b.s) > numero(a.s) ? b : a;
    }, null);
    var semaine = courante || recent;
    var titre = semaine?.s ? ' · Semaine ' + (numero(semaine.s) ?? semaine.s) : '';
    var inf = phaseBandeau(esc, d);
    var h = inf ? '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-bottom:8px"><h1 style="margin:0">Roadmap · Semaine ' + inf.pos + '/' + inf.tot + '</h1>' + pastille(esc, inf.ph) + '</div>' : '<h1>Roadmap' + esc(titre) + '</h1>';
    var programme = semaines.filter(function(w){return numero(w.s)>0 && (phaseDe(w) || /COURS|TERMIN/i.test(w.st));});
    var terminees=programme.filter(function(w){return /TERMIN/i.test(w.st);}).length;
    if(programme.length){
      h+='<section class="rm-box rm-aventure"><div class="rm-aventure-entete"><h2>Mon aventure NEYKRA</h2><span class="rm-aventure-compte"><strong>'+terminees+' / '+programme.length+'</strong> semaines terminées</span></div>';
      var pct=Math.min(100,Math.max(0,terminees/programme.length*100));
      // La position suit l’ordre réel des semaines du programme, pas la répartition des trois étiquettes.
      var jalons=[8,16,24].map(function(j){var index=programme.findIndex(function(w){return numero(w.s)===j;});return {j:j,index:index};}).filter(function(j){return j.index>=0;});
      h+='<div class="rm-parcours"><div class="rm-parcours-rail" role="progressbar" aria-label="Progression du programme" aria-valuemin="0" aria-valuemax="'+programme.length+'" aria-valuenow="'+terminees+'"><span class="rm-parcours-fill" style="--rm-pct:'+pct+'%"></span></div>';
      if(jalons.length) h+='<div class="rm-parcours-jalons" role="group" data-dense="'+(programme.length>32)+'" aria-label="Jalons du programme">'+jalons.map(function(j){var f=/TERMIN/i.test(programme[j.index].st),pos=(j.index+1)/programme.length*100;return '<span class="rm-jalon" data-jalon="'+j.j+'" data-atteint="'+f+'" style="--rm-pos:'+pos+'%"><span class="rm-jalon-point" aria-hidden="true">'+(f?'✓':'')+'</span><span class="rm-jalon-label">S'+j.j+'</span><span class="rm-jalon-texte"> : '+(f?'terminée':'non terminée')+'</span></span>';}).join('')+'</div>';
      h+='</div>';
      var mois=window.NK_MENSUEL?.periodes(d)||[], dernier=mois.at(-1);
      if(dernier) h+='<button class="rm-act-open" type="button" data-rm-mois="'+dernier.end+'">Mon récap · S'+dernier.start+' à S'+dernier.end+'</button>'+(mois.length>1?'<details style="margin-top:12px"><summary>Mes récapitulatifs précédents</summary>'+mois.slice(0,-1).reverse().map(function(m){return '<button class="s" type="button" style="width:100%;margin-top:8px" data-rm-mois="'+m.end+'">Semaines '+m.start+' à '+m.end+'</button>';}).join('')+'</details>':'');
      if(terminees===programme.length) {
        h+='<div class="rm-retro"><h2>Bravo pour ton parcours !</h2><p>'+terminees+' semaines renseignées et terminées.</p><details><summary>Revoir les étapes de mon programme</summary><ol>'+programme.map(function(w){return '<li>S'+numero(w.s)+' · '+esc(phaseDe(w)||'Semaine terminée')+'</li>';}).join('')+'</ol></details><button class="p" type="button" data-rm-story style="margin:12px 0">Revivre mon aventure</button><button type="button" data-rm-final style="display:block;width:100%;border:1px solid #435b78;background:transparent;color:inherit;border-radius:12px;padding:12px;font:inherit;min-height:44px">Revoir mes photos et mes progrès</button></div>';
      }
      h+='</section>';
    }
    var changements=changementsProgramme(recent,courante);
    if(changements.length)h+='<details class="rm-box" data-rm-programme><summary>🧪 Mon programme actualisé</summary><div class="rm-labo" aria-hidden="true">⚗️</div><h2>Semaine '+numero(recent.s)+' → '+numero(courante.s)+'</h2><p>Ton programme contient '+changements.length+' objectif(s) modifié(s). Voici les nouveaux repères enregistrés.</p><div class="lib">Synthèse automatique · objectifs du programme</div>'+changements.map(c=>cellule(esc,c.nom,format(c.avant,c.unite)+' → '+format(c.apres,c.unite))).join('')+'</details>';
    if(courante&&!window.NK_INDICATEURS_UI)h+='<details class="rm-box" data-rm-bio><summary>Mes tendances de récupération 🌙</summary><p class="lib" data-rm-bio-texte role="status">Ouvre pour consulter les horaires renseignés cette semaine.</p></details>';
    h+='<button type="button" class="nc-open" data-open-calendar><span>Voir mon calendrier d’entraînement</span><b>›</b></button><section class="rm-box" id="rm-regularite" ><h2>Mon calendrier d’entraînement ' + emoji('🏋️') + '</h2><p class="notes">Chargement…</p></section>';
    var strategie = (d.strat || []).filter(function (l) {
      return l && !/^(?:perdre|prendre|gagner|maintenir)\b/i.test(l.trim()) && !/poids de r[ée]f[ée]rence/i.test(l);
    });
    var planAct=strategieSemaine(d,courante,scope);
    const autre=strategie.filter(x=>!/option|strat[ée]gie.*[12]|pas\s*\/|neat/i.test(x)).map(x=>'<div class="rm-t">'+esc(x)+'</div>').join('');
    const blocStrat='<section class="rm-box rm-strat" data-rm="strategie"><h2>🧭 Stratégie et calculateur d’activité</h2>'+autre+(planAct?'<div class="rm-strat-options"><div class="rm-t rm-strat-option" data-rm-option="1"><strong>Option 1 · Pas</strong><br>'+entier.format(planAct.hebdo)+' pas / semaine · '+entier.format(planAct.total)+' pas / jour</div><div class="rm-t rm-strat-option" data-rm-option="2"><strong>Option 2 · Pas + activité</strong><br>'+entier.format(planAct.base)+' pas / jour + <span data-equivalence>—</span> kcal / jour</div></div><button type="button" class="rm-act-open" data-rm-activite>🚴 Calculer mon activité</button>':'<p class="rm-act-ref">Objectif de pas à définir pour la semaine.</p>')+'</section>';
    h += nutrition(courante || !semaine ? d.macros : null, semaine?.mesures || {}) + blocStrat + activite(semaine) + '<div class="nc-metrics">'+poids(esc,d,semaine);
    const mesure=c=>/mensuration|tour de taille|nombril/i.test(c.t);
    for(const c of (d.cartes||[]).filter(mesure))h+=cartes(esc,c.t,c.champs||[]);
    h+='</div>';
    (d.cartes || []).forEach(function (c) {
      if (!mesure(c)&&!/^(?:poids|activit[ée]|nutrition)\b/i.test(c.t)) h += cartes(esc,c.t,c.champs || []);
    });
    h += '<section class="rm-box rm-graph" data-rm-graph><h2>Mes courbes 📈</h2><div class="rm-g"><h3>Poids</h3><div data-rm-g-poids></div></div><div class="rm-g"><h3>Mensurations</h3><div data-rm-g-mes></div></div></section>';
    v.innerHTML = h;
    if(planAct){
      const cible=v.querySelector('[data-equivalence]'),sem=numero(courante.s),fallback=dernierPoids(d,sem),cache={};
      const afficher=kg=>{
        if(!cible.isConnected||R.scope!==scope)return;
        planAct.kg=kg;
        cible.textContent=kg?'≈ '+entier.format(Math.round((planAct.total-planAct.base)*coutPas(planAct,kg,d.tailleCm))):'—';
      };
      planAct.afficher=afficher;
      let saved;try{saved=JSON.parse(localStorage.getItem('nk_trk:'+scope))}catch{}
      afficher(poidsGlissant(saved,sem,fallback,cache));
      if(frais&&lireTracking&&!window.NK_TRACKING_PENDING?.())Promise.resolve().then(lireTracking).then(t=>{
        if(!window.NK_TRACKING_PENDING?.()&&jourActif(t,sem)>=0)afficher(poidsGlissant(t,sem,fallback,cache));
      }).catch(()=>{});
      if(!d.sexe&&!window.nkSexePas?.(scope))window.addEventListener('nk-profil-pas',()=>afficher(planAct.kg),{once:true});
    }
    try{graphes(v,d,scope,api);}catch(e){}
    window.NK_REGULARITE?.mountTraining(v.querySelector('#rm-regularite'),scope,api);
    var bio=v.querySelector('[data-rm-bio]');
    if(bio)bio.addEventListener('toggle',async function(){if(!bio.open)return;var p=bio.querySelector('[data-rm-bio-texte]');p.textContent='Chargement…';try{var t=await api({a:'tracking'});if(!bio.isConnected||R.scope!==scope)return;var r=numero(t.sem??t.semaine)===numero(courante.s)?tendanceSommeil(t):null;var fmt=n=>Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');p.textContent=r?'Temps entre coucher et lever : '+fmt(r.debut)+' en début de semaine → '+fmt(r.fin)+' en fin de semaine ('+r.n+' jours validés). Ce n’est pas une mesure du sommeil.':'Il manque des horaires validés en début et en fin de semaine.';}catch(_){if(bio.isConnected)p.textContent='Données indisponibles pour le moment.';}});
    v.querySelector('[data-rm-activite]')?.addEventListener('click',function(e){if(R.scope===scope && v.dataset.tab==='roadmap')ouvrirActivite(planAct,planAct.kg,numero(courante.s),esc,e.currentTarget,d.tailleCm,scope,api);});
    v.querySelectorAll?.('[data-rm-mois]')?.forEach(function(b){b.onclick=function(){var end=+b.dataset.rmMois;if(R.scope===scope)window.NK_MENSUEL?.ouvrir({roadmap:d,api,scope,periode:{start:end-3,end:end},isCurrent:()=>R.scope===scope&&v.isConnected&&v.dataset.tab==='roadmap'});};});
    v.querySelector('[data-rm-story]')?.addEventListener('click',function(){if(R.scope===scope)window.NK_PARCOURS_STORY?.ouvrir({roadmap:d,api,isCurrent:()=>R.scope===scope&&v.isConnected&&v.dataset.tab==='roadmap'});});
    v.querySelector('[data-rm-final]')?.addEventListener('click',function(){window.NK_OUVRIR?.('photos');});
  }

  window.NK_REPERE_ACTIVITE_JOUR = function(d,sem){
    var w=(d?.semaines||[]).find(x=>numero(x.s)===Number(sem)&&/COURS/i.test(x.st));
    if(!d?.ok||!w)return null;
    var m=mesuresActivite(w), plan=strategieActivite(d.strat||[]);
    if(!(m.ciblePas>0)&&plan){m.ciblePas=plan.total*7;m.cible=null}
    if(!(m.ciblePas>0))return null;
    if(plan&&Math.abs(plan.total*7-m.ciblePas)>0.01)plan=null;
    var calc=plan?calculActivite(plan,poidsSemaine(d,Number(sem)),0,1,0,d.tailleCm):null;
    // The existing weekly tracker supplies its paired kcal/steps reference. Do not mix a different strategy or week.
    var cible=m.cible>0?m.cible/7:calc?.kcal;
    var pasCible=m.ciblePas/7;
    return {cible:Number.isFinite(cible)&&cible>0?cible:null,parPas:Number.isFinite(cible)&&cible>0?cible/pasCible:null,pasCible:pasCible};
  };
  window.NK_REPERE_PAS = function(d,sem){var w=(d?.semaines||[]).find(x=>numero(x.s)===Number(sem)&&/COURS/i.test(x.st));return w?mesuresActivite(w):null;};
  window.rendreRoadmap = function (v, api, esc, scope, lireTracking) {
    if(R.scope!==scope){ fermerActivite(); window.NK_PARCOURS_STORY?.fermer(); window.NK_MENSUEL?.fermer(); R.scope=scope;R.data=null;if(scope)try{R.data=JSON.parse(localStorage.getItem(CLE+':'+scope)||'null');}catch(e){} }
    window.NK_INDICATEURS_UI?.invalider();
    var lecture=++R.lecture;
    dessiner(v,esc,api,scope,lireTracking,false);
    api({a:'roadmap'}).then(function(j){
      if(lecture!==R.lecture||R.scope!==scope)return;
      if(dlgActivite&&R.scope===scope){
        const w=j.semaines?.find(w=>/COURS/i.test(w.st));
        if(numero(w?.s)!==+dlgActivite.dataset.week||mesuresActivite(w).ciblePas!==+dlgActivite.dataset.goal)fermerActivite();
      }
      R.data=j;
      if(scope)try{localStorage.setItem(CLE+':'+scope,JSON.stringify(j));}catch(e){}
      if(v.isConnected&&v.dataset.tab==='roadmap')dessiner(v,esc,api,scope,lireTracking,true);
    }).catch(function(){
      if(lecture!==R.lecture||R.scope!==scope)return;
      if(!R.data&&v.isConnected&&v.dataset.tab==='roadmap'){R.data={ok:false};dessiner(v,esc,api,scope);}
    });
  };
})();
