/* Lot 22 — préférences d'accueil et retours factuels. Aucune donnée métier conservée. */
(function(root){
  'use strict';
  const FOCUS=['logbook','repas','tracking','bilan'];
  const def=()=>({ton:'guide',score:true,focus:''});
  function cle(scope,verified){return verified&&typeof scope==='string'&&/^nk_bilan18:[a-f0-9]{64}$/.test(scope)?scope+':autonomie22':null;}
  function storage(){try{return root.localStorage;}catch(_){return null;}}
  function propre(v){return {ton:v?.ton==='factuel'?'factuel':'guide',score:v?.score!==false,focus:FOCUS.includes(v?.focus)?v.focus:''};}
  function lire(scope,verified,s=storage()){const k=cle(scope,verified);try{return k&&s?propre(JSON.parse(s.getItem(k)||'null')):def();}catch(_){return def();}}
  function sauver(scope,verified,v,s=storage()){const k=cle(scope,verified);if(!k||!s)return false;try{s.setItem(k,JSON.stringify(propre(v)));return true;}catch(_){return false;}}
  function prioriser(actions,pref,retour){
    if(retour||!FOCUS.includes(pref?.focus))return actions.slice();
    const i=actions.findIndex(a=>a.id===pref.focus&&['afaire','encours'].includes(a.statut));
    if(i<0)return actions.slice();
    // Une séance déjà en cours reste accessible en premier.
    const dest=actions[0]?.id==='logbook'&&actions[0].statut==='encours'?1:0;
    if(i<=dest)return actions.slice();
    const res=actions.slice();res.splice(dest,0,res.splice(i,1)[0]);return res;
  }
  function message(c,pref){
    if(!c?.verifie||c.retour||c.maladie||pref?.ton==='factuel')return '';
    if(c.bilan===true)return 'Ton bilan est transmis : ton coach dispose de tes retours pour ajuster la suite.';
    if(c.tracking===true&&c.repas===true)return 'Tes repas et ton tracking sont renseignés aujourd’hui. Tu as créé des repères utiles pour ton suivi.';
    if(c.tracking===true)return 'Ton tracking du jour est validé. Tu as pris le temps d’observer tes habitudes.';
    if(c.repas===true)return 'Tes repas du jour sont renseignés. Tu as pris le temps de noter tes habitudes.';
    if(c.training===true)return 'Tes séances prévues cette semaine sont clôturées. Tes données de séance restent disponibles pour suivre tes progrès.';
    if(c.repriseSeance===true)return 'Ta séance est en cours. Tu peux reprendre là où tu en étais, ou organiser la suite à ton rythme.';
    if(c.action===true)return 'Choisis une action qui te convient aujourd’hui. Tu peux avancer une étape à la fois.';
    return '';
  }
  root.NK_AUTONOMIE=Object.freeze({cle,lire,sauver,prioriser,message});
})(typeof window==='undefined'?globalThis:window);
