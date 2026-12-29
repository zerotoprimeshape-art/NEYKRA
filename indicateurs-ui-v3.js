/* NEYKRA Premium V3 — Accueil, lecture seule. Pas de cache ni de données personnelles persistées. */
(function(){
  'use strict';
  const definitions=[
    ['sommeil','Sommeil','🌙','#a9bfff','Indice de durée déclarée : 10 points par heure, affichage plafonné à 100. Ce n’est ni un objectif de sommeil ni une mesure de sa qualité.'],
    ['recuperation','Récupération','⭐','#c9a7f7','Indice de ressenti : 45 % énergie, 35 % sommeil perçu, 20 % stress inversé. Ce n’est pas un diagnostic.'],
    ['depense','Dépense','🔥','#a8dcd4','Base estimée sur 24 h, plus les pas et activités saisis et la digestion des repas validés. Les activités prévues sont exclues.'],
    ['activite','Activité','🏃','#f4bd86','Calories estimées à partir des pas et des activités saisis aujourd’hui, sans double comptage.']
  ];
  const reasons={
    jour_non_valide:'Jour non validé',contrat_ou_semaine_invalide:'Données de la semaine incomplètes',
    donnee_absente_ou_invalide:'Donnée manquante ou incohérente',pas_absents_ou_invalides:'Pas non renseignés',
    kcal_pas_non_confirmes:'Estimation des pas non disponible',champs_activite_absents:'Détail activité non disponible',
    activite_incoherente:'Total activité incohérent',activite_incomplete:'Activité incomplète',kcal_activite_non_confirmes:'Estimation activité non disponible',
    chevauchement_non_resolu:'Pas à confirmer dans Tracking',base_programme_semaine_absente:'Base de la semaine à venir',
    nutrition_non_validee:'Nutrition non validée',nutrition_incomplete:'Nutrition incomplète',thermogenese_incoherente:'Dépense à recalculer'
  };
  const nfmt=new Intl.NumberFormat('fr-FR');
  /* Couleur de l'anneau : 5 niveaux d'affichage, pas un diagnostic. Seuils = valeur minimale des niveaux 2 à 5. */
  const teintes=['#ef5f62','#f59a45','#f3d34a','#a6d96a','#3fc77a'];
  const seuils={sommeil:[60,65,70,80],recuperation:[40,55,70,85],activite:[40,60,75,95]};
  const legendes={sommeil:'Couleur selon la durée : rouge sous 6 h, orange 6 h, jaune 6 h 30, vert clair 7 h, vert 8 h et plus.',
    recuperation:'Couleur selon la note : rouge sous 40, orange dès 40, jaune dès 55, vert clair dès 70, vert dès 85.',
    activite:'Couleur selon ton objectif du jour : rouge sous 40 %, orange dès 40 %, jaune dès 60 %, vert clair dès 75 %, vert dès 95 %.'};
  const niveau=(cle,n)=>teintes[seuils[cle].filter(x=>n>=x).length];
  let active=null;
  function style(){
    if(document.getElementById('nk-v3-indicators-css'))return;
    const s=document.createElement('style');s.id='nk-v3-indicators-css';
    s.textContent=`
    .nk-v3i{container-type:inline-size;margin:4px 0 9px;padding:2px 0 4px;}
    .nk-v3i-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;align-items:start}
    .nk-v3i button.nk-v3i-item{box-sizing:border-box;min-width:0;width:100%;margin:0;padding:4px 1px 5px;display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent;color:inherit;border:1px solid transparent;border-radius:14px;min-height:44px;font:inherit;white-space:normal;overflow-wrap:anywhere;box-shadow:none}
    .nk-v3i button.nk-v3i-item[aria-expanded=true]{border-color:var(--tone);background:rgba(127,140,171,.12)}
    .nk-v3i button:focus-visible{outline:2px solid var(--tone,#a9bfff);outline-offset:2px}
    .nk-v3i-circle{box-sizing:border-box;width:min(100%,5.1rem);aspect-ratio:1;display:grid;place-items:center;position:relative;isolation:isolate;border-radius:50%;background:conic-gradient(var(--tone) calc(var(--score,0)*1%),rgba(140,151,179,.23) 0);color:var(--tone);padding:3px}
    .nk-v3i-circle[data-score=false]{background:rgba(140,151,179,.23)}
    .nk-v3i-circle{padding:4px}
    html[data-nk-wallpaper=aurore-stars] .nk-v3i-circle[data-score=true]{background:conic-gradient(#e59ac8 0,#7fa6ee calc(var(--score,0)*1%),rgba(196,142,174,.3) 0)}
    html[data-nk-wallpaper=aurore-stars] .nk-v3i-circle[data-score=false]{background:rgba(196,142,174,.3)}
    html .nk-v3i button .nk-v3i-circle[data-niveau][data-score=true]{background:conic-gradient(var(--niveau) calc(var(--score,0)*1%),rgba(140,151,179,.23) 0)}
    .nk-v3i-face{width:100%;height:100%;min-width:0;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:linear-gradient(155deg,#303641,#1c212a);color:#f5f7fb;padding:1px}
    .nk-v3i-symbol{color:var(--tone);font-size:clamp(18px,5.6vw,25px);line-height:1}
    .nk-v3i-value{font-size:clamp(12px,3.8vw,19px);font-weight:750;line-height:1.15;font-variant-numeric:tabular-nums;white-space:nowrap;letter-spacing:-.03em}
    .nk-v3i-unit{font-size:clamp(9px,2.6vw,11px);line-height:1.15;color:#d4d9e3}
    .nk-v3i-label{font-size:clamp(9px,2.85vw,12px);font-weight:650;line-height:1.15;text-align:center;color:inherit;overflow-wrap:anywhere}
    .nk-v3i-days{font-size:clamp(9px,2.6vw,11px);line-height:1.15;color:var(--mut,#b8bec9)}
    .nk-v3i-detail{margin:8px 3px 0;border-top:1px solid var(--line,#444);padding:10px 6px 2px;font-size:.86rem;line-height:1.4;overflow-wrap:anywhere}
    .nk-v3i-detail[hidden]{display:none}
    .nk-v3i-detail p{margin:5px 0}
    .nk-v3i-status{font-size:.75rem;color:var(--mut,#b8bec9);margin:7px 4px 0;text-align:center}
    .nk-v3i-retry{display:block;width:fit-content;max-width:100%;margin:5px auto 0;min-height:44px;font-size:.8rem;padding:5px 12px}
    .nk-v3i-retry[hidden]{display:none}

    `;
    document.head.append(s);
  }
  function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}
  function mount(holder,{semaine,read,isCurrent,trend,blocked=()=>false,onState=()=>{},cle=''}){
    if(!holder)return;
    style();
    if(active)active.cancel();
    const grid=el('div','nk-v3i-grid'), detail=el('div','nk-v3i-detail'), status=el('p','nk-v3i-status','');
    holder.className='nk-v3i';holder.setAttribute('aria-label','Indicateurs de suivi et dépense estimée');
    detail.id='nk-v3i-detail';detail.hidden=true;status.setAttribute('role','status');status.hidden=true;
    const retry=el('button','nk-v3i-retry s','Actualiser les indicateurs');retry.type='button';retry.hidden=true;
    holder.replaceChildren(grid,detail,status,retry);
    let cible=null,data=null,selected=null,trendData=null,cancelled=false,revision=0,timer=0,state='initial';
    const buttons=new Map();
    /* Derniers indicateurs gardés sur le téléphone : affichés tout de suite, puis actualisés. */
    let memoire=null;
    try{const m=cle?JSON.parse(localStorage.getItem(cle)||'null'):null;if(m?.semaine===semaine&&m.data?.indicateurs){const old=m.data.indicateurs.depense;
      if(old?.source!=='journal_v1'||old.date!==window.NK_INDICATEURS_V3.dateParis())delete m.data.indicateurs.depense;
      const a=m.data.indicateurs.activite;
      if(a?.source!=='activite_jour_v1'||a.date!==window.NK_INDICATEURS_V3.dateParis()){delete m.data.indicateurs.activite;m.cible=null;}
      memoire=m;data=m.data;trendData=m.trendData||null;cible=m.cible||null;}}catch(_){}
    function garder(){
      if(!cle||!data)return;
      memoire={semaine,data,trendData,cible};
      try{localStorage.setItem(cle,JSON.stringify(memoire));}catch(_){}
    }
    function current(){return !cancelled&&holder.isConnected&&isCurrent();}
    function drawDetail(){
      for(const [key,b] of buttons)b.setAttribute('aria-expanded',String(key===selected));
      detail.hidden=!selected;detail.replaceChildren();if(!selected)return;
      const d=definitions.find(x=>x[0]===selected),item=data?.indicateurs?.[selected];
      detail.append(el('strong','',d[1]+' · '+(item?.valeur!=null?nfmt.format(item.valeur)+' '+item.unite:'Indisponible')));
      detail.append(el('p','',d[4]));
      if(selected==='depense'){
        const x=item?.detail;
        if(!x){detail.append(el('p','','Métabolisme de base indisponible pour le moment.'));return;}
        const fmt=v=>v==null?'à renseigner':nfmt.format(Math.round(v))+' kcal';
        detail.append(el('p','','Métabolisme de base · '+fmt(x.base)));
        if(x.horsDate){detail.append(el('p','','Aucune date de cette semaine ne correspond à aujourd’hui. Seule la base est affichée.'));return;}
        detail.append(el('p','','Pas · '+(x.conflit?'à confirmer dans Tracking':fmt(x.pas))+' • Activités · '+fmt(x.sport)));
        detail.append(el('p','','Thermogenèse · '+(x.valide?fmt(x.tef):'en attente de la validation des repas')));
        if(state!=='ready')detail.append(el('p','','Dernière estimation enregistrée sur cet appareil.'));
        return;
      }
      if(selected==='activite'){
        const x=item?.detail,fmt=v=>v==null?'à renseigner':nfmt.format(Math.round(v))+' kcal';
        if(x)detail.append(el('p','','Pas · '+(x.conflit?'à confirmer dans Tracking':fmt(x.pas))+' • Activités · '+fmt(x.sport)));
        if(state!=='ready'&&item?.valeur!=null)detail.append(el('p','','Dernière estimation enregistrée sur cet appareil.'));
      }else detail.append(el('p','',item?item.jours+'/7 jours retenus · semaine '+semaine:'Pas encore de donnée.'));
      if(selected==='activite'&&cible)detail.append(el('p','','Objectif du jour : '+nfmt.format(Math.round(cible))+' kcal.'));
      if(legendes[selected]&&(selected!=='activite'||cible))detail.append(el('p','',legendes[selected]));
      if(item)for(const [reason,count] of Object.entries(item.exclusions||{}))detail.append(el('p','',count+' j · '+(reasons[reason]||'Donnée à compléter')));
      if(selected==='sommeil'){
        if(item?.brut>100)detail.append(el('p','','Indice brut : '+nfmt.format(Math.round(item.brut))+' points (affichage plafonné).'));
        const fmt=n=>Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
        detail.append(el('p','',trendData?'Horaires déclarés : '+fmt(trendData.debut)+' → '+fmt(trendData.fin)+' ('+trendData.n+' jours).':'Tendance des horaires : données insuffisantes.'));
      }
    }
    function render(message){
      for(const [key,b] of buttons){
        const d=data?.indicateurs?.[key], score=key==='sommeil'||key==='recuperation';
        b.querySelector('.nk-v3i-value').textContent=d?.valeur!=null?nfmt.format(d.valeur):'—';
        b.querySelector('.nk-v3i-days').textContent=!score?"Aujourd’hui" :d?d.jours+'/7 j':'— / 7 j';
        /* Anneau : la note sur 100 pour le sommeil et la récupération ; la part de l’objectif du jour pour l’activité. */
        const pct=key==='activite'&&cible&&d?.valeur!=null?d.valeur*100/cible:null;
        const avance=pct!==null?Math.max(pct,3):score?(d?.valeur??0):key==='depense'&&d?.valeur!=null?100:0;
        const circle=b.querySelector('.nk-v3i-circle');circle.dataset.score=String(avance>0);circle.style.setProperty('--score',String(Math.min(100,avance)));
        const note=score?d?.valeur:pct, couleur=key==='depense'&&d?.valeur!=null?'#ffaa22':note==null?null:niveau(key,note);
        if(couleur){circle.dataset.niveau='1';circle.dataset.score='true';circle.style.setProperty('--niveau',couleur);if(note===0)circle.style.setProperty('--score','3');}else delete circle.dataset.niveau;
        b.setAttribute('aria-label',definitions.find(x=>x[0]===key)[1]+', '+(d?.valeur!=null?nfmt.format(d.valeur)+' '+d.unite+', '+(!score?'estimation du jour':d.jours+' jours sur 7'):'indisponible'));
      }
      status.textContent=message;status.hidden=!message;drawDetail();
    }
    for(const [key,label,symbol,tone] of definitions){
      const b=el('button','nk-v3i-item');b.type='button';b.style.setProperty('--tone',tone);b.setAttribute('aria-controls',detail.id);b.setAttribute('aria-expanded','false');
      const circle=el('span','nk-v3i-circle'),face=el('span','nk-v3i-face'),ico=el('span','nk-v3i-symbol',symbol);ico.setAttribute('aria-hidden','true');
      face.append(ico,el('span','nk-v3i-value','—'),el('span','nk-v3i-unit',key==='sommeil'||key==='recuperation'?'/100':key==='activite'?'kcal':'kcal/j'));
      circle.append(face);b.append(circle,el('span','nk-v3i-label',label),el('span','nk-v3i-days','— / 7 j'));grid.append(b);buttons.set(key,b);
      b.addEventListener('click',()=>{selected=selected===key?null:key;drawDetail();});
    }
    function signal(next,message,canRetry=false){
      if((next==='loading'||next==='waiting')&&current()){
        try{
          const locaux=window.NK_APERCU_ACCUEIL?.(semaine);
          if(locaux&&Object.keys(locaux).length){
            data={...data,indicateurs:{...data?.indicateurs,...locaux}};
            message='Aperçu local · synchronisation en cours';
          }
        }catch(_){}
      }
      state=next;holder.dataset.nkIndicateursState=next;retry.hidden=!canRetry;
      render(message);onState(next);
    }
    function clear(){revision++;clearTimeout(timer);timer=0;data=memoire?.data||null;trendData=memoire?.trendData||null;}
    function suspend(){
      if(cancelled||!holder.isConnected)return;
      if(state==='waiting'){clearTimeout(timer);timer=0;return;}
      clear();signal('waiting','');
    }
    function refresh(){
      if(cancelled||!holder.isConnected)return;
      if(blocked()){suspend();return;}
      if(!current()){
        clear();signal('unavailable',navigator.onLine===false?'Hors ligne':'');
        return;
      }
      if(typeof read!=='function'||!Number.isInteger(semaine)){clear();signal('error','Indicateurs non disponibles.',false);return;}
      clearTimeout(relance);
      clear();const rev=revision;signal('loading','');
      /* Lecture ratée : on réessaie tout seul, de moins en moins souvent. */
      const relancer=()=>{relance=setTimeout(()=>{if(current()&&!blocked())refresh();},[4000,12000,30000,60000][Math.min(essais++,3)]);};
      const valid=()=>current()&&revision===rev&&!blocked();
      Promise.resolve().then(()=>valid()?read():null).then(raw=>{
        if(!valid())return;
        data=window.NK_INDICATEURS_V3.calculer(raw,semaine);
        trendData=data.contratValide&&typeof trend==='function'?trend(raw):null;
        if(!data.contratValide){signal('error','',true);relancer();return;}
        essais=0;garder();
        const ext=raw?.indicateursV3;
        const projection=ext?.version===1&&Number(String(ext.semaine).replace(/^S/i,''))===semaine&&ext.projection==='MESURES_JOUR_V1'&&Array.isArray(ext.jours)&&ext.jours.length===7&&ext.jours.every((j,i)=>j?.index===i);
        const items=Object.values(data.indicateurs);
        // Legacy readings may attest native indicators only. Missing projection
        // is not the same as a successful confirmed empty week.
        if(!projection&&items.some(x=>x.valeur==null)){signal('ready','');return;}
        const aucunJour=Array.isArray(raw.validations)&&!raw.validations.some(x=>x===true);
        signal('ready',aucunJour?'Aucun jour de suivi validé.':items.every(x=>x.valeur==null)?'Aucune mesure cette semaine pour l’instant.':'');
      }).catch(()=>{if(valid()){clear();signal('error',data?'':'Indicateurs momentanément indisponibles.',!data);relancer();}});
    }
    function reevaluate(){
      if(cancelled||!holder.isConnected)return;
      if(blocked()){suspend();return;}
      if(state==='waiting'&&current()&&!timer){
        // Wait until the burst of writes and their durable queue are settled.
        timer=setTimeout(()=>{timer=0;refresh();},350);
      }
    }
    let relance=0,essais=0;
    retry.addEventListener('click',refresh);
    /* Objectif d'activité : lu sur le serveur avec la Roadmap, sans rien garder sur le téléphone. */
    if(window.nkApi&&window.NK_ROADMAP_SUIVI?.cibleActiviteJour&&isCurrent())Promise.resolve().then(()=>window.NK_OBJECTIFS_ACTIVITE?window.NK_OBJECTIFS_ACTIVITE(semaine):window.nkApi({a:'roadmap'},45000).then(j=>({cible:window.NK_ROADMAP_SUIVI.cibleActiviteJour(j,semaine)}))).then(j=>{
      if(!current())return;cible=j.cible;if(state==='ready')garder();render(status.textContent);
    }).catch(()=>{});
    let dateVue=window.NK_INDICATEURS_V3.dateParis();
    function changementJour(){
      if(cancelled||!holder.isConnected||document.hidden)return;
      const date=window.NK_INDICATEURS_V3.dateParis();
      if(date===dateVue)return;
      dateVue=date;
      for(const items of [memoire?.data?.indicateurs,data?.indicateurs])if(items){delete items.depense;delete items.activite;}
      render('');refresh();
    }
    const horloge=setInterval(changementJour,30000);
    document.addEventListener('visibilitychange',changementJour);
    const session={suspend,reevaluate,accessError(){if(current()){memoire=null;clear();signal('error','Indicateurs momentanément indisponibles.',true);}},cancel(){
      cancelled=true;clearInterval(horloge);document.removeEventListener('visibilitychange',changementJour);clearTimeout(relance);memoire=null;clear();
      if(holder.isConnected){retry.hidden=true;holder.dataset.nkIndicateursState='unavailable';render(navigator.onLine===false?'Hors ligne':'');}
    }};
    active=session;
    refresh();
  }
  window.NK_INDICATEURS_UI=Object.freeze({
    mount,suspendre(){active?.suspend();},reevaluer(){active?.reevaluate();},echecAcces(){active?.accessError();},
    invalider(){if(active){active.cancel();active=null;}}
  });
})();
