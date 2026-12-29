/* Capacité 50 clients : lectures regroupées, attente quand le serveur est occupé.
   Aucune écriture n'est regroupée ni renvoyée ici : les files locales des onglets s'en chargent. */
(function(root){
'use strict';
const ACTIONS={repas:1,tracking:1,plan:1,media_liste:1,maladie_etat:1,bilan:1,photo_liste:1,soutien_etat:1,kn_public:1,mesures_s0_lire:1,physio:1,protocole:1,sante:1,roadmap:1,historique:1,succes:1,supplementation:1,photo_mesures:1,aliments_perso:{operation:'lire'},guide_etat:{op:'lire'},kn_etat:{op:'lire'}};
// Ce que l'accueil affiche d'abord part dans le premier lot.
const PRIORITE=['succes','repas','tracking','plan','bilan','aliments_perso'];
const MAX=8,PARALLELES=2,ATTENTE=30,RELANCES=6;
let file=[],timer=0,enVol=0,lotAccepte=true;
function groupable(b){
 const r=Object.prototype.hasOwnProperty.call(ACTIONS,b?.a)?ACTIONS[b.a]:null;
 return r===1||!!r&&Object.keys(r).every(k=>b[k]===r[k]);
}
// « serie » vérifie avant d'écrire : la renvoyer ne crée jamais de doublon.
const relisible=b=>b?.a==='tout'||b?.a==='serie'||groupable(b);
const pause=n=>new Promise(r=>setTimeout(r,Math.min(12000,900*2**n)*(.6+Math.random()*.8)));
function occupe(){const e=new Error('Serveur occupé');e.occupe=true;return e;}
function estOccupe(e){return e?.occupe===true||e?.err==='OCCUPE';}
// Ancien serveur, vue du coach en lecture seule ou bac à sable : l'action groupée n'existe pas.
function inconnue(e){return ['ACTION','LECTURE_SEULE','SANDBOX_NON_SIMULE'].includes(e?.err);}
function avorte(){try{return new DOMException('Délai dépassé','AbortError');}catch(_){const e=new Error('Délai dépassé');e.name='AbortError';return e;}}
async function brut(corps,o){
 const r=await fetch(root.NEKRA_API,{signal:o?.signal,method:'POST',body:JSON.stringify(corps),cache:o?.cache||'default',headers:{'Content-Type':'text/plain;charset=utf-8'},redirect:'follow'});
 // Google saturé répond par une page HTML, pas par du JSON.
 const texte=await r.text();
 try{return JSON.parse(texte);}catch(_){throw occupe();}
}
async function seul(corps,o){
 for(let n=0;;n++){
  let j,e;
  try{j=await brut(corps,o);}catch(x){e=x;}
  if(!(e?estOccupe(e):estOccupe(j)))
   if(e)throw e;else return j;
  if(!relisible(corps)||n>=RELANCES||o?.signal?.aborted){if(e)throw e;return j;}
  await pause(n);
  if(o?.signal?.aborted)throw avorte();
 }
}
function planifier(){if(!timer)timer=setTimeout(()=>{timer=0;vider();},ATTENTE);}
function rang(x){const i=PRIORITE.indexOf(x.corps.a);return i<0?PRIORITE.length:i;}
function vider(){
 file=file.filter(x=>!x.fini);
 while(file.length&&enVol<PARALLELES){
  file.sort((a,b)=>rang(a)-rang(b)||a.n-b.n);
  const k=file[0].corps.k,lot=file.filter(x=>x.corps.k===k).slice(0,MAX);
  file=file.filter(x=>!lot.includes(x));enVol++;
  envoyerLot(k,lot).finally(()=>{enVol--;vider();});
 }
}
async function isoler(lot){await Promise.all(lot.map(x=>x.fini?null:seul(x.corps,x.o).then(x.ok,x.ko)));}
async function envoyerLot(k,lot){
 if(!lotAccepte||lot.length===1)return isoler(lot);
 let essai=0;
 while(lot.length){
  let j;
  try{j=await brut({a:'lot',k,p:1,l:lot.map(x=>{const c=Object.assign({},x.corps);delete c.k;return c;})});}
  catch(e){if(!estOccupe(e)){lot.forEach(x=>x.ko(e));return;}j={ok:false,err:'OCCUPE'};}
  if(inconnue(j)){lotAccepte=false;return isoler(lot);} // fonctionnement d'avant
  if(j.ok&&Array.isArray(j.r)&&j.r.length&&j.r.length<lot.length){ // le serveur a rendu ce qui était prêt : demander la suite tout de suite
   const fait=j.r;lot=lot.filter((x,i)=>{if(i>=fait.length||estOccupe(fait[i]))return !x.fini;x.ok(fait[i]);return false;});
   if(fait.every(estOccupe)&&++essai>RELANCES){lot.forEach(x=>x.ok({ok:false,err:'OCCUPE'}));return;}
   if(fait.some(estOccupe))await pause(essai);
   continue;
  }
  if(j.ok&&Array.isArray(j.r)&&j.r.length===lot.length){
   lot=lot.filter((x,i)=>{if(estOccupe(j.r[i])&&essai<RELANCES)return !x.fini;x.ok(j.r[i]);return false;});
  }else if(!estOccupe(j)){
   if(j.err==='REQUETE')return isoler(lot);
   lot.forEach(x=>x.ok(j));return;
  }else if(essai>=RELANCES){lot.forEach(x=>x.ok(j));return;}
  if(!lot.length)return;
  await pause(essai++);
  lot=lot.filter(x=>!x.fini);
 }
}
let numero=0;
function envoyer(corps,o){
 if(!lotAccepte||!groupable(corps))return seul(corps,o);
 return new Promise((resolve,reject)=>{
  const x={corps:Object.assign({},corps),o,n:numero++,fini:false,ok:v=>{x.fini=true;resolve(v);},ko:e=>{x.fini=true;reject(e);}};
  const s=o?.signal;
  if(s){if(s.aborted){x.ko(avorte());return;}s.addEventListener('abort',()=>{if(!x.fini)x.ko(avorte());},{once:true});}
  file.push(x);planifier();
 });
}
const api={envoyer,estOccupe,inconnue,groupable};
root.NK_CAPACITE=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
