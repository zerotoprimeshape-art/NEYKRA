/* Lot 20. Appeler seulement après client_ ET le contrôle MFA de doPost. */
function maladieRoute_(client, req) {
  var a=req.a, coach=a.indexOf('coach_')===0, liste=a==='coach_soutien_liste', traite=a==='coach_soutien_traiter';
  if(!client || (coach ? client.coach!==true : client.coach===true || !client.id)) return {ok:false,err:'ACCES'};
  var autorise=['a','k','sessionCoach'];
  if(traite)autorise.push('id');
  if(a==='maladie_debut'||a==='maladie_fin')autorise.push('revision');
  if(Object.keys(req).some(function(k){return autorise.indexOf(k)<0;}))return {ok:false,err:'REQUETE'};
  var p=PropertiesService.getScriptProperties(), pref='NK_MAL20_', epref='NK_MAL20_EVT_';
  var lock=LockService.getScriptLock();
  if(!lock.tryLock(5000))return {ok:false,err:'OCCUPE'};
  try{
    if(liste){
      var all=p.getProperties(), alerts=[];
      Object.keys(all).filter(function(k){return k.indexOf(epref)===0;}).forEach(function(k){alerts.push(JSON.parse(all[k]));});
      return {ok:true,alertes:alerts.sort(function(x,y){return y.date.localeCompare(x.date);})};
    }
    if(traite){
      if(!/^maladie-[a-f0-9-]{36}$/i.test(String(req.id)))return {ok:false,err:'ACCES'};
      var eventKey=epref+req.id;
      var courant=JSON.parse(p.getProperty(eventKey)||'null');
      if(courant) {
        var all=p.getProperties();
        Object.keys(all).filter(function(k){return k.indexOf(epref)===0;}).forEach(function(k) {
          var ancien=JSON.parse(all[k]);
          if(ancien.ref===courant.ref && (k===eventKey || ancien.date<courant.date ||
              (ancien.date===courant.date && courant.type==='maladie_fin' && ancien.type==='maladie_debut'))) p.deleteProperty(k);
        });
      }
      return {ok:true,traite:true};
    }
    if(['maladie_etat','maladie_debut','maladie_fin'].indexOf(a)<0)return {ok:false,err:'ACTION'};
    var ref=hash_(String(client.id)), key=pref+ref;
    var state=JSON.parse(p.getProperty(key)||'{"active":false,"revision":0}');
    if(a==='maladie_etat')return {ok:true,active:state.active,revision:state.revision,depuis:state.depuis||null};
    var active=a==='maladie_debut';
    if(state.active===active)return {ok:true,active:state.active,revision:state.revision,depuis:state.depuis||null};
    if(!Number.isInteger(req.revision)||req.revision!==state.revision)return {ok:false,err:'CONFLIT'};
    var date=Utilities.formatDate(new Date(),'Europe/Paris','yyyy-MM-dd'), id='maladie-'+Utilities.getUuid();
    var next={active:active,revision:state.revision+1};
    if(active)next.depuis=date;
    else next.termineLe=date;
    var props={};props[key]=JSON.stringify(next);
    props[epref+id]=JSON.stringify({id:id,ref:ref.slice(0,12),nom:String(client.nom||'Client').slice(0,160),date:date,type:active?'maladie_debut':'maladie_fin'});
    var avant=p.getProperties();
    p.setProperties(props);
    Object.keys(avant).filter(function(k){return k.indexOf(epref)===0;}).forEach(function(k) {
      if(JSON.parse(avant[k]).ref===ref.slice(0,12))p.deleteProperty(k);
    });
    p.deleteProperty('NK_COACH_RECUP_'+ref.slice(0,12));
    return {ok:true,active:next.active,revision:next.revision,depuis:next.depuis||null};
  }finally{lock.releaseLock();}
}
function soutienAvecMaladie_(client,req){
  if(req.a==='coach_soutien_traiter'&&String(req.id).indexOf('maladie-')===0)return maladieRoute_(client,req);
  var r=soutienJournee_(client,req);
  if(req.a==='coach_soutien_liste'&&r.ok){
    var m=maladieRoute_(client,req);
    if(!m.ok)return m;
    r.alertes=r.alertes.concat(m.alertes);
  }
  return r;
}
