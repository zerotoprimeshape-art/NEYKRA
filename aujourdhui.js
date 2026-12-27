/* Accueil client, construit à partir des états réels du suivi. */
(function () {
  'use strict';
  var dateParis = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  var heureParis = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', hourCycle: 'h23' });
  var dateIsoParis = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' });
  var JALONS = [8, 16, 24];
  var montage = 0;
  var LC = {}, VALIDE = {}; /* lectures gardées en mémoire : l’Accueil s’affiche tout de suite au lieu de recharger à chaque passage */

  function semaine(value) {
    var m = /^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(value ?? '').trim());
    return m ? Number(m[1]) : 0;
  }

  function calendrier(maintenant) {
    var parts = dateParis.formatToParts(maintenant);
    return {
      nom: parts.find(function (p) { return p.type === 'weekday'; }).value,
      date: dateParis.format(maintenant),
      iso: dateIsoParis.format(maintenant),
      jour: Number(parts.find(function (p) { return p.type === 'day'; }).value),
      heure: Number(heureParis.formatToParts(maintenant).find(function (p) { return p.type === 'hour'; }).value)
    };
  }

  function indiceJour(jours, jour) {
    if (!Array.isArray(jours)) return -1;
    var [annee, mois, quantieme] = jour.iso.split('-').map(Number);
    return jours.findIndex(function (j) {
      var nom = String(j.nom || '').trim().toLowerCase().match(/^[a-zÀ-ÿ]+/)?.[0];
      var jourCorrespond = nom === jour.nom || nom === jour.nom.slice(0, 3);
      var date = String(j.date || '').trim();
      var iso = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(date);
      if (iso) return +iso[1] === annee && +iso[2] === mois && +iso[3] === quantieme;
      var fr = /(?:^|\s)(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/.exec(date);
      if (fr) return +fr[1] === quantieme && +fr[2] === mois && (!fr[3] || +fr[3] === annee || +fr[3] === annee % 100);
      return jourCorrespond;
    });
  }

  function etatRepas(d, jour, sem) {
    if (!d || semaine(d.semaine) !== sem) return null;
    var j = indiceJour(d.jours, jour);
    if (j < 0 || !Array.isArray(d.validations) || typeof d.validations[j] !== 'boolean') return null;
    return { valide: d.validations[j] };
  }

  function etatTracking(d, jour, sem) {
    if (!d || d.pause || semaine(d.sem) !== sem || !window.etatJourTracking) return null;
    var j = indiceJour(d.jours, jour);
    return j < 0 ? null : window.etatJourTracking(d, j);
  }

  function etatJalon(b, photos, sem) {
    var physique = b && semaine(b.semaine) === sem && b.physique;
    var mesures = physique && Array.isArray(physique.champs) && physique.champs.length
      ? physique.champs.filter(function (c) { return !NK_MES.cache(physique,c) && !/mollet/i.test(c.titre || '') && !(Number(c.valeur) > 0); }).length : null;
    var modules = window.visuelsPhotos;
    var poses = photos && Array.isArray(photos.photos) && modules
      ? 4 - Object.keys(modules.photosJalon(photos.photos, sem)).length : null;
    return { mesures: mesures, poses: poses };
  }

  function rappelPhotos(sem, jour, photos, verifie, bilan) {
    if(!verifie || !JALONS.includes(sem) || !['vendredi','samedi'].includes(jour.nom)) return null;
    var manquantes=etatJalon(null,photos,sem).poses, mesures=etatJalon(bilan,null,sem).mesures;
    if(!(manquantes>0) && !(mesures>0))return null;
    if(!(manquantes>0))return {titre:'Mensurations à renseigner',texte:'Tes photos sont là, il manque tes mensurations.',mensurations:true};
    return {titre:jour.nom==='vendredi'?'Photos de progression · aujourd’hui':'Dernier délai · photos de progression',
      texte:jour.nom==='vendredi'?'Filme tes 4 poses dans une seule vidéo, puis fais 4 captures non rognées. Ajoute-les dans Photos et renseigne tes mensurations.':'Il te reste '+manquantes+' photo'+(manquantes>1?'s':'')+' à ajouter. Filme les 4 poses, puis enregistre les captures non rognées aujourd’hui.'};
  }

  var CONSIGNES_PHOTOS = '<p><b>Quand</b> : le vendredi matin, au plus tard le samedi. Toujours à jeun, après être passé aux toilettes.</p>' +
    '<p><b>Photos</b></p><ul><li>Même endroit, même lumière, même distance.</li><li>Téléphone à hauteur du nombril, corps entier dans le cadre.</li><li>Filme les quatre poses en une seule vidéo, puis fais une capture de chaque pose sans la rogner.</li></ul>' +
    '<p><b>Mensurations</b> (en cm)</p><ul><li><b>Contracté</b> : bras, cuisses, mollets.</li><li><b>Décontracté, sans forcer</b> : nombril (respiration normale), hanches / fesses au point le plus large, épaules, pectoraux.</li></ul><p>Reporte-les dans Bilan.</p>';

  var stAj = document.createElement('style');
  var CAJ = '#vue .aj-action[data-aj][data-st=encours]{border:1.5px solid #facc15!important;background:color-mix(in srgb,#facc15 11%,var(--card))!important;color:var(--txt)}#vue .aj-action[data-aj][data-st=afaire]{border:1.5px solid #0770f9!important;background:color-mix(in srgb,#0770f9 15%,var(--card))!important;color:var(--txt)}#vue .aj-action[data-aj][data-st=fait]{border:1.5px solid #4ade80!important;background:color-mix(in srgb,#4ade80 10%,var(--card))!important;color:var(--txt)}#vue .aj-action[data-aj][data-st] small{color:var(--mut)}';
  stAj.textContent = ':root{--aj-bleu-correction:#0770f9;--aj-fond-correction:#0770f926}.aj-st{display:inline-block;font-style:normal;font-size:12px;font-weight:800;padding:2px 10px;border-radius:999px;border:1px solid;margin-right:4px}.aj-st.fait{--aj-st:#4ade80}.aj-st.encours{--aj-st:#facc15}.aj-st.afaire{--aj-st:var(--aj-bleu-correction);color:#a5ceff}.aj-st{color:var(--aj-st);background:color-mix(in srgb,var(--aj-st) 13%,transparent);border-color:color-mix(in srgb,var(--aj-st) 45%,transparent)}.aj-serie{display:flex;align-items:center;gap:12px;margin:0 0 12px;padding:12px 14px;border-radius:14px;background:#0770F91a;border:1px solid #0770F955}.aj-serie b{display:block;font-size:19px}.aj-serie small{display:block;color:#9fb0c2;font-size:12.5px;margin-top:2px}.aj-flamme{font-size:30px;line-height:1}.aj-serie.zero .aj-flamme{filter:grayscale(1);opacity:.55}.aj-serie.fait .aj-flamme{animation:ajFlamme 1.6s ease-in-out infinite}@keyframes ajFlamme{50%{transform:scale(1.12) rotate(-3deg)}}@media (prefers-reduced-motion:reduce){.aj-serie.fait .aj-flamme{animation:none}}.aj-action[data-aj]{border:1px solid transparent;background:var(--card)}.aj-action[data-aj][data-st=afaire]{--aj-accent:var(--aj-bleu-correction);border-color:var(--aj-bleu-correction);background:var(--aj-fond-correction)}.aj-action[data-aj=logbook]{--aj-accent:#0770F9}.aj-action[data-aj=repas]{--aj-accent:#2dd4bf}.aj-action[data-aj=tracking]{--aj-accent:#a78bfa}.aj-action[data-aj=messages]{--aj-accent:#5aa2ff}.aj-action[data-aj=organisation]{--aj-accent:#94a3b8}.aj-action[data-aj=photos]{--aj-accent:#f472b6}.aj-action[data-aj=plan]{--aj-accent:#fbbf24}.aj-action[data-aj=physio]{--aj-accent:#f87171}.aj-action[data-aj=protocole]{--aj-accent:#84cc16}.aj-action[data-aj=sante]{--aj-accent:#22c55e}.aj-action[data-aj=outils]{--aj-accent:#f97316}.aj-action[data-aj=roadmap]{--aj-accent:#38bdf8}.aj-action[data-aj=bilan]{--aj-accent:#e879f9}.aj-action[data-aj=evolution]{--aj-accent:#facc15}.aj-action[data-aj=medias]{--aj-accent:#06b6d4}.aj-action[data-aj=communaute],.aj-action[data-aj=espace]{--aj-accent:#4cc38a}.aj-action[data-aj]>span:first-child{background:color-mix(in srgb,var(--aj-accent,var(--acc2)) 18%,var(--card))}.aj-action[data-aj]>span:last-child{color:var(--aj-accent,var(--acc2))}.aj-infos{margin:0 0 14px}.aj-savoir.card{border:1px solid #a78bfa;background:color-mix(in srgb,#a78bfa 13%,var(--card))}.aj-savoir>summary{cursor:pointer;color:var(--txt);line-height:1.55}.aj-savoir>summary strong{color:#c4b5fd}.aj-savoir>summary small{display:block;color:var(--mut);margin-top:3px}' + CAJ;
  stAj.textContent += '#vue[data-tab=aujourdhui][data-aj-score=masque] #aj-serie,#vue[data-tab=aujourdhui][data-aj-score=masque] #aj-avancement,#vue[data-tab=aujourdhui][data-aj-score=masque] #aj-compteur,#vue[data-tab=aujourdhui][data-aj-score=masque] #aj-aventure,[data-nk-maladie-accueil]:not([hidden]) ~ #aj-encouragement{display:none!important}';
  stAj.textContent += '#aj-rappel-photos{margin:0 0 12px;border:1px solid #eaa55a;border-left:4px solid #eaa55a;background:color-mix(in srgb,#eaa55a 10%,var(--card));padding:12px;border-radius:12px}#aj-rappel-photos strong{display:block;color:#f5c48e;font-size:15px}#aj-rappel-photos p{font-size:13px;line-height:1.45;margin:6px 0 10px}#aj-rappel-photos button{width:100%;min-height:44px}#aj-rappel-photos[hidden]{display:none}';
  stAj.textContent += '#aj-rappel-photos summary{cursor:pointer;list-style:none;min-height:44px}#aj-rappel-photos summary::-webkit-details-marker{display:none}#aj-rappel-photos summary small{display:block;margin-top:4px;color:var(--mut);font-size:12px}#aj-rappel-photos details{margin-bottom:10px}#aj-rappel-photos ul{margin:4px 0 0;padding-left:20px;font-size:13px;line-height:1.5}.aj-victoires{margin:12px 0 0}.aj-victoires summary{cursor:pointer;font-weight:800;min-height:32px}';
  stAj.textContent += '#vue[data-tab=aujourdhui] .aj-action[data-aj]{min-height:68px;padding:12px 14px;margin-bottom:10px;gap:4px 10px}#vue[data-tab=aujourdhui] .aj-action[data-aj]>span:first-child{width:38px;height:38px;font-size:20px}#vue[data-tab=aujourdhui] .aj-action[data-aj] strong{font-size:17px}#vue[data-tab=aujourdhui] .aj-action[data-aj]{grid-template-columns:38px minmax(0,1fr) auto 12px}#vue[data-tab=aujourdhui] .aj-action .aj-st{font-size:13px;padding:4px 10px}';
  /* Tuiles de la journée compactes : titre sur une seule ligne. */
  stAj.textContent += '#vue[data-tab=aujourdhui] .aj-action[data-aj]{grid-template-columns:34px minmax(0,1fr) auto;min-height:56px;padding:9px 12px;gap:2px 8px;margin-bottom:8px}#vue[data-tab=aujourdhui] .aj-action[data-aj]>span:first-child{width:34px;height:34px;font-size:18px}#vue[data-tab=aujourdhui] .aj-action[data-aj] strong{display:block;font-size:clamp(13px,4vw,16px);line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#vue[data-tab=aujourdhui] .aj-action[data-aj]>small{grid-column:2/4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#vue[data-tab=aujourdhui] .aj-action[data-aj] .aj-st{font-size:12px;padding:3px 8px;margin:0;white-space:nowrap}#vue[data-tab=aujourdhui] .aj-action[data-aj] .aj-chevron{display:none}';
  /* Pas de message technique pour le client : les indicateurs se relancent seuls. */
  stAj.textContent += '#vue[data-tab=aujourdhui] .nk-v3i-status,#vue[data-tab=aujourdhui] .nk-v3i-retry{display:none!important}';
  /* Bulle Communauté, entre le son et les lunettes. */
  var commu = document.createElement('button'); commu.id = 'nk-commu'; commu.type = 'button'; commu.textContent = '👥'; commu.hidden = true;
  commu.setAttribute('aria-label', 'Ma communauté');
  commu.onclick = function () { var v = document.getElementById('vue'), ouverte = v && v.dataset.tab === 'communaute', t = document.querySelector('#tabs [data-t="' + (ouverte ? 'aujourdhui' : 'communaute') + '"]'); if (t) t.click(); };
  stAj.textContent += '#nk-commu{position:fixed;right:12px;bottom:calc(env(safe-area-inset-bottom) + 138px);width:38px;height:38px;min-height:0;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(20,22,24,.72);color:#e8eefb;font-size:18px;z-index:30;padding:0;display:grid;place-items:center}#nk-commu[hidden],body:has(#nk-cuisine) #nk-commu{display:none}';
  function majCommu() {
    if (!commu.isConnected && document.body) document.body.appendChild(commu);
    commu.hidden = !(window.NK_ACCESS_READY && window.NK_ACCESS_READY() === true && document.querySelector('#tabs [data-t="communaute"]')) || !!document.getElementById('nk-splash') || document.getElementById('vue')?.dataset.tab !== 'aujourdhui';
  }
  var vueCommu = document.getElementById('vue');
  if (vueCommu && window.MutationObserver) new MutationObserver(majCommu).observe(vueCommu, { attributes: true, attributeFilter: ['data-tab'] });
  setInterval(majCommu, 800);
  document.head.appendChild(stAj);
  var libelles = {
    logbook: 'Ouvrir mon Logbook', photos: 'Voir mes photos', plan: 'Consulter mon plan alimentaire',
    repas: 'Renseigner mes repas', tracking: 'Renseigner mon Tracking', physio: 'Renseigner ma Physio', protocole: 'Voir mon Protocole', sante: 'Voir ma Santé', outils: 'Ouvrir mes Outils', roadmap: 'Voir ma Roadmap',
    mesures:'Renseigner mes mensurations', bilan: 'Ouvrir mon bilan', espace: 'Ouvrir mon espace', medias: 'Voir mes corrections',
    evolution: 'Voir mon évolution', organisation: 'Gérer mon organisation', communaute: 'Ouvrir ma communauté'
  };

  function boutonsOnglets() {
    return Array.from(document.querySelectorAll('#tabs button:not([hidden])')).filter(function (b) {
      return !['aujourdhui','chimie','progression','messages','organisation','communaute'].includes(b.dataset.t);
    });
  }

  var NOMS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function serieJours(dt, jour) {
    if (!dt || dt.pause || !Array.isArray(dt.validations) || !dt.serie) return null;
    var j = NOMS.indexOf(jour.nom); if (j < 0) return null;
    var fait = !!dt.validations[j], i = fait ? j : j - 1, cur = 0;
    while (i >= 0 && dt.validations[i]) { cur++; i--; }
    if (i < 0) cur += Number(dt.serie.avant) || 0;
    return { cur: cur, record: Math.max(Number(dt.serie.meilleure) || 0, cur), fait: fait };
  }

  function bulleAccueil() {
    var st = window.NK_ST || {}, n = Object.keys(st).filter(function (k) { return st[k] === 'afaire' || st[k] === 'encours'; }).length;
    n += window.nkInfosNonLues ? window.nkInfosNonLues() : 0;
    var b = document.querySelector('#tabs [data-t="aujourdhui"]'); if (!b) return;
    var e = b.querySelector('.bulle');
    if (!n) { if (e) e.remove(); return; }
    if (!e) {
      e = document.createElement('span'); e.className = 'bulle';
      e.style.cssText = 'position:absolute;top:4px;right:4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#1d4ed8;color:#fff;font:700 11px/18px sans-serif;text-align:center;box-sizing:border-box';
      b.style.position = 'relative'; b.appendChild(e);
    }
    e.textContent = String(n);
  }
  window.addEventListener('nk-infos-accueil', bulleAccueil);
  window.addEventListener('nk-valid', function (ev) {
    var d = ev.detail || {};
    if (d.j !== new Date().getDay() || !window.NK_ST || !(d.id in window.NK_ST)) return;
    window.NK_ST[d.id] = d.valide ? 'fait' : 'afaire'; bulleAccueil(); VALIDE[d.id] = { v: !!d.valide, t: Date.now() };
    Object.keys(LC).forEach(function (k) { LC[k].t = 0; });
  });
  function rangerBoutons(conteneur, boutons) {
    boutons.forEach(function (b, i) {
      var courant = conteneur.children[i];
      if (courant !== b) conteneur.insertBefore(b, courant || null);
    });
  }

  function ouvrir(v, lire, esc, contexte) {
    var rendu = ++montage, jour = calendrier(new Date()), lectures = {}, suivi = typeof contexte.suivi === 'function' ? contexte.suivi() : contexte.suivi, sem = semaine(suivi.semaine);
    var sources = ['bilan'];
    if (sem) sources.push('repas', 'tracking');
    if (JALONS.includes(sem)) sources.push('photo_liste');
    if(JALONS.includes(sem)&&['vendredi','samedi'].includes(jour.nom)) delete LC.photo_liste;
    var memoire = contexte.memoire;
    try {
      var garde = memoire && JSON.parse(localStorage.getItem(memoire) || 'null');
      if (garde && garde.sem === sem) sources.forEach(function (a) { if (!LC[a] && garde.l[a]) LC[a] = { l: { donnees: garde.l[a] }, t: 0 }; });
    } catch (e) {}
    function memoriser() {
      if (!memoire) return;
      var l = {};
      sources.forEach(function (a) { if (lectures[a]?.donnees) l[a] = lectures[a].donnees; });
      try { var texte = JSON.stringify({ sem: sem, l: l }); if (texte.length < 300000) localStorage.setItem(memoire, texte); } catch (e) {}
    }
    var toutEnCache = sources.every(function (a) { return LC[a]; }), frais = toutEnCache && sources.every(function (a) { return Date.now() - LC[a].t < 60000; });
    sources.forEach(function (a) { if (LC[a]) lectures[a] = LC[a].l; });
    var onglets = boutonsOnglets();
    var titres = [
      {id:'logbook',icone:'🏋️'}, {id:'repas',icone:'🍽️'}, {id:'tracking',icone:'📊'}
    ];
    if (contexte.onglets) titres = titres.filter(function(o){return contexte.onglets.some(function(t){return t.id===o.id;});});
    // Chimie est un espace personnel distinct, jamais une tâche pour les autres comptes.
    var date = jour.date.charAt(0).toUpperCase() + jour.date.slice(1);
    var premiersPas = '';
    try {
      if (window.NK_AVENTURE?.guides() ? !window.NK_AVENTURE.guides().premiersPas : localStorage.getItem((window.NK_PRIVATE?.key('nk_tuto')||'nk_tuto')) !== '1') {
        premiersPas = '<details class="card nk-premiers-pas" open><summary>Premiers pas</summary><ol>' +
          '<li>Dans Training, ouvre une séance et note ta première série.</li>' +
          '<li>Dans Repas, ajoute un aliment et sa quantité.</li>' +
          '<li>Dans Tracking, renseigne ta journée puis coche « J’ai fini mon tracking ».</li>' +
          '</ol><button class="s" type="button" data-premiers-pas>Compris</button></details>';
      }
    } catch (e) {}
    v.innerHTML = '<header class="aj-entete"><h1 id="aj-bonjour">Bonjour !</h1><p class="lib">' + esc(date) + (sem ? ' · S' + sem : '') +
      '</p><section id="aj-indicateurs"></section><div id="aj-serie"></div></header><div id="aj-rappel-photos" class="card" hidden></div><section class="aj-journee"><div class="aj-journee-titre"><h2>Ta journée</h2><strong id="aj-compteur" role="status"></strong></div><progress id="aj-avancement" value="0" max="1" hidden aria-label="Actions terminées"></progress><p id="aj-etat" class="lib" role="status"></p></section><nav id="aj-priorites" aria-label="À faire" hidden></nav><div id="aj-bilan-story" hidden></div><div id="aj-infos"></div><nav id="aj-actions" aria-label="Autres actions à faire">' +
      titres.map(function (o) {
        return '<button type="button" class="aj-action" data-aj="' + esc(o.id) + '"><span aria-hidden="true">' +
          esc(o.icone) + '</span><span><strong>' + esc(libelles[o.id] || o.nom) +
          '</strong></span><span class="aj-st-slot" hidden></span><span class="aj-chevron" aria-hidden="true">›</span><small hidden></small></button>';
      }).join('') + '</nav><details class="card aj-victoires"><summary>⭐ Partage tes victoires</summary><p>Un pantalon qui flotte, un repas, une vidéo dont tu es fier : tague @neykra_coaching sur Instagram, avec une petite annotation. Je pourrai le partager en story.</p></details><button type="button" class="log-tutoriel" data-nk-guide="aujourdhui">▶ Tutoriel Accueil · 2 min 07</button><div id="aj-aventure" hidden></div>' + premiersPas;
    window.NK_THEME_V3?.monter(v);
    var holder=v.querySelector('#aj-indicateurs');
    if(sem && window.NK_INDICATEURS_UI){
      var isCurrent=()=>rendu===montage&&holder.isConnected&&v.dataset.tab==='aujourdhui'&&contexte.verifie&&window.NK_ACCESS_READY?.()===true&&navigator.onLine!==false;
      window.NK_INDICATEURS_UI.mount(holder,{semaine:sem,cle:contexte.memoire?contexte.memoire.replace('nk_aj','nk_ind'):'',read:()=>contexte.indicateursRead?contexte.indicateursRead(sem):window.nkApi({a:'tracking',indicateursV3:1},45000),isCurrent,blocked:contexte.indicateursBloques,onState:contexte.indicateursEtat,trend:window.NK_ROADMAP_SUIVI?.tendanceSommeil});
    }
    if(contexte.verifie)window.NK_MALADIE?.accueil(v,lire);
    v.querySelectorAll('[data-aj-lien]').forEach(function(b){b.onclick=function(){contexte.naviguer?.(b.dataset.ajLien,jour);};});
    var autonomie=window.NK_AUTONOMIE, preference={ton:'guide',score:true,focus:''};
    var encouragement=document.createElement('p');encouragement.className='card';encouragement.id='aj-encouragement';encouragement.hidden=true;
    v.querySelector('.aj-journee').before(encouragement);
    var reprise=window.NK_REPRISE?.enAttente(contexte.scopeRetour,contexte.verifie), retour=null, repriseAction=null;
    if(reprise){
      retour=document.createElement('section');retour.className='card';retour.id='aj-reprise';
      retour.innerHTML='<h2>Bon retour 👋</h2><p>Chaque reprise compte. Pas besoin de rattraper les jours passés. On se concentre sur aujourd’hui, à ton rythme.</p><div style="display:flex;flex-wrap:wrap;gap:8px"><button class="p" type="button" data-reprendre hidden></button><button class="s" type="button" data-reprise-fermer>Continuer à mon rythme</button></div><p class="lib" data-reprise-info role="status"></p>';
      var mal=v.querySelector('[data-nk-maladie-accueil]');(mal||v.querySelector('.aj-entete')).after(retour);
      retour.querySelector('[data-reprise-fermer]').onclick=function(){
        if(!window.NK_REPRISE.fermer(contexte.scopeRetour,contexte.verifie)){retour.querySelector('[data-reprise-info]').textContent='Impossible de mémoriser ce choix sur cet appareil.';return;}
        reprise=null;retour.remove();mettreAJour();
      };
      retour.querySelector('[data-reprendre]').onclick=function(){
        if(!repriseAction||repriseAction.hidden)return;
        if(!window.NK_REPRISE.fermer(contexte.scopeRetour,contexte.verifie)){retour.querySelector('[data-reprise-info]').textContent='Impossible de mémoriser ce choix sur cet appareil.';return;}
        repriseAction.click();
      };
    }
    if(contexte.verifie){
      var soutien=document.createElement('details');soutien.className='card';soutien.hidden=true;soutien.innerHTML='<summary>Une journée compliquée ?</summary><p>Tu peux demander à ton coach de prendre contact, sans expliquer pourquoi.</p><button class="s" type="button">Prévenir mon coach</button><p class="lib" role="status"></p>';v.querySelector('.aj-victoires').after(soutien);
      var envoyer=soutien.querySelector('button'),etat=soutien.querySelector('[role=status]');
      function recu(){envoyer.disabled=true;etat.textContent='Ton signalement a été transmis à ton coach. Tu peux reprendre à ton rythme.';}
      Promise.resolve().then(()=>lire({a:'soutien_etat'})).then(r=>{if(r?.ok&&soutien.isConnected&&rendu===montage){soutien.hidden=false;if(r.recu)recu();}}).catch(()=>{});
      envoyer.onclick=async function(){envoyer.disabled=true;etat.textContent='Envoi…';try{var r=await lire({a:'soutien_signaler'});if(!r?.recu)throw Error();recu();}catch(_){etat.textContent='Signalement non envoyé. Réessaie.';envoyer.disabled=false;}};
    }
    var aide = v.querySelector('.nk-premiers-pas');
    if (aide) {
      // La prise en main reste à portée immédiate et peut être réduite.
      var score = v.querySelector('#aj-serie');
      score.after(aide);
      aide.querySelector('[data-premiers-pas]').onclick = function () {
        var essai = window.NK_AVENTURE?.guides();
        if (essai) { essai.premiersPas = true; window.NK_AVENTURE.sauver(); }
        else try { localStorage.setItem((window.NK_PRIVATE?.key('nk_tuto')||'nk_tuto'), '1'); } catch (e) {}
        aide.remove();
        v.querySelector('[data-aj=logbook]')?.focus({ preventScroll: true });
      };
    }
    var liste = v.querySelector('#aj-actions'), priorites = v.querySelector('#aj-priorites');
    var boutons = Array.from(liste.querySelectorAll('[data-aj]'));
    if (!performance.getEntriesByName('neykra:accueil-interactif').length) window.NK_MESURE?.('accueil-interactif', 0);
    function donnees(a) { return lectures[a]?.donnees; }
    function action(id) {
      if (id === 'logbook' && suivi.pause) return ['Entraînement en pause'];
      if (id === 'logbook' && suivi.seance) return ['Reprendre ma séance', suivi.seance.titre, 'seance'];
      if (id === 'logbook' && typeof suivi.restantes === 'number' && suivi.total) {
        return [libelles.logbook, suivi.restantes === 0 ? 'Toutes les séances de la semaine sont faites' : suivi.restantes + ' séance' + (suivi.restantes > 1 ? 's' : '') + ' restante' + (suivi.restantes > 1 ? 's' : '')];
      }
      if (id === 'repas' && etatRepas(donnees('repas'), jour, sem)?.valide === false) return ['Compléter mes repas'];
      if (id === 'bilan') {
        var b = donnees('bilan');
        var brouillon = b?.reponses?.some(function (r) { return String(r ?? '').trim(); });
        if (b?.valide === false && semaine(b.semaine) === sem && (jour.nom === 'samedi' || brouillon)) {
          return [brouillon ? 'Reprendre mon bilan' : 'Faire mon bilan', 'Vérifie que tes journées de la semaine sont remplies, puis complète le questionnaire.'];
        }
      }
      if (id === 'mesures' && JALONS.includes(sem)) return ['Renseigner mes mensurations','Semaine '+sem];
      if (id === 'photos' && JALONS.includes(sem) && etatJalon(null, donnees('photo_liste'), sem).poses > 0) {
        return ['Ajouter mes photos', 'Semaine ' + sem];
      }
      return [libelles[id]];
    }
    function statut(id) {
      var x = VALIDE[id], lu = LC[id];
      if (x && Date.now() - x.t < 120000 && !(lu && lu.t > x.t)) return x.v ? { t:'Terminé', c:'fait' } : { t:'À faire', c:'afaire' };
      if (id === 'logbook' && suivi.pause) return null;
      if (id === 'logbook' && suivi.seance) return { t:'En cours', c:'encours' };
      if (id === 'logbook' && typeof suivi.restantes === 'number' && suivi.total) {
        return suivi.restantes === 0 ? { t:'Terminé', c:'fait' } : { t:'À faire', c:'afaire' };
      }
      if (id === 'repas') {
        var e = etatRepas(donnees('repas'), jour, sem);
        return e ? (e.valide ? { t:'Terminé', c:'fait' } : { t:'À faire', c:'afaire' }) : null;
      }
      if (id === 'tracking') {
        var dt = donnees('tracking'), valide = Array.isArray(dt?.validations);
        if (valide && !dt.pause && semaine(dt.sem) === sem) {
          var jt = indiceJour(dt.jours, jour);
          if (jt >= 0 && dt.validations[jt]) return { t:'Terminé', c:'fait' };
        }
        var t = etatTracking(dt, jour, sem);
        if (!t || !t.champs || !t.champs.length) return valide ? { t:'À faire', c:'afaire' } : null;
        if (!valide) return t.nombre === 0 ? { t:'Terminé', c:'fait' } : t.nombre < t.champs.length ? { t:'En cours', c:'encours' } : { t:'À faire', c:'afaire' };
        return t.nombre < t.champs.length ? { t:'En cours', c:'encours' } : { t:'À faire', c:'afaire' };
      }
      if (id === 'physio') {
        var dp = donnees('physio');
        if (!dp || dp.absent || dp.pause || !Array.isArray(dp.validations) || semaine(dp.sem) !== sem) return null;
        var jp = indiceJour(dp.jours, jour);
        return jp < 0 ? null : dp.validations[jp] ? { t:'Terminé', c:'fait' } : { t:'À faire', c:'afaire' };
      }
      if (id === 'bilan') {
        var b = donnees('bilan');
        if (!b || semaine(b.semaine) !== sem) return null;
        if (b.valide === true) return { t:'Terminé', c:'fait' };
        var br = b.reponses && b.reponses.some(function (r) { return String(r ?? '').trim(); });
        if (br) return { t:'En cours', c:'encours' };
        return jour.nom === 'samedi' ? { t:'À faire', c:'afaire' } : null;
      }
      if (id === 'mesures' && JALONS.includes(sem)) {
        var manquantes=etatJalon(donnees('bilan'),null,sem).mesures;
        return manquantes == null ? null : manquantes ? {t:'À faire',c:'afaire'} : {t:'Terminé',c:'fait'};
      }
      if (id === 'photos' && JALONS.includes(sem)) {
        var j = etatJalon(null, donnees('photo_liste'), sem);
        return j.poses > 0 ? { t:'À faire', c:'afaire' } : j.poses === 0 ? { t:'Terminé', c:'fait' } : null;
      }
      return null;
    }
    function majSerie() {
      var el = v.querySelector('#aj-serie'); if (!el) return;
      var p = window.NK_SUCCES?.profilScore();
      v.querySelector('#aj-bonjour').textContent = p?.pseudo ? 'Bonjour, ' + p.pseudo + ' !' : 'Bonjour !';
      if (window.NK_SUCCES?.pret()) {
        window.NK_AVENTURE?.monter(v.querySelector('#aj-aventure'));
        if (!el._scTuile) { el._scTuile = true; window.NK_SUCCES.tuile(el); }
        return;
      }
      if (window.NK_SUCCES && !el._scDemande) { el._scDemande = true; window.NK_SUCCES.charger(false).then(function(){if(el.isConnected) majSerie();}); }
    }
    function mettreAJour() {
      if (rendu !== montage || !liste.isConnected) return;
      majSerie();
      if(contexte.verifie){
        var message=rappelPhotos(sem,jour,donnees('photo_liste'),contexte.verifie,donnees('bilan'));
        window.NK_BOITE?.poser('photos',message?{titre:'📸 '+message.titre,texte:message.texte,details:CONSIGNES_PHOTOS,bouton:message.mensurations?'Renseigner mes mensurations':'Ajouter mes photos',
          action:function(){contexte.naviguer(message.mensurations?'mesures':'photos',jour,donnees(message.mensurations?'bilan':'photo_liste'));}}:null);
        var bj=contexte.bilanValide?.()||donnees('bilan');
        if(bj)window.NK_BOITE?.poser('bilan',jour.nom==='samedi'&&!(bj.valide&&semaine(bj.semaine)===sem)?{titre:'📝 C’est jour de bilan',texte:'Vérifie que tes journées de la semaine sont remplies, puis complète ton bilan.',bouton:'Ouvrir mon bilan',action:function(){contexte.naviguer('bilan',jour,donnees('bilan'));}}:null);
      }
      var story = v.querySelector('#aj-bilan-story');
      var b = contexte.bilanValide?.() || donnees('bilan');
      var rappel = b?.valide && semaine(b.semaine) === sem && contexte.storyAPartager?.(b);
      if (rappel && !story.firstElementChild) {
        story.innerHTML = '<div class="card nk-bilan-rappel"><strong>Ton bilan de la semaine est validé</strong>' +
          '<p>Ton récapitulatif est disponible. Tu peux le consulter, le conserver ou le partager si tu le souhaites.</p>' +
          '<button class="s" type="button">Voir le récapitulatif</button></div>';
        story.querySelector('button').onclick = function () { contexte.story(b); };
      }
      story.hidden = !rappel;
      var sourcesParOnglet = { photos:'photo_liste', bilan:'bilan', mesures:'bilan', repas:'repas', tracking:'tracking' };
      boutons.forEach(function (b) {
        var id = b.dataset.aj, a = action(id), detail = b.querySelector('small');
        b.querySelector('strong').textContent = a[0];
        var st = statut(id), txt = a[1] || '';
        detail.textContent = txt;
        detail.hidden = !txt;
        var slot=b.querySelector('.aj-st-slot');slot.replaceChildren();slot.hidden=!st;
        if (st) { var p = document.createElement('span'); p.className = 'aj-st ' + st.c; p.textContent = st.t; slot.appendChild(p); }
        b.dataset.st = st ? st.c : '';
        b.onclick = function () {
          if (contexte.naviguer && (id !== 'photos' || JALONS.includes(sem))) contexte.naviguer(a[2] || id, jour, donnees(id));
          else onglets.find(function (onglet) { return onglet.dataset.t === id; })?.click();
        };
      });
      var aFaire = boutons.filter(function(b){return ['afaire','encours'].includes(b.dataset.st);});
      var actions=boutons.map(function(b){return {id:b.dataset.aj,statut:b.dataset.st,element:b};});
      if(window.NK_REPRISE) aFaire=window.NK_REPRISE.prioriser(actions,reprise,sem).map(function(x){return x.element;});

      var cible=window.NK_REPRISE?.cible(reprise,sem,actions);
      repriseAction=cible?boutons.find(function(b){return b.dataset.aj===cible;}):null;
      if(retour&&reprise){
        var btn=retour.querySelector('[data-reprendre]');
        btn.hidden=!repriseAction;
        if(repriseAction)btn.textContent=({logbook:'Reprendre mon entraînement',repas:'Reprendre mes repas du jour',tracking:'Reprendre mon tracking du jour',bilan:'Reprendre mon bilan',photos:'Reprendre mes photos'})[cible];
      }
      var focus = document.activeElement;
      boutons.forEach(function(b){ b.hidden = false; b.classList.remove('aj-principale'); });
      // Les actions à faire gardent la même apparence ; leur ordre indique la priorité.
      var maxPriorites=reprise?2:4;
      priorites.setAttribute('aria-label',reprise?'L’essentiel aujourd’hui':'À faire');
      rangerBoutons(priorites,aFaire.slice(0,maxPriorites));
      rangerBoutons(liste,aFaire.slice(maxPriorites).concat(boutons.filter(function(b){return !aFaire.includes(b);})));
      priorites.hidden = !aFaire.length;
      liste.hidden = !liste.children.length;
      var connus=boutons.filter(function(b){return ['afaire','encours','fait'].includes(b.dataset.st);});
      var faits=connus.filter(function(b){return b.dataset.st==='fait';}).length;
      var compteur=v.querySelector('#aj-compteur'), barre=v.querySelector('#aj-avancement'), etat=v.querySelector('#aj-etat');
      var incomplet=sources.some(function(a){return !lectures[a]?.donnees;});
      compteur.textContent=connus.length ? faits+'/'+connus.length+' actions terminées' : incomplet ? '' : 'Aucune action identifiée';
      barre.hidden=!!reprise||!connus.length; compteur.hidden=!!reprise; barre.max=Math.max(1,connus.length); barre.value=faits;
      v.dataset.ajScore=(!preference.score||reprise)?'masque':'visible';
      var actuel=function(a){return contexte.verifie&&LC[a]&&LC[a].l===lectures[a]&&Date.now()-LC[a].t<60000;};
      var dt=donnees('tracking'), jt=indiceJour(dt?.jours,jour);
      var texte=autonomie?.message({verifie:contexte.verifie,retour:!!reprise,
        bilan:actuel('bilan')&&donnees('bilan')?.valide===true&&semaine(donnees('bilan').semaine)===sem,
        repas:actuel('repas')&&etatRepas(donnees('repas'),jour,sem)?.valide===true,
        tracking:actuel('tracking')&&!dt?.pause&&semaine(dt?.sem)===sem&&jt>=0&&dt?.validations?.[jt]===true,
        training:suivi.confirme===true&&!suivi.pause&&suivi.total>0&&suivi.restantes===0,
        repriseSeance:!suivi.pause&&!!suivi.seance,action:!incomplet&&aFaire.length>0},preference)||'';
      encouragement.textContent=texte;encouragement.hidden=!texte;
      etat.textContent=incomplet ? '' : aFaire.length ? '' : connus.length ? 'Tout est à jour !' : 'Aucune action à faire pour le moment.';
      if (boutons.includes(focus) && !focus.hidden && document.activeElement !== focus) focus.focus({preventScroll:true});
      window.NK_ST = {};
      boutons.forEach(function(b){if(b.dataset.st)window.NK_ST[b.dataset.aj]=b.dataset.st;});
      bulleAccueil();
      var infos=v.querySelector('#aj-infos');
      if(infos?._rafraichir && !infos.querySelector('details[open]') && !document.getElementById('nk-savoir-dialog')?.open) infos._rafraichir();
    }
    mettreAJour();
    window.NK_ACC = true;
    if (!lire || contexte.verifie === false) return;
    if (frais) { if (contexte.notifier) contexte.notifier(suivi, lectures, jour); return; }
    var raf=0;
    function planifierMaj(){if(!raf)raf=requestAnimationFrame(function(){raf=0;mettreAJour();});}
    Promise.all(sources.map(function (a) {
      return lire({ a: a }).then(function (d) { lectures[a] = { donnees: d }; if(rendu===montage) { LC[a] = { l: lectures[a], t: Date.now() }; memoriser(); } })
        .catch(function (e) { if (!(lectures[a] && lectures[a].donnees)) lectures[a] = { erreur: e?.err || 'RESEAU' }; }).finally(planifierMaj);
    })).then(function () {
      if(raf){cancelAnimationFrame(raf);raf=0;mettreAJour();}
      if (rendu === montage && liste.isConnected && contexte.notifier) contexte.notifier(suivi, lectures, jour);
    });
  }

  window.NK_AUJOURDHUI = { ouvrir: ouvrir, calendrier: calendrier, semaine: semaine, indiceJour: indiceJour,
    etatRepas: etatRepas, etatTracking: etatTracking, etatJalon: etatJalon, rappelPhotos:rappelPhotos, invaliderPhotos:function(){delete LC.photo_liste;} };
})();


