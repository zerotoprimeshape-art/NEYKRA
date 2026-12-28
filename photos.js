// Les écritures restent positionnelles. Ne jamais compacter les tableaux envoyés.
window.NK_MES = (function () {
  const titre = c => String(c.titre || c.l || '').trim();
  const hanche = c => /hanche|fess/i.test(titre(c));
  function femme(m) {
    if (/^(h|m)/i.test(m.sexe || '')) return false;
    return /^f/i.test(m.sexe || '') || (m.champs || m.lignes || []).some(c => hanche(c) || /poitrine/i.test(titre(c)));
  }
  function cache(m,c) {
    return femme(m) && (!titre(c) || /^(?:tour (?:de |de la )?)?taille\b/i.test(titre(c)));
  }
  function label(m,c) {
    return femme(m) && hanche(c) ? 'Hanches / fesses' : titre(c);
  }
  function aide(m,c) {
    return femme(m) && hanche(c) ? '<small class="notes" style="display:block">Pieds joints, ruban horizontal au plus large des fesses, sans serrer.</small>' : '';
  }
  function lignes(m) {
    if (!m || !Array.isArray(m.lignes)) return [];
    return m.lignes.filter(l => !cache(m,l)).map(l => ({...l,l:label(m,l)}));
  }
  function guide(m) {
    const f = femme(m);
    if (!f && !/^(h|m)/i.test(m.sexe || '') && !m.champs.some(c => /pector|épaule|avant.bras/i.test(titre(c)))) return '';
    return '<button type="button" class="s" data-ruban="'+(f?'f':'h')+'" style="width:100%;margin:8px 0 14px;white-space:normal">📏 Où placer le mètre ruban ?</button>';
  }
  document.addEventListener('click', function(e) {
    const btn = e.target.closest?.('button[data-ruban]');
    if (!btn || document.querySelector('#nk-ruban')) return;
    const f = btn.dataset.ruban === 'f';
    const d = document.createElement('dialog');
    d.id = 'nk-ruban';
    d.setAttribute('aria-label','Guide des mensurations');
    d.style.cssText = 'padding:0;border:0;border-radius:16px;background:#121927;color:white;width:min(96vw,600px);max-width:96vw;max-height:92dvh;overscroll-behavior:contain';
    d.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;gap:8px;background:#121927;position:sticky;top:0"><b>Mes mensurations</b><button type="button" class="s" style="min-height:44px">Fermer</button></div>'+
      '<img style="display:block;width:100%;height:auto" src="ruban-'+(f?'f':'h')+'-v1.webp" alt="Ruban à hauteur du nombril, au plus large de la poitrine, du bras contracté et de la cuisse. '+
      (f?'Pieds joints, au plus large des fesses.':'Autour des deux épaules ensemble, au plus large de l’avant-bras et du mollet.')+'">'+
      '<p style="padding:0 14px 14px">Garde le ruban à plat, sans serrer. Reprends chaque mesure du même côté et au même endroit.</p>';
    d.querySelector('button').onclick = () => d.close();
    d.onclose = () => d.remove();
    document.body.appendChild(d);
    d.showModal();
  });
  return {cache,label,aide,lignes,guide};
})();
/* Onglet « Photos » : photos de suivi (4 poses), comparaison avant/après et visuels Instagram (carrousel 4:5 et story 9:16). */
(function () {
  'use strict';
  function monter(posing) {
  var POSES = posing ? [["front", "Front relax"], ["side", "Side relax"], ["back", "Back relax"], ["lats", "Front lat spread"], ["chest", "Side chest"], ["triceps", "Side triceps"], ["most", "Most muscular"], ["doublefront", "Double biceps de face"], ["backlats", "Back lat spread"], ["abs", "Abdos et cuisses"], ["hips", "Most muscular · mains sur les hanches"], ["doubleback", "Double biceps de dos"]] : [['face', 'Face'], ['dos', 'Dos'], ['profil', 'Profil'], ['bras', 'Profil bras tendu']];
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var FONT = '"Barlow Condensed","Arial Narrow","Roboto Condensed",Impact,sans-serif';
  var CLE = 'nk_ph', CLE_T = 'nk_ph_titre';
  var P = { liste: null, vides: [], revision: 0, lecture: 0, mes: null, prenom: '', a: '', b: '', titre: '', fmt: 'carrousel', cadre: 'remplir', vis: [], occupe: false, msg: '', envois: Object.create(null), chaine: Promise.resolve(), rangement: Promise.resolve() };
  var R = { v: null, api: null, esc: null };
  var LOGO = null;
  // Logo NEYKRA + devise (PNG blanc transparent, fourni par Jérôme) : logotype en haut, devise en dessous.
  var LOGO_SRC = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAdIAAABMCAMAAADupcaDAAADAFBMVEX///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////+/LkhhAAAAEHRSTlMAESIzRFVmd4iZqrvM3e7/dpUBFQAADuNJREFUeNrtXYeS7KgOveRgoP//b58SmI52p5l9U1Zt7e1p26CEOMiN+PfvoIMO+jFS32ta263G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';
  var st = document.createElement('style');
  st.textContent =
    '.ph-gt{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 8px}.ph-gt span{color:var(--mut);font-weight:600;font-size:14px}' +
    '.ph-g{padding:10px 0;border-top:1px solid var(--line)}.ph-g:first-of-type{border-top:0}' +
    '.ph-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ph-grid figure{margin:0;position:relative}' +
    '.ph-th{display:block;width:100%;min-height:160px;height:auto;object-fit:contain;border-radius:8px;background:var(--card2)}' +
    '.ph-vide{aspect-ratio:3/4;border-radius:8px;border:1px dashed var(--line);display:grid;place-items:center;color:var(--mut);font-size:12px}' +
    '.ph-remplacement{display:grid;place-items:center;align-content:center;gap:4px;width:100%;min-height:44px;aspect-ratio:3/4;padding:3px;border-radius:8px;border:1px dashed #6684a4;background:var(--card2);color:var(--acc2);text-align:center;font:700 11px var(--font);cursor:pointer}.ph-remplacement span{font-size:21px;line-height:1}.ph-remplacement:disabled{opacity:.55}.ph-remplacement:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}' +
    '.ph-grid figcaption{font-size:11px;color:var(--mut);text-align:center;margin-top:3px;line-height:1.2}' +
    '.ph-grid .ph-save{display:grid;place-items:center;margin:0 auto;width:44px;height:44px;min-height:44px;padding:0;border:none;background:none;cursor:pointer;color:var(--txt)}.ph-save span{display:grid;place-items:center;width:34px;height:30px;font-size:16px;background:var(--card2);border:1px solid var(--line);border-radius:10px}.ph-save:focus-visible{outline:2px solid var(--acc2)}' +
    '.ph-x{position:absolute;top:3px;right:3px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:16px;line-height:1;padding:0}' +
    '.ph-msg{min-height:20px;font-size:14px;color:var(--acc2);margin:10px 0 0}' +
    '.ph-vis{margin:14px 0 0}.ph-vis img{width:100%;display:block;border-radius:12px;border:1px solid var(--line)}' +
    '.ph-dl{display:grid;place-items:center;min-height:48px;border-radius:12px;background:var(--card2);border:1px solid var(--line);color:var(--txt);font:700 16px var(--font);text-decoration:none;padding:0 18px;margin-top:8px}' +
    '.ph-lb{position:fixed;top:0;left:0;right:0;bottom:0;z-index:99;background:#000;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}.ph-lb img{flex:0 0 100%;width:100%;height:100%;object-fit:contain;scroll-snap-align:center}' +
    '.ph-lbx{position:fixed;top:calc(env(safe-area-inset-top) + 12px);right:12px;z-index:100;width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.22);color:#fff;font-size:26px;line-height:1;padding:0}' +
    '.ph-ups{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 4px}.ph-up{display:grid;place-items:center;min-height:58px;border-radius:12px;background:#14171b;border:1px dashed #3a414a;color:#8a939d;font:600 15px var(--font);text-align:center;padding:8px;cursor:pointer}.ph-up-m{align-content:start;gap:6px}.ph-up-m img{width:100%;max-width:130px;aspect-ratio:6/13;object-fit:contain;background:#344458;border-radius:8px}.ph-remplacement.ph-m{position:relative;overflow:hidden;aspect-ratio:6/13;align-content:end;background:#344458;color:#fff;gap:0;padding:0 0 4px}.ph-remplacement.ph-m img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:.5}.ph-remplacement.ph-m span{position:relative;background:#0770F9;border-radius:99px 99px 0 0;width:80%}.ph-remplacement.ph-m{text-shadow:0 0 4px #000,0 0 4px #000}.ph-up.ok{background:rgba(34,197,94,.14);border:2px solid #22c55e;color:#4ade80}.ph-dt{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;-webkit-appearance:none;appearance:none;min-height:44px;padding:8px 12px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 16px var(--font);color-scheme:dark}.ph-cr{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}.ph-cp{font-size:13px;font-weight:700;color:var(--txt);margin-top:14px}.ph-grid figure{position:relative}' +
    '.ph-jalon{margin-top:14px;padding-top:12px;border-top:1px solid var(--line);scroll-margin-top:85px}.ph-jalon h3{margin:0 0 6px}' +
    '.ph-jalon details{margin-top:10px}.ph-mes-jalon{margin:8px 0}.ph-mes-jalon div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px;padding:5px 0;border-bottom:1px solid var(--line)}.ph-mes-jalon dd{margin:0}.ph-mes-jalon small{color:var(--mut)}' +
    '.ph-coach-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.ph-coach-grid .ph-th{aspect-ratio:3/4;min-height:0}.ph-coach-grid small{display:block;color:var(--mut);margin-top:3px}@media(max-width:600px){.ph-coach-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}}' +
    '.ph-cmp{margin-top:14px}.ph-cmp-stage{position:relative;width:100%;height:min(64vh,560px);min-height:220px;background:#090d13;border:1px solid var(--line);border-radius:12px;overflow:hidden;touch-action:pan-y;cursor:ew-resize;user-select:none}.ph-cmp-layer{position:absolute;inset:0;background:#090d13}.ph-cmp-layer img{display:block;width:100%;height:100%;object-fit:contain;object-position:center;pointer-events:none}.ph-cmp-before{z-index:1;clip-path:inset(0 calc(100% - var(--ph-position,50%)) 0 0)}.ph-cmp-line{z-index:2;position:absolute;top:0;bottom:0;left:var(--ph-position,50%);width:2px;background:#fff;transform:translateX(-50%);pointer-events:none}.ph-cmp-line span{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);display:grid;place-items:center;background:#eff6ff;color:#15233b;width:40px;height:40px;border-radius:50%;font-size:20px;box-shadow:0 2px 8px #0008}.ph-cmp-labels{display:flex;justify-content:space-between;font-size:13px;font-weight:700;color:var(--txt);margin:10px 0 6px}.ph-cmp-range{width:100%;min-height:44px;accent-color:var(--acc2);margin:0}.ph-cmp-range:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}.ph-cmp-controls{display:flex;gap:8px;align-items:center}.ph-cmp-controls button{min-height:44px;flex-shrink:0}.ph-cmp-stage[hidden],.ph-cmp-controls[hidden],.ph-cmp-retry[hidden]{display:none!important}.ph-cmp-status{min-height:1.3em;color:var(--mut);font-size:13px;margin:6px 0}.ph-cmp select{max-width:100%}' +
    '.ph-sel{width:100%;min-width:0;min-height:44px;padding:8px 12px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 16px var(--font);color-scheme:dark}';
  st.textContent += '.ph-cmp-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:8px auto;max-width:680px}.ph-cmp-modes button{min-width:0;min-height:44px;font:700 13px var(--font);padding:6px;border:1px solid var(--line);border-radius:9px;color:var(--txt);background:var(--card2)}.ph-cmp-modes button[aria-pressed=true]{border-color:var(--acc2);color:var(--acc2);background:var(--card)}.ph-cmp-modes button:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}.ph-cmp-stage.is-side{max-width:680px;margin-inline:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;height:auto;min-height:0;border:0;border-radius:0;background:transparent;overflow:visible;cursor:default;touch-action:auto;user-select:auto}.ph-cmp-stage.is-side .ph-cmp-layer{position:relative;inset:auto;min-width:0;aspect-ratio:3/5;max-height:560px;border:1px solid var(--line);border-radius:10px;overflow:hidden}.ph-cmp-stage.is-side .ph-cmp-before{order:-1;clip-path:none}.ph-cmp-stage.is-side .ph-cmp-line{display:none}.ph-cmp-labels.is-side{max-width:680px;margin-inline:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;font-size:12px;line-height:1.3;text-align:center}.ph-cmp-status:empty{display:none}';
  st.textContent += '.ph-cmp-modes{grid-template-columns:repeat(3,minmax(0,1fr))}.ph-cmp-modes button{font-size:clamp(11px,3vw,13px)}.ph-cmp-alignbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;max-width:680px;margin:6px auto}.ph-cmp-alignbar button,.ph-cmp-guide button{font-size:12px;padding:5px 9px;min-height:44px}.ph-cmp-alignbar span{font-size:12px;color:var(--acc2)}.ph-cmp-alignbar[hidden],.ph-cmp-guide[hidden],.ph-cmp-opacity[hidden],.ph-cmp-labels[hidden],.ph-cmp-marker[hidden],.ph-cmp-cursor[hidden]{display:none!important}.ph-cmp-stage.is-overlay{cursor:default;touch-action:pan-y}.ph-cmp-stage.is-overlay .ph-cmp-before{clip-path:none;opacity:var(--ph-alpha,.5)}.ph-cmp-stage.is-overlay .ph-cmp-line{display:none}.ph-cmp-layer img{transform-origin:0 0}.ph-cmp-opacity{max-width:680px;margin:8px auto;font-size:13px;font-weight:600}.ph-cmp-opacity label{display:block;color:var(--acc2);text-align:center}.ph-cmp-opacity>div{display:flex;align-items:center;gap:8px}.ph-cmp-opacity input{width:100%;min-width:0;min-height:44px;accent-color:var(--acc2)}.ph-cmp-guide{scroll-margin-top:76px;max-width:680px;margin:6px auto;border:1px solid var(--acc2);border-radius:10px;padding:8px;background:var(--card)}.ph-cmp-guide p{font-size:13px;line-height:1.35;min-height:2.7em;font-weight:700;margin:0 0 6px}.ph-cmp-guide>div{display:flex;gap:6px}.ph-cmp-stage.is-calibrating{max-width:680px;height:min(53vh,480px);margin-inline:auto;cursor:crosshair;touch-action:none}.ph-cmp-guide>div{flex-wrap:wrap}.ph-cmp-guide .ph-cmp-g2{margin-top:6px}.ph-cmp-guide #ph-cmp-ok{flex:1 1 150px;font-weight:800;background:#1f6b4d;border-color:#5ad5a3;color:#fff}.ph-cmp-guide #ph-cmp-ok:disabled{opacity:.45}.ph-cmp-guide #ph-cmp-back{font-weight:800}.ph-cmp-stage.is-calibrating .ph-cmp-before{clip-path:none;opacity:1}.ph-cmp-stage.is-calibrating[data-align-side=before] .ph-cmp-layer:not(.ph-cmp-before),.ph-cmp-stage.is-calibrating[data-align-side=after] .ph-cmp-before,.ph-cmp-stage.is-calibrating .ph-cmp-line{display:none}.ph-cmp-marker,.ph-cmp-cursor{position:absolute;width:18px;height:18px;border:2px solid #fff;box-shadow:0 0 0 2px #121a22;border-radius:50%;transform:translate(-50%,-50%);z-index:4;pointer-events:none}.ph-cmp-marker{background:#5ad5a3}.ph-cmp-cursor{border-color:#fbd88c;background:#ffffff20}.ph-cmp-stage:focus-visible{outline:2px solid var(--acc2);outline-offset:2px}';
  // Réduire les blancs neutres uniquement sur les exemples, sans modifier les fichiers photo.
  var fond = document.createElementNS('http://www.w3.org/2000/svg','svg');
  fond.setAttribute('aria-hidden','true');
  fond.style.cssText='position:absolute;width:0;height:0;pointer-events:none';
  fond.innerHTML = '<defs><filter id="nk-pose-soir" color-interpolation-filters="sRGB" x="0%" y="0%" width="100%" height="100%">'+
    '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 .204  0 0 0 0 .267  0 0 0 0 .345  -8 3 11 0 -4.18" result="fond"/>'+
    '<feGaussianBlur in="fond" stdDeviation="0.65" result="b"/><feComponentTransfer in="b" result="e"><feFuncA type="linear" slope="2.1"/></feComponentTransfer><feComposite in="e" in2="SourceGraphic" operator="atop"/></filter></defs>';
  if (!posing) document.body.appendChild(fond);
  st.textContent += '.ph-up-m img,.ph-remplacement.ph-m img{filter:url(#nk-pose-soir)}';
  if (!posing) document.head.appendChild(st);
  window[posing?'nkPosingPending':'nkPhotoPending']=()=>!!Object.keys(P.envois||{}).length;
  window.addEventListener('nk-prive-restaure',()=>{if(!P.scope||P.occupe)return;
    try{P.cmpMarks=cmpLoad(P.scope);P.titre=JSON.parse(localStorage.getItem(CLE_T+P.scope)||'""')}catch(_){}
  });
  if (!posing) window.nkPhotosFaites=(sem,sa)=>!!P.scope&&['face','dos','profil','bras'].every(pose=>
    (P.liste||[]).some(p=>p.pose===pose&&(p.jalon===sem||(p.jalon==null&&p.date===sa))));
  function scopePhotos(scope) {
    if (P.scope === scope && P.initialise) return;
    P.derniereListe=0;P.calendrier=null;
    preparation=0; P.lot=null;
    P.initialise = true;
    fermer();
    (P.vis || []).forEach(function(o) { URL.revokeObjectURL(o.url); });
    P.vis = []; P.th = Object.create(null); P.vol = Object.create(null); P.cmpPose = ''; P.cmpPct = 50; P.cmpMode = 'side'; P.cmpAlpha = 50; P.cmpMarks = cmpLoad(scope); if(P.cmpResize){P.cmpResize.disconnect();P.cmpResize=null;} P.msg = ''; P.occupe = false; P.envois = Object.create(null); P.chaine = Promise.resolve(); P.rangement = Promise.resolve(); P.s0 = null; P.s0open = false; P.s0err = ''; P.focus = '';
    P.scope = scope;
    P.bilan=null; P.apercus=Object.create(null); P.reprises=Object.create(null); P.debutPhotos = ''; P.liste = null; P.vides = []; P.mes = null; P.prenom = ''; P.titre = ''; P.a = ''; P.b = '';
    P.revision++;
    try {
      if (!scope) return;
      localStorage.removeItem(CLE + scope); // liste privée revalidée par le serveur
      P.mes = JSON.parse(localStorage.getItem('nk_ph_mes' + scope) || 'null');
      P.titre = JSON.parse(localStorage.getItem(CLE_T + scope) || '""') || '';
    } catch (e) {}
  }

  /* ---------- Outils ---------- */
  var calendrierParis = new Intl.DateTimeFormat('sv-SE', { timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit' });
  function dateIso(valeur, reference) {
    var texte = String(valeur ?? '').trim();
    var iso = /^(\d{4}-\d{2}-\d{2})(?:$|T)/.exec(texte);
    if (iso) return jourValide(iso[1]) ? iso[1] : '';
    var fr = /^(\d{1,2})[/,.-](\d{1,2})(?:[/,.-](\d{2}|\d{4}))?$/.exec(texte);
    if (!fr) return '';
    var annee = Number(reference.slice(0,4)), ans = fr[3] ? [Number(fr[3]) + (fr[3].length === 2 ? Math.floor(annee/100)*100 : 0)] :
      [annee-1,annee,annee+1];
    return ans.map(function (a) {
      return String(a) + '-' + fr[2].padStart(2,'0') + '-' + fr[1].padStart(2,'0');
    }).filter(jourValide).sort(function (a,b) {
      return Math.abs(Date.parse(a)-Date.parse(reference)) - Math.abs(Date.parse(b)-Date.parse(reference));
    })[0] || '';
  }
  function jourValide(date) {
    return /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) &&
      new Date(date).toISOString().slice(0,10) === date;
  }
  function jourIso(iso, n) {
    var d = new Date(iso + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0,10);
  }
  function samediSemaine(tracking, semaine) {
    if (!semaine || Number(String(tracking?.sem ?? tracking?.semaine).match(/\d+/)?.[0]) !== semaine) return '';
    var samedi = (tracking.jours || []).find(function (j) {
      return /^sam(?:edi)?\b/i.test(String(j.nom).trim());
    });
    var date = dateIso(samedi?.date, calendrierParis.format(new Date()));
    return date && new Date(date + 'T12:00:00Z').getUTCDay() === 6 ? date : '';
  }
  function pesee(valeur) {
    var n = Number(String(valeur ?? '').replace(',', '.').trim());
    return n >= 25 && n <= 400 ? n : null;
  }
  function moyennePoids(samedi, tracking, mesures, semaine) {
    var debut = jourIso(samedi, -6), poids = new Map();
    var col = tracking?.champs?.findIndex(function (c) {
      return c.c === 'I' || /^poids(?:\s*\(kg\))?$/i.test(String(c.t).trim());
    });
    if (samediSemaine(tracking, semaine) === samedi && col >= 0 && Array.isArray(tracking.v)) {
      (tracking.jours || []).forEach(function (jour,i) {
        var date = dateIso(jour.date, samedi), n = pesee(tracking.v[i]?.[col]);
        if (date && date >= debut && date <= samedi && n != null) poids.set(date,n);
      });
    } else {
      (mesures?.p7 || []).forEach(function (x) {
        var date = dateIso(x.d, samedi), n = pesee(x.p);
        if (date && date >= debut && date <= samedi && n != null) poids.set(date,n);
      });
    }
    if (!poids.size) return null;
    return Array.from(poids.values()).reduce(function (a,b) { return a+b; },0) / poids.size;
  }
  function dateDepot() {
    if(posing)return P.bilan?.date||'';
    var fin = samediSemaine(R.tracking, R.semaine) || samediSemaine(R.repas, R.semaine);
    if (!P.debutPhotos) return '';
    if (Number(R.semaine) === 1 || Number(R.semaine) === 0) return P.debutPhotos;
    return fin && fin >= P.debutPhotos ? fin : '';
  }
  function dateCourte(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + MOIS[Number(p[1]) - 1] + ' ' + p[0]; }
  function kg(p) { return (Math.round(p * 10) / 10).toFixed(1).replace('.', ','); }
  function semaines(a, b) { return Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 6048e5)); }
  function sousTitre(av, ap) {
    var s = semaines(av.date, ap.date), dur = s < 8 ? s + (s > 1 ? ' semaines' : ' semaine') : Math.round(s / 4.33) + ' mois';
    if (av.poids == null || ap.poids == null) return 'En ' + dur;
    var d = Math.round((ap.poids - av.poids) * 10) / 10;
    if (d === 0) return 'Poids stable en ' + dur;
    return (d < 0 ? '- ' : '+ ') + Math.abs(d).toFixed(1).replace('.', ',') + ' kg en ' + dur;
  }
  function groupes(inclureVides) {
    var g = {};
    if (inclureVides) P.vides.forEach(function (p) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(p.date)) g[p.date] = { date: p.date, poses: {}, poids: p.poids ?? null, jalon: p.jalon };
    });
    (P.liste || []).forEach(function (p) {
      var o = g[p.date] || (g[p.date] = { date: p.date, poses: {}, poids: null, jalon: p.jalon });
      o.poses[p.pose] = p;
      if (p.jalon != null) o.jalon = p.jalon;
      if (p.poids != null && o.poids == null) o.poids = p.poids;
    });
    return Object.keys(g).sort().map(function (k) {
      var groupe = g[k];
      var moyenne = jourValide(k) ? moyennePoids(k, R.tracking, P.mes, R.semaine) : null;
      if (groupe.jalon !== 0 && moyenne != null) groupe.poids = moyenne;
      return groupe;
    });
  }
  function semLib(g) {
    if(posing && g.jalon==null)return 'Hors jalon';
    if (g.jalon != null) return 'Semaine ' + g.jalon;
    var tous = groupes(true);
    var avecJalon = tous.filter(function (x) { return x.jalon != null; });
    if (avecJalon.length) return 'Hors jalon';
    var premier = tous[0];
    return premier ? 'Semaine ' + Math.max(0, Math.round((Date.parse(g.date)-Date.parse(premier.date))/6048e5)) : '';
  }
  var JALONS = [8, 16, 24];
  function photosJalon(liste, sem) {
    var poses = {};
    (liste || []).forEach(function (p) {
      if (p.jalon == null || Number(p.jalon) !== sem || !p.id || !POSES.some(function (pose) { return pose[0] === p.pose; })) return;
      var precedent = poses[p.pose];
      if (!precedent || p.date > precedent.date) poses[p.pose] = p;
    });
    return poses;
  }
  function avancement(liste, sem) {
    var poses = photosJalon(liste, sem);
    var restantes = POSES.filter(function (p) { return !poses[p[0]]; }).map(function (p) { return p[1]; });
    var total = POSES.length - restantes.length;
    return total + ' pose' + (total === 1 ? '' : 's') + ' sur '+POSES.length +
      (restantes.length === 0 ? ' · Complet' : restantes.length === 1 ? ' · ' + restantes[0] + ' manquant' + (restantes[0] === 'Face' ? 'e' : '') :
        ' · Poses manquantes : ' + restantes.join(', '));
  }
  function mensurationsJalon(esc, m, sem) {
    if (!m || !Array.isArray(m.jalons) || !Array.isArray(m.lignes)) return '';
    var col = m.jalons.indexOf(sem);
    if (col < 0) return '';
    var contenu = NK_MES.lignes(m).filter(function (l) { return l.v[col] != null; }).map(function (l) {
      var u = /^poids/i.test(l.l) ? ' kg' : ' cm', x = l.v[col];
      var d = l.v[0] == null ? null : Math.round((x - l.v[0]) * 10) / 10;
      return '<div><dt>' + esc(l.l) + '</dt><dd>' + kg(x) + u +
        (d == null ? '' : ' <small>(' + (d > 0 ? '+' : d < 0 ? '−' : '') + kg(Math.abs(d)) + u + ' depuis S0)</small>') + '</dd></div>';
    }).join('');
    return contenu ? '<dl class="ph-mes-jalon">' + contenu + '</dl>' : '<p class="notes">Aucune mensuration renseignée pour S' + sem + '.</p>';
  }
  function groupe(date) { return groupes().find(function (g) { return g.date === date; }); }
  function cachePhotos() { /* Ne pas persister les identifiants de photos. */ }
  function msg(t) { P.msg = t; if (R.v) Array.prototype.forEach.call(R.v.querySelectorAll('.ph-msg'), function (e) { e.textContent = t; });
    try { var to = document.getElementById('toast'); if (to && t) { to.textContent = t; to.hidden = false; clearTimeout(msg.t); msg.t = setTimeout(function () { to.hidden = true; }, 4500); } } catch (e) {} }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === (posing?'posing':'photos'); }

  /* ---------- Mémoire locale des images (IndexedDB) ---------- */
  // Versionner les images Posing sans invalider les envois hors ligne.
  function cleImage(scope,id){return scope+(posing?':hd2:':':')+id;}
  function bd() {
    if (!bd.p) bd.p = new Promise(function (ok, ko) {
      try { var r = indexedDB.open('nk_photos', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); }; } catch (e) { ko(e); }
    });
    return bd.p;
  }
  function bdLire(k) { return bd().then(function (d) { return new Promise(function (ok) { var q = d.transaction('p').objectStore('p').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function bdEcrire(k, v) { return bd().then(function (d) { return new Promise(function (ok) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }
  function bdSuppr(k) { return bd().then(function (d) { return new Promise(function (ok) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(k); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }

  var enCours = 0, attente = [];
  function limiter(fn) {
    return new Promise(function (ok, ko) {
      var go = function () { enCours++; fn().then(ok, ko).then(function () { enCours--; var n = attente.shift(); if (n) n(); }); };
      if (enCours < 4) go(); else attente.push(go);
    });
  }
  function raster(s) { return typeof s === 'string' && /^data:image\/(?:jpeg|jpg|png|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(s); }
  // Une lecture par image, même si le comparateur et la grille la demandent ensemble.
  const originaux = new Map();
  function donnee(id, source) {
    const key=JSON.stringify([P.scope,P.revision,id]);
    if(!originaux.has(key))originaux.set(key,lireOriginal(id,source).finally(()=>originaux.delete(key)));
    return originaux.get(key);
  }
  function lireOriginal(id, source) {
    var scope = P.scope, api = source || R.api, revision = P.revision, cle = scope && cleImage(scope,id);
    function valide() { if (scope !== P.scope || revision !== P.revision || !P.liste?.some(p=>p.id===id)) throw Error('photo périmée'); }
    return (cle ? bdLire(cle) : Promise.resolve(null)).then(function (d) {
      valide(); if (raster(d)) return d;
      return limiter(function () { return Promise.resolve().then(function () { valide(); return api({ a: 'photo_donnee', id: id }, 20000); }); }).then(function (r) {
        valide(); if (!raster(r.data)) throw Error('image indisponible'); if (cle) bdEcrire(cle, r.data); return r.data;
      });
    });
  }
  function image(src) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ko(new Error('image')); }; i.src = src; }); }
  // Exporter le fichier du jalon, jamais la miniature ni le modèle.
  async function enregistrerPhoto(b) {
    const scope=P.scope, id=b.dataset.savePhoto, icon=b.querySelector('span');
    const vue=R.v, revision=P.revision;
    const valide=()=>vue===R.v&&vue.isConnected&&actif()&&P.revision===revision&&P.scope===scope&&P.liste?.some(p=>p.id===id);
    if(b.disabled||!valide())return;
    b.disabled=true;icon.textContent='⏳';
    try {
      const src=await donnee(id);
      if(!valide())return;
      const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
      if(ios){
        fermer();
        const d=document.createElement('dialog'), im=new Image(), hint=document.createElement('p'), close=document.createElement('button');
        d.id='ph-enregistrer';
        d.style.cssText='max-width:94vw;background:#111720;color:white;text-align:center;border:0;border-radius:16px;padding:14px';
        hint.textContent='Maintiens le doigt sur la photo, puis choisis « Enregistrer dans Photos ».';
        d.setAttribute('aria-label','Enregistrer la photo');
        im.alt='Photo à enregistrer';
        im.style.cssText='display:block;margin:auto;max-width:82vw;max-height:62vh;-webkit-touch-callout:default!important;user-select:auto;pointer-events:auto';
        im.src=src;
        close.textContent='Fermer';close.onclick=()=>d.close();
        d.onclose=()=>d.remove();
        d.append(hint,im,close);document.body.appendChild(d);d.showModal();
        return;
      }
      const mime=src.slice(5,src.indexOf(';')).toLowerCase().replace('image/jpg','image/jpeg');
      const ext=mime==='image/jpeg'?'jpg':mime.slice(6);
      const bytes=Uint8Array.from(atob(src.slice(src.indexOf(',')+1)),c=>c.charCodeAt(0));
      const file=new File([bytes],b.dataset.nom+'.'+ext,{type:mime});
      telecharger(file,file.name);
    }catch(e){if(valide())msg('Photo indisponible. Vérifie ta connexion et réessaie.');}
    finally{icon.textContent='💾';b.disabled=false;}
  }
  function telecharger(blob,nom){
    const lien=document.createElement('a'),url=URL.createObjectURL(blob);
    lien.href=url;lien.download=nom;document.body.appendChild(lien);
    try{lien.click();}finally{lien.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
  }
  function listeLot(g){
    return POSES.map(([pose])=>g?.poses[pose]).filter(p=>p?.id);
  }
  function fichierLot(src,p){
    const type=src.slice(5,src.indexOf(';')).toLowerCase().replace('image/jpg','image/jpeg');
    const name=['NEYKRA',posing?'Posing':'Photos',p.date,p.pose].join('-')+'.'+(type==='image/jpeg'?'jpg':type.slice(6));
    const data=atob(src.slice(src.indexOf(',')+1)),bytes=new Uint8Array(data.length);
    for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
    return {name,bytes,type};
  }
  function panneauLot(files,valide,mode){
    fermer();
    const d=document.createElement('dialog'),info=document.createElement('p'),ferme=document.createElement('button');
    d.id='ph-lot';d.setAttribute('aria-label','Enregistrer les images');
    d.style.cssText='max-width:92vw;max-height:85vh;overflow:auto;background:#111720;color:white;text-align:center;border:0;border-radius:16px;padding:14px';
    info.textContent=mode==='pret'?'Tes photos sont prêtes. Choisis « Enregistrer les images » dans le menu du téléphone.':'Cet appareil ne permet pas cet enregistrement groupé. Enregistre chaque image séparément.';
    d.append(info);
    const urls=[];
    const bouton=(nom,fn)=>{
      const b=document.createElement('button');b.textContent=nom;b.className='s';b.style.cssText='width:100%;margin:5px 0;min-height:44px';
      b.onclick=()=>{if(!valide()){d.close();return;}fn();};d.append(b);
    };
    if(mode==='pret')bouton('Enregistrer les '+files.length+' images',()=>{d.close();partageImages(files,valide,true);});
    else files.forEach(f=>{
      if(/iPhone|iPod|iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){
        const im=new Image();im.src=URL.createObjectURL(f);urls.push(im.src);im.alt=f.name;
        im.style.cssText='width:100%;-webkit-touch-callout:default!important';d.append(im);
      }else bouton(f.name,()=>telecharger(f,f.name));
    });
    ferme.textContent='Fermer';ferme.onclick=()=>d.close();d.append(ferme);
    d.onclose=()=>{urls.forEach(u=>URL.revokeObjectURL(u));d.remove();};
    document.body.appendChild(d);d.showModal();
  }
  async function partageImages(files,valide,relance=false){
    if(!valide())return;
    if(!navigator.share||(navigator.canShare&&!navigator.canShare({files})))return panneauLot(files,valide,'individuel');
    if(!relance&&navigator.userActivation?.isActive===false)return panneauLot(files,valide,'pret');
    try{await navigator.share({files});}
    catch(e){
      if(e.name==='AbortError'||!valide())return;
      panneauLot(files,valide,!relance&&e.name==='NotAllowedError'?'pret':'individuel');
    }
  }
  async function sauverLot(btn){
    const date=btn.dataset.lot,scope=P.scope,revision=P.revision,vue=R.v;
    const photos=listeLot(groupe(date)),total=photos.length;
    if(P.lot||!total||!scope||!jourValide(date))return;
    const lot=P.lot={date,nb:0};
    const courant=()=>actif()&&vue===R.v&&vue.isConnected&&scope===P.scope&&revision===P.revision&&
      window.NK_ACCESS_READY?.()&&photos.every(p=>groupe(date)?.poses[p.pose]?.id===p.id);
    const valide=()=>P.lot===lot&&courant();
    function progres(){
      vue.querySelectorAll('[data-lot]').forEach(b=>{
        b.disabled=!!P.lot;
        b.textContent=P.lot&&b.dataset.lot===date?'Préparation · '+lot.nb+'/'+total:b.dataset.libelle;
      });
    }
    progres();
    try{
      const lignes=await Promise.all(photos.map(async p=>{
        if(!valide())throw Error('session');
        const src=await donnee(p.id);
        if(!valide())throw Error('session');
        lot.nb++;progres();return fichierLot(src,p);
      }));
      if(!valide()||listeLot(groupe(date)).length!==total)return;
      const files=lignes.map(({bytes,name,type})=>new File([bytes],name,{type}));
      await partageImages(files,courant);
    }catch(e){
      if(P.lot===lot&&actif()&&scope===P.scope&&vue===R.v&&e.name!=='AbortError')msg('Lot interrompu. Vérifie les photos et réessaie.');
    }finally{
      if(P.lot===lot){P.lot=null;if(vue===R.v&&actif())progres();}
    }
  }

  function miniature(id, source) {
    var scope = P.scope, revision = P.revision, cle = scope && cleImage(scope,id) + 't8';
    function valide() { if (scope !== P.scope || revision !== P.revision || !P.liste?.some(p=>p.id===id)) throw Error('photo périmée'); }
    return (cle ? bdLire(cle) : Promise.resolve(null)).then(function (m) {
      valide(); if (raster(m)) return m;
      return donnee(id, source).then(image).then(function (i) {
        valide();
        var k = Math.min(1, 800 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        var s = c.toDataURL('image/jpeg', 0.85); if (cle) bdEcrire(cle, s); return s;
      });
    });
  }
  /* Rognage automatique à l'envoi : repère le corps (pixels colorés ou sombres sur fond clair) et garde une marge d'environ 1,5 % de sa hauteur autour (≈ 2-3 cm). Renvoie null (photo gardée entière) si la détection n'est pas fiable ou si la photo est déjà serrée. */
  function rognerCorps(img) {
    try {
      var W = img.naturalWidth, H = img.naturalHeight, k = 320 / Math.max(W, H), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
      var d = g.getImageData(0, 0, w, h).data, col = [], row = [], i, X, Y;
      for (i = 0; i < w; i++) col[i] = 0; for (i = 0; i < h; i++) row[i] = 0;
      for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
        var o = (Y * w + X) * 4, r = d[o], gg = d[o + 1], b = d[o + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        if ((mx ? (mx - mn) / mx : 0) > 0.28 || 0.299 * r + 0.587 * gg + 0.114 * b < 110) { col[X]++; row[Y]++; }
      }
      var x0 = -1, x1 = -1, y0 = -1, y1 = -1;
      for (X = 0; X < w; X++) if (col[X] >= h * 0.04) { if (x0 < 0) x0 = X; x1 = X; }
      for (Y = 0; Y < h; Y++) if (row[Y] >= w * 0.03) { if (y0 < 0) y0 = Y; y1 = Y; }
      if (x0 < 0 || y0 < 0 || (x1 - x0) < w * 0.15 || (y1 - y0) < h * 0.4) return null;
      var bx0 = x0 / w * W, bx1 = (x1 + 1) / w * W, by0 = y0 / h * H, by1 = (y1 + 1) / h * H;
      var m = Math.max(4, (by1 - by0) * 0.015);
      var rx0 = Math.max(0, bx0 - m), rx1 = Math.min(W, bx1 + m), ry0 = Math.max(0, by0 - m), ry1 = Math.min(H, by1 + m);
      if ((rx1 - rx0) * (ry1 - ry0) > W * H * 0.85) return null;
      return { x: rx0, y: ry0, w: rx1 - rx0, h: ry1 - ry0 };
    } catch (e) { return null; }
  }
  function reduire(f) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(f), i = new Image();
      i.onload = function () {
        /* Photo entière : le serveur détecte la personne et la recadre au format exact de la case du classeur. */
        var sx = 0, sy = 0, sw = i.naturalWidth, sh = i.naturalHeight;
        var k = Math.min(1, (posing?1500:1800) / Math.max(sw, sh)), c = document.createElement('canvas');
        c.width = Math.round(sw * k); c.height = Math.round(sh * k);
        c.getContext('2d').drawImage(i, sx, sy, sw, sh, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); var jpeg=c.toDataURL('image/jpeg',0.85); if(posing&&jpeg.length>2550000)jpeg=c.toDataURL('image/jpeg',0.65);ok(jpeg);
      };
      i.onerror = function () { URL.revokeObjectURL(u); ko(new Error('format')); };
      i.src = u;
    });
  }

  /* ---------- Visuels (canvas) ---------- */
  function logoPret() { return LOGO ? Promise.resolve() : image(LOGO_SRC).then(function (i) { LOGO = i; }); }
  logoPret().catch(function () {});
  function polices() {
    var lg = logoPret().catch(function () {});
    if (!document.fonts || !document.fonts.load) return lg;
    return Promise.all([
      lg,
      document.fonts.load('800 100px Montserrat', 'AVANT/APRÈS'),
      document.fonts.load('100px Anton', 'ÉÔÈ0123456789 kg'),
      document.fonts.load('italic 600 40px "Roboto Condensed"', '0123456789 OCT.'),
      document.fonts.load('italic 800 100px "Barlow Condensed"', 'ÉÔÈéèô0123456789 kgJ'),
      document.fonts.load('italic 500 40px "Barlow Condensed"', 'ÉÔÈéèô0123456789 .jan'),
      document.fonts.load('600 31px Manrope', '0123456789,+−')
    ]).catch(function () {});
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function couvrir(x, img, a, b, w, h, haut) {
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    x.drawImage(img, a + (w - dw) / 2, b + (h - dh) * haut, dw, dh);
  }
  // Flou obtenu par réduction puis agrandissement (le filtre canvas n'existe pas partout sur iPhone).
  function flou(img, w, h) {
    var c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w / 16)); c.height = Math.max(8, Math.round(h / 16));
    var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; couvrir(x, img, 0, 0, c.width, c.height, 0.3); return c;
  }
  function fond(x, W, H, img) {
    x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H);
    if (img) { x.imageSmoothingQuality = 'high'; var cr = cible(img, W / H); x.imageSmoothingQuality = 'high'; x.drawImage(img, cr.x, cr.y, cr.w, cr.h, 0, 0, W, H); }
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(12,12,12,.80)'); g.addColorStop(0.5, 'rgba(18,18,18,.80)'); g.addColorStop(1, 'rgba(8,8,8,.88)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  // Recadrage automatique : repère le corps (pixels colorés ou sombres sur le rideau clair) et cadre serré au ratio demandé.
  function cible(img, ratio) {
    cible.box = null;
    var W = img.naturalWidth, H = img.naturalHeight, cw0 = Math.min(W, H * ratio), ch0 = cw0 / ratio;
    if (ch0 > H) { ch0 = H; cw0 = H * ratio; }
    var def = { x: (W - cw0) / 2, y: (H - ch0) * 0.25, w: cw0, h: ch0 };
    try {
      var k = 160 / Math.max(W, H), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
      var d = g.getImageData(0, 0, w, h).data, col = [], row = [], i, X, Y;
      for (i = 0; i < w; i++) col[i] = 0; for (i = 0; i < h; i++) row[i] = 0;
      for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++) {
        var o = (Y * w + X) * 4, r = d[o], gg = d[o + 1], b = d[o + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
        if ((mx ? (mx - mn) / mx : 0) > 0.28 || 0.299 * r + 0.587 * gg + 0.114 * b < 110) { col[X]++; row[Y]++; }
      }
      var x0 = -1, x1 = -1, y0 = -1, y1 = -1;
      for (X = 0; X < w; X++) if (col[X] >= h * 0.04) { if (x0 < 0) x0 = X; x1 = X; }
      for (Y = 0; Y < h; Y++) if (row[Y] >= w * 0.03) { if (y0 < 0) y0 = Y; y1 = Y; }
      if (x0 < 0 || y0 < 0 || (x1 - x0) < w * 0.15 || (y1 - y0) < h * 0.4) return def;
      var bx0 = x0 / w * W, bx1 = (x1 + 1) / w * W, by0 = y0 / h * H, by1 = (y1 + 1) / h * H, bw = bx1 - bx0, bh = by1 - by0;
      var ch = bh * 1.1, cw = ch * ratio;
      if (cw < bw * 1.12) { cw = bw * 1.12; ch = cw / ratio; }
      if (cw > W) { cw = W; ch = cw / ratio; }
      if (ch > H) { ch = H; cw = ch * ratio; }
      cible.box = { x0: bx0, x1: bx1, y0: by0, y1: by1 };
      var cx = (bx0 + bx1) / 2, top = by0 - bh * 0.075;
      return { x: Math.max(0, Math.min(W - cw, cx - cw / 2)), y: Math.max(0, Math.min(H - ch, top)), w: cw, h: ch };
    } catch (e) { return def; }
  }
  function cadre(x, img, a, b, w, h, mode, couleur, ep) {
    ep = ep || 4;
    x.save(); rr(x, a, b, w, h, 10); x.clip();
    x.fillStyle = '#111'; x.fillRect(a, b, w, h);
    if (mode === 'entier') {
      x.imageSmoothingQuality = 'high'; x.drawImage(flou(img, w, h), a, b, w, h);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a, b, w, h);
      var k = Math.min(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      x.drawImage(img, a + (w - dw) / 2, b + (h - dh) / 2, dw, dh);
    } else { var cr = cible(img, w / h); x.imageSmoothingQuality = 'high'; x.drawImage(img, cr.x, cr.y, cr.w, cr.h, a, b, w, h); }
    x.restore();
    x.lineWidth = ep; x.strokeStyle = couleur; rr(x, a + ep / 2, b + ep / 2, w - ep, h - ep, 9); x.stroke();
  }
  function texte(x, t, cx, y, taille, poids, couleur, maxL) {
    var s = taille; x.font = 'italic ' + poids + ' ' + s + 'px ' + FONT;
    if (maxL) while (x.measureText(t).width > maxL && s > 40) { s -= 4; x.font = 'italic ' + poids + ' ' + s + 'px ' + FONT; }
    x.fillStyle = typeof couleur === 'function' ? couleur(s) : couleur; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(t, cx, y);
  }
  // Logotype NEYKRA tracé en vectoriel (E en trois barres, R ouvert, A sans barre).
  // Le logo vient toujours du fichier officiel : aucune imitation n'est dessinée.
  function marque() {}
  // Logotype seul (source : 404 x 31 px à partir de x = 35), centré en (cx, cy), largeur visible L.
  function logo(x, cx, cy, L) {
    if (!LOGO) return marque(x, cx, cy, L, '#ffffff');
    var k = L / 400, dw = 404 * k, dh = 31 * k;
    x.imageSmoothingQuality = 'high'; x.drawImage(LOGO, 35, 0, 404, 31, cx - dw / 2, cy - dh / 2, dw, dh);
  }
  // Mise en page reprise du modèle Canva « Avant-Après 2027 » (polices Gotham/Druk remplacées par Montserrat/Anton).
  var MISE = {
    story: { W: 1080, H: 1920, L: [12, 693, 521, 927], R: [547, 693, 521, 927], tcy: 478, tw: 682, ts: 93, ncy: 565, nw: 435, dcy: 644, dw: 310, dtcy: 1650, dtw: 187, wtcy: 1695, wtw: 114, lgcy: 1762, lgw: 335, bscy: 1800, bsw: 390, fl: [455, 391, 162], cadre: true },
    carrousel: { W: 1080, H: 1350, L: [28, 285, 497, 883], R: [558, 285, 497, 883], tcy: 128, tw: 505, ts: 69, ncy: 200, nw: 315, dcy: 256, dw: 255, dtcy: 1196, dtw: 205, wtcy: 1243, wtw: 92, lgcy: 1283, lgw: 292, bscy: 1317, bsw: 340, fl: [487, 60, 118], cadre: false }
  };
  var F_TIT = function (s) { return '800 ' + s + 'px Montserrat,Manrope,Arial,sans-serif'; };
  var F_DRUK = function (s) { return s + 'px Anton,"Barlow Condensed",Impact,sans-serif'; };
  var F_DATE = function (s) { return 'italic 600 ' + s + 'px "Roboto Condensed","Barlow Condensed","Arial Narrow",sans-serif'; };
  var FLECHE_PTS = [5,31,22,19,38,12,49,9,57,8,72,8,85,11,98,16,111,24,122,32,120,34,109,34,107,35,106,37,107,39,108,41,138,44,142,42,143,39,138,11,136,8,134,7,131,10,131,24,130,24,113,14,102,9,88,4,78,3,76,2,64,2,56,3,36,9,28,13,14,22];
  // Flèche courbe du modèle Canva (contour repris du design), coin haut-gauche en (ox, oy), largeur w.
  function fleche(x, ox, oy, w) {
    var k = w / 146, p = FLECHE_PTS, i; x.save(); x.beginPath(); x.moveTo(ox + p[0] * k, oy + p[1] * k);
    for (i = 2; i < p.length; i += 2) x.lineTo(ox + p[i] * k, oy + p[i + 1] * k);
    x.closePath(); x.fillStyle = 'rgba(236,236,236,.62)'; x.strokeStyle = 'rgba(236,236,236,.62)'; x.lineWidth = 1.5 * k; x.lineJoin = 'round'; x.fill(); x.stroke(); x.restore();
  }
  // Taille de police qui donne la largeur voulue pour un texte de référence.
  function taille(x, fam, ref, larg) { x.font = fam(100); return 100 * larg / x.measureText(ref).width; }
  // Texte centré façon Canva : dégradé vertical, inclinaison, ombre portée (angle 34, noir, décalage et flou proportionnels).
  function fx(x, t, cx, cy, size, fam, stops, o) {
    o = o || {}; x.save(); x.font = fam(size); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    var m = x.measureText(t), asc = m.actualBoundingBoxAscent, desc = m.actualBoundingBoxDescent;
    x.translate(cx, cy + (asc - desc) / 2); if (o.pench) x.transform(1, 0, -o.pench, 1, 0, 0);
    var fill = stops;
    if (typeof stops !== 'string') { fill = x.createLinearGradient(0, -asc, 0, desc); stops.forEach(function (q) { fill.addColorStop(q[0], q[1]); }); }
    if (o.omb) { var a = 34 * Math.PI / 180, d = 0.15 * o.omb; x.shadowColor = '#000'; x.shadowOffsetX = d * Math.cos(a); x.shadowOffsetY = d * Math.sin(a); x.shadowBlur = 0.22 * o.omb; }
    x.fillStyle = fill;
    if (o.gras) { x.strokeStyle = fill; x.lineWidth = o.gras; x.lineJoin = 'round'; x.strokeText(t, 0, 0); }
    x.fillText(t, 0, 0); x.restore();
  }
  function logoCanva(x, cx, cy, L) { if (!LOGO) return marque(x, cx, cy, L, '#ffffff'); var k = L / 405; x.imageSmoothingQuality = 'high'; x.drawImage(LOGO, 35, 2, 405, 26, cx - L / 2, cy - 13 * k, L, 26 * k); }
  function devise(x, cx, cy, L) { if (!LOGO) return; var k = L / 464; x.imageSmoothingQuality = 'high'; x.drawImage(LOGO, 2, 52, 464, 18, cx - L / 2, cy - 9 * k, L, 18 * k); }
  // o : { fmt, titre (prénom), sous, av:{img,date,poids}, ap:{img,date,poids}, cadre }
  function visuel(o) {
    var M = MISE[o.fmt === 'story' ? 'story' : 'carrousel'], W = M.W, H = M.H, c = document.createElement('canvas');
    c.width = W; c.height = H; var x = c.getContext('2d');
    x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H);
    var im = o.fond || o.ap.img, cr = cible(im, W / H); x.imageSmoothingQuality = 'high'; x.drawImage(im, cr.x, cr.y, cr.w, cr.h, 0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(0, 0, W, H);
    if (M.cadre) { x.lineWidth = 8; x.strokeStyle = '#0770f9'; x.strokeRect(0, 0, W, H); }
    x.save(); x.globalAlpha = 0.92; cadre(x, o.av.img, M.L[0], M.L[1], M.L[2], M.L[3], o.cadre, '#d9d9d9', 4); x.restore();
    cadre(x, o.ap.img, M.R[0], M.R[1], M.R[2], M.R[3], o.cadre, '#0770f9', 5);
    var TIT = [[0, '#ffffff'], [0.45, '#e8e8ea'], [1, '#5c5c62']], NOM = [[0, '#1684ff'], [0.35, '#076ef4'], [0.7, '#03378c'], [1, '#010e30']], DEL = [[0, '#ffffff'], [0.5, '#e8e8ea'], [1, '#64646a']];
    var ts = taille(x, F_TIT, 'AVANT/APRÈS', M.tw), ns = taille(x, F_DRUK, 'JÉRÔME', M.nw), ds = taille(x, F_DRUK, '- 8,0 kg en 6 semaines', M.dw);
    var nom = String(o.titre || '').toUpperCase(); x.font = F_DRUK(ns); if (x.measureText(nom).width > W - 140) ns *= (W - 140) / x.measureText(nom).width;
    var sous = String(o.sous || ''); x.font = F_DRUK(ds); if (x.measureText(sous).width > W - 140) ds *= (W - 140) / x.measureText(sous).width;
    fx(x, 'AVANT/APRÈS', W / 2, M.tcy, ts, F_TIT, TIT, { omb: M.ts });
    fx(x, nom, W / 2, M.ncy, ns, F_DRUK, NOM, { pench: 0.2, gras: 2, omb: M.ts * 1.4 });
    fx(x, sous, W / 2, M.dcy, ds, F_DRUK, DEL, { pench: 0.2, gras: 1, omb: M.ts * 0.5 });
    fleche(x, M.fl[0], M.fl[1], M.fl[2]);
    var cxa = M.L[0] + M.L[2] / 2, cxb = M.R[0] + M.R[2] / 2, dts = taille(x, F_DATE, '12 OCT. 2026', M.dtw), wts = taille(x, F_DRUK, '80,8 kg', M.wtw);
    fx(x, dateCourte(o.av.date).toUpperCase(), cxa, M.dtcy, dts, F_DATE, '#d9d9d9');
    fx(x, dateCourte(o.ap.date).toUpperCase(), cxb, M.dtcy, dts, F_DATE, '#ffffff');
    if (o.av.poids != null) fx(x, kg(o.av.poids) + ' kg', cxa, M.wtcy, wts, F_DRUK, '#d9d9d9', { pench: 0.2 });
    if (o.ap.poids != null) fx(x, kg(o.ap.poids) + ' kg', cxb, M.wtcy, wts, F_DRUK, '#0770f9', { pench: 0.2 });
    logoCanva(x, W / 2, M.lgcy, M.lgw); devise(x, W / 2, M.bscy, M.bsw);
    return c;
  }
  function pageFin() {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1080, 1350);
    if (LOGO) x.drawImage(LOGO, 306, 633);
    else { marque(x, 540, 628, 567, '#ffffff'); texte(x, 'La précision au service de ta transformation.', 540, 716, 32, 500, '#d8d8d8', 900); }
    return c;
  }
  /* ---------- Page mensurations avant/après (avant la page finale du carrousel) ---------- */
  var REPERES = [['epaules', 'Épaules'], ['bras', 'Bras'], ['pectoraux', 'Pectoraux'], ['nombril', 'Nombril'], ['cuisse', 'Cuisse'], ['mollet', 'Mollets']];
  var LIGNES_PAGE = [['nombril', /nombril|taille/i, 'Nombril'], ['hanches', /hanche|fess/i, 'Hanches / fesses'], ['pectoraux', /pector|poitrine/i, 'Pectoraux'], ['epaules', /[ée]paule/i, 'Épaules'], ['bras', /^(?!.*avant).*bras/i, 'Bras'], ['avantbras', /avant/i, 'Avant-bras'], ['cuisse', /cuisse/i, 'Cuisse'], ['mollet', /mollet/i, 'Mollets']];
  var F_VAL = function (s) { return '600 ' + s + 'px Manrope,Montserrat,Arial,sans-serif'; };
  function nombreMes(n) { return String(Math.round(n * 10) / 10).replace('.', ','); }
  function ecartMes(e) { return e === 0 ? '0' : (e > 0 ? '+' : '−') + nombreMes(Math.abs(e)); }
  // Lignes du tableau pour deux semaines (ja, jb) : seules celles renseignées aux deux dates sont gardées.
  function mesuresPage(m, ja, jb, exclure) {
    if (!m || !Array.isArray(m.jalons) || !Array.isArray(m.lignes)) return [];
    var ca = m.jalons.indexOf(ja), cb = m.jalons.indexOf(jb);
    if (ca < 0 || cb < 0 || ca === cb) return [];
    var par = {}, out = [];
    NK_MES.lignes(m).forEach(function (l) {
      if (/^poids/i.test(l.l)) return;
      for (var i = 0; i < LIGNES_PAGE.length; i++) if (LIGNES_PAGE[i][1].test(l.l)) { if (!par[LIGNES_PAGE[i][0]]) par[LIGNES_PAGE[i][0]] = l; return; }
    });
    LIGNES_PAGE.forEach(function (d) {
      var l = par[d[0]];
      if (d[0] === 'mollet' && /^f/i.test(String(m.sexe || ''))) return; // mollets : pas pour les femmes
      if (exclure && exclure[d[0]]) return; // mesure décochée par le coach
      if (l && l.v[ca] != null && l.v[cb] != null) out.push({ k: d[0], lib: d[2], a: l.v[ca], b: l.v[cb], e: Math.round((l.v[cb] - l.v[ca]) * 10) / 10 });
    });
    return out;
  }
  // Repères par défaut (fractions de la photo) : proportions du corps détecté. Le coach peut les déplacer.
  function reperesDefaut(img) {
    var W = img.naturalWidth, H = img.naturalHeight, b = rognerCorps(img) || { x: 0, y: 0, w: W, h: H }, cx = b.x + b.w / 2;
    var f = function (dx, dy) { return [Math.min(1, Math.max(0, (cx + dx * b.w) / W)), Math.min(1, Math.max(0, (b.y + dy * b.h) / H))]; };
    return { epaules: f(-0.40, 0.205), bras: f(0.37, 0.30), pectoraux: f(0.10, 0.255), nombril: f(0, 0.43), cuisse: f(0.15, 0.63), mollet: f(0.13, 0.83) };
  }
  // o : { titre, sous, av:{img,date,poids,sem}, ap:{img,date,poids,sem}, cadre, lignes, pins:{epaules:[u,v],...} }
  function pageMes(o) {
    var W = 1080, H = 1350, M = MISE.carrousel, c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d'), L = [71, 290, 249, 442], R = [335, 290, 249, 442], rows = o.lignes || [], pins = o.pins || {};
    x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H);
    var cr = cible(o.ap.img, W / H); x.imageSmoothingQuality = 'high'; x.drawImage(o.ap.img, cr.x, cr.y, cr.w, cr.h, 0, 0, W, H);
    x.fillStyle = 'rgba(0,0,0,.75)'; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = 0.92; cadre(x, o.av.img, L[0], L[1], L[2], L[3], o.cadre, '#d9d9d9', 4); x.restore();
    cadre(x, o.ap.img, R[0], R[1], R[2], R[3], o.cadre, '#0770f9', 5);
    var TIT = [[0, '#ffffff'], [0.45, '#e8e8ea'], [1, '#5c5c62']], NOM = [[0, '#1684ff'], [0.35, '#076ef4'], [0.7, '#03378c'], [1, '#010e30']], DEL = [[0, '#ffffff'], [0.5, '#e8e8ea'], [1, '#64646a']];
    var ts = taille(x, F_TIT, 'AVANT/APRÈS', M.tw), ns = taille(x, F_DRUK, 'JÉRÔME', M.nw), ds = taille(x, F_DRUK, '- 8,0 kg en 6 semaines', M.dw);
    var nom = String(o.titre || '').toUpperCase(); x.font = F_DRUK(ns); if (x.measureText(nom).width > W - 140) ns *= (W - 140) / x.measureText(nom).width;
    var sous = String(o.sous || ''); x.font = F_DRUK(ds); if (x.measureText(sous).width > W - 140) ds *= (W - 140) / x.measureText(sous).width;
    fx(x, 'AVANT/APRÈS', W / 2, M.tcy, ts, F_TIT, TIT, { omb: M.ts });
    fx(x, nom, W / 2, M.ncy, ns, F_DRUK, NOM, { pench: 0.2, gras: 2, omb: M.ts * 1.4 });
    fx(x, sous, W / 2, M.dcy, ds, F_DRUK, DEL, { pench: 0.2, gras: 1, omb: M.ts * 0.5 });
    fleche(x, M.fl[0], M.fl[1], M.fl[2]);
    // Dates (avec la semaine) et poids sous les photos
    var cxa = L[0] + L[2] / 2, cxb = R[0] + R[2] / 2;
    var lib = function (g) { return (g.sem != null ? 'SEMAINE ' + g.sem + ' · ' : '') + dateCourte(g.date).toUpperCase(); };
    var la = lib(o.av), lb = lib(o.ap), dts = Math.min(27, taille(x, F_DATE, la.length > lb.length ? la : lb, 258)), wts = taille(x, F_DRUK, '80,8 kg', 112);
    fx(x, la, cxa, 747, dts, F_DATE, '#d9d9d9'); fx(x, lb, cxb, 747, dts, F_DATE, '#ffffff');
    if (o.av.poids != null) fx(x, kg(o.av.poids) + ' kg', cxa, 782, wts, F_DRUK, '#d9d9d9', { pench: 0.2 });
    if (o.ap.poids != null) fx(x, kg(o.ap.poids) + ' kg', cxb, 782, wts, F_DRUK, '#0770f9', { pench: 0.2 });
    // Bulles + traits + points sur la photo « après »
    var pos = function (uv) {
      var img = o.ap.img, Wn = img.naturalWidth, Hn = img.naturalHeight, px = uv[0] * Wn, py = uv[1] * Hn, X, Y;
      if (o.cadre === 'entier') { var k = Math.min(R[2] / Wn, R[3] / Hn); X = R[0] + (R[2] - Wn * k) / 2 + px * k; Y = R[1] + (R[3] - Hn * k) / 2 + py * k; }
      else { var r = cible(img, R[2] / R[3]); X = R[0] + (px - r.x) / r.w * R[2]; Y = R[1] + (py - r.y) / r.h * R[3]; }
      return [Math.min(R[0] + R[2] - 8, Math.max(R[0] + 8, X)), Math.min(R[1] + R[3] - 8, Math.max(R[1] + 8, Y))];
    };
    var bul = REPERES.map(function (d) { return { d: d, r: rows.filter(function (r) { return r.k === d[0]; })[0], p: pins[d[0]] }; }).filter(function (b) { return b.r && b.p; });
    bul.forEach(function (b, i) { b.cy = 340 + i * 78; b.xy = pos(b.p); });
    x.save(); x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineCap = 'round';
    bul.forEach(function (b) { x.beginPath(); x.moveTo(b.xy[0], b.xy[1]); x.lineTo(620, b.cy); x.stroke(); });
    x.restore();
    bul.forEach(function (b) {
      var top = b.cy - 36, g = x.createLinearGradient(0, top, 0, top + 72);
      g.addColorStop(0, '#2f90ff'); g.addColorStop(0.35, '#1478f6'); g.addColorStop(0.7, '#0661de'); g.addColorStop(1, '#0551c4');
      x.save(); rr(x, 620, top, 210, 72, 16); x.fillStyle = g; x.fill(); x.lineWidth = 2; x.strokeStyle = '#ffffff'; x.stroke(); x.restore();
      fx(x, b.d[1], 725, b.cy - 20, 18, F_DRUK, '#eaf3ff', { pench: 0.2 });
      fx(x, ecartMes(b.r.e) + ' cm', 725, b.cy + 10, 35, F_DRUK, '#ffffff', { pench: 0.2, gras: 1 });
    });
    bul.forEach(function (b) { x.save(); x.beginPath(); x.arc(b.xy[0], b.xy[1], 9, 0, 7); x.fillStyle = '#0770f9'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#ffffff'; x.stroke(); x.restore(); });
    // Tableau des mensurations
    if (rows.length) {
      var T = 800, ph = 72 + rows.length * 41 + 13, IT = { pench: 0.2, gras: 1 };
      x.save(); rr(x, 60, T, 960, ph, 24); x.fillStyle = 'rgba(7,10,18,.85)'; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#0770f9'; x.stroke(); x.restore();
      var gh = x.createLinearGradient(72, 0, 1008, 0); gh.addColorStop(0, '#0770f9'); gh.addColorStop(0.55, '#0a56c8'); gh.addColorStop(1, '#0a2a66');
      x.save(); rr(x, 72, T + 12, 936, 46, 14); x.fillStyle = gh; x.fill(); x.restore();
      var gauche = function (t, left, cy, s, fam, col, op) { x.font = fam(s); var w = x.measureText(t).width; fx(x, t, left + w / 2, cy, s, fam, col, op); };
      gauche('MESURE (CM)', 96, T + 35, 28, F_DRUK, '#ffffff', IT);
      fx(x, 'S' + o.av.sem, 590, T + 35, 28, F_DRUK, '#ffffff', IT); fx(x, 'S' + o.ap.sem, 760, T + 35, 28, F_DRUK, '#ffffff', IT); fx(x, 'ÉCART', 925, T + 35, 28, F_DRUK, '#ffffff', IT);
      rows.forEach(function (r, i) {
        var top = T + 72 + i * 41, cy = top + 20;
        if (i % 2 === 0) { x.save(); rr(x, 74, top, 932, 38, 10); x.fillStyle = 'rgba(255,255,255,.07)'; x.fill(); x.restore(); }
        gauche(r.lib, 96, cy, 31, F_DRUK, '#ffffff', IT);
        fx(x, nombreMes(r.a), 590, cy, 31, F_VAL, '#ffffff'); fx(x, nombreMes(r.b), 760, cy, 31, F_VAL, '#ffffff');
        fx(x, ecartMes(r.e), 925, cy, 31, F_DRUK, r.e === 0 ? '#9aa7b5' : '#3d93ff', IT);
      });
    }
    logoCanva(x, W / 2, M.lgcy, M.lgw); devise(x, W / 2, M.bscy, M.bsw);
    return c;
  }
  if (!posing) window.visuelsPhotos = { logoSource: LOGO_SRC, logoPret: logoPret, pageMes: pageMes, mesuresPage: mesuresPage, reperesDefaut: reperesDefaut, REPERES: REPERES, cible: cible, visuel: visuel, pageFin: pageFin, polices: polices, logoCanva: logoCanva, devise: devise, tableMes: tableMes, jalons: JALONS, photosJalon: photosJalon, avancement: avancement, mensurationsJalon: mensurationsJalon };
  function blob(c) { return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); }); }

  /* ---------- Actions ---------- */
  var listeEnCours=null, preparation=0;
  window.addEventListener('nk-acces-revoque',function(){
    if(actif() && R.v)R.v.replaceChildren();
    R.lecture=(R.lecture||0)+1; R.v=null; R.api=null;
    scopePhotos(null); listeEnCours=null; preparation=0;
  });
  window[posing?'nkPreparerPosing':'nkPreparerPhotos']=function(scope,api,masquer){
    if(posing&&scope){
      api=apiPoses(api,{scope,masquer});
      scope='posing:'+scope;
    }
    if(!scope||!window.NK_ACCESS_READY?.()||!navigator.onLine||document.hidden||navigator.connection?.saveData)return;
    if(P.scope===scope&&(actif()||Date.now()-preparation<60000))return;
    scopePhotos(scope);
    preparation=Date.now();
    rafraichir(api).then(function(){
      if(P.scope!==scope||!window.NK_ACCESS_READY?.())return;
      var rev=P.revision;
      const recents=(P.liste||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
      recents.slice(0,POSES.length).forEach(p=>{if(p.id)vignette(p.id,api).catch(()=>{});});
      recents.slice(POSES.length,48).forEach(function(photo){
        var id=photo.id;
        if(!id||P.th[id])return;
        bdLire(cleImage(scope,id)+'t8').then(function(m){
          if(P.scope===scope&&rev===P.revision&&raster(m)&&window.NK_ACCESS_READY?.())P.th[id]=m;
        }).catch(function(){});
      });
    }).catch(function(){if(P.scope===scope)preparation=0;});
  };
  function rafraichir(api) {
    if(listeEnCours&&listeEnCours.revision===P.revision&&listeEnCours.scope===P.scope)return listeEnCours.p;
    var req={scope:P.scope,revision:P.revision};
    req.p=lireListe(api||R.api).finally(function(){if(listeEnCours===req)listeEnCours=null;});
    listeEnCours=req;
    return req.p;
  }
  function lireListe(api) {
    var revision = P.revision, lecture = ++P.lecture;
    return api({ a: 'photo_liste' }).then(function (r) {
      if (revision !== P.revision || lecture !== P.lecture || !r?.ok) return;
      var debut = jourValide(r.s0) ? r.s0 : '';
      function admis(p) { return debut && p && jourValide(p.date) && (posing || p.date >= debut); }
      P.debutPhotos = debut;
      if(posing){
        P.bilan=null;
        if(!debut||!r.current||![0,8,16,24].includes(r.current.jalon)||
          r.current.date!==jourIso(debut,7*r.current.jalon)||new Date(debut+'T12:00:00Z').getUTCDay()!==6)throw Error('calendrier');
        P.bilan=r.current;
        if(actif())(r.pending||[]).forEach(id=>ranger(api,id));
      }
      var liste = (r.photos || []).filter(admis);
      var ids = new Set(liste.map(function(p){return p.id;}));
      (P.liste||[]).forEach(function(p){
        if(!ids.has(p.id))delete P.th[p.id];
      });
      P.liste = liste;P.derniereListe=Date.now();
      if(posing){
        const scope=P.scope;
        for(const n of [0,8,16,24].filter(n=>n<=P.bilan.jalon)){
          const date=jourIso(debut,7*n);
          POSES.forEach(([pose])=>{
            const cle=cleEnvoi(date,pose), key=scope+':attente:'+cle;
            bdLire(key).then(d=>{
              if(P.scope!==scope||!d||!raster(d.data)||P.envois[cle]||lecture!==P.lecture)return;
              const now=P.liste.find(x=>x.date===date&&x.pose===pose)?.id||'';
              if(now!==d.ancien){delete P.apercus[cle];delete P.reprises[cle];bdSuppr(key);if(actif())dessiner();return;}
              P.apercus[cle]=d.data;P.reprises[cle]={pose,date,jalon:n};
              if(actif())dessiner();
            });
          });
        }
      }
      P.vides = (r.vides || []).filter(admis);
      P.prenom = r.prenom || P.prenom;
      cachePhotos();
      if (actif() && R.v && R.api) dessiner();
    });
  }
  function cleEnvoi(date, pose) { return date + '|' + pose; }
  /* Plusieurs poses peuvent être choisies à la suite : chaque image est préparée tout de suite, puis envoyée l'une après l'autre
     (le serveur écrit dans le classeur, deux envois simultanés pourraient se gêner). */
  function envoyer(f, cible) {
    if (P.occupe) return;
    var pose = cible.pose, date = cible.date, scope = P.scope, api = R.api, tracking = R.tracking, sem = R.semaine;
    if (!jourValide(date) || !POSES.some(function (p) { return p[0] === pose; })) return msg('Emplacement photo inconnu.');
    var cle = cleEnvoi(date, pose), envois = P.envois;
    if (envois[cle]) return;
    var nom = POSES.find(function (p) { return p[0] === pose; })[1], poids;
    const key=scope+':attente:'+cle;
    const ancien=posing?(P.liste||[]).find(p=>p.date===date&&p.pose===pose)?.id||'':'';
    var image = f ? reduire(f) : Promise.resolve(P.apercus[cle]);
    if(posing){
      delete P.reprises[cle];
      image=image.then(async data=>{
        if(scope!==P.scope||!raster(data))throw Error('image');
        if(data.length>2550000)throw {err:'POSING_JPEG'};
        P.apercus[cle]=data;
        if(actif())dessiner();
        await bdEcrire(key,{data,ancien});
        return data;
      });
    }
    image.catch(function () {});
    envois[cle] = true;window.NK_SYNC_REFRESH?.();
    msg(suiviEnvois()); dessiner();
    P.chaine = P.chaine.then(function () {
      return Promise.all([image, posing ? P.mes : Promise.race([R.mesuresLecture, new Promise(function (ok) { setTimeout(function () { ok(null); }, 8000); })])]);
    }).then(function (r) {
      if (P.scope !== scope) throw { err:'ACCES' };
      poids = date === P.debutPhotos ? '' : moyennePoids(date, tracking, r[1] || P.mes, sem) ?? '';
      const ajout=()=>api({ a: 'photo_ajout', pose: pose, date: date, poids: poids, data: r[0], differe: 1 });
      if(!posing)return ajout();
      // Une réponse perdue peut cacher un dépôt réussi. Relire avant tout nouvel envoi.
      return ajout().catch(async e=>{
        if(scope!==P.scope||navigator.onLine===false||['ACCES','SESSION_CHANGE','RGPD_IMAGES','POSING_DATE','POSING_MASQUE','POSING_JPEG'].includes(e?.err))throw e;
        await new Promise(resolve=>setTimeout(resolve,1200));
        if(scope!==P.scope)throw e;
        const etat=await api({a:'photo_liste'});
        if(scope!==P.scope||!etat?.ok||!Array.isArray(etat.photos))throw e;
        const distant=etat.photos.find(p=>p.date===date&&p.pose===pose);
        if(distant?.id&&distant.id!==ancien){
          return {...distant,ok:true,rognee:true,classeur:etat.pending?.includes(distant.id)?'DIFFERE':'OK'};
        }
        if((distant?.id||'')!==ancien||etat.current?.date!==date)throw e;
        return ajout();
      });
    })
      .then(function (r) {
        if (P.scope !== scope) return;
        if(posing){
          if(!r?.ok||!r.id)throw Error('envoi');
          if(!r.rognee)bdEcrire(cleImage(scope,r.id),P.apercus[cle]);
          if(ancien){bdSuppr(cleImage(scope,ancien));bdSuppr(cleImage(scope,ancien)+'t8');delete P.th[ancien];}
          bdSuppr(key);delete P.apercus[cle];delete P.reprises[cle];
        }
        var semaine = /^OK S(\d+)$/.exec(r.classeur || '');
        P.revision++;
        if (r.id) {
          P.liste = (P.liste || []).filter(function(p){return p.pose !== pose || p.date !== date;});
          P.liste.push({ id:r.id, pose:pose, date:date, poids:poids===''?null:poids, jalon:posing ? r.jalon??cible.jalon : semaine ? +semaine[1] : cible.jalon });
          P.vides = P.vides.filter(function(p){return p.date!==date;});
          cachePhotos();
          if (r.classeur === 'DIFFERE') ranger(api, r.id);
        }
        delete envois[cle];window.NK_SYNC_REFRESH?.();
        P.msg = nom + ' enregistrée ✓' + (Object.keys(envois).length ? ' · ' + suiviEnvois() : '');
      })
      .catch(function (e) {
        delete envois[cle];window.NK_SYNC_REFRESH?.();
        if (P.scope !== scope) return;
        if(posing&&P.apercus[cle]&&!['RGPD_IMAGES','POSING_DATE','POSING_MASQUE','ACCES'].includes(e?.err)){
          P.reprises[cle]=cible;P.msg=nom+' · En attente de synchronisation.';return;
        }
        if(posing){delete P.apercus[cle];bdSuppr(key);}
        P.msg = nom + (e?.err === 'RGPD_IMAGES' ? ' non envoyée : ton accord pour les photos est nécessaire.' : ' : envoi impossible. Réessaie.') + (Object.keys(envois).length ? ' · ' + suiviEnvois() : '');
      })
      .then(function () { if (P.scope === scope && actif()) { dessiner(); msg(P.msg); } })
      .catch(function () {});
  }
  /* Le rangement dans le classeur se fait après, sans bloquer l'affichage ; un seul nouvel essai en cas d'échec. */
  function ranger(api, id) {
    var appel = function () { return api({ a: 'photo_classeur', id: id }, 90000).then(function (r) { if (!r || !r.ok || /^(ERR|VIGNETTE)/.test(r.classeur || '')) throw r; }); };
    const scope=P.scope;
    // Dépôt et insertion Posing utilisent le même verrou serveur. Ajouter en queue sans attendre ici.
    const file=posing?'chaine':'rangement';
    P[file] = P[file].then(appel).catch(appel).catch(function () {
      if(posing&&P.scope===scope&&actif())msg('Photo sauvegardée. Copie dans le classeur en attente.');
    });
  }
  if(posing)window.addEventListener('online',()=>{if(actif()&&P.scope&&R.api)rafraichir().catch(()=>{});});
  function suiviEnvois() {
    var n = Object.keys(P.envois).length;
    return n + (n > 1 ? ' photos en cours d’envoi' : ' photo en cours d’envoi') + ' : garde l’application ouverte.';
  }
  function supprimer(id) {
    var photo = (P.liste || []).find(function(p){return p.id===id;});
    if (P.occupe || !photo || !window.confirm('Supprimer cette photo ?')) return;
    var scope = P.scope;
    P.occupe = true; msg('Suppression…');
    R.api({ a: 'photo_suppr', id: id }).then(function (r) {
      if (scope !== P.scope) return;
      if (P.scope) { bdSuppr(cleImage(P.scope,id)); bdSuppr(cleImage(P.scope,id) + 't8'); }
      delete P.th[id];
      cmpForget(id);
      P.revision++;
      var g = groupe(photo.date), vide = r.emplacement || { date:photo.date, poids:g && g.poids, jalon:photo.jalon };
      P.vides = P.vides.filter(function(x){return x.date!==photo.date;}).concat(vide);
      P.liste = (P.liste || []).filter(function(x){return x.id!==id;});
      cachePhotos();
      P.msg = 'Photo supprimée. Tu peux ajouter sa remplaçante.';
      P.focus = 'ph-ajout-'+photo.date+'-'+photo.pose;
    }).catch(function () { if (scope === P.scope) P.msg = 'Suppression impossible. Réessaie.'; })
      .finally(function () { if (scope !== P.scope) return; P.occupe = false; if (actif()) dessiner(); });
  }
  function generer() {
    var ga = groupe(P.a), gb = groupe(P.b);
    if (!ga || !gb || ga.date === gb.date) return msg('Choisis deux dates différentes.');
    if (ga.date > gb.date) { var t = ga; ga = gb; gb = t; }
    var poses = POSES.filter(function (p) { return ga.poses[p[0]] && gb.poses[p[0]]; });
    if (!poses.length) return msg('Aucune pose en commun entre ces deux dates.');
    var titre = (P.titre || P.prenom || '').trim();
    if (!titre) return msg('Indique le titre (prénom).');
    try { P.scope && localStorage.setItem(CLE_T + P.scope, JSON.stringify(P.titre)); } catch (e) {}
    P.occupe = true; P.vis.forEach(function (o) { URL.revokeObjectURL(o.url); }); P.vis = []; msg('Création des visuels…');
    polices().then(function () {
      return Promise.all(poses.map(function (p) {
        return Promise.all([donnee(ga.poses[p[0]].id), donnee(gb.poses[p[0]].id)]).then(function (d) { return Promise.all([image(d[0]), image(d[1])]); })
          .then(function (im) { return { nom: p[1], c: visuel({ fmt: P.fmt, titre: titre, sous: sousTitre(ga, gb), av: { img: im[0], date: ga.date, poids: ga.poids }, ap: { img: im[1], date: gb.date, poids: gb.poids }, cadre: P.cadre }) }; });
      }));
    }).then(function (liste) {
      if (P.fmt === 'carrousel') liste.push({ nom: 'Page finale', c: pageFin() });
      return Promise.all(liste.map(function (o, i) {
        return blob(o.c).then(function (b) {
          var nom = 'neykra-' + P.fmt + '-' + (i + 1) + '.jpg';
          return { nom: o.nom, fichier: new File([b], nom, { type: 'image/jpeg' }), url: URL.createObjectURL(b), dl: nom };
        });
      }));
    }).then(function (vis) { P.vis = vis; P.msg = vis.length + ' visuel' + (vis.length > 1 ? 's' : '') + ' prêt' + (vis.length > 1 ? 's' : '') + '.'; })
      .catch(function (e) { P.msg = 'Création impossible' + (e && e.err ? ' (' + e.err + ')' : '') + '. Vérifie la connexion.'; })
      .then(function () { P.occupe = false; if (actif()) dessiner(); if (P.vis.length) ouvrir(0); });
  }
  function fermer() { ['ph-lb', 'ph-lbx', 'ph-enregistrer','ph-lot'].forEach(function (id) { var e = document.getElementById(id); if (e) {if(e.open&&e.close)e.close();e.remove();} }); }
  function ouvrir(i) {
    fermer();
    var lb = document.createElement('div'); lb.className = 'ph-lb'; lb.id = 'ph-lb';
    P.vis.forEach(function (o) { var im = document.createElement('img'); im.src = o.url; im.alt = o.nom; lb.appendChild(im); });
    var bx = document.createElement('button'); bx.className = 'ph-lbx'; bx.id = 'ph-lbx'; bx.textContent = '×'; bx.setAttribute('aria-label', 'Fermer'); bx.onclick = fermer;
    document.body.appendChild(lb); document.body.appendChild(bx); lb.scrollLeft = i * lb.clientWidth;
  }
  function vignette(id, source) {
    const scope=P.scope, revision=P.revision;
    if(P.th[id])return Promise.resolve(P.th[id]);
    if(P.volRevision!==revision){P.vol=Object.create(null);P.volRevision=revision;}
    const vol=P.vol;
    if(!vol[id])vol[id]=miniature(id,source).then(m=>{
      if(scope!==P.scope||revision!==P.revision||!P.liste?.some(p=>p.id===id))throw Error('photo périmée');
      return P.th[id]=m;
    }).finally(()=>{delete vol[id]});
    return vol[id];
  }
  function miniatures() {
    var scope = P.scope, revision = P.revision, imgs = R.v.querySelectorAll('img[data-id]');
    P.th = P.th || Object.create(null);
    var charge = function (img) {
      if (scope !== P.scope || revision !== P.revision || !img.isConnected) return;
      var p = vignette(img.dataset.id);
      p.then(function (s) { if (scope === P.scope && revision === P.revision && img.isConnected) img.src = s; }).catch(function () {});
    };
    imgs = Array.prototype.filter.call(imgs, function (i) { var m = P.th[i.dataset.id]; if (m) { i.src = m; return false; } return true; });
    var groupes=Object.create(null);
    imgs.forEach(function(i){(groupes[i.dataset.id]||=[]).push(i);});
    Object.keys(groupes).forEach(function(id){
      if(!scope)return;
      bdLire(cleImage(scope,id)+'t8').then(function(m){
        if(!raster(m)||scope!==P.scope||revision!==P.revision)return;
        P.th[id]=m;
        groupes[id].forEach(function(i){if(i.isConnected)i.src=m;});
      }).catch(function(){});
    });
    imgs=imgs.filter(i=>{
      if(i.closest('.ph-ups')){charge(i);return false;}
      return true;
    });
    if(!imgs.length)return;
    if (!('IntersectionObserver' in window)) { imgs.forEach(charge); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); charge(e.target); } }); }, { rootMargin: '200px' });
    imgs.forEach(function (i) { io.observe(i); });
    /* Filet de sécurité : si l'observateur ne se déclenche pas, on charge quand même les miniatures. */
    setTimeout(function () { imgs.forEach(function (i) { if (i.isConnected && /^data:image\/gif/.test(i.src)) { try { io.unobserve(i); } catch (e) {} charge(i); } }); }, 1200);
  }

  /* Poids et mensurations des jalons S0/S8/S16/S24 (saisis au bilan), avec l'écart depuis S0 sous chaque valeur. */
  function tableMes(esc, mm) {
    var m = mm || P.mes; if (!m || !m.lignes) return '';
    var cols = [0, 1, 2, 3].filter(function (j) { return NK_MES.lignes(m).some(function (l) { return l.v[j] != null; }); });
    if (!cols.length) return '';
    var lib = ['S0', 'S8', 'S16', 'S24'], bd = 'border-top:1px solid rgba(255,255,255,.12);';
    var h = '<div style="margin:0 0 14px"><p class="notes" style="margin:0 0 6px"><b>📏 Poids et mensurations</b> · l’écart depuis S0 est sous chaque valeur</p><table style="width:100%;border-collapse:collapse;text-align:center;font-size:.85rem"><tr><th></th>' + cols.map(function (j) { return '<th style="padding:4px 2px">' + lib[j] + '</th>'; }).join('') + '</tr>';
    NK_MES.lignes(m).forEach(function (l) {
      if (!l.v.some(function (x) { return x != null; })) return;
      var u = /^poids/i.test(l.l) ? 'kg' : 'cm';
      h += '<tr><td style="text-align:left;padding:5px 2px;' + bd + '">' + esc(l.l) + ' (' + u + ')</td>' + cols.map(function (j) {
        var x = l.v[j]; if (x == null) return '<td style="' + bd + '">—</td>';
        var e = (j > 0 && l.v[0] != null) ? Math.round((x - l.v[0]) * 10) / 10 : null;
        return '<td style="padding:5px 2px;' + bd + '">' + kg(x) + (e != null ? '<br><small style="opacity:.75">' + (e > 0 ? '+' : e < 0 ? '−' : '') + kg(Math.abs(e)) + '</small>' : '') + '</td>';
      }).join('') + '</tr>';
    });
    return h + '</table></div>';
  }

  /* Saisie des mensurations de départ (S0) : menu déroulant dans l'onglet Photos. */
  function s0Html(esc) {
    var S0 = P.s0;
    if (!S0) return '<p class="notes">' + esc(P.s0err || 'Chargement…') + '</p>';
    S0.v = S0.v || {};
    return '<p class="notes">Mesure en centimètres, toujours du même côté et au même endroit, sans serrer le mètre.</p>' +
      NK_MES.guide(S0) + S0.champs.map(function (c, k) {
        if (NK_MES.cache(S0,c)) return '';
        var val = S0.v[k] !== undefined ? S0.v[k] : (c.valeur === '' ? '' : String(c.valeur).replace('.', ','));
        return '<label class="log-choix"><span>' + esc(NK_MES.label(S0,c)) + ' (cm)' + NK_MES.aide(S0,c) + (c.opt ? ' · facultatif' : '') + '</span><input inputmode="decimal" autocomplete="off" data-s0="' + k + '" value="' + esc(val) + '"></label>';
      }).join('') +
      '<button type="button" class="p" id="ph-s0-ok" style="width:100%;margin-top:10px"' + (S0.occ ? ' disabled' : '') + '>Enregistrer mes mensurations S0</button>' +
      '<p class="notes" id="ph-s0-m" role="status">' + esc(S0.msg || '') + '</p>';
  }
  /* Met à jour seulement le menu S0 (sans redessiner tout l'écran Photos : les images ne clignotent plus). */
  function s0Base(s){return JSON.stringify([s.sexe,s.champs.map(c=>[c.titre,c.valeur])]);}
  function s0Lier(d0) {
    Array.prototype.forEach.call(d0.querySelectorAll('input[data-s0]'), function (inp) {
      inp.oninput = function () { if (P.s0) { P.s0.v = P.s0.v || {}; P.s0.v[+inp.dataset.s0] = inp.value;window.NK_DRAFT?.save('mesures','s0',{base:s0Base(P.s0),v:P.s0.v},{tab:'photos',special:'s0'}); } };
      inp.onblur = function () { if (P.redessiner) { P.redessiner = false; setTimeout(function () { if (actif()) dessiner(); }, 80); } };
    });
    var ok = d0.querySelector('#ph-s0-ok'); if (ok) ok.onclick = s0Enregistrer;
  }
  function majS0() {
    var d0 = document.getElementById('ph-s0'); if (!d0) return;
    var ae = document.activeElement; if (ae && ae.getAttribute && ae.getAttribute('data-s0') !== null && d0.contains(ae)) return;
    var ex = d0.querySelector('.s0-corps'); if (ex) ex.remove();
    if (!d0.open) return;
    var w = document.createElement('div'); w.className = 's0-corps'; w.innerHTML = s0Html(R.esc); d0.appendChild(w); s0Lier(d0);
  }
  function s0Charger() {
    if (P.s0 || P.s0occ) return;
    P.s0occ = true; P.s0err = '';var scope=P.scope;
    R.api({ a: 'mesures_s0_lire' }, 18000).then(function (r) {
      if(scope!==P.scope)return;
      if (r && r.ok) {P.s0 = { champs: r.champs, sexe: r.sexe, v: {} };var d=window.NK_DRAFT?.get('mesures','s0');if(d){if(d.data.base===s0Base(P.s0)){P.s0.v=d.data.v;P.s0.msg='Brouillon local restauré · non envoyé.';}else P.s0.msg='Les mensurations distantes ont changé : brouillon conservé sans application.';}}
      else P.s0err = r && r.err === 'PROFIL' ? 'Ton profil (homme/femme) n’est pas encore renseigné : demande à ton coach.' : 'Mensurations indisponibles pour le moment.';
    }).catch(function () { P.s0err = 'Mensurations indisponibles pour le moment.'; })
      .finally(function () { P.s0occ = false; if (actif()) majS0(); });
  }
  function s0Enregistrer() {
    var S0 = P.s0; if (!S0 || S0.occ) return;
    var vals = S0.champs.map(function (c, k) {
      if (NK_MES.cache(S0,c)) return c.valeur ?? '';
      var t = S0.v[k] !== undefined ? S0.v[k] : (c.valeur === '' ? '' : String(c.valeur));
      t = String(t).replace(',', '.').trim();
      return t === '' ? '' : Number(t);
    });
    if (vals.some(function (x) { return x !== '' && (!isFinite(x) || x <= 0 || x > 300); })) { S0.msg = 'Vérifie les valeurs : nombres positifs en cm.'; return dessiner(); }
    S0.occ = true; S0.msg = 'Enregistrement…'; dessiner();
    var scope = P.scope;
    R.api({ a: 'mesures_s0_ecrire', mesures: vals }, 18000).then(function (r) {
      if (scope !== P.scope) return;
      if (r && r.ok) {
        window.NK_DRAFT?.remove('mesures','s0');P.s0 = { champs: r.champs, sexe: r.sexe, v: {}, msg: 'Mensurations S0 enregistrées ✓' };
        return R.api({ a: 'photo_mesures' }, 18000).then(function (m) {
          if (m && m.ok && scope === P.scope) { P.mes = m; try { localStorage.setItem('nk_ph_mes' + scope, JSON.stringify(m)); } catch (e) {} }
        }).catch(function () {});
      }
      S0.occ = false; S0.msg = 'Enregistrement impossible. Réessaie.';
    }).catch(function () { S0.occ = false; S0.msg = 'Enregistrement impossible. Réessaie.'; })
      .finally(function () { if (actif()) { dessiner(); msg(P.s0 && P.s0.msg); } });
  }

  /* Mensurations compactes sous chaque série de photos (libellés abrégés, écart depuis S0). */
  function abrMes(l) {
    if (l === 'Hanches / fesses') return l;
    var t = String(l || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    /* nk-abr2 */ t = t.replace(/^tour (?:de la |de l['’]|d['’]|de |du |des )?/i, '').replace(/avant-bras/i, 'Av-bras').replace(/poitrine/i, 'Poitr.').replace(/pectoraux?/i, 'Pecs').replace(/hanches?/i, 'Hanch.')
      .replace(/[ée]paules?/i, 'Ép.').replace(/mollets?/i, 'Moll.').replace(/fessiers?/i, 'Fess.').replace(/\bgauche\b/i, 'G').replace(/\bdroit[e]?\b/i, 'D');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function mesCompact(esc, m, sem) {
    if (!m || !Array.isArray(m.jalons) || !Array.isArray(m.lignes)) return '';
    var col = m.jalons.indexOf(sem); if (col < 0) return '';
    var items = NK_MES.lignes(m).filter(function (l) { return !/^poids/i.test(l.l) && l.v[col] != null; }).map(function (l) {
      var x = l.v[col], d = (col > 0 && l.v[0] != null) ? Math.round((x - l.v[0]) * 10) / 10 : null;
      return '<span style="white-space:nowrap"><b style="font-weight:600">' + esc(abrMes(l.l)) + '</b> ' + kg(x) +
        (d == null || d === 0 ? '' : ' <small style="opacity:.75">' + (d > 0 ? '+' : '−') + kg(Math.abs(d)) + '</small>') + '</span>';
    });
    return items.length ? '<div aria-label="Mensurations en cm" style="display:flex;flex-wrap:wrap;gap:4px 14px;margin:10px 0 2px;padding-top:8px;border-top:1px solid var(--line);font-size:12.5px;color:var(--mut)"><span>📏 cm</span>' + items.join('') + '</div>' : '';
  }

  /* Comparaison privée : une seule pose commune, deux dates distinctes, aucun export ni recadrage. */
  function semainesDistinctes(a,b) {
    if(posing)return !!(a&&b&&a.date!==b.date);
    return !!(a && b && a.date !== b.date && (a.jalon == null || b.jalon == null || Number(a.jalon) !== Number(b.jalon)));
  }
  function communes(a,b) {
    if (!semainesDistinctes(a,b)) return [];
    return POSES.filter(function(p) {
      var x = a.poses[p[0]], y = b.poses[p[0]];
      return x && y && x.id && y.id && x.id !== y.id;
    });
  }
  function choixDates(id) {
    if (P.a > P.b) { var t = P.a; P.a = P.b; P.b = t; }
    P.cmpPct = 50; dessiner();
    var el = R.v.querySelector('#' + id); if (el) el.focus({preventScroll:true});
  }
  // Repères normalisés par photo et pose : aucun pixel, ni recadrage enregistré.
  var CMP_KEY='nk_ph_align_v1:';
  function cmpValidPoint(p){return Array.isArray(p)&&p.length===2&&p.every(function(x){return typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1;});}
  function cmpValidPair(p){return Array.isArray(p)&&p.length===2&&p.every(cmpValidPoint)&&Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])>=.06;}
  function cmpMarkKey(id,pose){return JSON.stringify([String(id),String(pose)]);}
  function cmpLoad(scope){var out=Object.create(null);if(!scope)return out;try{var rows=JSON.parse(localStorage.getItem(CMP_KEY+scope)||'[]');if(Array.isArray(rows))rows.slice(-200).forEach(function(r){if(Array.isArray(r)&&typeof r[0]==='string'&&r[0].length<500&&cmpValidPair(r[1]))out[r[0]]=r[1];});}catch(_){}return out;}
  function cmpSave(){if(!P.scope)return;try{localStorage.setItem(CMP_KEY+P.scope,JSON.stringify(Object.entries(P.cmpMarks||{}).slice(-200)));}catch(_){}}
  function cmpForget(id){Object.keys(P.cmpMarks||{}).forEach(function(k){try{if(JSON.parse(k)[0]===String(id))delete P.cmpMarks[k];}catch(_){}});cmpSave();}
  function cmpFit(w,h,nw,nh){if(![w,h,nw,nh].every(function(x){return Number.isFinite(x)&&x>0;}))return null;var r=Math.min(w/nw,h/nh),iw=nw*r,ih=nh*r;return {x:(w-iw)/2,y:(h-ih)/2,w:iw,h:ih};}
  function cmpPixel(rect,p){return [rect.x+rect.w*p[0],rect.y+rect.h*p[1]];}
  // Similarité : même échelle sur X/Y, rotation et translation uniquement.
  function cmpMatrix(before,after,br,ar){
    if(!cmpValidPair(before)||!cmpValidPair(after)||!br||!ar)return null;
    var b0=cmpPixel(br,before[0]),b1=cmpPixel(br,before[1]),a0=cmpPixel(ar,after[0]),a1=cmpPixel(ar,after[1]);
    var bx=b1[0]-b0[0],by=b1[1]-b0[1],ax=a1[0]-a0[0],ay=a1[1]-a0[1],al=Math.hypot(ax,ay),bl=Math.hypot(bx,by);
    if(al<14||bl<14)return null;
    var scale=bl/al,angle=Math.atan2(by,bx)-Math.atan2(ay,ax);
    angle=Math.atan2(Math.sin(angle),Math.cos(angle));
    if(scale<.4||scale>2.8||Math.abs(angle)>Math.PI/4)return null;
    var c=scale*Math.cos(angle),s=scale*Math.sin(angle);
    return [c,s,-s,c,b0[0]-c*a0[0]+s*a0[1],b0[1]-s*a0[0]-c*a0[1]];
  }
  function comparaisonHtml(a,b,esc) {
    var communesAB = communes(a,b);
    if (!communesAB.length) return '<p class="ph-cmp-status" role="status">' +
      (!semainesDistinctes(a,b) ? 'Choisis deux semaines différentes.' : 'Aucune pose identique disponible aux deux dates. Ajoute la pose manquante pour les comparer.') + '</p>';
    if (!communesAB.some(function(p){return p[0]===P.cmpPose;})) { P.cmpPose=communesAB[0][0]; P.cmpPct=50; }
    var mode=P.cmpMode||'side';
    return '<div class="ph-cmp"><label class="log-choix"><span>Pose</span><select id="ph-cmp-pose">' +
      communesAB.map(function(p){return '<option value="'+p[0]+'"'+(p[0]===P.cmpPose?' selected':'')+'>'+esc(p[1])+'</option>';}).join('') +
      '</select></label><div class="ph-cmp-modes" role="group" aria-label="Mode de comparaison">'+[['side','Côte à côte'],['slider','Balayage'],['overlay','Superposition']].map(function(x){return '<button type="button" data-ph-mode="'+x[0]+'" aria-pressed="'+(mode===x[0])+'">'+x[1]+'</button>';}).join('')+'</div>'+
      '<div class="ph-cmp-alignbar" hidden><button type="button" class="s" id="ph-cmp-align">Aligner les photos</button><button type="button" class="s" id="ph-cmp-unalign" hidden>Réinitialiser</button><span id="ph-cmp-align-status" role="status"></span></div>'+
      '<div class="ph-cmp-guide" hidden><p id="ph-cmp-guide-text" role="status"></p><div class="ph-cmp-g1"><button type="button" class="s" id="ph-cmp-back">← Retour</button><button type="button" class="s" id="ph-cmp-retry">Réessayer</button><button type="button" class="s" id="ph-cmp-cancel">Annuler</button></div><div class="ph-cmp-g2"><button type="button" class="s" id="ph-cmp-zm" aria-label="Dézoomer">−</button><button type="button" class="s" id="ph-cmp-zp" aria-label="Zoomer">+</button><button type="button" class="s" id="ph-cmp-ok" disabled>Valider ce point</button></div></div>'+
      '<div class="ph-cmp-labels"><span>Avant · '+esc(dateCourte(a.date))+'</span><span>Après · '+esc(dateCourte(b.date))+'</span></div>' +
      '<div id="ph-cmp-stage" class="ph-cmp-stage" hidden><div class="ph-cmp-layer ph-cmp-before"><img id="ph-cmp-before" alt="Photo avant"></div><div class="ph-cmp-layer"><img id="ph-cmp-after" alt="Photo après"></div><div class="ph-cmp-line" aria-hidden="true"><span>↔</span></div><div class="ph-cmp-marker" hidden aria-hidden="true"></div><div class="ph-cmp-cursor" hidden aria-hidden="true"></div></div>' +
      '<div class="ph-cmp-controls" hidden><input id="ph-cmp-range" class="ph-cmp-range" type="range" min="0" max="100" step="1" value="'+P.cmpPct+'" aria-label="Part de la photo avant visible"><button type="button" class="s" id="ph-cmp-reset">50 %</button></div>' +
      '<div class="ph-cmp-opacity" hidden><label for="ph-cmp-opacity">Transparence : <b id="ph-cmp-opacity-label">50 %</b></label><div><span>Après</span><input id="ph-cmp-opacity" type="range" min="0" max="100" step="1" value="50" aria-label="Opacité de la photo avant"><span>Avant</span></div></div>'+
      '<p class="ph-cmp-status" id="ph-cmp-status" role="status">Chargement des deux photos…</p><button class="s ph-cmp-retry" type="button" hidden>Réessayer</button></div>';
  }
  function lierComparaison(v) {
    var select=v.querySelector('#ph-cmp-pose');if(!select)return;
    select.onchange=function(){P.cmpPose=this.value;P.cmpPct=50;dessiner();var e=v.querySelector('#ph-cmp-pose');if(e)e.focus({preventScroll:true});};
    var $=function(s){return v.querySelector(s);}, stage=$('#ph-cmp-stage'),range=$('#ph-cmp-range'),avant=$('#ph-cmp-before'),apres=$('#ph-cmp-after'),controls=$('.ph-cmp-controls'),retry=$('.ph-cmp-retry'),status=$('#ph-cmp-status'),labels=$('.ph-cmp-labels'),modes=Array.from(v.querySelectorAll('[data-ph-mode]')),alpha=$('#ph-cmp-opacity'),opacity=$('.ph-cmp-opacity'),bar=$('.ph-cmp-alignbar'),align=$('#ph-cmp-align'),unalign=$('#ph-cmp-unalign'),alignStatus=$('#ph-cmp-align-status'),guide=$('.ph-cmp-guide'),guideText=$('#ph-cmp-guide-text'),marker=$('.ph-cmp-marker'),cursor=$('.ph-cmp-cursor');
    var a=groupe(P.a),b=groupe(P.b),pose=P.cmpPose,scope=P.scope,revision=P.revision;
    if(!communes(a,b).some(function(p){return p[0]===pose;}))return;
    if(!P.cmpMarks)P.cmpMarks=Object.create(null);
    var keys=[cmpMarkKey(a.poses[pose].id,pose),cmpMarkKey(b.poses[pose].id,pose)],images=[avant,apres],dims=null,session=null,activeMode=P.cmpMode||'side';
    function courant(){return stage.isConnected&&scope===P.scope&&revision===P.revision&&pose===P.cmpPose&&a.date===P.a&&b.date===P.b&&actif();}
    function fit(i){var im=images[i];return dims&&cmpFit(im.clientWidth,im.clientHeight,dims[i][0],dims[i][1]);}
    function hasMarks(){return keys.every(function(k){return cmpValidPair(P.cmpMarks[k]);});}
    function appliquer(){
      apres.style.transform='';if(!dims||stage.hidden||session)return;
      var valid=hasMarks(),m=valid&&cmpMatrix(P.cmpMarks[keys[0]],P.cmpMarks[keys[1]],fit(0),fit(1));
      if(m)apres.style.transform='matrix('+m.map(function(x){return x.toFixed(7);}).join(',')+')';
      align.textContent=valid?'Réajuster':'Aligner les photos';unalign.hidden=!keys.some(function(k){return cmpValidPair(P.cmpMarks[k]);});
      alignStatus.textContent=m?'Alignement actif':valid?'Repères incompatibles · réajuste':'';
    }
    function position(n){P.cmpPct=Math.max(0,Math.min(100,Math.round(Number(n)||0)));range.value=P.cmpPct;range.setAttribute('aria-valuetext',P.cmpPct+' % avant, '+(100-P.cmpPct)+' % après');stage.style.setProperty('--ph-position',P.cmpPct+'%');}
    function transparence(n){P.cmpAlpha=Math.max(0,Math.min(100,Math.round(Number(n)||0)));alpha.value=P.cmpAlpha;alpha.setAttribute('aria-valuetext',P.cmpAlpha+' % avant, '+(100-P.cmpAlpha)+' % après');$('#ph-cmp-opacity-label').textContent=P.cmpAlpha+' %';stage.style.setProperty('--ph-alpha',P.cmpAlpha/100);}
    function mode(m){
      if(session)return;
      P.cmpMode=['side','slider','overlay'].includes(m)?m:'side';activeMode=P.cmpMode;
      stage.classList.toggle('is-side',activeMode==='side');stage.classList.toggle('is-overlay',activeMode==='overlay');stage.classList.toggle('is-calibrating',false);
      labels.classList.toggle('is-side',activeMode==='side');labels.hidden=false;
      controls.hidden=stage.hidden||activeMode!=='slider';opacity.hidden=stage.hidden||activeMode!=='overlay';
      bar.hidden=stage.hidden;guide.hidden=true;marker.hidden=cursor.hidden=true;stage.tabIndex=-1;
      modes.forEach(function(el){el.disabled=false;el.setAttribute('aria-pressed',String(el.dataset.phMode===activeMode));});
      appliquer();
    }
    function showMarker(element,p,i){var r=fit(i);if(!r||!p){element.hidden=true;return;}var q=cmpPixel(r,p);if(session&&session.z){q=[q[0]*session.z.s+session.z.tx,q[1]*session.z.s+session.z.ty];}element.style.left=q[0]+'px';element.style.top=q[1]+'px';element.hidden=false;}
    function applyZ(){var z=session&&session.z;stage.querySelectorAll('.ph-cmp-layer').forEach(function(l){l.style.transformOrigin='0 0';l.style.transform=z&&(z.s!==1||z.tx||z.ty)?'translate('+z.tx+'px,'+z.ty+'px) scale('+z.s+')':'';});}
    function clampZ(){var z=session.z,w=stage.clientWidth,h=stage.clientHeight;z.s=Math.max(1,Math.min(6,z.s));z.tx=Math.min(0,Math.max(w-w*z.s,z.tx));z.ty=Math.min(0,Math.max(h-h*z.s,z.ty));}
    function refreshMarks(){if(!session)return;var i=session.queue[session.step],pts=session.points[i];showMarker(marker,pts[0],i);showMarker(cursor,session.cursor,i);}
    function zoomAt(f,cx,cy){var z=session.z,ns=Math.max(1,Math.min(6,z.s*f)),k=ns/z.s;z.tx=cx-(cx-z.tx)*k;z.ty=cy-(cy-z.ty)*k;z.s=ns;clampZ();applyZ();refreshMarks();}
    function guideStep(){
      if(!session||!courant())return;
      var i=session.queue[session.step],points=session.points[i];
      stage.classList.toggle('is-side',false);stage.classList.toggle('is-overlay',false);stage.classList.toggle('is-calibrating',true);stage.dataset.alignSide=i===0?'before':'after';apres.style.transform='';session.z={s:1,tx:0,ty:0};session.draft=false;applyZ();var okb=$('#ph-cmp-ok');if(okb)okb.disabled=true;
      labels.hidden=true;controls.hidden=opacity.hidden=bar.hidden=true;guide.hidden=false;
      modes.forEach(function(el){el.disabled=true;});
      guideText.textContent=(i===0?'AVANT':'APRÈS')+' · '+(points.length===0?'Touche le sommet de la tête':'Touche le milieu entre les chevilles')+', puis « Valider ce point ». Pince pour zoomer. ('+(session.done+1)+'/'+session.total+')';
      $('#ph-cmp-back').disabled=session.done===0;
      stage.tabIndex=0;stage.setAttribute('aria-label','Sélection du repère : flèches pour déplacer, Entrée pour confirmer.');
      session.cursor=points.length? [points[0][0],Math.min(.9,points[0][1]+.5)]:[.5,.15];
      showMarker(marker,points[0],i);showMarker(cursor,session.cursor,i);
      if(!points.length&&guide.scrollIntoView)guide.scrollIntoView({block:'start',behavior:'smooth'});
    }
    function finish(cancel){
      if(!session)return;var q=session;session=null;applyZ();stage.removeAttribute('data-align-side');stage.removeAttribute('aria-label');
      if(!cancel){q.queue.forEach(function(i){P.cmpMarks[keys[i]]=q.points[i];});cmpSave();}
      mode(cancel?q.mode:'overlay');align.focus({preventScroll:true});
    }
    function pick(p){
      if(!session||!courant()||!cmpValidPoint(p))return;var i=session.queue[session.step],points=session.points[i];
      if(points.length===1&&!cmpValidPair([points[0],p])){guideText.textContent='Les deux repères sont trop proches. Touche le milieu entre les chevilles.';return;}
      points.push(p);session.done++;
      if(points.length===2){
        if(session.step+1===session.queue.length){
          // Vérifier la similitude sur une surface commune avant d’enregistrer.
          var bp=session.points[0].length?session.points[0]:P.cmpMarks[keys[0]],ap=session.points[1].length?session.points[1]:P.cmpMarks[keys[1]],w=stage.clientWidth,h=stage.clientHeight;
          if(!cmpMatrix(bp,ap,cmpFit(w,h,dims[0][0],dims[0][1]),cmpFit(w,h,dims[1][0],dims[1][1]))){
            points.pop();session.done--;guideText.textContent='Repères incompatibles. Repositionne le dernier repère ou reviens en arrière.';return;
          }
          finish(false);return;
        }
        session.step++;
      }
      guideStep();
    }
    function start(){
      if(!dims||stage.hidden||!courant())return;
      var missing=[0,1].filter(function(i){return !cmpValidPair(P.cmpMarks[keys[i]]);});
      var q=missing.length?missing:[0,1];
      session={queue:q,points:[[],[]],step:0,done:0,total:q.length*2,mode:activeMode,cursor:[.5,.15]};guideStep();stage.focus({preventScroll:true});
    }
    align.onclick=start;unalign.onclick=function(){if(!courant())return;keys.forEach(function(k){delete P.cmpMarks[k];});cmpSave();appliquer();};
    $('#ph-cmp-cancel').onclick=function(){finish(true);};
    $('#ph-cmp-back').onclick=function(){if(!session||!session.done)return;var i=session.queue[session.step];if(!session.points[i].length&&session.step){session.step--;i=session.queue[session.step];}session.points[i].pop();session.done--;guideStep();};
    (function(){
      var ptrs=new Map(),g=null;
      function rel(e){var r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
      function two(){var a=Array.from(ptrs.values());return {d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};}
      stage.addEventListener('pointerdown',function(e){if(!session||!courant())return;try{stage.setPointerCapture(e.pointerId);}catch(_){}
        ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(ptrs.size===1)g={moved:false,sx:e.clientX,sy:e.clientY,tx:session.z.tx,ty:session.z.ty};
        else if(ptrs.size===2){var t=two(),r=stage.getBoundingClientRect();g.moved=true;g.d0=t.d;g.z0={s:session.z.s,tx:session.z.tx,ty:session.z.ty};g.mx=t.x-r.left;g.my=t.y-r.top;}});
      stage.addEventListener('pointermove',function(e){if(!session||!ptrs.has(e.pointerId)||!g)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(ptrs.size>=2&&g.z0){var t=two(),r=stage.getBoundingClientRect(),ns=Math.max(1,Math.min(6,g.z0.s*t.d/g.d0)),k=ns/g.z0.s,cx=t.x-r.left,cy=t.y-r.top;
          session.z.s=ns;session.z.tx=cx-(g.mx-g.z0.tx)*k;session.z.ty=cy-(g.my-g.z0.ty)*k;clampZ();applyZ();refreshMarks();e.preventDefault();}
        else if(ptrs.size===1){var dx=e.clientX-g.sx,dy=e.clientY-g.sy;if(!g.moved&&Math.hypot(dx,dy)>9)g.moved=true;
          if(g.moved&&session.z.s>1){session.z.tx=g.tx+dx;session.z.ty=g.ty+dy;clampZ();applyZ();refreshMarks();}}});
      function fin(e){if(!ptrs.has(e.pointerId))return;var seul=ptrs.size===1,tap=seul&&g&&!g.moved&&e.type==='pointerup';ptrs.delete(e.pointerId);
        if(ptrs.size===1&&g){var rest=Array.from(ptrs.values())[0];g.sx=rest.x;g.sy=rest.y;g.tx=session?session.z.tx:0;g.ty=session?session.z.ty:0;g.z0=null;}
        if(!ptrs.size&&g&&!tap){g=null;}
        if(tap){g=null;poser(e);}}
      stage.addEventListener('pointerup',fin);stage.addEventListener('pointercancel',fin);
      function poser(e){if(!session||!courant())return;var i=session.queue[session.step],im=images[i],rect=im.getBoundingClientRect(),r=fit(i);if(!r||!rect.width)return;
        var sc=rect.width/im.clientWidth,p=[((e.clientX-rect.left)/sc-r.x)/r.w,((e.clientY-rect.top)/sc-r.y)/r.h];
        if(!cmpValidPoint(p)){guideText.textContent='Touche un repère à l’intérieur de la photo.';return;}
        session.cursor=p;session.draft=true;showMarker(cursor,p,i);var okb=$('#ph-cmp-ok');if(okb)okb.disabled=false;}
    })();
    $('#ph-cmp-ok').onclick=function(){if(session&&session.draft)pick(session.cursor.slice());};
    $('#ph-cmp-retry').onclick=function(){if(!session)return;session.points=[[],[]];session.step=0;session.done=0;guideStep();};
    $('#ph-cmp-zp').onclick=function(){if(session)zoomAt(1.5,stage.clientWidth/2,stage.clientHeight/2);};
    $('#ph-cmp-zm').onclick=function(){if(session)zoomAt(1/1.5,stage.clientWidth/2,stage.clientHeight/2);};
    stage.onkeydown=function(e){if(!session)return;var d={'ArrowLeft':[-1,0],'ArrowRight':[1,0],'ArrowUp':[0,-1],'ArrowDown':[0,1]}[e.key];if(d){e.preventDefault();session.cursor=session.cursor.map(function(x,j){return Math.max(0,Math.min(1,x+d[j]*(e.shiftKey?.05:.01)));});showMarker(cursor,session.cursor,session.queue[session.step]);}else if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(session.cursor.slice());}else if(e.key==='Escape'){e.preventDefault();finish(true);}};
    modes.forEach(function(el){el.onclick=function(){mode(el.dataset.phMode);};});
    range.oninput=function(){position(range.value);};$('#ph-cmp-reset').onclick=function(){position(50);};
    alpha.oninput=function(){transparence(alpha.value);};
    function charger(){
      if(!courant())return;retry.hidden=true;stage.hidden=true;controls.hidden=opacity.hidden=bar.hidden=true;status.textContent='Chargement des deux photos…';
      Promise.all([donnee(a.poses[pose].id).then(image),donnee(b.poses[pose].id).then(image)]).then(function(imgs){
        if(!courant())return;dims=imgs.map(function(i){return[i.naturalWidth,i.naturalHeight];});avant.src=imgs[0].src;apres.src=imgs[1].src;position(P.cmpPct);transparence(P.cmpAlpha==null?50:P.cmpAlpha);stage.hidden=false;mode(activeMode);status.textContent='';
        if(window.ResizeObserver){if(P.cmpResize)P.cmpResize.disconnect();P.cmpResize=new ResizeObserver(function(){if(!courant())return;if(session){var i=session.queue[session.step];showMarker(marker,session.points[i][0],i);showMarker(cursor,session.cursor,i);}else appliquer();});P.cmpResize.observe(stage);}
      }).catch(function(){if(courant()){status.textContent='Une photo est indisponible. Vérifie ta connexion puis réessaie.';retry.hidden=false;}});
    }
    var pointer=null;
    function deplacer(e){var r=stage.getBoundingClientRect();if(r.width)position((e.clientX-r.left)/r.width*100);}
    stage.onpointerdown=function(e){if(session||activeMode!=='slider'||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;pointer=e.pointerId;stage.setPointerCapture(pointer);deplacer(e);};
    stage.onpointermove=function(e){if(!session&&activeMode==='slider'&&pointer===e.pointerId)deplacer(e);};
    stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=function(e){if(pointer===e.pointerId)pointer=null;};
    retry.onclick=charger;charger();
  }

  /* ---------- Affichage ---------- */
  /* Silhouette d'exemple selon le sexe du client (images fictives). Sexe inconnu : pas d'image. */
  function modele(pose) {
    if(posing) return 'images/posing/'+pose+'.webp?v=2';
    if (!Array.isArray(P.liste) || !P.debutPhotos) return '';
    var s = String((P.mes && P.mes.sexe) || (P.s0 && P.s0.sexe) || '').trim();
    var k = /^f/i.test(s) ? 'f' : /^(h|m)/i.test(s) ? 'h' : '';
    return k ? 'images/modeles/' + k + '-' + pose + '.webp?v=1' : '';
  }
  function dessiner() {
    if(posing&&(!actif()||!R.v))return;
    /* Une case S0 est en cours de saisie : on ne redessine pas (sinon le clavier se ferme), on le fera à la sortie de la case. */
    var ae = document.activeElement;
    if (ae && ae.getAttribute && ae.getAttribute('data-s0') !== null && R.v && R.v.contains(ae)) { P.redessiner = true; return; }
    if(P.cmpResize){P.cmpResize.disconnect();P.cmpResize=null;}
    var v = R.v, esc = R.esc, G = groupes(), d = groupes(true).reverse();
    var ouverts = Array.from(v.querySelectorAll('.ph-jalon details[open]')).map(function (el) { return el.id; });
    var samediDepot = dateDepot();
    if (G.length >= 2) {
      if (!groupe(P.a) || !groupe(P.b)) {
        var paire = null;
        for (var i=0;i<G.length && !paire;i++) {
          for (var j=G.length-1;j>i;j--) {
            if (communes(G[i],G[j]).length) { paire=[G[i],G[j]];break; }
          }
        }
        P.a = (paire ? paire[0] : G[0]).date;
        P.b = (paire ? paire[1] : G[G.length-1]).date;
      }
      if (P.a > P.b) { var t = P.a; P.a = P.b; P.b = t; }
    }
    /* Bandeau de rappel : semaines 8, 16 et 24, le vendredi et le samedi. */
    window.nkBandeau = window.nkBandeau || function (sem) {
      var n = parseInt(String(sem).replace(/\D/g, ''), 10), j = new Date().getDay();
      if (!(n === 8 || n === 16 || n === 24) || (j !== 5 && j !== 6)) return '';
      return '<div class="pause" style="margin:8px 0 12px">📸📏 <b>Photos et mensurations de la semaine ' + n + '</b> : ' + (j === 6 ? 'dernier délai aujourd’hui (samedi). ' : 'à faire aujourd’hui (vendredi) ou demain au plus tard. ') + 'Fais-les à jeun, après être passé aux toilettes, puis ajoute tes photos dans l’onglet Photos.</div>';
    };
    var h = posing ? '<h1>Posing</h1>' : '<h1>📸 Photos</h1>' + window.nkBandeau((document.querySelector('#sem') || {}).textContent);
    var okP = function (p) { var g = groupe(samediDepot); return g && g.poses[p]; };
    h += '<div class="card" id="ph-depot" tabindex="-1"><h2>📤 Ajouter mes photos</h2><p class="notes">Corps entier et visage visibles, même lumière et même distance à chaque bilan. Place le téléphone à hauteur de ton nombril.</p><p class="notes">Astuce : plus simple qu’un minuteur, filme une courte vidéo de toi, puis dans ta galerie mets-la en pause sur la bonne image et fais une capture d’écran. Touche ensuite une pose pour choisir la photo.</p><p class="notes"><b>Pas besoin de rogner tes photos :</b> l’application les recadre pour les standardiser. Compte quelques dizaines de secondes par photo. Pendant ce temps, tu peux déjà ajouter les autres poses.</p>' +
      (!samediDepot ? '<p class="notes" role="status">' + (R.chargeDate ? 'Chargement du jalon…' :
        (R.semaine ? 'Date du bilan indisponible. Rouvre Photos pour réessayer.' : 'Les dépôts reprennent à l’ouverture de la prochaine semaine.')) + '</p>' : '') +
      (modele(POSES[0][0]) && POSES.some(function(p){return !okP(p[0]);}) ? '<p class="notes">Les poses sans photo montrent des <b>exemples</b> : reproduis la même pose, puis ajoute <b>ta</b> photo.</p>' : '') +
      '<div class="ph-ups">' + POSES.map(function (p) { var enCours = !!P.envois[cleEnvoi(samediDepot, p[0])]; var apercu=posing&&P.apercus[cleEnvoi(samediDepot,p[0])], photo = !apercu&&okP(p[0]), m = apercu||(!photo && modele(p[0])); return '<label class="ph-up' + (photo || m ? ' ph-up-m' : '') + (!enCours && okP(p[0]) ? ' ok' : '') + '">' + (photo ? '<img data-id="' + esc(photo.id) + '" alt="' + esc(p[1]) + '" style="filter:none;object-fit:contain" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">' : m ? '<img src="' + m + '" alt="Exemple de pose : ' + esc(p[1]) + '" loading="lazy">' : '') + (enCours ? '⏳ ' : okP(p[0]) ? '✓ ' : '＋ ') + esc(p[1]) + '<input type="file" accept="image/*" data-pose="' + p[0] + '" style="display:none"' + (P.occupe || enCours || !samediDepot ? ' disabled' : '') + '></label>'; }).join('') + '</div><p class="ph-msg">' + esc(P.msg) + '</p></div>';
    h += '<details class="card" id="ph-s0"' + (P.s0open ? ' open' : '') + '><summary style="font-weight:700;cursor:pointer;min-height:24px">📏 Semaine 0 · mes mensurations</summary>' + (P.s0open ? '<div class="s0-corps">' + s0Html(esc) + '</div>' : '') + '</details>';
    var debutGalerie = h.length;
    h += '<div class="card"><h2>🖼️ Mes photos</h2>';
    JALONS.forEach(function (sem) {
      if (R.semaine !== sem) return;
      var manque = !P.liste || Object.keys(photosJalon(P.liste, sem)).length < POSES.length;
      if (!manque && !R.ouvrirMesures) return;
      h += '<section class="ph-jalon" id="ph-jalon-' + sem + '" tabindex="-1">' +
        (manque ? '<button type="button" class="s" id="ph-ajouter-jalon">Ajouter une photo S' + sem + '</button> ' : '') +
        (R.ouvrirMesures ? '<button type="button" class="s" data-ouverture-mesures="' + sem + '">Accéder à mes mensurations S' + sem + '</button>' : '') + '</section>';
    });
    var mesPour = {};
    G.forEach(function (g) { if (g.jalon != null && mesPour[g.jalon] == null) mesPour[g.jalon] = g.date; });
    G.forEach(function (g) { if (g.jalon == null && semLib(g) === 'Semaine 0' && mesPour[0] == null) mesPour[0] = g.date; });
    var mesGroupe = function (g) {
      var q = g.jalon != null ? g.jalon : (semLib(g) === 'Semaine 0' ? 0 : null);
      return q != null && mesPour[q] === g.date ? mesCompact(esc, P.mes, q) : '';
    };
    if (!d.length && !Array.isArray(P.liste)) h += '<p class="nk-etat-vide" role="status">Chargement des photos…</p>';
    else if (!d.length) h += '<p class="nk-etat-vide">Aucune photo pour l’instant. Ajoute tes quatre photos ci-dessus.</p>';
    d.forEach(function (g) {
      h += '<div class="ph-g"><div class="ph-gt"><b>' + esc((d.length > 1 || g.jalon != null ? semLib(g) + ' · ' : '') + dateCourte(g.date)) + '</b><span>' + (g.poids != null ? esc(kg(g.poids)) + ' kg' : '') + '</span></div><div class="ph-grid">';
      POSES.forEach(function (p) {
        var ph = g.poses[p[0]];
        if(posing&&!ph&&g.jalon==null)return;
        var cle = 'ph-ajout-'+g.date+'-'+p[0], enCours = !!P.envois[cleEnvoi(g.date, p[0])];
        var m = modele(p[0]);
        var vide = '<button type="button" class="ph-remplacement' + (m ? ' ph-m' : '') + '" id="'+esc(cle)+'" data-ajouter aria-label="Ajouter une photo : '+esc(p[1]+' · '+semLib(g)+' · '+dateCourte(g.date))+'"'+(P.occupe||enCours?' disabled':'')+'>'+(m?'<img src="'+m+'" alt="" loading="lazy">':'')+'<span aria-hidden="true">'+(enCours?'⏳':'＋')+'</span>'+(enCours?'Envoi…':'Ajouter')+'</button>'+
          '<input type="file" accept="image/*" hidden data-pose="'+p[0]+'" data-date="'+esc(g.date)+'" data-jalon="'+esc(g.jalon)+'"'+(P.occupe||enCours?' disabled':'')+'>';
        const nom=['NEYKRA',posing?'Posing':'Photos',g.jalon==null?'archive':'S'+g.jalon,g.date,p[0]].join('-');
        const save=ph?'<button type="button" class="ph-save" data-save-photo="'+esc(ph.id)+'" data-nom="'+esc(nom)+'" aria-label="Enregistrer '+esc(p[1]+' · '+semLib(g)+' · '+dateCourte(g.date))+'"><span aria-hidden="true">💾</span></button>':'';
        h += '<figure>' + (ph ? '<img class="ph-th" data-id="' + esc(ph.id) + '" alt="' + esc(p[1]) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><button class="ph-x" data-sup="' + esc(ph.id) + '" aria-label="Supprimer la photo : ' + esc(p[1]) + '">✕</button>' : vide) + '<figcaption>' + esc(p[1]) + '</figcaption>'+save+'</figure>';
      });
      h += '</div>';
      const total=listeLot(g).length;
      if(total){
        const label='💾 Enregistrer '+total+(total>1?' images':' image');
        h+='<button type="button" class="s" style="width:100%;margin:12px 0;min-height:44px" data-lot="'+esc(g.date)+'" data-libelle="'+label+'"'+(P.lot?' disabled':'')+'>'+(P.lot?.date===g.date?'Préparation · '+P.lot.nb+'/'+total:label)+'</button>';
      }
      if(total&&/iPhone|iPad|iPod/.test(navigator.userAgent))h+='<p class="notes">Dans le menu de l’iPhone, choisis « Enregistrer les images ».</p>';
      h+=mesGroupe(g)+'</div>';
    });
    h += '</div>';
    var finGalerie = h.length;
    if (G.length >= 2) {
      var opt = function (sel) { return G.map(function (g) { return '<option value="' + g.date + '"' + (sel === g.date ? ' selected' : '') + '>' + esc(semLib(g) + ' · ' + dateCourte(g.date)) + (g.poids != null ? ' · ' + esc(kg(g.poids)) + ' kg' : '') + '</option>'; }).join(''); };
      var ga = groupe(P.a), gb = groupe(P.b);
      h += '<div class="card"><h2>🔍 Comparer mon évolution</h2>' +
        '<label class="log-choix"><span>Avant</span><select id="ph-a">' + opt(P.a) + '</select></label>' +
        '<label class="log-choix"><span>Après</span><select id="ph-b">' + opt(P.b) + '</select></label>';
      var cmpResume = function (g) {
        if (!g) return '<div></div>';
        var q = g.jalon != null ? g.jalon : (semLib(g) === 'Semaine 0' ? 0 : null);
        return '<div style="min-width:0"><b>' + esc(semLib(g)) + '</b><br><span style="color:var(--mut)">' + esc(dateCourte(g.date)) + '</span><br>' +
          (g.poids != null ? '<span>' + esc(kg(g.poids)) + ' kg</span>' : '') + (q != null ? mesCompact(esc, P.mes, q) : '') + '</div>';
      };
      h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0 4px;font-size:14px">' + cmpResume(ga) + cmpResume(gb) + '</div>';
      if (semainesDistinctes(ga,gb) && ga.poids != null && gb.poids != null) { var ec = Math.round((gb.poids - ga.poids) * 10) / 10; h += '<p class="notes" style="margin:10px 0 0">Écart de poids : ' + (ec > 0 ? '+' : '') + esc(kg(ec)) + ' kg</p>'; }
      h += comparaisonHtml(ga, gb, esc);
      h += '</div>';
    } else if (G.length === 1) h += '<p class="notes">Ajoute des photos à une seconde date pour les comparer.</p>';
    h = h.slice(0,debutGalerie) + h.slice(finGalerie) + h.slice(debutGalerie,finGalerie);
    if(posing){
      const retries=Object.keys(P.reprises).map(c=>'<button type="button" class="s" data-retry-pose="'+esc(c)+'">↻ Synchroniser · '+esc(POSES.find(x=>x[0]===P.reprises[c].pose)[1])+' · '+dateCourte(P.reprises[c].date)+'</button>').join('');
      const bilan=P.bilan?'<div class="nk-pose-date"><b>S'+P.bilan.jalon+'</b> Samedi '+dateCourte(samediDepot)+'</div>'+mesCompact(esc,P.mes,P.bilan.jalon):'';
      h=h.replace('Ajouter mes photos','Ajouter mes poses').replace('Mes photos','Mes poses')
      .replace('tes quatre photos','tes 12 poses').replace('Rouvre Photos','Rouvre Posing')
      .replace(/<p class="notes"><b>Pas besoin de rogner.*?<\/p>/,'')
      .replace('<div class="ph-ups">',()=>bilan+retries+'<button type="button" class="s" id="nk-exemples">Voir les 12 exemples</button><div class="ph-ups">');
    }
    v.innerHTML = h;
    if(posing)v.querySelectorAll('[data-retry-pose]').forEach(b=>b.onclick=()=>envoyer(null,P.reprises[b.dataset.retryPose]));
    if(posing) v.querySelector('#nk-exemples').onclick=function(){
      var d=document.createElement('dialog'), i=0;
      d.id='nk-poses';
      d.innerHTML='<button autofocus>Fermer</button><h2></h2><img><div><button>Précédente</button> <button>Suivante</button></div>';
      function voir(n){
        i=(n+POSES.length)%POSES.length;
        d.querySelector('h2').textContent=(i+1)+' / 12 · '+POSES[i][1];
        d.querySelector('img').src=modele(POSES[i][0]);
        d.querySelector('img').alt=POSES[i][1];
      }
      var b=d.querySelectorAll('button');
      b[0].onclick=()=>d.close(); b[1].onclick=()=>voir(i-1); b[2].onclick=()=>voir(i+1);
      d.onclose=()=>d.remove(); document.body.appendChild(d); voir(0); d.showModal();
    };
    ouverts.forEach(function (id) { var el = v.querySelector('#' + id); if (el) el.open = true; });
    var $ = function (s) { return v.querySelector(s); };
    v.querySelectorAll('[data-ouverture-mesures]').forEach(function (btn) {
      btn.onclick = function () { R.ouvrirMesures(Number(btn.dataset.ouvertureMesures)); };
    });
    var ajouterJalon = $('#ph-ajouter-jalon');
    if (ajouterJalon) ajouterJalon.onclick = function () {
      var depot = $('#ph-depot');
      depot.focus({ preventScroll: true });
      depot.scrollIntoView({ block: 'center' });
    };
    var d0 = $('#ph-s0');
    if (d0) {
      d0.addEventListener('toggle', function () { P.s0open = d0.open; if (!d0.open) return; if (!d0.querySelector('.s0-corps')) majS0(); if (!P.s0) s0Charger(); });
      s0Lier(d0);
    }
    if (R.ancre) {
      var ancre = v.querySelector('#' + R.ancre);
      if (ancre) { ancre.scrollIntoView({ block: 'center' }); R.ancre = ''; }
    }
    v.querySelectorAll('[data-ajouter]').forEach(function (btn) { btn.onclick = function () { btn.nextElementSibling.click(); }; });
    v.querySelectorAll('input[data-pose]').forEach(function (inp) {
      inp.onchange = function () {
        var f = inp.files && inp.files[0];
        if (!f) return;
        var d = inp.dataset;
        var cible = d.date ? {pose:d.pose,date:d.date,jalon:d.jalon !== '' ? Number(d.jalon) : null}
          : {pose:d.pose,date:samediDepot,jalon:posing ? P.bilan?.jalon : samediDepot === P.debutPhotos ? 0 : JALONS.includes(R.semaine) ? R.semaine : null};
        envoyer(f,cible);
      };
    });
    if (P.focus) { var focus = document.getElementById(P.focus); if (focus) focus.focus({preventScroll:true}); P.focus = ''; }
    if ($('#ph-a')) {
      $('#ph-a').onchange = function () { P.a = this.value; choixDates('ph-a'); };
      $('#ph-b').onchange = function () { P.b = this.value; choixDates('ph-b'); };
      lierComparaison(v);
    }
    v.querySelectorAll('[data-lot]').forEach(b=>b.onclick=()=>sauverLot(b));
    v.querySelectorAll('[data-save-photo]').forEach(b=>b.onclick=e=>{e.stopPropagation();enregistrerPhoto(b);});
    Array.prototype.forEach.call(v.querySelectorAll('[data-sup]'), function (b) { b.onclick = function (e) { e.stopPropagation(); supprimer(this.dataset.sup); }; });
    Array.prototype.forEach.call(v.querySelectorAll('.ph-vis img'), function (im, i) { im.onclick = function () { ouvrir(i); }; });
    miniatures();
  }

  if(posing) window.nkFermerPosing=function(){
    document.getElementById('nk-poses')?.close();
    if(!P.scope)return;
    R.lecture++; R.v=null; R.api=null; scopePhotos(null); listeEnCours=null;
  };
  function apiPoses(base,options){
    const compte=options.scope;
    return async function(q,t){
      if(!compte||P.scope!=='posing:'+compte||!window.NK_ACCESS_READY?.())throw Error('session');
      if(!/^photo_(liste|donnee|ajout|suppr|classeur|sync)$/.test(q.a))return base(q,t);
      try{return await base({...q,a:'posing',op:q.a},t||90000);}
      catch(e){
        if(e?.err==='POSING_MASQUE'&&P.scope==='posing:'+compte)options.masquer?.();
        throw e;
      }
    };
  }
  window[posing?'rendrePosing':'rendrePhotos'] = function (v, api, esc, options) {
    if(posing){
      if(!options.scope){v.textContent='Vérification du compte…';return;}
      api=apiPoses(api,options);
      options={...options,scope:'posing:'+options.scope};
    }
    R.v = v; R.api = api; R.esc = esc; P.msg = '';
    scopePhotos(options && options.scope);
    var scope = P.scope;
    R.semaine = options && options.semaine;
    R.ouvrirMesures = options && options.ouvrirMesures;
    R.ancre = options && options.ancre;
    if(options?.repriseS0){P.s0open=true;P.s0=null;s0Charger();}
    var lecture = R.lecture = (R.lecture || 0) + 1;
    preparation=Date.now();
    if(P.calendrier?.semaine!==R.semaine||P.calendrier?.scope!==scope)P.calendrier=null;
    R.tracking=P.calendrier?.tracking||null;R.repas=P.calendrier?.repas||null;R.chargeDate=!!R.semaine;
    dessiner();
    const recente=Date.now()-P.derniereListe<10000&&Array.isArray(P.liste);
    const premiereLecture=posing ? rafraichir() : recente ? Promise.resolve() : rafraichir().catch(()=>null);
    if (!posing&&R.semaine) {
      api({ a:'tracking' }, 18000).catch(function () { return null; }).then(function (rep) {
        if (lecture !== R.lecture || scope !== P.scope) return;
        R.tracking = rep;
        if (!samediSemaine(rep,R.semaine)) {
          return api({ a:'repas' }, 18000).then(function (r) {
            if (lecture === R.lecture && scope === P.scope) R.repas = r;
          });
        }
      }).catch(function () {}).finally(function () {
        if (lecture !== R.lecture || scope !== P.scope) return;
        R.chargeDate = false;
        if(R.tracking||R.repas)P.calendrier={scope,semaine:R.semaine,tracking:R.tracking,repas:R.repas};
        if (actif()) dessiner();
      });
    }
    R.mesuresLecture = api({ a: 'photo_mesures' }, 18000).then(function (r) {
      if (r?.ok && scope === P.scope && lecture === R.lecture) {
        P.mes = r;
        try { if (scope) localStorage.setItem('nk_ph_mes' + scope, JSON.stringify(r)); } catch (e) {}
        if (actif()) dessiner();
        return r;
      }
    }).catch(function () {});
    function encore() { return lecture === R.lecture && scope === P.scope; }
    if(posing)return premiereLecture.catch(()=>{if(encore()&&actif())msg("Poses indisponibles. Rouvre Posing.");});
    premiereLecture.then(function () { if (encore()) return api({ a: 'photo_sync' }); }).catch(function () { return null; }).then(function (s) {
      if (!encore()) return;
      return rafraichir().then(function () { if (encore() && s && s.restant > 0) return api({ a: 'photo_sync' }).then(function () { if (encore()) return rafraichir(); }); });
    }).catch(function () { if (encore() && !P.liste) msg('Photos indisponibles hors ligne.'); });
  };
  }
  monter(false);
  monter(true);
})();
