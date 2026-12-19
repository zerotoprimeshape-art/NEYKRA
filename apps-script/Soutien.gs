/* Routes authentifiées : appeler uniquement après client_(req.k).
 * Aucun identifiant client n'est accepté depuis la requête.
 */
function soutienJournee_(client, req) {
  var a = req.a, coach = a === 'coach_soutien_liste' || a === 'coach_soutien_traiter';
  if (!client || (!coach && !client.id) || !!client.coach !== coach || req.ref !== undefined ||
      (a !== 'coach_soutien_traiter' && req.id !== undefined))
    return {ok:false,err:'ACCES'};
  if (['soutien_etat','soutien_signaler','coach_soutien_liste','coach_soutien_traiter'].indexOf(a) < 0)
    return {ok:false,err:'ACTION'};
  var p = PropertiesService.getScriptProperties(), prefix = 'NK_SOUTIEN_V1_';
  var date = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
  var key = prefix + hash_(client.id + ':' + date);
  if (a === 'soutien_etat') return {ok:true,recu:!!p.getProperty(key)};
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return {ok:false,err:'OCCUPE'};
  try {
    if (a === 'soutien_signaler') {
      if (p.getProperty(key)) return {ok:true,recu:true,deja:true};
      p.setProperty(key,JSON.stringify({id:Utilities.getUuid(),ref:hash_(client.id).slice(0,12),nom:String(client.nom || 'Client').slice(0,160),date:date,statut:'a-traiter'}));
      return {ok:true,recu:true};
    }
    var all = p.getProperties(), alerts = [], found = false;
    Object.keys(all).filter(function(k){return k.indexOf(prefix)===0;}).forEach(function(k){
      var s = JSON.parse(all[k]);
      if (a === 'coach_soutien_traiter' && s.id === req.id) {
        if (s.statut !== 'traite') {s.statut='traite';s.traiteLe=date;p.setProperty(k,JSON.stringify(s));}
        found=true;
      }
      if (s.statut === 'a-traiter') alerts.push({id:s.id,ref:s.ref,nom:s.nom,date:s.date});
      // Conserver l'idempotence quotidienne ; purger uniquement les demandes traitées anciennes.
      if (s.statut === 'traite' && s.traiteLe && Date.parse(date)-Date.parse(s.traiteLe)>30*86400000) p.deleteProperty(k);
    });
    if (a === 'coach_soutien_traiter') return found?{ok:true,traite:true}:{ok:false,err:'ACCES'};
    alerts.sort(function(x,y){return y.date.localeCompare(x.date);});
    return {ok:true,alertes:alerts};
  } finally {lock.releaseLock();}
}
