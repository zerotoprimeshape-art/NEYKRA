/* Lot 3 : mémoire personnelle indépendante du planning et des consignes du coach. */
function rg3Nom_(n){return String(n==null?'':n).trim().toLowerCase().replace(/\s+/g,' ');}
function rg3Cle_(id,nom){return 'RG3_'+hash_(id)+'_'+hash_(rg3Nom_(nom));}
function rg3Lire_(id,nom){
  try{return JSON.parse(PropertiesService.getScriptProperties().getProperty(rg3Cle_(id,nom))||'null');}catch(e){return null;}
}
function rg3Valider_(r){
  if(!r||!r.champs||typeof r.champs!=='object'||Array.isArray(r.champs)||typeof r.note!=='string'||r.note.length>350)return null;
  var ks=Object.keys(r.champs),champs={};
  if(ks.length>16)return null;
  for(var i=0;i<ks.length;i++){
    var k=ks[i],v=r.champs[k];
    if(!k||k.length>80||['__proto__','constructor','prototype'].indexOf(k)>=0||typeof v!=='string'||v.length>60||/[\x00-\x1f\x7f]/.test(k+v))return null;
    champs[k]=v;
  }
  if(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(r.note))return null;
  return {champs:champs,note:r.note};
}
function rg3Modifier_(client,req){
  if(!client||client.coach||!client.id||req.id||req.ref)return {ok:false,err:'ACCES'};
  if(!Number.isInteger(req.s)||req.s<0||req.s>=COACH_DEBUTS.length||!Number.isInteger(req.e)||req.e<0||typeof req.nom!=='string')return {ok:false,err:'REQUETE'};
  var r=rg3Valider_(req.reglages);if(!r)return {ok:false,err:'REQUETE'};
  var lock=LockService.getScriptLock();lock.waitLock(15000);
  try{
    var d=seance_(client.id,req.s);
    if(!d||!d.ok)return {ok:false,err:'SEANCE'};
    var ex=(d.exos||[]).filter(function(x){return x.e===req.e;})[0];
    if(!ex||rg3Nom_(ex.nom)!==rg3Nom_(req.nom))return {ok:false,err:'EXERCICE'};
    PropertiesService.getScriptProperties().setProperty(rg3Cle_(client.id,ex.nom),JSON.stringify(r));
    return {ok:true,reglages:r};
  }finally{lock.releaseLock();}
}
