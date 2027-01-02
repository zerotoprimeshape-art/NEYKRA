/* Onglet « Repas » : saisie des aliments (REPAS 7J) + choix de clôture (actions API repas, aliments, repas_ecrire, repas_choix). */
(function () {
  'use strict';
  var CLE = 'nk_repas', CLE_J = 'nk_repas_jour';
  var R = { attente: [], echecs: {}, data: null, jour: null, charge: false, edit: null, occupe: false, recettes: [], conf: null, file: [], recherches: new Set(), confirme: null, version: 0 };



  var st = document.createElement('style');
  st.textContent =
    '.rp-tete{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.rp-tete h1{margin:0}' +
    '.rp-x{flex:none;width:44px;height:44px;margin:-6px -6px 0 0;background:none;border:0;border-radius:12px;color:var(--mut);font:700 20px var(--font)}' +
    '.rp-conf{margin:10px 0;padding:12px;background:var(--card2);border:1px solid var(--acc);border-radius:12px;line-height:1.4}' +
    '.rp-jours{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:12px 0}.rp-jours button.s{min-height:44px;min-width:0;padding:0 1px;overflow:hidden;white-space:nowrap;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:clamp(9px,2.7vw,12px)!important;font-weight:700;letter-spacing:0}' +
    '.rp-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:52px;padding:10px 0;background:none;border:0;border-bottom:1px solid var(--line);color:var(--txt);text-align:left;font:600 16px var(--font)}' +
    /* Verrouiller la modification sans atténuer les informations nutritionnelles. */
    '#vue [data-rp-card] button.rp-ligne:disabled{opacity:1;color:var(--txt);-webkit-text-fill-color:currentColor;cursor:default}' +
    '.rp-sync-ligne{display:inline-flex;align-items:center;gap:7px}.rp-sync-point{width:7px;height:7px;border-radius:50%;background:var(--acc2);animation:rp-sync-pulse .58s ease-in-out 2}' +
    '.rp-sync-valide{display:inline-block;margin-left:6px;color:var(--acc2);animation:rp-sync-apparition .18s ease-out}' +
    '@keyframes rp-sync-pulse{50%{opacity:.42;transform:scale(.7)}}@keyframes rp-sync-apparition{from{opacity:0;transform:translateY(3px)}}' +
    '@media(prefers-reduced-motion:reduce){.rp-sync-point,.rp-sync-valide{animation:none}}' +
    '.rp-attente-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}' +
    '.rp-ajout{display:block;width:100%;min-height:48px;margin-top:8px;background:none;border:1px dashed var(--line);border-radius:12px;color:var(--acc2);font:700 15px var(--font)}' +
    '.rp-fond{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:20;display:flex;align-items:flex-end}' +
    '.rp-feuille{box-sizing:border-box;width:100%;max-height:90vh;overflow:auto;background:var(--card);border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}' +
    '.rp-feuille input{padding:10px 12px;min-height:48px;margin:6px 0 10px}' +
    '.ph-cb{position:relative;display:flow-root}.ph-cb .ph-in{padding-right:38px}.ph-fl{position:absolute;right:14px;top:14px;color:var(--mut,#9fa6ad);pointer-events:none;font-size:18px}' +
    '.ph-ls{position:absolute;left:0;right:0;top:calc(100% - 8px);z-index:6;max-height:270px;overflow:auto;background:var(--card2);border:1px solid var(--line);border-radius:12px;box-shadow:0 10px 28px rgba(0,0,0,.55)}' +
    '.ph-ls button{display:block;width:100%;text-align:left;padding:13px 12px;border:0;border-bottom:1px solid var(--line);background:transparent;color:var(--txt);font:600 15px var(--font);line-height:1.3}.ph-ls button[aria-selected="true"]{background:rgba(7,112,249,.24)}' +

    '.rp-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}' +
    '.rp-choix{display:block;width:100%;box-sizing:border-box;text-align:left;margin-bottom:8px;padding:12px;background:var(--card2);border:2px solid var(--line);border-radius:12px;color:var(--txt);font:600 15px var(--font);line-height:1.4}' +
    '.rp-choix.on{border-color:var(--acc);color:var(--acc2)}';
  document.head.appendChild(st);
  (function () { var nv = document.getElementById('tabs'); if (!nv || !window.MutationObserver) return; new MutationObserver(function () { var on = nv.querySelector('button.on'); if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest' }); }).observe(nv, { attributes: true, subtree: true, attributeFilter: ['class'] }); })();

  function num(t) { var f = parseFloat(String(t == null ? '' : t).replace(/[^\d,.\-]/g, '').replace(',', '.')); return isNaN(f) ? null : f; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
  function nomCourt(s) { return maj(String(s || '').split(' ')[0]).slice(0, 3); }
  function aujourdhui(jours) {
    var n = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][new Date().getDay()];
    for (var i = 0; i < jours.length; i++) if (String(jours[i].nom).toLowerCase().indexOf(n) === 0) return i;
    return 0;
  }
  function fk(s) { return String(s == null ? '' : s).replace(/KCAL/g, 'kcal'); }
  function sauve() { if (R.scope) try { localStorage.setItem(CLE + ':' + R.scope, JSON.stringify(R.data)); } catch (e) {} }
  function numeroSemaine(s) { return Number(String(s || '').match(/\d+/)?.[0] || 0); }
  function cleFile() { return R.scope && R.semaine ? CLE + ':envois:' + R.scope + ':' + R.semaine : ''; }
  function garderFile() {
    var cle = cleFile();
    if (!cle) return false;
    try {
      if(!window.NK_SYNC.durable(localStorage,cle,R.file,!R.file.length))throw Error('STOCKAGE');
      window.NK_SYNC_REFRESH?.();return true;
    } catch (e) { toast('Ta saisie n’est pas encore enregistrée : garde l’application ouverte.');return false; }
  }
  function cleUndo(){return R.scope&&R.semaine?'nk_repas_undo_v1:'+R.scope+':'+R.semaine:'';}
  function garderUndo(u){var k=cleUndo();if(!k)return false;try{if(u)localStorage.setItem(k,JSON.stringify(u));else localStorage.removeItem(k);return true;}catch(_){return false;}}
  function memoriserUndo(sem,j,m,avant,apres,kind){
    var u=window.NK_REPAS_SAFE.undo(sem,j,m,avant,apres,kind);
    if(!u)return null;
    if(u){R.undo=u;garderUndo(u);setTimeout(function(){if(R.undo===u&&!u.started&&u.until<=Date.now()){R.undo=null;garderUndo(null);if(!R.edit&&R.api)relire(null,R.esc,R.api);}},91000);}
    return u;
  }
  function undoVisible(){var u=R.undo;return u&&u.sem===R.data?.semaine&&(u.started||u.until>Date.now());}
  async function annulerRepas(v,esc,api){
    var u=R.undo,scope=R.scope; if(!undoVisible()){toast('Délai d’annulation dépassé.');relire(v,esc,api);return;}if(R.undoBusy||R.file.length||R.validation||R.edit||(R.occupe&&!u.started))return;
    u.started=true;if(!garderUndo(u)){u.started=false;toast('Mémoire du téléphone indisponible : annulation non lancée.');return;}
    R.undoBusy=true;R.occupe=true;R.version++;relire(v,esc,api);
    function actifUndo(){return R.scope===scope&&R.undo===u&&R.data?.semaine===u.sem;}
    try{
      await window.NK_REPAS_SAFE.restore(u,{read:()=>api({a:'repas'},18000),send:q=>api(q.a==='repas_ecrire'&&q.m===0?
        {...q,direct:true,avant:u.checkpoint.items.find(x=>x.n===q.n)||null}:q,90000),save:garderUndo,active:actifUndo,update:jour=>{if(actifUndo()){R.data.jours[u.j]=jour;sauve();relire(v,esc,api);}}});
      if(!actifUndo())return;
      // Réconcilier l'apprentissage du lot 15 avec le résultat confirmé.
      if(u.kind==='ajout'&&u.ajoutN!=null)portionsCompte(scope)?.retirer(window.NK_PORTIONS.identite(u.sem,R.data.jours[u.j],u.m,u.ajoutN,u.j));
      (u.observations||[]).forEach(x=>portionsCompte(scope)?.restaurer(x));
      R.undo=null;garderUndo(null);R.occupe=false;toast('Annulation enregistrée');
    }catch(e){if(!actifUndo())return;u.erreur=e?.err==='ANNULATION_CONFLIT'?'Le repas a changé. Aucune nouvelle écriture sans vérification.':e?.err==='ANNULATION_STOCKAGE'?'Journal local indisponible.':'Annulation interrompue : réessaie pour vérifier et reprendre.';garderUndo(u);toast(u.erreur);}
    finally{if(R.scope===scope){R.undoBusy=false;R.version++;relire(v,esc,api);}}
  }
  function programmerReprise(p,esc,api){
    if(p.bloque||navigator.onLine===false||(p.essais=(p.essais||0)+1)>3)return;
    garderFile();setTimeout(function(){if(R.file[0]===p)reprendreFile(esc,api);},3000*p.essais);
  }
  function reprendreFile(esc, api) {
    var p = R.file[0];
    if (!p || R.data?.semaine !== p.sem || numeroSemaine(p.sem) !== R.semaine || navigator.onLine === false) return;
    if (p.etat === 'erreur' && !p.bloque) { p.etat = 'attente'; p.verifier = true; }
    viderFile(null, esc, api);
  }
  window.addEventListener('online', function () { if (R.api) { reprendreFile(R.esc, R.api); suivante(null, R.esc, R.api); } });
  function toast(t) { var el = document.querySelector('#toast'); if (!el) return; el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 3500); }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'repas'; }

  function couleurRepas(s) {
    var l = String(s.label || '').toLowerCase();
    if (/ptit|petit/.test(l)) return '#70aaa7';
    if (/d[ée]jeuner|midi/.test(l)) return '#58b9b2';
    if (/collation 1/.test(l)) return '#83c3c4';
    if (/d[îi]ner/.test(l)) return '#439f9c';
    if (/collation 3/.test(l)) return '#92b9bb';
    return '#60ada9';
  }
  function cleRepas(t) {
    var v=String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
    if(/^(ptitdej|petitdej|petitdejeuner)$/.test(v))return 'petitdejeuner';
    if(/^(midi|dejeuner|dej)$/.test(v))return 'dejeuner';
    if(/^(soir|diner)$/.test(v))return 'diner';
    return v;
  }
  function quantiteCopie(q) {
    if(typeof q==='number') return Number.isFinite(q)&&q>0&&q<=5000?q:null;
    var m=String(q??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|ml|cl|dl|l|gell?ules?|gouttes?|scoops?|verres?|doses?|portions?|capsules?|comprimes?|unites?|cachets?|sachets?)?$/i);
    var f=m?({kg:1000,cl:10,dl:100,l:1000}[(m[2]||'').toLowerCase()]||1):1;
    return m?quantiteCopie(Math.round(Number(m[1].replace(',','.'))*f*1e6)/1e6):null;
  }
  // Références historiques du catalogue sans indication « 1 = 1 ».
  function uniteRepas(nom) {
    const n=String(nom||'').trim().toLowerCase();
    const m=n.match(/\b1\s*=\s*1\s*(gélule|comprimé|capsule|goutte|scoop|portion|sachet)s?(?=\s|[:)\]]|$)/);
    if(m)return m[1];
    if(/\(gouttes?\)|\(3 gouttes = 1000 ui\)/.test(n))return 'goutte';
    if(n==='dim')return 'gélule';
    if(/^metformine?$/.test(n))return 'à vérifier';
    if(/^(berbérine|iode|vitamine d3 \+ k2 weightworld 4000ui 125ug k2)$/.test(n))return 'comprimé';
    if(/\[1 bouteille = 810 ml ; 140 mg caféine\]/.test(n))return 'ml';
    return '';
  }
  function afficherQte(nom,q,ancien){
    const u=uniteRepas(nom),v=quantiteCopie(q);
    if(u==='à vérifier')return 'Unité à vérifier';
    if(!u||v===null)return ancien||q;
    if(u!=='ml'&&v>=100)return 'Quantité à vérifier';
    return String(v).replace('.',',')+' '+u+(v>1&&u!=='ml'?'s':'');
  }
  function ligneCopie(x,veille,matin){
    const aliment=veille?x.a:x.n,u=uniteRepas(aliment);
    let q=quantiteCopie(!veille&&matin&&'qCopie' in x?x.qCopie:x.q);
    if(u==='à vérifier')q=null;
    else if(u&&u!=='ml'){
      // La quantité affichée du plan prime sur le facteur converti en grammes.
      if(!veille&&String(x.q??'').trim()){
        const lib=String(x.q).trim().toLowerCase();
        if(/^\d+(?:[.,]\d+)?\s*g$/.test(lib)&&x.fact>0&&Math.abs(quantiteCopie(lib)-x.fact*100)<1e-6)q=quantiteCopie(x.fact);
        else if(/[a-z]/.test(lib)&&!lib.endsWith(u)&&!lib.endsWith(u+'s'))q=null;
        else q=quantiteCopie(x.q);
      }else if(!veille&&x.fact!=null)q=quantiteCopie(x.fact);
      if(q>=100||(q!==null&&Math.abs(q*10-Math.round(q*10))>1e-7))q=null;
    }
    return {aliment,q,qa:afficherQte(aliment,q,x.qa||x.q||x.qCopie||''),note:String(x.note||'').slice(0,80)};
  }
  function preparerCopie(d, plan, mode, j, m) {
    var file=[], repas=0, ignores=0, invalides=[];
    var js=mode==='semaine'?d.jours.map(function(_,i){return i;}):[j];
    js.forEach(function(i){
      var dest=d.jours[i];if(!dest)return;
      var jourNom=String(dest.nom||'').trim().split(/\s+/)[0].toLowerCase();
      var planJour=plan?.jours?.filter(function(x){return String(x.nom||'').trim().split(/\s+/)[0].toLowerCase()===jourNom;});
      var origine=mode==='veille'?d.jours[i-1]?.sections:planJour?.length===1?planJour[0].repas:null;
      if(!origine)return;
      dest.sections.forEach(function(sec){
        if(m!=null&&sec.m!==m)return;
        if(sec.items.length||sec.recette||sec.libre<0){ignores++;return;}
        var match=origine.filter(function(x){return mode==='veille'?x.m===sec.m:cleRepas(x.label)===cleRepas(sec.label);});
        if(mode!=='veille'&&origine.length===6&&dest.sections.length===6){
          // Le premier bloc est fixe dans les deux feuilles, même si son libellé est personnalisé.
          if(sec.m===0)match=[origine[0]];
          else match=match.filter(x=>x!==origine[0]);
        }
        if(match.length!==1||!match[0].items?.length)return;
        var source=match[0];
        var lignes=source.items.map(x=>ligneCopie(x,mode==='veille',sec.m===0));
        if(lignes.length>9||lignes.some(function(x){return !x.aliment||x.q===null;})){invalides.push(dest.nom+' · '+sec.label);return;}
        repas++;
        lignes.forEach(function(x,idx){const it=source.items[idx];
          file.push({apports:chiffres(it.macros||it),totalSource:idx===0?chiffres(source.macros||source):null,edit:{...x,j:i,m:sec.m,label:sec.label,existe:false},sem:d.semaine,etat:'attente',copie:true,lot:true,premier:idx===0,verifier:idx===0});});
      });
    });
    return {file:file,repas:repas,ignores:ignores,invalides:invalides};
  }
  window.NK_REPAS_COPIE={preparer:preparerCopie,quantite:quantiteCopie};
  // Lot G : dialogue natif au premier plan, indépendant des rafraîchissements du contenu Repas.
  var RP_DIALOG = null;
  function contexteRepas(){return {scope:R.scope,sem:R.data?.semaine,j:R.jour};}
  function contexteActuel(c){return !!c&&actif()&&R.scope===c.scope&&R.data?.semaine===c.sem&&R.jour===c.j&&numeroSemaine(c.sem)===R.semaine;}
  function focusRepas(id){requestAnimationFrame(function(){if(actif()&&!document.querySelector('dialog[open],#ph-fond,.rp-fond'))document.getElementById(id)?.focus({preventScroll:true});});}
  function fermerOutils(val,retour){if(RP_DIALOG)RP_DIALOG.fin(val,retour);}
  function dialogueRepas(titre,texte,source,construire){
    fermerOutils(null,false);
    var d=document.createElement('dialog');d.className='rp-g-dialog';d.id='rp-g-dialog';
    d.setAttribute('aria-labelledby','rp-g-title');d.setAttribute('aria-describedby','rp-g-desc');
    var h=document.createElement('h2');h.id='rp-g-title';h.textContent=titre;h.tabIndex=-1;d.appendChild(h);
    var p=document.createElement('p');p.id='rp-g-desc';p.textContent=texte;d.appendChild(p);
    var choix=document.createElement('div');choix.className='rp-g-choices';d.appendChild(choix);
    var fini=false;
    function bouton(label,action,options){var b=document.createElement('button');b.type='button';b.className=options?.secondaire?'s rp-g-cancel':'s rp-g-option';b.textContent=label;b.disabled=!!options?.disabled;b.onclick=action;choix.appendChild(b);return b;}
    return new Promise(function(resolve){
      function fin(val,retour){if(fini)return;fini=true;if(RP_DIALOG?.d===d)RP_DIALOG=null;if(d.open)d.close();d.remove();var b=document.getElementById(source);if(b)b.setAttribute('aria-expanded','false');if(retour!==false)focusRepas(source);resolve(val);}
      RP_DIALOG={d:d,fin:fin,source:source};
      construire(d,bouton,fin);
      if(source==='rp-copy-toggle'&&choix.querySelector('button:disabled')){var note=document.createElement('p');note.className='rp-g-unavailable';note.textContent='Les options en pointillés sont indisponibles pour les repas déjà remplis ou sans source.';d.appendChild(note);}
      bouton('Annuler',function(){fin(null);},{secondaire:true});
      d.addEventListener('cancel',function(e){e.preventDefault();fin(null);});
      d.addEventListener('close',function(){fin(null);});
      d.addEventListener('click',function(e){if(e.target!==d)return;var rect=d.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)fin(null);});
      document.body.appendChild(d);
      try{d.showModal();document.getElementById(source)?.setAttribute('aria-expanded','true');h.focus({preventScroll:true});}catch(e){fin(null);toast('Menu indisponible. Réessaie.');}
    });
  }
  function repasVides(j){return !!R.data?.jours?.[j]&&R.data.jours[j].sections.some(function(s){return !s.items.length&&!s.recette&&s.libre>=0;});}
  function ouvrirCopie(v,esc,api){
    if(R.occupe||R.validation||R.edit||!R.data?.semaine)return;
    var c=contexteRepas(),d=R.data,jour=repasVides(c.j);
    dialogueRepas('Copier des repas','Copie une journée ou ton plan des 7 jours. Seuls les repas vides sont complétés.','rp-copy-toggle',function(o,b,fin){
      if(c.j>0)b('Journée de la veille',function(){fin('veille',false);},{disabled:!jour||!d.jours[c.j-1]?.sections.some(s=>s.items.length)});
      b('Plan de ce jour',function(){fin('plan',false);},{disabled:!jour});
      b('Plan des 7 jours',function(){fin('semaine',false);},{disabled:!d.jours.some((_,i)=>repasVides(i))});
    }).then(function(mode){if(mode&&contexteActuel(c))copier(v,esc,api,mode,null,'rp-copy-toggle');});
  }
  function ouvrirPhoto(esc,api){
    if(R.occupe||R.validation||R.edit||!R.data?.semaine)return;
    var c=contexteRepas();
    if(!R.data.jours[c.j]?.sections.some(s=>s.libre>=0)){toast('Aucun emplacement libre ce jour-là.');return;}
    dialogueRepas('Photo du plat','Choisis une photo ou prends-la maintenant.','rp-ph',function(d,b,fin){
      function choix(label,id,camera){
        var f=document.createElement('input');f.type='file';f.accept='image/*';f.id=id;f.hidden=true;if(camera)f.setAttribute('capture','environment');d.appendChild(f);
        var bt=b(label,function(){if(!contexteActuel(c)||R.occupe||R.validation){fin(null);return;}f.value='';f.click();});
        bt.setAttribute('data-photo-source',camera?'camera':'phototheque');
        f.onchange=function(){var file=f.files?.[0];if(!file)return;if(!contexteActuel(c)||R.occupe||R.validation){fin(null);return;}fin(null,false);phOuvre(file,esc,api);};
      }
      choix('Photothèque','rp-phf',false);choix('Prendre une photo','rp-phc',true);
    });
  }
  async function copier(v,esc,api,mode,m,source) {
    if(R.occupe||!R.data?.semaine||R.validation||R.edit)return;
    var scope=R.scope,sem=R.data.semaine,j=R.jour,c=contexteRepas();
    R.occupe=true;R.version++;relire(v,esc,api);
    try {
      // L'écran dispose déjà des repas de la semaine. Chaque repas est revérifié
      // côté serveur au début de son envoi pour ne jamais écraser une saisie.
      var d=R.data;
      var plan=mode==='veille'?null:window.NK_PLAN_CACHE?.lire(scope,86400000);
      if((m==null||m===0)&&plan?.jours?.some(j=>j.repas?.[0]?.items?.some(x=>!x.q&&!('qCopie' in x))))plan={refresh:true};
      if(mode!=='veille'&&(!plan||plan.refresh)){
        plan=await (R.lireSuivi&&!plan?.refresh?R.lireSuivi('plan'):api({a:'plan'},18000));
        if(contexteActuel(c))window.NK_PLAN_CACHE?.sauver(scope,plan);
      }
      if(!contexteActuel(c)||d.semaine!==sem)return;
      var pr=preparerCopie(d,plan,mode,j,m);
      if(!pr.file.length){toast(pr.invalides.length?'Quantité non reconnue : '+pr.invalides.join(', '):'Aucun repas vide correspondant à copier.');return;}
      var confirme=await dialogueRepas('Confirmer la copie',pr.repas+' repas · '+pr.file.length+' aliments. Les repas déjà renseignés restent inchangés. '+(m==null&&!pr.invalides.length?'Les journées copiées seront validées après enregistrement.':'Seuls les repas enregistrés seront cochés.')+(pr.invalides.length?' Non copiés : '+pr.invalides.join(', '):''),source||'rp-copy-toggle',function(o,b,fin){b('Confirmer la copie',function(){fin(true,false);});});
      if(!confirme||!contexteActuel(c))return;
      var joursCopie=Array.from(new Set(pr.file.map(x=>x.edit.j)));
      pr.file.forEach(x=>{x.valideJour=m==null&&!pr.invalides.length;
        x.copieJours=joursCopie;x.copieConfirmes=[];});
      R.copieFin=null;R.copieAnnulee=false;R.file.push.apply(R.file,pr.file);
      if(!garderFile()){R.file.splice(-pr.file.length);throw Error('Mémoire du téléphone indisponible');}
      toast('Copie en cours · '+joursCopie.length+' jour(s)');
    }catch(e){if(R.scope===scope)toast('Copie non lancée. Réessaie après actualisation.');}
    finally{if(R.scope===scope&&R.data?.semaine===sem){R.occupe=!!R.file.length;relire(v,esc,api);if(R.file.length)viderFile(v,esc,api);else focusRepas(source||'rp-copy-toggle');}}
  }
  // Projection d'affichage uniquement. Les données utilisées pour écrire et comparer restent intactes.
  // Références locales, isolées par compte. Seules les données confirmées alimentent l'index.
  let indexAliments;
  function references(scope){
    if(!scope||scope!==R.scope||window.NK_ACCESS_READY?.()===false)return null;
    if(indexAliments?.scope===scope&&indexAliments.data===R.data&&indexAliments.version===R.version&&Date.now()-indexAliments.date<45000)return indexAliments.table;
    const table=new Map();
    function ajouter(n,x){
      if(typeof n!=='string'||!n.trim())return;
      if(!table.has(n))table.set(n,[]);
      const q=String(x.q??'').trim().replace(',','.');
      if(!/^\d+(?:\.\d+)?\s*g?$/i.test(q))return;
      const base=parseFloat(q),v=chiffres(x.macros||x)?.map(a=>{
        const s=String(a).trim().replace(',','.');
        return /^\d+(?:\.\d+)?(?:\s*(?:kcal|g|[PGLF]))?$/i.test(s)?parseFloat(s):NaN;
      });
      if(base>0&&base<=5000&&v?.every(Number.isFinite)&&v.some(Boolean))table.get(n).push({base,v});
    }
    for(const j of R.data?.jours||[])for(const s of j.sections||[])for(const x of s.items||[]){
      if(s.items.length===1&&chiffres(s.macros))ajouter(x.a,{q:x.q,macros:s.macros});
      ajouter(x.a,x);
    }
    const plan=window.NK_PLAN_CACHE?.lire(scope,86400000);
    if(Array.isArray(plan?.jours))for(const j of plan.jours)for(const s of Array.isArray(j?.repas)?j.repas:[])for(const x of Array.isArray(s?.items)?s.items:[])if(x)ajouter(x.n,x);
    indexAliments={scope,data:R.data,version:R.version,date:Date.now(),table};
    return table;
  }
  function referenceLocale(n,q){
    if(!(q>0&&q<=5000))return null;
    let meilleure=null;
    for(const r of references(R.scope)?.get(n)||[]){
      if(q===r.base)return r.v.slice();
      if(q<=2*r.base&&(!meilleure||r.base>meilleure.base))meilleure=r;
    }
    return meilleure?meilleure.v.map(x=>x*q/meilleure.base):null;
  }
  function apercuApports(d,jour) {
    if (!R.file.length && !R.mutation && !R.attente?.length) return null;
    const index=R.jour, changements=new Map(), portions=new Map();
    const champs=['kcal','p','g','l','f'], zero=()=>[0,0,0,0,0];
    function nombre(v){
      if(typeof v==='number')return Number.isFinite(v)&&v>=0?v:null;
      const s=String(v??'').trim().replace(/[\s\u202f]/g,'').replace(',','.');
      const m=/^(\d+(?:\.\d+)?)(?:kcal|g|[PGLF])?$/i.exec(s);
      return m&&Number.isFinite(+m[1])?+m[1]:null;
    }
    function valeurs(x) {
      const a=champs.map((k,i)=>nombre(Array.isArray(x)?x[i]:x?.[k]??(i===0?x?.k:null)));
      return a.includes(null)?null:a;
    }
    function portion(nom,q){
      if(!q)return null;
      return referenceLocale(nom,q)||nouveau(nom,q);
    }
    function modifier(m,delta){
      const s=jour.sections.find(x=>x.m===m);
      if(!s)return;
      const avant=s.items.length?valeurs(s.macros):zero();
      const courant=changements.has(m)?changements.get(m):avant;
      const apres=courant&&delta&&courant.map((v,k)=>v+delta[k]);
      changements.set(m,apres&&apres.every(v=>Number.isFinite(v)&&v>=-0.51)?apres.map(v=>Math.max(0,v)):null);
    }
    for(const p of R.file){
      const e=p.edit;
      if(!e||e.j!==index||p.sem!==d.semaine)continue;
      if(p.copie&&p.lot){
        const sec=jour.sections.find(x=>x.m===e.m);
        if(!sec||sec.items.length||sec.recette||p.etat==='erreur'||p.bloque){modifier(e.m,null);continue;}
        const ligne=valeurs(p.apports)||portion(e.aliment,nombre(e.q));
        if(ligne)portions.set(p,ligne);
        if(p.premier)modifier(e.m,valeurs(p.totalSource));
        continue;
      }
      if(p.bloque||p.verifier||p.etat==='erreur'||p.copie){modifier(e.m,null);continue;}
      const s=jour.sections.find(x=>x.m===e.m);
      if(!s)continue;
      const ancien=p.modification?s.items.find(it=>it.n===e.n):null;
      const retrait=p.modification?(ancien&&(s.items.length===1?valeurs(s.macros):valeurs(ancien.macros||ancien))):zero();
      const ajout=e.aliment?portion(e.aliment,nombre(e.q)):zero();
      if(ajout&&e.aliment)portions.set(p,ajout);
      modifier(e.m,ajout&&retrait&&ajout.map((x,k)=>x-retrait[k]));
    }
    for(const r of [R.mutation,...(R.attente||[])]){
      if(!r||r.j!==index)continue;
      const s=jour.sections.find(x=>x.m===r.m);
      if(!s)continue;
      const avant=s.items.length?valeurs(s.macros):zero();
      const apres=r.action==='repas_vider'?zero():valeurs(r.apercu?.macros);
      modifier(r.m,avant&&apres&&apres.map((x,k)=>x-avant[k]));
    }
    if(!changements.size)return null;
    let total=valeurs(jour.totaux);
    if(!total&&jour.sections.every(s=>!s.items.length))total=zero();
    for(const s of jour.sections){
      if(!changements.has(s.m))continue;
      const avant=s.items.length?valeurs(s.macros):zero(),apres=changements.get(s.m);
      total=total&&avant&&apres&&total.map((x,k)=>Math.max(0,x+apres[k]-avant[k]));
    }
    return {total,changements,portions};
  }
  function carte(esc, s, lecture, projection) {
    var enFile = lecture ? null : recetteAttendue(R.jour, s.m);
    var attente = R.mutation && R.mutation.j === R.jour && R.mutation.m === s.m ? R.mutation.apercu : null;
    if (enFile) attente = {po:enFile.apercu?.po,items:enFile.apercu?.items||[],macros:enFile.apercu?.macros||null,recette:enFile.action==='repas_vider'?'':enFile.nom,total:''};
    if (attente) s = Object.assign({}, s, attente);
    var bloqueRecette = (R.occupe && !ecritureEnCours()) || enFile || (R.mutation && R.mutation.j === R.jour && R.mutation.m === s.m) ? ' disabled' : '';
    var envois = lecture ? [] : R.file.filter(function (p) { return p.edit.j === R.jour && p.edit.m === s.m; });
    var bloque = R.occupe ? ' disabled' : '';
    var vide = !s.items.length && !s.recette;
    var h = '<details class="card nk-meal" data-meal="' + s.m + '" data-rp-card="' + s.m + '"' + (lecture ? '' : ' style="border:2px solid ' + couleurRepas(s) + '"') + '><summary class="rp-tete">' +
      (lecture||!window.NK_REPAS_BILAN?'<div><h1>'+esc(s.label||'Repas')+'</h1>':
        NK_REPAS_BILAN.heading(contexteRepas(),s,esc,attente||enFile||envois.length||R.echecs?.[R.jour+'_'+s.m]));
    var mutation = R.mutation && R.mutation.j === R.jour && R.mutation.m === s.m ? R.mutation : null;
    if (mutation) h += '<div class="lib rp-sync-ligne" role="status"><span class="rp-sync-point" aria-hidden="true"></span>' + esc(mutation.action !== 'repas_recette' ? 'Effacement du repas…' : mutation.apercu ? 'Enregistrement…' : 'Insertion de « '+mutation.nom+' »…') + '</div>';
    if (enFile) h += '<div class="lib rp-sync-ligne" role="status"><span class="rp-sync-point" aria-hidden="true"></span>En attente d’enregistrement…</div>';
    var echec = !lecture && R.echecs && R.echecs[R.jour+'_'+s.m];
    if (echec && !mutation && !enFile) h += '<div class="lib" role="alert">' + esc(echec) + ' : non enregistré. Recommence.</div>';
    const parts=attente?.po||s.po||connue(R.scope,s.recette)?.po;
    if (s.recette || (!s.macros && s.total)) h += '<div class="lib">' + esc(s.recette ? (window.NK_PLATS?.titre(s.recette)||s.recette) + ' · 1 portion'+(parts>1?' sur '+parts:'') : fk(s.total || '')) + '</div>';
    h += '</div></summary>' + (!lecture && !vide ? '<button class="rp-x" data-vider="' + s.m + '" aria-label="Effacer ce repas" title="Effacer ce repas"' + bloqueRecette + '>✕ Effacer ce repas</button>' : '');
    if (!lecture && R.conf && R.conf.m === s.m) {
      h += '<div class="rp-conf">' + (R.conf.k === 'vider' ? 'Effacer tous les aliments de ce repas ?' : 'Remplacer les aliments de ce repas par « ' + esc(R.conf.nom) + ' » ?') +
        '<div class="rp-act"><button class="s" data-conf="non">Annuler</button><button class="p" data-conf="oui"' + bloqueRecette + '>' + (R.conf.k === 'vider' ? 'Effacer' : 'Remplacer') + '</button></div></div>';
    }
    if (!lecture && (R.recettes.length || s.libre >= 0)) h += '<div class="rp-insert">';
    if (!lecture && R.recettes.length) {
      var favoris = new Set(window.NK_RCP?.favoris?.(R.scope) || []);
      var favorisRepas = R.recettes.filter(function (n) { return favoris.has(n); });
      var autres = R.recettes.filter(function (n) { return !favoris.has(n); });
      function options(noms, favori) { return noms.map(function (n) { return '<option value="' + esc(n) + '">' + (favori ? '🔖 ' : '') + esc(window.NK_PLATS?.titre(n)||n) + '</option>'; }).join(''); }
      h += '<label class="log-choix rp-insert-recipe"><span>Recette</span><select aria-label="Insérer une recette" data-rec="' + s.m + '"' + bloqueRecette + '><option value="">Insérer une recette…</option>' +
        (favorisRepas.length ? '<optgroup label="Favoris">' + options(favorisRepas, true) + '</optgroup>' : '') +
        (autres.length && favorisRepas.length ? '<optgroup label="Autres recettes">' + options(autres) + '</optgroup>' : options(autres)) + '</select></label>';
    }
    if (!lecture && s.libre >= 0) {
      var ajoutBloque = R.occupe && !R.file.length ? ' disabled' : '';
      var cible = ' data-m="' + s.m + '" data-n="' + s.libre + '"';
      h += '<button class="rp-ajout"' + cible + ajoutBloque + '>+ Insérer un aliment</button>';
    }
    if (!lecture && (R.recettes.length || s.libre >= 0)) h += '</div>';
    if(!lecture && vide && !envois.length) h+='<div class="rp-act"><button class="s" data-copy="plan" data-copy-m="'+s.m+'"'+bloque+'>Repas du plan</button>'+(R.jour>0?'<button class="s" data-copy="veille" data-copy-m="'+s.m+'"'+bloque+'>Repas de la veille</button>':'')+'</div>';
    if (window.NK_NUTRITION) h += window.NK_NUTRITION.macros(esc, projection?.changements.get(s.m) || s.macros);
    h += s.items.map(function (it) {
      var unite = '';
      var confirme = R.confirme;
      var coche = !lecture && confirme && confirme.sem === R.data.semaine && confirme.j === R.jour &&
        confirme.m === s.m && confirme.n === it.n ? '<span id="rp-sync-valide" class="rp-sync-valide" role="img" aria-label="Enregistré">✓</span>' : '';
      var corps = '<span>' + esc(it.a) + coche + (it.note ? '<br><span class="lib">' + esc(it.note) + '</span>' : '') + '</span>' +
        '<span style="text-align:right;max-width:52%">' + esc(afficherQte(it.a,it.q,it.qa)) + unite + (attente && !it.macros && it.kcal == null ? '' : window.NK_NUTRITION.aliment(esc,it)) + '</span>';
      return lecture ? '<div class="rp-ligne">' + corps + '</div>' : '<button class="rp-ligne" data-m="' + s.m + '" data-n="' + it.n + '"' + bloque + '>' + corps + '</button>';
    }).join('');

    if(envois.some(x=>x.photo)&&!envois.some(x=>x.etat==='erreur'))h+='<div class="lib rp-sync-ligne" role="status"><span class="rp-sync-point" aria-hidden="true"></span>Photo · '+(projection?.changements.get(s.m)?'Estimation':'Calcul des apports')+' · Synchronisation en cours…</div>';
    envois.forEach(function (envoi) {
      if(envoi.photo&&envoi.etat!=='erreur'){
        const a=projection?.portions.get(envoi);
        h+='<div class="rp-ligne"><span>'+esc(envoi.edit.aliment)+'</span><span style="text-align:right">'+esc(afficherQte(envoi.edit.aliment,envoi.edit.q,envoi.edit.q+' g'))+(a?window.NK_NUTRITION.aliment(esc,{macros:a}):'')+'</span></div>';
        return;
      }
      var statut = envoi.etat === 'erreur' ? envoi.message : envoi.etat === 'envoi' ? 'Enregistrement…' : 'En attente d’envoi';
      h += '<div class="rp-ligne"><span>' + esc(envoi.edit.aliment || 'Suppression de l’aliment') + '<br><span class="lib rp-sync-ligne" role="status">' +
        (envoi.etat === 'envoi' ? '<span class="rp-sync-point" aria-hidden="true"></span>' : '') + esc(statut) + '</span>' +
        (envoi.etat === 'erreur' ? '<span class="rp-attente-actions">'+(envoi.bloque?'':'<button class="s" data-file="reessayer">Réessayer</button>') +
          '<button class="s" data-file="retirer">'+(envoi.photo&&envoi.lot?'Retirer le groupe photo':'Retirer de la file')+'</button></span>' : '') + '</span><span>' + esc(afficherQte(envoi.edit.aliment,envoi.edit.q,envoi.edit.qa)) + (projection?.portions.has(envoi) ? window.NK_NUTRITION.aliment(esc,{macros:projection.portions.get(envoi)}) : '') + '</span></div>';
    });
    return h + '</details>';
  }

  function choixHtml(esc, c, enPause) {
    if (!c || !c.semaine) return '';
    var h = '<h2>🔒 Clôture de la semaine</h2><div class="card">';
    if (c.archive) return h + '<div class="lib">Cette semaine est déjà clôturée : ton choix a été pris en compte.</div></div>';
    h += '<div class="lib" style="margin-bottom:10px">Que veux-tu faire à la clôture ? Ton coach finalise ensuite la clôture.</div>' +
      '<button class="rp-choix' + (c.choix === 'Oui' ? ' on' : '') + '" data-c="Oui">Repartir d’une semaine vierge<br><span class="lib">Je ressaisis tous mes aliments et mes quantités.</span></button>' +
      '<button class="rp-choix' + (c.choix === 'Non' ? ' on' : '') + '" data-c="Non">Conserver mes aliments<br><span class="lib">Je garde les aliments et les quantités de cette semaine et je modifie seulement ce qui change.</span></button>';
    if (!c.choix) h += '<div class="lib">Aucun choix enregistré pour le moment.</div>';
    return h + '</div>';
  }

  function feuilleHtml(esc) {
    var e = R.edit, h = '<div class="rp-fond" data-fond="1"><div class="rp-feuille">';
    h += '<h1>' + (e.existe ? 'Modifier' : 'Ajouter') + ' un aliment</h1><div class="lib">' + esc(e.label) + '</div>';
    h += '<button type="button" class="s" id="rp-q">' + (e.aliment ? 'Changer d’aliment' : 'Rechercher ou créer un aliment') + '</button>';
    if (e.aliment) h += '<div class="card" style="margin:0 0 8px"><div class="lib">Aliment choisi</div><div style="font-weight:700">' + esc(e.aliment) + '</div></div>';

    h += '<div class="lib">Quantité (' + esc(uniteRepas(e.aliment)||'g / ml') + ')</div><input id="rp-qte" type="number" inputmode="decimal" min="1" step="any" placeholder="' + (uniteRepas(e.aliment)?'':'Ex. 150') + '" value="' + esc(e.q) + '">';
    h += '<div class="lib">Note</div><input id="rp-note" type="text" maxlength="80" placeholder="Ex. cuit, marque…" value="' + esc(e.note) + '">';
    var bloque = R.occupe && (e.existe || !R.file.length) ? ' disabled' : '';
    h += '<div class="rp-act"><button class="s" id="rp-annuler">Annuler</button><button class="p" id="rp-ok"' + bloque + '>Enregistrer</button></div>';
    if (!e.existe) h += '<button class="s" id="rp-suite" style="width:100%;margin-top:8px"' + bloque + '>Enregistrer et ajouter un autre</button>';
    if (e.existe && e.aliment) h += '<button class="s" id="rp-subst" style="width:100%;margin-top:8px">Substituer par un équivalent</button>';
    if (e.existe) h += '<button class="s" id="rp-suppr" style="width:100%;margin-top:8px"' + (R.occupe ? ' disabled' : '') + '>Supprimer cet aliment</button>';
    return h + '</div></div>';
  }

  function idBrouillonRepas(e){return JSON.stringify([e.j,e.m,e.n,!!e.existe]);}
  function garderBrouillonRepas(e,etat){
    if(!e||!R.data)return;
    if(!e.draftBase)e.draftBase=window.NK_REPAS_SAFE.section(R.data,e.j,e.m);
    window.NK_DRAFT?.save('repas',idBrouillonRepas(e),{edit:{j:e.j,m:e.m,n:e.n,label:e.label,existe:e.existe,dialogue:!!e.dialogue,aliment:e.aliment,q:e.q,note:e.note,recherche:e.recherche||''},base:e.draftBase,etat:etat||null},{tab:'repas',j:e.j,m:e.m});
  }
  function retirerBrouillonRepas(e){if(e)window.NK_DRAFT?.remove('repas',idBrouillonRepas(e));}
  function reprendreBrouillonRepas(v,esc,api){
    var d=R.reprise;if(!d||!R.data||!actif())return;R.reprise=null;
    var e=d.data?.edit,base=d.data?.base;
    if(!e||!base||!window.NK_REPAS_SAFE.equal(window.NK_REPAS_SAFE.section(R.data,e.j,e.m),base)||R.occupe){
      toast('Le repas a changé ou un envoi est en attente. Brouillon conservé, non appliqué.');return;
    }
    R.jour=e.j;R.edit=Object.assign({},e,{draftBase:base,repris:d.data.etat});dessiner(v,esc,api);
    if(e.dialogue)ouvrirSaisieRepas(v,esc,api);
  }
  window.NK_REPAS_JOUR=function(){return R.jour;};
  function dessiner(v, esc, api) {
    var d = R.data;
    if (!d || !d.jours || !d.jours.length) { v.innerHTML = '<div class="vide">' + (R.charge ? 'Chargement…' : 'Repas indisponibles hors ligne.') + '</div>'; return; }
    if (R.jour == null || R.jour >= d.jours.length) { R.jour = parseInt(localStorage.getItem(CLE_J+':'+R.scope+':'+R.semaine), 10); if (isNaN(R.jour) || R.jour >= d.jours.length) R.jour = aujourdhui(d.jours); }
    // Anciennes copies locales du modèle avant la migration du premier repas.
    d.jours.forEach(jour=>{
      const premier=jour.sections?.[0];
      if(premier?.m===0&&premier.recette==='Supplémentation du matin')premier.recette='';
    });
    var pause = !d.semaine;
    var h = '<button class="s" id="rp-maj" hidden aria-label="Actualiser">↻</button><button type="button" class="nk-tuto-repas" data-nk-guide="repas" aria-haspopup="dialog"><span aria-hidden="true">▶</span><span>Tutoriel Repas</span><small>1 min 59</small></button>';
    if(undoVisible()){
      var u=R.undo,lib=u.kind==='ajout'?'Aliment ajouté':u.kind==='suppression'?'Aliment supprimé':'Recette insérée';
      h+='<div class="rp-conf" role="status"><div>'+esc(u.erreur||lib+' · '+String(d.jours[u.j]?.nom||''))+'</div><div class="rp-act"><button class="s" id="rp-undo"'+(R.undoBusy||R.file.length||R.edit||R.validation||(!u.started&&R.occupe)?' disabled':'')+'>'+(R.undoBusy?'Annulation…':u.started?'Réessayer la restauration':'Annuler')+'</button><button class="s" id="rp-undo-dismiss"'+(R.undoBusy?' disabled':'')+'>'+(u.started?'Abandonner':'Fermer')+'</button></div></div>';
    }
    h += '<div class="rp-outils" role="group" aria-label="Outils repas">'+
      '<button type="button" class="s" id="rp-ph"'+(pause||R.occupe||R.validation?' disabled':'')+' aria-haspopup="dialog" aria-expanded="'+(RP_DIALOG?.source==='rp-ph')+'" aria-label="Photo du plat" title="Photo du plat"><span aria-hidden="true">📷</span></button>'+
      '<button type="button" class="s" id="rp-copy-toggle" aria-label="Copier des repas" title="Copier des repas" aria-haspopup="dialog" aria-expanded="'+(RP_DIALOG?.source==='rp-copy-toggle')+'"'+(pause||R.occupe||R.validation?' disabled':'')+'><span aria-hidden="true" class="rp-g-copy-icon"></span></button><button type="button" class="s" id="rp-rec" aria-label="Mes recettes" title="Mes recettes"><span aria-hidden="true">📖</span></button></div>';
    if (pause) h += '<div class="pause">Semaine clôturée. Ton coach prépare la suivante.</div>';
    var copie=R.file.find(x=>x.copie&&x.lot&&Array.isArray(x.copieJours));
    if(copie){var totalCopie=copie.copieJours.length,confirmeCopie=(copie.copieConfirmes||[]).length;
      h+='<div class="rp28-copie" role="status"><b>Copie des repas : '+confirmeCopie+'/'+totalCopie+' jours confirmés</b><progress max="'+totalCopie+'" value="'+confirmeCopie+'"></progress><span>'+esc(R.file[0].etat==='erreur'?'Copie interrompue · '+(R.file[0].message||'À vérifier'):'Traitement : '+(d.jours[R.file[0].edit.j]?.nom||'jour suivant'))+'</span></div>';
    }else if(R.copieFin)h+='<div class="rp28-copie" role="status">✓ '+R.copieFin+' jours copiés et confirmés</div>';
    if(R.file.length&&!R.file.every(x=>x.photo&&x.edit.j===R.jour)) h+='<div class="lib" role="status">'+R.file.length+' aliment(s) en cours d’enregistrement · tu peux changer d’onglet'+(R.file[0].etat==='erreur'?' · '+esc(R.file[0].message||'Envoi interrompu'):'')+'</div>';
    h += '<div class="rp-jours nk-nutrition-days" aria-label="Jours">' + d.jours.map(function (j, i) {
      var actif = i === R.jour, auj = i === aujourdhui(d.jours);
      return '<button data-j="' + i + '" type="button" class="s" aria-pressed="'+actif+'"' + (auj ? ' aria-current="date"' : '') + '>' +
        (window.NK_REPAS_BILAN&&!pause?NK_REPAS_BILAN.day(esc(nomCourt(j.nom)),j,d.validations?.[i]):esc(nomCourt(j.nom)) + (d.validations?.[i] ? '<span class="nk-jour-valide" aria-label="Journée validée">✓</span>' : '')) + '</button>';
    }).join('') + '</div>';
    var nutrition = window.NK_NUTRITION, reperes = d.micro || R.reperes;
    var j = (!pause && window.NK_REPAS_BILAN?.adjusted?.(contexteRepas(),d.jours,d.validations)) || d.jours[R.jour];
    const projection=pause?null:apercuApports(d,j);
    h += '<div class="rp-jour-titre"><h1>' + esc(maj(j.nom)) + '</h1><span class="rp-zoom" role="group" aria-label="Taille du texte des repas"><button type="button" data-rz="-1" aria-label="Réduire le texte des repas">A−</button><button type="button" data-rz="1" aria-label="Agrandir le texte des repas">A+</button></span></div>' + (window.NK_REPAS_BILAN&&!pause?NK_REPAS_BILAN.dashboard(esc,projection?.total||j.totaux,j,reperes):nutrition.macros(esc,projection?.total || j.totaux,j.objectifs,j.micro || reperes));
    if(projection&&!R.file.some(p=>p.photo&&p.edit.j===R.jour))h+='<div role="status" class="lib">'+(projection.total?'Estimation · synchronisation en attente':'Derniers totaux confirmés · mise à jour en attente')+'</div>';
    var prochain=j.sections.find(function(s){return s.libre>=0 && !s.items.length && !s.recette;});
    if(!pause && prochain && !R.occupe) h+='<button type="button" class="p" id="rp-reprendre" data-rp-section="'+prochain.m+'" style="width:100%;margin:8px 0;min-height:44px">+ Renseigner '+esc(prochain.label||'un repas')+'</button>';

    j.sections.forEach(function (s) {
      h += carte(esc, s, pause, projection);
    });
    if (!pause && Array.isArray(d.validations)) h += '<div class="card rp-validation"><label><input id="rp-validation" type="checkbox"' +
      (d.validations[R.jour] ? ' checked' : '') + (R.validation || (R.occupe && !ecritureEnCours()) ? ' disabled' : '') + '> Valider mes repas</label></div>';
    window.NK_NUTRITION.afficherRepas(v, h + (R.edit && !R.edit.dialogue ? feuilleHtml(esc) : ''), R.scope, R.semaine, R.jour, 'repas');
    lier(v, esc, api);
    if(window.NK_REPAS_BILAN&&!pause){
      const ctx=contexteRepas();
      NK_REPAS_BILAN.bind(v,ctx,j,d.jours,projection?.total||j.totaux,esc,
        ()=>contexteActuel(ctx)&&window.NK_ACCESS_READY?.()!==false,
        ()=>relire(v,esc,api),api,!!(projection||R.mutation||R.file.length||R.validation),uniteRepas,d.validations);
    }
  }

  function relire(v, esc, api) { if (actif()){var vue=document.querySelector('#vue');dessiner(vue,esc,api);if(R.reprise&&R.data)reprendreBrouillonRepas(vue,esc,api);} }

  function lier(v, esc, api) {
    var rz=1;try{var z=Number(localStorage.getItem((window.NK_PRIVATE?.key('nk_repas_zoom')||'nk_repas_zoom')));if(z>=.8&&z<=1.6)rz=z;}catch(_){}
    function zoomRepas(){v.style.setProperty('--rz',rz);v.querySelectorAll('[data-rz]').forEach(b=>b.disabled=+b.dataset.rz<0?rz<=.8:rz>=1.6);}
    zoomRepas();v.querySelectorAll('[data-rz]').forEach(b=>b.onclick=()=>{rz=Math.max(.8,Math.min(1.6,Math.round((rz+(+b.dataset.rz)*.1)*10)/10));try{localStorage.setItem((window.NK_PRIVATE?.key('nk_repas_zoom')||'nk_repas_zoom'),String(rz));}catch(_){}zoomRepas();});
    var undo=v.querySelector('#rp-undo'),dismiss=v.querySelector('#rp-undo-dismiss');
    if(undo)undo.onclick=function(){annulerRepas(v,esc,api);};
    if(dismiss)dismiss.onclick=function(){if(R.undoBusy)return;if(R.undo?.started&&!window.confirm('Abandonner la restauration ? Les lignes déjà restaurées restent en place. Vérifie le repas après actualisation.'))return;R.undo=null;garderUndo(null);R.occupe=!!R.file.length;charger(esc,api,true);relire(v,esc,api);};
    var copieToggle=v.querySelector('#rp-copy-toggle');if(copieToggle)copieToggle.onclick=function(){ouvrirCopie(v,esc,api);};
    v.querySelectorAll('[data-copy]').forEach(function(b){b.onclick=function(){copier(v,esc,api,b.dataset.copy,b.dataset.copyM==null?null:Number(b.dataset.copyM));};});

    v.querySelectorAll('[data-file]').forEach(function (b) {
      b.onclick = function () {
        var p = R.file[0];
        if (!p || p.etat !== 'erreur') return;
        if (b.dataset.file === 'retirer') {
          const retrait=R.file.filter(q=>{
            if(p.photo&&p.lot)return q.photo&&q.lot&&q.edit.j===p.edit.j&&q.edit.m===p.edit.m;
            if(p.copie)return q.copie&&q.edit.j===p.edit.j&&(p.lot||q.edit.m===p.edit.m);
            return q===p;
          });
          if(p.bloque){
            if(!window.NK_SYNC.archive(localStorage,cleFile()+':conflits',retrait)){toast('Archivage impossible, saisies conservées.');return;}
            toast('Saisies conservées sur ce téléphone. Touche le statut en haut pour les retrouver.');
          }
          if(p.copie)R.copieAnnulee=true;
          R.file=R.file.filter(q=>!retrait.includes(q));
          R.occupe = !!R.file.length;
          if (R.file.length) R.file[0].verifier = true;
          else charger(esc, api, true);
          garderFile();
        } else {
          p.etat = 'attente';
          p.verifier = true;
          garderFile();
        }
        viderFile(v, esc, api);
        if (!R.edit) relire(v, esc, api);
      };
    });
    var validation = v.querySelector('#rp-validation');
    if (validation) validation.onchange = function () {
      var j = R.jour, sem = R.data.semaine;
      R.validation = true; validation.disabled = true;
      /* L'écran répond tout de suite ; le serveur confirme ensuite, et un refus rétablit l'état d'avant. */
      var voulu = validation.checked, avant = R.data.validations[j] === true;
      function annoncer(ok) { try { window.dispatchEvent(new CustomEvent('nk-valid', { detail: { id: 'repas', j: j, valide: ok } })); } catch (e) {} }
      R.data.validations[j] = voulu; annoncer(voulu);
      api({ a:'repas_validation', sem:sem, j:j, valide:voulu }).then(function (rep) {
        if (R.data.semaine === sem) {
          R.data.validations[j] = rep.valide === true;
          sauve();
          if ((rep.valide === true) !== voulu) annoncer(rep.valide === true);
        }
      }).catch(function (e) {
        if (R.data.semaine === sem) { R.data.validations[j] = avant; annoncer(avant); }
        toast(ERREURS[e && e.err] || 'La validation n’a pas été enregistrée. Réessaie.');
        if (e && (e.err === 'SEMAINE' || e.err === 'PAUSE')) charger(esc,api,true);
      }).finally(function () { R.validation = false; relire(v,esc,api); });
    };
    var reprendre=v.querySelector('#rp-reprendre');if(reprendre)reprendre.onclick=function(){
      var carte=v.querySelector('[data-rp-card="'+reprendre.dataset.rpSection+'"]');
      if(carte) carte.open=true;
      if(carte) carte.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    };
    v.querySelectorAll('[data-j]').forEach(function (b) { b.onclick = function () { const retour=window.NK_CHANGEMENT_JOUR?.(b); R.jour = +b.dataset.j; R.moyenne = false; try { localStorage.setItem(CLE_J+':'+R.scope+':'+R.semaine, R.jour); } catch (e) {} dessiner(v, esc, api); retour?.(); }; });
    v.querySelectorAll('button[data-m]').forEach(function (b) {
      b.onclick = function () {
        var j = R.data.jours[R.jour], s = j.sections[+b.dataset.m], n = +b.dataset.n, it = null;
        s.items.forEach(function (x) { if (x.n === n) it = x; });
        R.edit = { j: R.jour, m: s.m, n: n, label: s.label + ' — ' + maj(String(j.nom).split(' ')[0]), existe: !!it, aliment: it ? it.a : '', q: it ? String(it.q == null ? '' : it.q) : '', note: it ? it.note || '' : '' };
        if (it) dessiner(v, esc, api);
        else {
          R.edit.dialogue = true;
          ouvrirSaisieRepas(v, esc, api);
        }
      };
    });
    v.querySelectorAll('[data-c]').forEach(function (b) {
      b.onclick = function () {
        api({ a: 'repas_choix', choix: b.dataset.c }).then(function () { R.data.choix.choix = b.dataset.c; sauve(); toast('Choix enregistré'); relire(v, esc, api); })
          .catch(function (e) { toast(e && e.err === 'PAUSE' ? 'Semaine clôturée : choix impossible.' : e && e.err === 'ARCHIVE' ? 'Semaine déjà clôturée.' : 'Enregistrement impossible. Vérifie ta connexion.'); charger(esc, api, true); });
      };
    });
    var btnRc = v.querySelector('#rp-rec'); if (btnRc) btnRc.onclick = function () { if (window.NK_RCP) { var compte=R.scope; window.NK_RCP.ouvrir({ scope:compte, reprise:!!R.repriseRecette, actif:function(){return R.scope===compte;}, api: api, toast: toast, maj: function (change) { if(R.scope!==compte)return;relire(v, esc, api); if(change!==false)chargerRecettes(api, esc); } }); } };
    if(R.repriseRecette&&btnRc){btnRc.click();R.repriseRecette=false;}
    var bph=v.querySelector('#rp-ph');if(bph)bph.onclick=function(){ouvrirPhoto(esc,api);};
    var btnMaj = v.querySelector('#rp-maj'); if (btnMaj) btnMaj.onclick = function () { charger(esc, api, true); toast('Actualisation…'); };
    v.querySelectorAll('[data-vider]').forEach(function (b) { b.onclick = function () { R.conf = { k: 'vider', m: +b.dataset.vider }; dessiner(v, esc, api); }; });
    v.querySelectorAll('select[data-rec]').forEach(function (sel) {
      sel.onchange = function () {
        if (!sel.value) return;
        var m = +sel.dataset.rec, sec = R.data.jours[R.jour].sections[m];
        if((sec.items.length||sec.recette)&&([101,959].includes(window.NK_PLATS?.base(sel.value)?.c)||connue(R.scope,sel.value)?.commun)){sel.value='';toast('Choisis un repas vide pour cette recette.');return;}
        if(sec.items.length&&window.NK_PLATS?.base(sel.value)&&!connue(R.scope,sel.value)){
          const n=sel.value,scope=R.scope,j=R.jour;sel.disabled=true;
          fiche(api,scope,n).then(f=>{if(!sel.isConnected||scope!==R.scope||j!==R.jour)return;
            if(f.commun){toast('Choisis un repas vide pour cette recette.');return;}
            R.conf={k:'recette',m,nom:n};dessiner(v,esc,api);
          }).catch(()=>toast('Recette indisponible.')).finally(()=>{sel.disabled=false;sel.value='';});return;
        }
        if (sec.items.length) { R.conf = { k: 'recette', m: m, nom: sel.value }; dessiner(v, esc, api); } else appliquer(v, esc, api, 'repas_recette', m, sel.value);
      };
    });
    v.querySelectorAll('[data-conf]').forEach(function (b) {
      b.onclick = function () {
        var c = R.conf; if (b.dataset.conf !== 'oui') { R.conf = null; dessiner(v, esc, api); return; }
        appliquer(v, esc, api, c.k === 'vider' ? 'repas_vider' : 'repas_recette', c.m, c.nom);
      };
    });
    if (!R.edit || R.edit.dialogue) return;
    if(!R.edit.draftBase)R.edit.draftBase=window.NK_REPAS_SAFE.section(R.data,R.edit.j,R.edit.m);
    ['#rp-qte','#rp-note'].forEach(function(sel){v.querySelector(sel)?.addEventListener('input',function(){if(!R.edit)return;R.edit.q=v.querySelector('#rp-qte').value;R.edit.note=v.querySelector('#rp-note').value;garderBrouillonRepas(R.edit);});});
    v.querySelector('#rp-q').onclick = function () { ouvrirAliments(v, esc, api, 'recents'); };
    v.querySelector('#rp-annuler').onclick = function () { retirerBrouillonRepas(R.edit);R.edit = null; dessiner(v, esc, api); };
    v.querySelector('[data-fond]').onclick = function (ev) { if (ev.target === ev.currentTarget) { retirerBrouillonRepas(R.edit);R.edit = null; dessiner(v, esc, api); } };
    v.querySelector('#rp-ok').onclick = function () {
      var qte = num(v.querySelector('#rp-qte').value), note = v.querySelector('#rp-note').value;
      if (!R.edit.aliment) { toast('Choisis un aliment dans la liste.'); return; }
      if (qte == null || !(qte > 0) || qte > 5000) { toast('Indique une quantité valide (en g ou ml).'); return; }
      envoyer(v, esc, api, R.edit.aliment, qte, note, false);
    };
    var suite = v.querySelector('#rp-suite');
    if (suite) suite.onclick = function () {
      var qte = num(v.querySelector('#rp-qte').value), note = v.querySelector('#rp-note').value;
      if (!R.edit.aliment) { toast('Choisis un aliment dans la liste.'); return; }
      if (qte == null || !(qte > 0) || qte > 5000) { toast('Indique une quantité valide (en g ou ml).'); return; }
      envoyer(v, esc, api, R.edit.aliment, qte, note, true);
    };
    var sub = v.querySelector('#rp-subst');
    if (sub) sub.onclick = function () {
      var e0 = R.edit, qv = v.querySelector('#rp-qte').value, nt = v.querySelector('#rp-note').value;
      if (!window.NK_EQ) { toast('Équivalences indisponibles.'); return; }
      window.NK_EQ.substituer({ aliment: e0.aliment, q: qv, api: api, toast: toast, choisir: function (nom, qte) { envoyer(v, esc, api, nom, qte, nt, false); } });
    };
    var sup = v.querySelector('#rp-suppr');
    if (sup) sup.onclick = function () { envoyer(v, esc, api, '', '', '', false); };
  }

  var ERREURS = { VALIDE:'Journée déjà validée.', CONFLIT:'Ligne déjà modifiée.', STOCKAGE:'Mémoire du téléphone indisponible : envoi non lancé.', COPIE_CONFLIT:'Le repas a changé. Actualise avant de réessayer.', SEMAINE: 'La semaine a changé : recharge de l’écran.', PAUSE: 'Semaine clôturée : saisie impossible.', PROTEGE: 'Ce repas contient une cellule protégée.', QUANTITE: 'Quantité invalide.', ALIMENT: 'Aliment introuvable : choisis-le dans la liste.', RECETTE: 'Recette introuvable.', VIDE: 'Cette recette ne contient aucun aliment.' };

  function portionsCompte(scope){try{return window.NK_PORTIONS?.store(localStorage,scope);}catch(_){return null;}}
  function portionConfirmee(scope,sem,e,jour,correction){
    if(R.scope!==scope||!jour)return;
    var sec=jour.sections?.[e.m],it=sec?.items?.find(x=>x.n===e.n);
    var id=window.NK_PORTIONS?.identite(sem,jour,e.m,e.n,e.j),mem=portionsCompte(scope);
    if(!mem||!id)return;
    if(!e.aliment){if(!it)mem.retirer(id);return;}
    if(it?.a!==e.aliment||window.NK_PORTIONS.qte(it.q)!==window.NK_PORTIONS.qte(e.q))return;
    if(correction)mem.corriger(id,e.aliment,e.q);else mem.enregistrer(id,e.aliment,e.q);
  }
  function ouvrirSaisieRepas(v, esc, api) {
    var edit = R.edit, scope=R.scope;
    if (!edit || !window.NK_ALIMENTS) return;
    window.NK_ALIMENTS.ouvrir({ scope:R.scope, api: api, historiqueApresSaisie: true, saisieRepas: {
      proposer: function(nom){return R.scope===scope&&R.edit===edit?portionsCompte(scope)?.proposer(nom):null;},
      initial:edit.repris,
      brouillon:function(etat){if(R.scope===scope&&R.edit===edit)garderBrouillonRepas(edit,etat);},
      label: edit.label.replace(/^Ptit déj(?= —)/i, 'Petit-déj'),
      annuler: function () {
        if (R.scope!==scope || R.edit !== edit) return;
        retirerBrouillonRepas(R.edit);R.edit = null;
        relire(v, esc, api);
      },
      enregistrer: function (nom, quantite, note, suite, terme) {
        if (R.scope!==scope || R.edit !== edit) return;
        edit.recherche = terme;
        envoyer(v, esc, api, nom, quantite, note, suite);
      }
    } });
  }

  function ouvrirAliments(v, esc, api, accueil) {
    var edit = R.edit;
    if (!edit || !window.NK_ALIMENTS) return;
    var fond = v.querySelector('[data-fond]');
    fond.style.display = 'none';
    window.NK_ALIMENTS.ouvrir({ scope:R.scope, api: api, accueil: accueil, historiqueApresSaisie: true, annuler: function () {
      if (R.edit !== edit) return;
      R.edit = null;
      relire(v, esc, api);
    }, choisir: function (nom, terme) {
      if (R.edit !== edit) return;
      edit.aliment = nom;
      edit.recherche = terme;
      edit.q = v.querySelector('#rp-qte').value;
      edit.note = v.querySelector('#rp-note').value;garderBrouillonRepas(edit);
      dessiner(v, esc, api);
      v.querySelector('#rp-qte').focus();
    } });
  }

  function afficherConfirmation(e, sem) {
    var confirmation = { sem: sem, j: e.j, m: e.m, n: e.n };
    R.confirme = confirmation;
    setTimeout(function () {
      if (R.confirme !== confirmation) return;
      R.confirme = null;
      var coche = document.getElementById('rp-sync-valide');
      if (coche) coche.remove();
    }, 1400);
  }

  function ecrireLot(v,esc,api,p){
    var groupe=[],blocs=[],scope=R.scope,j=p.edit.j,safe=window.NK_REPAS_SAFE;
    for(var x of R.file){if(!x.lot||!!x.photo!==!!p.photo||(!x.copie&&!x.photo)||x.sem!==p.sem||x.edit.j!==j)break;groupe.push(x);}
    groupe.forEach(function(x){var b=blocs.find(function(b){return b.m===x.edit.m;});if(!b){b={m:x.edit.m,items:[]};blocs.push(b);}b.items.push({aliment:x.edit.aliment,q:x.photo?Number(x.edit.q):x.edit.q,note:x.edit.note});});
    function courant(){return R.scope===scope&&R.data?.semaine===p.sem&&R.file[0]===p;}
    async function confirmer(jour){
      if(!courant())return;
      // Le lot d'aliments est déjà vérifié. Une erreur de validation ne doit jamais le réécrire.
      if(p.copie&&p.valideJour&&!R.copieAnnulee&&Array.isArray(R.data.validations)&&!R.data.validations[j]){
        let ok=false;
        try{
          const reponse=await api({a:'repas_validation',sem:p.sem,j,valide:true});
          ok=reponse?.valide===true;
        }catch{}
        if(!courant())return;
        if(ok){
          R.data.validations[j]=true;
          window.dispatchEvent(new CustomEvent('nk-valid',{detail:{id:'repas',j,valide:true}}));
        }else toast('Repas copiés · valide manuellement la journée '+jour.nom+'.');
      }
      R.version++;R.data.jours[j]=jour;sauve();R.file.splice(0,groupe.length);var confirmes=Array.from(new Set((p.copieConfirmes||[]).concat(j)));R.file.forEach(x=>{if(x.copie&&x.lot&&x.sem===p.sem)x.copieConfirmes=confirmes;});R.occupe=!!R.file.length;if(!garderFile()){R.file.unshift.apply(R.file,groupe);p.etat='erreur';p.message='Enregistré, mais la mémoire du téléphone est pleine';R.occupe=true;relire(v,esc,api);return;}if(!R.file.length&&Array.isArray(p.copieJours)&&!R.copieAnnulee)R.copieFin=confirmes.length;relire(v,esc,api);viderFile(v,esc,api);}
    var repriseCopie=p.etat==='erreur';p.etat='envoi';R.occupe=true;R.version++;if(!garderFile()){p.etat='erreur';p.message='Mémoire du téléphone indisponible';relire(v,esc,api);return;}if(repriseCopie||!document.querySelector('.rp28-copie'))relire(v,esc,api);else if(actif()){var messageCopie=document.querySelector('.rp28-copie span');if(messageCopie)messageCopie.textContent='Traitement : '+(R.data.jours[j]?.nom||'jour suivant');}
    var debutLecture=performance.now();
    window.NK_SYNC.locked(scope,function(){debutLecture=performance.now();return api({a:'repas'},18000).then(function(d){
      window.NK_MESURE?.('copie-repas-lecture',debutLecture);
      if(!courant())return;if(d.semaine!==p.sem)throw {err:'SEMAINE'};
      var etat=safe.copyState(d,j,blocs);if(!etat)throw {err:'COPIE_CONFLIT'};
      if(!etat.pending.length)return confirmer(d.jours[j]);
      if(!garderFile())throw {err:'STOCKAGE'};
      var debutEcriture=performance.now();
      return api({a:'repas_copie_jour',sem:p.sem,j:j,blocs:etat.pending},90000).then(function(r){
        window.NK_MESURE?.('copie-repas-ecriture',debutEcriture);var debutConfirmation=performance.now();
        if(!courant())return;var controle=safe.copyState({jours:{[j]:r.jour}},j,blocs);
        if(!controle||controle.pending.length)throw {err:'COPIE_CONFLIT'};window.NK_MESURE?.('copie-repas-confirmation',debutConfirmation);return confirmer(r.jour);
      });
    });}).catch(function(er){
      if(!courant())return;
      // Pas de repli aveugle vers plusieurs écritures : ancienne API ou état ambigu => arrêt sûr.
      p.etat='erreur';p.bloque=er?.err==='ACTION'||er?.err==='COPIE_CONFLIT'||(er?.err!=='STOCKAGE'&&!!ERREURS[er?.err]);
      p.message=er?.err==='ACTION'?'Copie groupée indisponible pour le moment.':er?.err==='COPIE_CONFLIT'?'Un repas a changé depuis la copie. Actualise avant de réessayer.':ERREURS[er?.err]||'Envoi interrompu';
      garderFile();toast(p.message);relire(v,esc,api);programmerReprise(p,esc,api);
    });
  }
  function viderFile(v, esc, api) {
    var p = R.file[0];
    if (!p) {
      R.recherches.forEach(function (q) { api({ a: 'aliments_perso', operation: 'recherche', q: q }).catch(function () {}); });
      R.recherches.clear();
      if(R.attente.length)suivante(v,esc,api);
      return;
    }
    if (p.etat !== 'attente' || R.data?.semaine !== p.sem || numeroSemaine(p.sem) !== R.semaine) return;
    if (navigator.onLine === false) {
      p.etat = 'erreur'; p.message = 'En attente de connexion';
      garderFile();
      if (!R.edit) relire(v, esc, api);
      return;
    }
    if((p.copie||p.photo)&&p.lot)return ecrireLot(v,esc,api,p);
    var e = p.edit, scope=R.scope;
    function courant(){return R.scope===scope&&R.data?.semaine===p.sem&&R.file[0]===p;}
    var debutServeur = performance.now();
    p.etat = 'envoi';
    if(!garderFile()){p.etat='erreur';p.message='Mémoire du téléphone indisponible';relire(v,esc,api);return;}
    R.occupe = true;
    R.version++;
    if (!R.edit) relire(v, esc, api);

    function confirmer(jour) {
      if(!courant())return;
      R.version++;
      R.data.jours[e.j] = jour;
      sauve();
      if(!p.copie&&!p.photo)portionConfirmee(scope,p.sem,e,jour,!!p.modification);
      var ss=window.NK_REPAS_SAFE,apres=ss.snap(jour.sections[e.m]);
      if(p.modification&&!e.aliment&&p.avant&&ss.sameOther(p.avant,apres,e.n)){var u=memoriserUndo(p.sem,e.j,e.m,p.avant,apres,'suppression');if(u&&p.observation){u.observations=[p.observation];garderUndo(u);}}
      if(!p.copie&&!p.modification&&p.avant&&ss.target(apres,e.n,e.aliment,e.q,e.note)&&ss.sameOther(p.avant,apres,e.n)){var u=memoriserUndo(p.sem,e.j,e.m,p.avant,apres,'ajout');if(u){u.ajoutN=e.n;garderUndo(u);}}
      if(e.aliment)window.NK_ALIMENTS?.memoriserUtilise?.(api, e.aliment, e.recherche);
      if (e.recherche) R.recherches.add(e.recherche);
      R.file.shift();
      if(!garderFile()){R.file.unshift(p);p.etat='erreur';p.message='Enregistré, mais la mémoire du téléphone est pleine';relire(v,esc,api);return;}
      R.occupe = !!R.file.length;
      window.NK_MESURE?.('repas-aliment-serveur', debutServeur);
      afficherConfirmation(e, p.sem);
      viderFile(v, esc, api);
      if (!R.edit) relire(v, esc, api);
    }

    /* Saisie directe : les vérifications se font sur la copie affichée et le serveur les refait avant d'écrire.
       Au moindre doute, on relit tout, comme avant. */
    function envoyer(relecture){
      var direct=!relecture&&R.direct===true&&R.data.semaine===p.sem,origine={n:p.n,avant:p.avant,en:e.n};
      function douter(){p.n=origine.n;p.avant=origine.avant;e.n=origine.en;garderFile();return envoyer(true);}
      return (direct?Promise.resolve(JSON.parse(JSON.stringify(R.data))):api({ a: 'repas' }, 18000)).then(function (donnees) {
      if(!courant())return;
      if (donnees.semaine !== p.sem || R.data.semaine !== p.sem) throw { err: 'SEMAINE' };
      var jour=donnees.jours[e.j],sec=jour?.sections?.[e.m],safe=window.NK_REPAS_SAFE;
      if(!sec)throw {err:'SEMAINE'};
      var snap=safe.snap(sec),decision;
      if(p.modification){
        if(!snap||!p.avant)throw {err:'COPIE_CONFLIT'};
        if(safe.target(snap,e.n,e.aliment,e.q,e.note)&&safe.sameOther(p.avant,snap,e.n))decision={kind:'done',n:e.n};
        else if(safe.equal(snap,p.avant))decision={kind:'write',n:e.n};
        else decision={kind:'conflict'};
      }else decision=safe.slot(snap,p,sec.libre);
      if(direct&&decision.kind!=='write')return douter();
      if(decision.kind==='done'){e.n=decision.n;confirmer(jour);return;}
      if(decision.kind==='conflict')throw {err:'COPIE_CONFLIT'};
      if(decision.kind!=='write'||sec.libre<0&&p.n==null)throw {err:'PLEIN'};
      if(p.avant&&!safe.equal(snap,p.avant))throw {err:'COPIE_CONFLIT'};
      p.n=e.n=decision.n;p.avant=snap;if(!garderFile())throw {err:'STOCKAGE'};
      var envoi={ a:'repas_ecrire',sem:p.sem,j:e.j,m:e.m,n:e.n,aliment:e.aliment,q:Number(e.q),note:e.note };
      if(direct||e.m===0){envoi.direct=true;envoi.avant=snap.items.find(function(x){return x.n===e.n;})||null;}
      return api(envoi,18000).then(function(r){
        if(!courant())return;
        if(!safe.target(safe.snap(r.jour?.sections?.[e.m]),e.n,e.aliment,e.q,e.note))throw {err:'COPIE_CONFLIT'};
        confirmer(r.jour);
      },function(er){if(direct&&er?.err==='CONFLIT')return douter();throw er;});
    });
    }
    window.NK_SYNC.locked(scope,function(){return envoyer(false);}).catch(function (er) {
      if(!courant())return;
      R.version++;
      p.etat = 'erreur';
      p.bloque = er?.err === 'PLEIN' || er?.err === 'COPIE_CONFLIT' || (er?.err!=='STOCKAGE'&&!!ERREURS[er?.err]);
      p.message = er?.err === 'COPIE_CONFLIT' ? 'Repas modifié entre-temps. Retire cette copie.' : er?.err === 'PLEIN' ? 'Repas plein' : (ERREURS[er?.err] || 'Envoi en attente');
      garderFile();
      toast(p.message);
      if (!R.edit) relire(v, esc, api);programmerReprise(p,esc,api);
    });
  }

  function envoyer(v, esc, api, aliment, qte, note, suite) {
    var e = R.edit;
    if (!e) return;
    var sem = R.data.semaine, scope=R.scope;
    if (numeroSemaine(sem) !== R.semaine) { toast('Attends le chargement de la semaine.'); return; }
    if (!e.existe && aliment) {
      if (R.occupe && !R.file.length) return;
      var debut = performance.now();
      var draft = Object.assign({}, e, { aliment: aliment, q: String(qte), note: note });
      R.file.push({ edit: draft, sem: sem, etat: 'attente' });
      if(!garderFile()){R.file.pop();return;}
      retirerBrouillonRepas(e);R.occupe = true;
      R.edit = suite ? { j: e.j, m: e.m, n: e.n, label: e.label, dialogue: true, existe: false, aliment: '', q: '', note: '' } : null;
      // La première écriture redessine déjà la carte en passant à l'état envoi.
      if (suite || R.file.length > 1) relire(v, esc, api);
      if (suite && actif()) ouvrirSaisieRepas(v, esc, api);
      viderFile(v, esc, api);
      window.NK_MESURE?.('repas-aliment-interface', debut);
      return;
    }

    if (R.occupe) return;
    var safe=window.NK_REPAS_SAFE,avant=e.draftBase||safe.section(R.data,e.j,e.m);
    if(!avant){toast('Repas à actualiser avant modification.');return;}
    var draft=Object.assign({},e,{aliment:aliment,q:aliment?String(qte):'',note:note});
    var obs=!aliment?portionsCompte(scope)?.observation(window.NK_PORTIONS.identite(sem,R.data.jours[e.j],e.m,e.n,e.j)):null;
    R.file.push({edit:draft,sem:sem,etat:'attente',modification:true,n:e.n,avant:avant,observation:obs||null});
    if(!garderFile()){R.file.pop();return;}
    retirerBrouillonRepas(e);R.occupe=true;R.edit=null;viderFile(v,esc,api);
  }

  /* Aperçu immédiat d'une recette : gardé sur le téléphone, remplacé par la réponse du serveur. */
  var CLE_APERCU='nk_rcp_apercu_v2';
  function apercus(scope){try{return JSON.parse(localStorage.getItem(CLE_APERCU+':'+scope)||'{}')||{};}catch(_){return {};}}
  function garderApercu(scope,nom,sec){
    if(!scope||!nom||!sec||!sec.items||!sec.items.length)return;
    var t=apercus(scope);delete t[nom];t[nom]={recette:nom,items:sec.items,macros:sec.macros||null,total:'',po:sec.po||null,date:Date.now()};
    var noms=Object.keys(t);while(noms.length>30)delete t[noms.shift()];
    try{localStorage.setItem(CLE_APERCU+':'+scope,JSON.stringify(t));}catch(_){}
  }
  function apercuDepuisFiche(f,nom){
    if(!f||f.n!==nom||!Array.isArray(f.ing)||!f.ing.length)return null;
    return {po:f.po,items:f.ing.map(function(r,i){var al=String(r.al||''),qa=r.q===''||r.q==null?'':/1 ?= ?1 ?[A-Za-zÀ-ÿ]/.test(al)?String(r.q):r.q+' g';return {n:i,a:al,q:r.q,qa:qa,note:String(r.note||''),macros:ligneConnue(R.scope,r)?.macros};}),macros:{kcal:f.k,p:f.p,g:f.g,l:f.l,f:f.f}};
  }
  // Lectures partagées entre le catalogue et Repas. Aucun texte de préparation sur disque.
  const details=new Map(),nouveaux=new Map();
  function chiffres(x){
    if(!x)return null;
    const a=['kcal','p','g','l','f'].map((k,i)=>Array.isArray(x)?x[i]:x[k]??(!i?x.k:null));
    return a.every(v=>v!=null&&v!=='')?a:null;
  }
  function nouveau(nom,q){
    const base=nouveaux.get(nom);
    return base&&q>0?base.map(x=>x*q/100):null;
  }
  function ligneConnue(scope,r){
    if(!scope||scope!==R.scope||window.NK_ACCESS_READY?.()===false)return null;
    const mac=chiffres(r.macros||r)||nouveau(r.al,+r.q);
    if(mac)return {macros:mac};
    const q=Number(String(r.q).replace(',','.'));
    if(!(q>0))return null;
    // Réutiliser uniquement une portion comparable du même aliment et de la même unité.
    let proche=null,ecart=Infinity;
    for(const j of R.data?.jours||[])for(const s of j?.sections||[])for(const it of s.items||[]){
      if(it.a!==r.al)continue;
      const base=Number(String(it.q).replace(',','.')),v=chiffres(it.macros||it);
      if(!v||!(base>0))continue;
      if(q===base)return {macros:v};
      const valeurs=v.map(x=>Number(String(x).replace(/\s/g,'').replace(',','.').replace(/(kcal|g|[PGLF])$/i,'')));
      if(q/base<=2&&Math.abs(q-base)<ecart&&valeurs.every(x=>Number.isFinite(x)&&x>=0)&&valeurs.some(Boolean)){
        proche={macros:valeurs.map(x=>x*q/base),estime:true};ecart=Math.abs(q-base);
      }
    }
    if(proche)return proche;
    const local=referenceLocale(r.al,q);
    return local?{macros:local,estime:true}:null;
  }
  function connue(scope,n){
    const d=details.get(n);
    return scope&&scope===R.scope&&window.NK_ACCESS_READY?.()!==false&&d&&Date.now()-d.date<30000?d.f:null;
  }
  function confirmerFiche(scope,f){
    if(!scope||scope!==R.scope||!f?.n||!Array.isArray(f.ing))return;
    if(details.get(f.n)?.f===f)return;
    details.set(f.n,{f,date:Date.now()});
    while(details.size>24)details.delete(details.keys().next().value);
    garderApercu(scope,f.n,apercuDepuisFiche(f,f.n));
  }
  function fiche(api,scope,n){
    const locale=window.NK_PLATS?.base(n);
    if([101,959].includes(locale?.c)&&scope&&scope===R.scope&&window.NK_ACCESS_READY?.()!==false)return Promise.resolve({...locale,n});
    if(!scope||scope!==R.scope)return api({a:'recette_fiche',n},25000);
    if(connue(scope,n))return Promise.resolve(details.get(n).f);
    if(details.get(n)?.lecture)return details.get(n).lecture;
    const d={};details.set(n,d);
    d.lecture=api({a:'recette_fiche',n},25000).then(f=>{
      if(scope!==R.scope||details.get(n)!==d)throw {err:'SESSION_CHANGE'};
      if(!f||f.ok===false||f.n!==n||!Array.isArray(f.ing))throw f||{err:'FORMAT'};
      const valide={...f,et:Array.isArray(f.et)?f.et:[],prep:typeof f.prep==='string'?f.prep:''};
      const cible=window.NK_PLATS?.fiche(valide)||valide;confirmerFiche(scope,cible);return cible;
    }).finally(()=>{if(details.get(n)===d)details.delete(n);});
    return d.lecture;
  }
  function apercu(scope,n){
    if(!scope||scope!==R.scope||window.NK_ACCESS_READY?.()===false)return null;
    const d=apercus(scope)[n];
    return d?.recette===n&&(!d.date||Date.now()-d.date<86400000)?d:null;
  }
  function invalider(scope,n){
    if(!scope||scope!==R.scope)return;
    details.delete(n);
    const t=apercus(scope);delete t[n];
    try{localStorage.setItem(CLE_APERCU+':'+scope,JSON.stringify(t));}catch(_){}
  }
  window.NK_APPORTS={
    planActualise(scope){if(scope===R.scope)indexAliments=null;},
    noms(scope){const t=references(scope);return t?[...nouveaux.keys(),...t.keys()]:[];},
    prepare(scope,f){
      if(scope&&scope===R.scope&&f?.n&&f.ing?.length)garderApercu(scope,f.n,apercuDepuisFiche(f,f.n));
    },fiche,connue,confirmer:confirmerFiche,apercu,invalider,ligne:ligneConnue,
    ajout(scope,nom,v){
      if(scope&&scope===R.scope&&nom&&v.every(x=>Number.isFinite(x)&&x>=0))nouveaux.set(nom,v);
    }};
  function lireFicheApercu(api,scope,nom){
    return fiche(api,scope,nom).then(f=>apercuDepuisFiche(f,nom));
  }
  function preparerFavoris(api){
    var scope=R.scope,deja=apercus(scope),fav=window.NK_RCP?.favoris?.(scope)||[];
    var noms=(R.recettes||[]).filter(function(n){return fav.indexOf(n)>=0&&(!deja[n]?.date||Date.now()-deja[n].date>=86400000);}).slice(0,5);
    (function suivant(){var n=noms.shift();if(!n||R.scope!==scope||R.occupe)return;lireFicheApercu(api,scope,n).then(suivant).catch(function(){});})();
  }

  /* Plusieurs recettes ou effacements à la suite : une seule s'écrit à la fois, les autres attendent (gardées sur le téléphone). */
  var CLE_FILE_RCP='nk_rcp_file';
  function lireFileRecettes(scope){try{var t=JSON.parse(localStorage.getItem(CLE_FILE_RCP+':'+scope)||'[]');return Array.isArray(t)?t:[];}catch(_){return [];}}
  function garderFileRecettes(){
    if(!R.scope)return false;
    const liste=(R.mutation?.job?[R.mutation.job]:[]).concat(R.attente||[]);
    try{
      const k=CLE_FILE_RCP+':'+R.scope;
      if(liste.length)localStorage.setItem(k,JSON.stringify(liste));else localStorage.removeItem(k);
      R.stockageRecettes=false;
    }catch(_){
      R.stockageRecettes=true;
      toast('Sauvegarde locale impossible. Garde cette page ouverte.');
    }
    window.NK_SYNC_REFRESH?.();
    return !R.stockageRecettes;
  }
  function archiverRecette(job){
    const semaine=numeroSemaine(job.sem);
    const cle=CLE+':envois:'+R.scope+':'+semaine+':conflits';
    try{
      if(!window.NK_SYNC.archive(localStorage,cle,[{sem:job.sem,edit:{j:job.j,m:job.m,
        aliment:job.action==='repas_vider'?'Effacement du repas':job.nom,note:'Opération non confirmée'}}]))throw Error();
      toast('Recette conservée sur cet appareil. Touche le statut en haut pour la retrouver.');
      return true;
    }catch(_){toast('Archivage impossible. La demande reste en attente.');return false;}
  }
  function trierSemainesRecettes(){
    if(!R.semaine)return false;
    let changement=false;
    for(const job of R.attente.slice()){
      if(numeroSemaine(job.sem)===R.semaine)continue;
      if(!archiverRecette(job)){
        if(changement)garderFileRecettes();
        else window.NK_SYNC_REFRESH?.();
        return false;
      }
      R.attente.splice(R.attente.indexOf(job),1);
      changement=true;
    }
    return !changement||garderFileRecettes();
  }
  function ecritureEnCours(){return !!R.mutation;}
  function recetteAttendue(j,m){return (R.attente||[]).find(function(x){return x.j===j&&x.m===m;})||null;}
  function suivante(v,esc,api){
    if(R.occupe||!R.attente||!R.attente.length||!R.data?.semaine||navigator.onLine===false)return;
    if(numeroSemaine(R.data.semaine)!==R.semaine||!trierSemainesRecettes()||!R.attente.length)return;
    var job=R.attente.shift();
    appliquer(v,esc,api,job.action||'repas_recette',job.m,job.nom,job);
  }
  function appliquer(v, esc, api, action, m, nom, job) {
    var j = job ? job.j : R.jour, sem = R.data.semaine, scope = R.scope, debut = performance.now();
    var safe=window.NK_REPAS_SAFE,avant=job?job.avant:safe.section(R.data,j,m);
    if (R.occupe) {
      if (!ecritureEnCours() || !avant || recetteAttendue(j,m) || (R.mutation.j===j&&R.mutation.m===m)) return;
      var attendu={j:j,m:m,action:action,nom:nom,sem:sem,avant:avant,apercu:action==='repas_recette'&&apercu(scope,nom)||null};
      R.attente.push(attendu); R.conf=null; delete R.echecs[j+'_'+m]; garderFileRecettes(); relire(v,esc,api);
      if(action==='repas_recette'&&!attendu.apercu) lireFicheApercu(api,scope,nom).then(function(sec){
        if(!sec||R.scope!==scope)return;
        attendu.apercu=sec; if(R.mutation&&R.mutation.job===attendu)R.mutation.apercu={po:sec.po,items:sec.items,macros:sec.macros,recette:nom,total:''};
        relire(v,esc,api);
      }).catch(function(){});
      return;
    }
    var mutation = {j:j,m:m,action:action,nom:nom};
    mutation.job={j:j,m:m,action:action,nom:nom,sem:sem,avant:avant};
    var repris=!!(job&&job.repris);
    var connu = action==='repas_vider' ? {items:[],macros:null} : (job&&job.apercu) || apercu(scope,nom);
    delete R.echecs[j+'_'+m];
    if (connu) mutation.apercu = {po:connu.po,items:connu.items,macros:connu.macros,recette:action==='repas_vider'?'':nom,total:''};
    R.mutation=mutation; R.version++; R.occupe = true; R.conf=null; garderFileRecettes(); relire(v, esc, api);
    window.NK_MESURE?.('repas-recette-interface',debut);
    if(navigator.onLine===false){
      R.mutation=null;R.occupe=false;R.attente.unshift(mutation.job);garderFileRecettes();relire(v,esc,api);return;
    }
    if(action==='repas_recette'&&!avant){
      const archive=archiverRecette(mutation.job);
      if(!archive)R.attente.unshift(mutation.job);
      R.mutation=null;R.occupe=false;garderFileRecettes();relire(v,esc,api);
      if(archive)suivante(v,esc,api);
      return;
    }
    if(action==='repas_recette'&&!mutation.apercu) lireFicheApercu(api,scope,nom).then(function(sec){
      if(!sec||R.mutation!==mutation||R.scope!==scope)return;
      mutation.apercu={po:sec.po,items:sec.items,macros:sec.macros,recette:nom,total:''};relire(v,esc,api);
    }).catch(function(){});
    api({a:'repas'},18000).then(function(d){
      var lu=safe.section(d,j,m);
      /* Reprise après fermeture : la recette a déjà été écrite, rien à refaire. */
      if(R.scope===scope&&d.semaine===sem&&R.data.semaine===sem&&repris&&lu&&(action==='repas_vider'?!lu.recette&&!lu.items.length:lu.recette===nom)) return {jour:d.jours[j],dejaFait:true};
      if(R.scope!==scope||d.semaine!==sem||R.data.semaine!==sem||!safe.equal(lu,avant))throw {err:'COPIE_CONFLIT'};
      // Les anciens classeurs ne connaissent pas toujours la nouvelle fiche.
      if(action==='repas_recette'&&window.NK_PLATS?.base(nom)&&!lu.items.length&&!lu.recette){
        return fiche(api,scope,nom).then(f=>{
          if(R.scope!==scope||R.data?.semaine!==sem||R.mutation!==mutation)throw {err:'SESSION_CHANGE'};
          if(!f.commun)return api({a:action,sem,j,m,recette:nom},90000);
          const blocs=[{m,items:f.ing.map(x=>({aliment:x.al,q:x.q,note:x.note||''}))}];
          const state=safe.copyState(d,j,blocs);
          if(!state?.pending.length)throw {err:'COPIE_CONFLIT'};
          return api({a:'repas_copie_jour',sem,j,blocs:state.pending},90000).then(r=>{
            const check=safe.copyState({jours:{[j]:r.jour}},j,blocs);
            if(!check||check.pending.length)throw {err:'COPIE_CONFLIT'};
            return r;
          });
        });
      }
      return api({a:action,sem:sem,j:j,m:m,recette:nom},90000);
    }).then(function (r) {
      if(R.scope!==scope || R.data?.semaine!==sem || R.mutation!==mutation)return;
      var ancien=R.data.jours[j];
      if(action==='repas_recette'&&!r.dejaFait){
        var u=memoriserUndo(sem,j,m,avant,safe.snap(r.jour.sections[m]),'recette');
        if(u){u.observations=(ancien?.sections?.[m]?.items||[]).map(it=>portionsCompte(scope)?.observation(window.NK_PORTIONS.identite(sem,ancien,m,it.n,j))).filter(Boolean);garderUndo(u);}
      }
      if(window.NK_PORTIONS)ancien?.sections?.[m]?.items?.forEach(it=>portionsCompte(scope)?.retirer(window.NK_PORTIONS.identite(sem,ancien,m,it.n,j)));
      R.version++; R.data.jours[j] = r.jour; sauve(); R.occupe = false; R.mutation = null;
      if(action==='repas_recette'){
        const po=connu?.po||mutation.apercu?.po;
        garderApercu(scope,nom,{...r.jour.sections[m],po});
      }
      window.NK_MESURE?.('repas-recette-serveur',debut);
      garderFileRecettes();
      toast(action === 'repas_vider' ? 'Repas effacé' : 'Recette insérée'); relire(v, esc, api); suivante(v,esc,api);
    }).catch(function (er) {
      if(R.scope!==scope || R.data?.semaine!==sem || R.mutation!==mutation)return;
      R.version++; R.occupe = false; R.mutation = null;
      if(navigator.onLine===false||!archiverRecette(mutation.job)){
        R.attente.unshift({...mutation.job,repris:true});garderFileRecettes();relire(v,esc,api);return;
      }
      R.echecs[j+'_'+m]=action==='repas_vider'?'L’effacement':'« '+nom+' »';
      garderFileRecettes();
      toast('Envoi non confirmé. Touche le statut en haut pour retrouver la demande.');
      if(R.attente.length){relire(v,esc,api);suivante(v,esc,api);return;}
      charger(esc, api, true);
      relire(v, esc, api);
    });
  }

  function charger(esc, api, force, lireSuivi) {
    if ((R.occupe && numeroSemaine(R.data?.semaine) === R.semaine) || R.charge) return;
    var version = R.version;
    R.charge = true;
    (lireSuivi && !force ? lireSuivi('repas') : api({ a: 'repas' })).then(function (j) {
      R.charge = false;
      if (version !== R.version || (R.edit && !force)) return;
      var avant = JSON.stringify(R.data);
      R.data = j; R.direct = j.direct === 1; sauve();
      if (JSON.stringify(j) !== avant) relire(null, esc, api);
      reprendreFile(esc, api); suivante(null, esc, api);
    }).catch(function () { R.charge = false; if (!R.data && actif()) relire(null, esc, api); });
  }

  function chargerRecettes(api, esc, lireSuivi) {
    const compte=R.scope;
    (lireSuivi ? lireSuivi('recettes') : api({ a: 'recettes' })).then(function (j) { if(R.scope!==compte)return;R.recettes = window.NK_PLATS?.noms(j.recettes||[]) || j.recettes || []; try { localStorage.setItem('nk_recettes:'+R.scope, JSON.stringify(R.recettes)); } catch (e) {} if (!R.edit && !R.conf && R.recettes.length) relire(null, esc, api); preparerFavoris(api); }).catch(function () {});
  }

  /* ---------- Photo du plat : estimation par IA, toujours corrigeable avant ajout ---------- */
  var PH = null;
  var PH_ERR = { QUOTA: 'Limite de photos atteinte pour aujourd’hui. Ajoute tes aliments à la main.', OCCUPE: 'Service occupé, réessaie dans un instant.', IMAGE: 'Image non valide : réessaie avec une autre photo.' };
  function reduire(file, cb) {
    var url = URL.createObjectURL(file), im = new Image();
    im.onload = function () {
      var k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      var data=null;try{c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);data=c.toDataURL('image/jpeg', 0.8).split(',')[1];}catch(e){}finally{URL.revokeObjectURL(url);}cb(data);
    };
    im.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    im.src = url;
  }
  function phFerme(retour) { var o = document.getElementById('ph-fond'); if (o) o.remove(); PH = null;if(retour!==false)focusRepas('rp-ph'); }
  function phSections() { return R.data.jours[PH.j].sections; }
  function phHuile(it) {
    return /^(?:(?:un )?filet d['’]\s*)?huiles?\b/i.test(it.cands[it.sel] || it.nom);
  }
  // Seul le choix explicite validé est retenu pour la session. Jamais de quantité.
  const choixPhoto=new Map();
  function clePhoto(n){return String(n||'').trim().toLowerCase();}
  function selectionPhoto(x){
    const nom=choixPhoto.get(clePhoto(x.nom));
    return nom&&Array.isArray(x.cands)?Math.max(0,x.cands.indexOf(nom)):0;
  }
  function retenirPhoto(items){
    for(const it of items){
      const cle=clePhoto(it.nom);
      if(!cle||!it.manuel||it.suggestion||phHuile(it))continue;
      choixPhoto.delete(cle);choixPhoto.set(cle,it.cands[it.sel]);
      if(choixPhoto.size>60)choixPhoto.delete(choixPhoto.keys().next().value);
    }
  }
  function phChoix(it, sel, controle) {
    it.manuel=true;
    it.sel = sel; it.inclureHuile = false;
    controle.hidden = !phHuile(it);
    controle.querySelector('input').checked = false;
  }
  // Indices de recette uniquement. Aucune quantité ou inclusion implicite.
  function phPistes(items) {
    const noms=items.map(it=>String(it.cands[it.sel]||it.nom||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,''));
    const a=re=>noms.some(n=>re.test(n));
    const oeuf=['Œuf','oeuf',/^(?:(?:blanc|jaune)s? d['’ ]?)?oeufs?\b/];
    const sucre=['Sucre','sucre',/^sucre[s]?\b/];
    const lait=['Lait','lait',/^lait\b/];
    const creme=['Crème','crème',/^creme\b/];
    const recettes=[
      ['Tiramisu',/\bmascarpone\b/,/boudoir|biscuit.*cuill|savoiardi/,[oeuf,sucre]],
      ['Quiche',/pate (brisee|feuilletee)/,/lardon|poireau|jambon/,[oeuf,creme]],
      ['Gratin dauphinois',/pomme[s]? de terre/,/^creme\b/,[lait,['Ail','ail',/^ail\b/]]]
    ];
    // Ne jamais compléter un plat déjà compté comme produit fini.
    if(a(/^(tiramisu|quiche|crepes?|gratin)\b/))return null;
    for(const [nom,x,y,liste] of recettes)if(a(x)&&a(y)){
      const manque=liste.filter(t=>!a(t[2]));
      if(manque.length)return {nom,manque};
    }
    return null;
  }
  function phSuggestions(o){
    const zone=o.querySelector('#ph-pistes'), cur=PH;
    if(!zone||!cur)return;
    const piste=phPistes(cur.items);
    zone.replaceChildren();zone.hidden=!piste;
    if(!piste)return;
    const msg=document.createElement('div');
    msg.textContent=piste.nom+' ? Vérifie ces ingrédients possibles. Ajoute uniquement ceux utilisés, pour la portion mangée.';
    zone.append(msg);
    piste.manque.forEach(([nom,q,re])=>{
      const b=document.createElement('button');
      b.type='button'; b.className='s'; b.style.margin='8px 6px 0 0'; b.textContent='+ '+nom;
      b.onclick=async function(){
        zone.querySelectorAll("button").forEach(el=>el.disabled=true);b.textContent='Recherche…';
        try{
          const r=await cur.api({a:'aliments',q});
          if(PH!==cur||!b.isConnected||!contexteActuel(cur))return;
          const cands=(r.res||[]).filter(n=>re.test(n.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'')));
          if(!cands.length)throw Error();
          const pref=cands.findIndex(n=>/^(?:[oœ]e?uf,? cru|sucre blanc)$/i.test(n));
          cur.items.push({nom,g:'',cands,sel:Math.max(0,pref),manuel:true,suggestion:true});
          phDessine();
          const champ=o.querySelector('[data-pq="'+(cur.items.length-1)+'"]');
          champ.scrollIntoView({block:'center'});champ.focus({preventScroll:true});
        }catch(e){if(PH===cur&&b.isConnected){zone.querySelectorAll("button").forEach(el=>el.disabled=false);b.textContent='Réessayer · '+nom;msg.textContent='Recherche indisponible. Tu peux aussi ajouter cet aliment à la main.';}}
      };
      zone.append(b);
    });
  }
  function phOuvre(f, esc, api) {
    if (!R.data || !R.data.semaine||R.occupe||R.validation||!actif()) { toast('Saisie indisponible pour ce jour.'); return; }
    var j = R.jour, libres = R.data.jours[j].sections.filter(function (s) { return s.libre >= 0; });
    if (!libres.length) { toast('Aucun emplacement libre ce jour-là.'); return; }
    var cur = PH = { scope:R.scope,sem:R.data.semaine,etat: 'analyse', j: j, m: libres[0].m, items: [], msg: '', esc: esc, api: api };
    phDessine();
    reduire(f, function (b64) {
      if (PH !== cur||!contexteActuel(cur)) return;
      if(R.occupe||R.validation){phFerme();return;}
      if (!b64) { cur.etat = 'erreur'; cur.msg = 'Image illisible : réessaie avec une autre photo.'; phDessine(); return; }
      api({ a: 'photo_repas', img: b64 }).then(function (r) {
        if (PH !== cur||!contexteActuel(cur)) return;
        cur.items = (r.items || []).filter(function (x) { return !x.auto; }).map(function (x) { return { nom: x.nom, g: x.g, cands: x.cands || [], sel: selectionPhoto(x), inclureHuile: false }; });
        if (!cur.items.length) { cur.etat = 'erreur'; cur.msg = 'Aucun aliment reconnu. Réessaie avec une photo plus nette, prise de dessus.'; } else cur.etat = 'liste';
        phDessine();
      }).catch(function (er) {
        if (PH !== cur||!contexteActuel(cur)) return;
        cur.etat = 'erreur'; cur.msg = PH_ERR[er && er.err] || 'Analyse indisponible pour le moment. Ajoute tes aliments à la main.'; phDessine();
      });
    });
  }
  function phDessine() {
    var esc = PH.esc, o = document.getElementById('ph-fond');
    if (!o) { o = document.createElement('div'); o.id = 'ph-fond'; o.className = 'rp-fond'; document.body.appendChild(o); }
    var h = '<div class="rp-feuille"><h1>Photo du plat</h1>';
    if (PH.etat === 'analyse') h += '<div class="lib" style="margin:14px 0">Analyse de la photo…</div><button class="s" id="ph-x" style="width:100%">Annuler</button>';
    else if (PH.etat === 'erreur') h += '<div class="rp-conf">' + esc(PH.msg) + '</div><button class="s" id="ph-x" style="width:100%">Fermer</button>';
    else {
      var sel = 'width:100%;box-sizing:border-box;min-height:48px;margin:6px 0;padding:0 10px;background:var(--card2);color:var(--txt);border:1px solid var(--line);border-radius:12px;font:600 15px var(--font)';
      h += '<div class="lib" style="margin-bottom:8px">Estimations à vérifier : ajuste les aliments et les quantités avant d’ajouter.</div>';
      h += '<select id="ph-m" style="' + sel + '">' + phSections().map(function (s) { return '<option value="' + s.m + '"' + (s.m === PH.m ? ' selected' : '') + (s.libre < 0 ? ' disabled' : '') + '>' + esc(s.label) + '</option>'; }).join('') + '</select>';
      h += '<div id="ph-pistes" class="rp-conf" hidden></div>';
      h += PH.items.map(function (it, i) {
        return '<div class="card" style="margin:8px 0"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span class="lib">' + (it.suggestion ? 'Suggestion · vérifie le choix et saisis les grammes' : it.manuel ? 'Aliment ajouté à la main' : 'Détecté : ' + esc(it.nom)) + '</span><button class="rp-x" data-px="' + i + '" style="margin:0" aria-label="Retirer">✕</button></div>' +
          '<div class="ph-cb"><input type="text" class="ph-in" data-pr="' + i + '" value="' + esc(it.cands[it.sel] || '') + '" placeholder="Choisis ou tape un aliment" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="ph-fl">⌄</span><div class="ph-ls" data-pl="' + i + '" hidden></div></div>' +
          '<label data-ph-huile="' + i + '"' + (phHuile(it) ? '' : ' hidden') + '><input type="checkbox" data-ph-inclure="' + i + '"' + (it.inclureHuile ? ' checked' : '') + '> Inclure cette huile si tu en as utilisé</label>' +
          '<div style="display:flex;gap:8px;align-items:center"><input type="number" inputmode="decimal" min="1" step="any" data-pq="' + i + '" value="' + esc(String(it.g)) + '" style="margin:6px 0"><span class="lib" style="white-space:nowrap">g (estimé)</span></div></div>';
      }).join('');
      h += '<button type="button" class="s" id="ph-add" style="width:100%;min-height:48px;margin:8px 0">➕ Ajouter un aliment (non détecté)</button>';
      h += '<div class="rp-act"><button class="s" id="ph-x">Annuler</button><button class="p" id="ph-ok"' + (PH.occupe ? ' disabled' : '') + '>Ajouter au repas</button></div>';
    }
    o.innerHTML = h + '</div>';
    phLier(o); phSuggestions(o);
  }
  function optsAl(it, esc) {
    return it.cands.length ? it.cands.map(function (n, k) { return '<option value="' + k + '"' + (k === it.sel ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') : '<option value="-1">Aucun aliment trouvé : cherche ci-dessous</option>';
  }
  function phLier(o) {
    var esc = PH.esc, api = PH.api, x = o.querySelector('#ph-x'); if (x) x.onclick = phFerme;
    var m = o.querySelector('#ph-m'); if (m) m.onchange = function () { PH.m = +m.value; };
    o.querySelectorAll('[data-px]').forEach(function (b) { b.onclick = function () { PH.items.splice(+b.dataset.px, 1); if (!PH.items.length) phFerme(); else phDessine(); }; });
    o.querySelectorAll('[data-ps]').forEach(function (s) {
      s.onchange = function () { phChoix(PH.items[+s.dataset.ps], +s.value, o.querySelector('[data-ph-huile="' + s.dataset.ps + '"]')); };
    });
    o.querySelectorAll('[data-ph-inclure]').forEach(function (c) {
      c.onchange = function () { PH.items[+c.dataset.phInclure].inclureHuile = c.checked; };
    });
    o.querySelectorAll('[data-pq]').forEach(function (q) { q.oninput = function () { var n = num(q.value); PH.items[+q.dataset.pq].g = n == null ? '' : n; }; });
    o.querySelectorAll('[data-pr]').forEach(function (inp) {
      var i = +inp.dataset.pr, it = PH.items[i], ls = o.querySelector('[data-pl="' + i + '"]'), tm = null;
      function montre(arr) {
        ls._arr = arr;
        ls.innerHTML = arr.length ? arr.map(function (n, k) { return '<button type="button" data-k="' + k + '"' + (arr === it.cands && k === it.sel ? ' aria-selected="true"' : '') + '>' + esc(n) + '</button>'; }).join('') : '<div class="notes" style="padding:12px">Aucun résultat. Essaie un autre mot.</div>';
        ls.hidden = false;
      }
      inp.onfocus = function () { try { inp.select(); } catch (er) {} if (it.cands.length) montre(it.cands); };
      inp.oninput = function () {
        clearTimeout(tm); var texte = inp.value;
        if (texte.trim().length < 2) { if (it.cands.length) montre(it.cands); else ls.hidden = true; return; }
        tm = setTimeout(function () {
          api({ a: 'aliments', q: texte }).then(function (j) {
            if (!PH || !inp.isConnected || inp.value !== texte) return;
            montre(((j && j.res) || []).slice(0, 40));
          }).catch(function () {});
        }, 300);
      };
      ls.onclick = function (ev) {
        var bt = ev.target.closest ? ev.target.closest('button[data-k]') : null; if (!bt) return;
        var arr = ls._arr || it.cands, nom = arr[+bt.dataset.k]; if (nom == null) return;
        if (arr !== it.cands) it.cands = arr.slice();
        phChoix(it, it.cands.indexOf(nom), o.querySelector('[data-ph-huile="' + i + '"]'));
        inp.value = nom; ls.hidden = true; inp.blur(); phSuggestions(o);
      };
      inp.onblur = function () { setTimeout(function () { ls.hidden = true; inp.value = it.cands[it.sel] || ''; }, 300); };
    });
    var ad = o.querySelector('#ph-add');
    if (ad) ad.onclick = function () {
      PH.items.push({ nom: '', g: '', cands: [], sel: 0, inclureHuile: false, manuel: true });
      phDessine();
      var l = document.querySelectorAll('#ph-fond [data-pr]');
      if (l.length) { var e = l[l.length - 1]; try { e.scrollIntoView({ block: 'center' }); e.focus(); } catch (er) {} }
    };
    var ok = o.querySelector('#ph-ok'); if (ok) ok.onclick = phAjoute;
  }
  function phAjoute() {
    if(!PH||!contexteActuel(PH)){phFerme();toast('La journée, la semaine ou le compte a changé.');return;}
    if (R.occupe) { toast('Un enregistrement est en cours.'); return; }
    var esc = PH.esc, api = PH.api, j = PH.j, m = PH.m, v = document.querySelector('#vue');
    if(PH.items.some(it=>it.suggestion&&!(it.g>0&&it.g<=5000))){toast('Indique les grammes de chaque suggestion ou retire-la.');return;}
    var liste = PH.items.filter(function (it) { return it.cands.length && it.cands[it.sel] && it.g > 0 && it.g <= 5000 && (!phHuile(it) || it.inclureHuile); });
    if (!liste.length) { toast('Choisis un aliment et une quantité pour au moins une ligne.'); return; }
    var sec = R.data.jours[j].sections[m]; if (!sec || sec.libre < 0) { toast('Plus de place dans ce repas.'); return; }
    var sem=R.data.semaine;
    if(numeroSemaine(sem)!==R.semaine){toast('Attends le chargement de la semaine.');return;}
    var place=Math.max(0,9-sec.items.length),retenus=liste.slice(0,place);
    if(!retenus.length){toast('Plus de place dans ce repas.');return;}
    if(retenus.length<liste.length){toast('Il reste '+place+' places. Retire les aliments en trop avant de valider.');return;}
    const lot=m>=0&&m<=5&&retenus.every(it=>Math.round(it.g*10)>0)&&retenus.length>1&&!sec.items.length&&!sec.recette&&!R.file.length;
    retenus.forEach(function(it){R.file.push({edit:{j:j,m:m,aliment:it.cands[it.sel],q:String(lot?Math.round(it.g*10)/10:it.g),note:'estimé photo',existe:false},sem:sem,etat:'attente',photo:true,lot});});
    if(!garderFile()){R.file.splice(-retenus.length);toast('Mémoire du téléphone pleine : aliments non envoyés.');return;}retenirPhoto(retenus);R.occupe=true;phFerme();toast(retenus.length+' aliment(s) ajouté(s) sur ce téléphone');relire(v,esc,api);viderFile(v,esc,api);
  }

  /* ---------- Fenêtres : croix fixe + glisser vers le bas pour fermer ---------- */
  (function () {
    var FERM = '[data-eq-x],#ph-x,#rp-annuler';
    function derniere() { var l = document.querySelectorAll('.rp-fond'); return l.length ? l[l.length - 1] : null; }
    function fermer(o) { var b = o && o.querySelector(FERM); if (b) b.click(); else if (o && o.parentNode) o.parentNode.removeChild(o); }
    var cr = document.createElement('button');
    cr.id = 'rp-fx'; cr.setAttribute('aria-label', 'Fermer'); cr.textContent = '✕'; cr.hidden = true;
    cr.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top) + 12px);right:12px;z-index:60;width:46px;height:46px;border-radius:50%;border:1px solid var(--line);background:rgba(32,34,37,.96);color:var(--txt);font:700 20px var(--font)';
    cr.onclick = function () { fermer(derniere()); };
    document.body.appendChild(cr);
    function maj() { cr.hidden = !derniere(); }
    if (window.MutationObserver) new MutationObserver(maj).observe(document.body, { childList: true, subtree: true });
    var dep = null;
    document.addEventListener('touchstart', function (e) {
      var f = e.target.closest && e.target.closest('.rp-feuille');
      dep = f ? { y: e.touches[0].clientY, f: f, haut: f.scrollTop <= 0 } : null;
    }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (!dep) return;
      var d = dep, dy = e.changedTouches[0].clientY - d.y; dep = null;
      if (dy > 110 && d.haut && d.f.scrollTop <= 0) fermer(d.f.closest('.rp-fond'));
    }, { passive: true });
  })();

  function initialiser(api, esc, scope, semaine, lireSuivi) {
    if(R.scope!==scope){details.clear();nouveaux.clear();choixPhoto.clear();indexAliments=null;}
    window.__nkApi = api;
    semaine = numeroSemaine(semaine);
    R.api = api; R.esc = esc; R.lireSuivi = lireSuivi; R.conf = null;
    if (R.scope !== scope || R.semaine !== semaine) {
      fermerOutils(null,false);if(PH)phFerme(false);
      if (R.scope !== scope) {
        R.edit=null;R.recettes=[];try{R.recettes=JSON.parse(localStorage.getItem('nk_recettes:'+scope)||'[]');}catch(_){}
        try { R.data = JSON.parse(localStorage.getItem(CLE + ':' + scope) || 'null'); } catch (e) { R.data = null; }
      }
      const repriseRecettes=R.scope===scope&&R.stockageRecettes
        ?(R.mutation?.job?[R.mutation.job]:[]).concat(R.attente)
        :lireFileRecettes(scope);
      R.stockageRecettes=R.scope===scope&&R.stockageRecettes;R.copieFin=null;R.copieAnnulee=false;R.jour=null;R.edit=null;R.reprise=null;R.mutation=null;R.echecs={};R.attente=repriseRecettes.map(function(x){x.repris=true;return x;}); R.reperes=null; R.version++; R.direct=false; R.scope = scope; R.semaine = semaine;
      if (R.data && numeroSemaine(R.data.semaine) !== semaine) R.data = null;
      var cle = cleFile();
      try { R.file = cle ? JSON.parse(localStorage.getItem(cle) || '[]') : []; } catch (e) { R.file = []; }
      if (!Array.isArray(R.file)) R.file = [];
      R.file.forEach(function (p) {
        if (p.etat === 'envoi') { p.etat = 'attente'; p.verifier = true; }
      });
      try{R.undo=JSON.parse(localStorage.getItem(cleUndo())||'null');}catch(_){R.undo=null;}
      if(R.undo&&(!R.undo.before||!R.undo.checkpoint||numeroSemaine(R.undo.sem)!==R.semaine||!Number.isInteger(R.undo.j)||!Number.isInteger(R.undo.m)||R.undo.m<0||R.undo.m>5||(!R.undo.started&&R.undo.until<=Date.now()))){R.undo=null;garderUndo(null);}
      R.undoBusy=false;R.occupe = !!R.file.length||!!R.undo?.started;
    }
  }
  if(window.MutationObserver){var vueRepas=document.querySelector('#vue');if(vueRepas)new MutationObserver(function(){if(vueRepas.dataset.tab!=='repas'){fermerOutils(null,false);if(PH)phFerme(false);}}).observe(vueRepas,{attributes:true,attributeFilter:['data-tab']});}
  window.NK_REPAS_PENDING=function(){return R.file.length+R.attente.length+Number(!!R.mutation)+Number(!!R.stockageRecettes);};
  window.NK_REPAS_REPRENDRE=function(api,esc,scope,semaine){
    var cle=CLE+':envois:'+scope+':'+numeroSemaine(semaine);
    try{if(!localStorage.getItem(cle)&&!localStorage.getItem(CLE_FILE_RCP+':'+scope)&&!(R.scope===scope&&window.NK_REPAS_PENDING()))return;}catch(_){return;}
    if(R.scope!==scope||R.semaine!==numeroSemaine(semaine))initialiser(api,esc,scope,semaine);
    if(R.stockageRecettes&&!garderFileRecettes())return;
    if(!trierSemainesRecettes())return;
    if(R.data){reprendreFile(esc,api);suivante(null,esc,api);}
    else if(R.attente.length&&navigator.onLine!==false)charger(esc,api,true);
  };
  window.rendreRepas = function(v,api,esc,entree,scope,semaine,lireSuivi){
    initialiser(api,esc,scope,semaine,lireSuivi);
    if (entree) {
      R.reprise=entree.reprise?.kind==='repas'?entree.reprise:null;R.repriseRecette=entree.reprise?.kind==='recette';
      R.moyenne = false;
      if (entree.donnees && !R.mutation && numeroSemaine(entree.donnees.semaine)===R.semaine && (!R.file.length || numeroSemaine(R.data?.semaine) !== semaine)) R.data = entree.donnees;
      if (Number.isInteger(entree.j)) R.jour = entree.j;
    }
    reprendreFile(esc, api);
    charger(esc, api, false, lireSuivi);
    dessiner(v, esc, api);
    if(R.reprise&&R.data)reprendreBrouillonRepas(v,esc,api);else if(entree?.y)requestAnimationFrame(function(){if(actif())scrollTo(0,entree.y);});
    const planPret=window.NK_PLAN_CACHE?.lire(scope,45000);
    if(Array.isArray(planPret?.micro))R.reperes=planPret.micro;
    if (!planPret && !R.chargeReperes && !R.occupe) {
      R.chargeReperes = true;
      var scopeReperes=R.scope;
      // Les repères ne bloquent pas le chargement des repas et de leur formulaire.
      setTimeout(function () {
        if (R.occupe || scopeReperes!==R.scope || !actif()) { R.chargeReperes=false; return; }
        (lireSuivi ? lireSuivi('plan') : api({a:'plan'},18000)).then(function (rep) {
          if(scopeReperes!==R.scope)return;
          if(rep?.jours)window.NK_PLAN_CACHE?.sauver(scopeReperes,rep);
          R.reperes = Array.isArray(rep.micro) ? rep.micro : [];
          if (!R.edit && !R.occupe) relire(v,esc,api);
        }).catch(function () {}).finally(function () { R.chargeReperes = false; });
      }, 8000);
    }
    if(R.recettes.length&&window.NK_PLATS)R.recettes=window.NK_PLATS.noms(R.recettes);
    if (!R.recettes.length) chargerRecettes(api, esc, lireSuivi);
  };
})();


