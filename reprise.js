/* Lot 21 — reprise locale, privée, sans écriture dans les journées précédentes. */
(function(root){
  'use strict';
  const DELAI=72*3600000, TACHES=['logbook','repas','tracking','bilan','photos'];
  const stockage=()=>{try{return root.localStorage;}catch(_){return null;}};
  function normaliser(t){return t==='seance'?'logbook':TACHES.includes(t)?t:null;}
  function semaine(w){const n=+(String(w??'').match(/\d+/)||[])[0];return Number.isInteger(n)&&n>0&&n<=100?n:null;}
  function valideDate(x,now){return typeof x==='number'&&Number.isFinite(x)&&x>0&&x<=now;}
  function cle(scope){return typeof scope==='string'&&/^nk_bilan18:[a-f0-9]{64}$/.test(scope)?scope+':reprise21':null;}
  function etat(scope,now=Date.now(),s=stockage()){
    const k=cle(scope);if(!k||!s)return null;
    try{
      const data=JSON.parse(s.getItem(k)||'null');
      if(!data||!valideDate(data.last,now))return null;
      const task=normaliser(data.task),week=semaine(data.week);
      let pending=null;
      if(data.pending&&valideDate(data.pending.at,now))pending={at:data.pending.at,task:normaliser(data.pending.task),week:semaine(data.pending.week)};
      return {last:data.last,task,week,pending};
    }catch(_){return null;}
  }
  function observer(scope,verifie,route,w,now=Date.now(),s=stockage()){
    const k=cle(scope);if(!verifie||!k||!s||!Number.isFinite(now)||now<=0)return null;
    const ancien=etat(scope,now,s),routeValide=normaliser(route),week=semaine(w);
    let next=ancien?{...ancien}:{last:now,task:null,week:null,pending:null};
    if(!ancien){
      // Migration : seule la date de dernière visite est reprise de l'ancien système.
      try{const legacy=Number(s.getItem(scope+':visite'));if(valideDate(legacy,now))next.last=legacy;}catch(_){}
    }
    if(now-next.last>=DELAI)next.pending={at:now,task:next.task,week:next.week};
    next.last=now;
    if(routeValide&&week){next.task=routeValide;next.week=week;}
    try{s.setItem(k,JSON.stringify(next));return next.pending;}catch(_){return null;}
  }
  function enAttente(scope,verifie,now=Date.now(),s=stockage()){return verifie?etat(scope,now,s)?.pending||null:null;}
  function fermer(scope,verifie,now=Date.now(),s=stockage()){
    const k=cle(scope),old=etat(scope,now,s);if(!verifie||!k||!old||!s)return false;
    try{s.setItem(k,JSON.stringify({...old,pending:null}));return true;}catch(_){return false;}
  }
  function cible(pending,w,actions){
    if(!pending||semaine(w)!==pending.week)return null;
    const a=actions.find(x=>x.id===pending.task&&['afaire','encours'].includes(x.statut));
    return a?.id||null;
  }
  function prioriser(actions,pending,w){
    const t=cible(pending,w,actions);
    const rang=x=>x.id===t?-3:x.id==='logbook'&&x.statut==='encours'?-2:x.id==='bilan'?-1:0;
    return actions.filter(x=>['afaire','encours'].includes(x.statut)).slice().sort((a,b)=>rang(a)-rang(b));
  }
  root.NK_REPRISE=Object.freeze({DELAI,observer,enAttente,fermer,cible,prioriser});
})(typeof window==='undefined'?globalThis:window);
