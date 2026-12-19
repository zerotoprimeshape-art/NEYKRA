/* Lot 2 : clôture volontaire, indépendante des cellules de performance. */
function sc2Cle_(id, sem, s) {
  return 'SC2_' + hash_(id) + '_' + String(sem) + '_' + s;
}
function sc2Etat_(d) {
  var series = (d.exos || []).reduce(function(a,e){return a.concat(e.series||[]);},[]);
  var faites = series.filter(function(x){return x.reps != null && x.reps !== '' && isFinite(Number(x.reps)) && Number(x.reps)>=0;}).length;
  return {faites:faites,total:series.length};
}
function sc2Signature_(d) {
  return hash_(JSON.stringify((d.exos||[]).map(function(e){return [e.e,e.nom,(e.series||[]).map(function(x){return x.reps==null?null:[x.reps,x.kg];})];})));
}
function sc2Lire_(id,d) {
  if(!d || !d.ok || !d.semaine)return d;
  var a=sc2Etat_(d);
  d.cloturePartielle=!!(a.faites>0 && a.faites<a.total && PropertiesService.getScriptProperties().getProperty(sc2Cle_(id,d.semaine,d.s))===sc2Signature_(d));
  return d;
}
function sc2Tout_(id,r) {
  if(r && r.ok && r.donnees)Object.keys(r.donnees).forEach(function(k){sc2Lire_(id,r.donnees[k]);});
  return r;
}
function sc2Modifier_(client, req) {
  if(!client || client.coach || !client.id || req.id || req.ref)return {ok:false,err:'ACCES'};
  if(!Number.isInteger(req.s)||req.s<0||req.s>=COACH_DEBUTS.length||typeof req.fermer!=='boolean'||!req.sem)return {ok:false,err:'REQUETE'};
  var lock=LockService.getScriptLock();lock.waitLock(20000);
  try{
    var d=seance_(client.id,req.s);
    if(!d.ok)return d;
    if(!d.semaine || String(d.semaine)!==String(req.sem))return {ok:false,err:'SEMAINE'};
    var a=sc2Etat_(d), props=PropertiesService.getScriptProperties(), cle=sc2Cle_(client.id,d.semaine,d.s);
    if(req.fermer){
      if(a.faites<1||a.faites>=a.total)return {ok:false,err:'SEANCE_ETAT'};
      props.setProperty(cle,sc2Signature_(d));
    }else props.deleteProperty(cle);
    return {ok:true,cloturePartielle:req.fermer,faites:a.faites,total:a.total};
  }finally{lock.releaseLock();}
}
/* Appelé dans ecrire_, sous son verrou, avant toute écriture. */
function sc2GardeEcriture_(id,sem,s){
  var props=PropertiesService.getScriptProperties(),cle=sc2Cle_(id,sem,s);
  if(!props.getProperty(cle))return false;
  return !!sc2Lire_(id,seance_(id,s)).cloturePartielle;
}
