/* Lot F — projection publique de la Communauté, sans identifiant de classeur ni donnée réelle.
 * Le calcul Training est raccordé au moteur de grade V4 et au catalogue officiels.
 * Aucune écriture de journal ou de profil n'est effectuée par ce module. */
function nkFRegistre_(reg, maintenant) {
  var out=Object.create(null);
  Object.keys(reg||{}).forEach(function(k){
    var c=reg[k];
    if(c&&typeof c.id==='string'&&c.id&&!c.coach&&!c.revoque&&
       (c.expireLe===undefined||(Number.isSafeInteger(c.expireLe)&&c.expireLe>maintenant)))out[k]=c;
  });
  return out;
}
function nkFPseudo_(donnees,reg,cid) {
  var propres=new Set(), autres=new Set();
  Object.keys(reg).forEach(function(k){
    var c=reg[k], p=donnees['SCP_'+k];
    if(typeof p==='string'&&/^[a-z0-9]{3,16}$/.test(p))(c.id===cid?propres:autres).add(p);
  });
  if(propres.size!==1)return null;
  var ps=Array.from(propres)[0];
  return autres.has(ps)?null:ps;
}
function nkFPoints_(st,cat,objectifs) {
  if(!st||typeof st!=='object'||!st.gagnes||!st.ouverts||!Array.isArray(objectifs))throw Error('SCORE');
  var brut=0, attente=0;
  cat.forEach(function(a){if(st.gagnes[a[0]]){brut+=a[5];if(!st.ouverts[a[0]])attente+=a[5];}});
  objectifs.forEach(function(o){if(o&&o.a&&Number.isFinite(o.p)&&o.p>=0){brut+=o.p;if(!o.o)attente+=o.p;}});
  return Math.max(0,Math.max(brut,Number.isFinite(st.fondateur)?st.fondateur:0)-attente);
}
function nkFResume_(donnees,reg,cid,lireObj,lireJournal,maintenant) {
  var p=nkFPseudo_(donnees,reg,cid);
  if(!p)return null;
  var st;
  try{st=JSON.parse(donnees[scCle_(p)]||'null');}catch(e){return null;}
  if(!st||typeof st.pseudo!=='string'||!/^[A-Za-z0-9 ]{3,16}$/.test(st.pseudo)||st.pseudo.toLowerCase().replace(/ +/g,'')!==p)return null;
  var res={pseudo:st.pseudo,score:null,rang:null};
  try{
    var base=nkFPoints_(st,SC_CAT,lireObj(cid));
    var j=lireJournal(cid);
    var formation=j?NK_F_GRADE.calculer(NK_F_CAT,Object.assign({},j,{maintenant:maintenant})):
      {xp:0,bilans:[]};
    var resultat=NK_F_GRADE.unifier(formation,base);
    if(!Number.isSafeInteger(resultat.xp)||resultat.xp<0)throw Error('SCORE');
    res.score=resultat.xp;res.rang='v4:'+resultat.grade.index;
  }catch(e){/* Un échec de lecture n'est jamais présenté comme un score zéro. */}
  return res;
}
function nkFLireJournal_(id) {
  var s=SpreadsheetApp.openById(id).getSheetByName('_NEYKRA_TRAINING_V4');
  if(!s)return null;
  var meta=s.getRange(1,1,1,2).getValues()[0],col=Number(meta[1])||2;
  if(meta[0]!=='NK4'||(col!==2&&col!==3))throw Error('JOURNAL');
  var raw=s.getRange(2,col,32,1).getValues().map(function(x){return String(x[0]).slice(1);}).join('');
  if(!raw){if(!meta[1])return null;throw Error('JOURNAL');}
  var j=JSON.parse(Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(raw),'application/x-gzip')).getDataAsString());
  if(!j||!Number.isFinite(j.debut)||!Array.isArray(j.plan)||!Array.isArray(j.seances)||!Array.isArray(j.actions))throw Error('JOURNAL');
  return j;
}
function nkFResumeServeur_(donnees,reg,cid) {
  return nkFResume_(donnees,nkFRegistre_(reg,Date.now()),cid,scObjLire_,nkFLireJournal_,Date.now());
}
function nkFAnnuaire_(id,req,p,reg) {
  var v=commNormaliser_(String(req.ville||'').slice(0,80)),s=commNormaliser_(String(req.salle||'').slice(0,100));
  var page=Number(req.page||0),taille=12,autorises=Object.create(null),donnees=p.getProperties(),liste=[];
  if(!Number.isSafeInteger(page)||page<0||page>50000)return {ok:false,err:'REQUETE'};
  var bac=bilanAppSandbox_(),sandbox=id===bac;
  Object.keys(reg).forEach(function(k){var c=reg[k];if((c.id===bac)===sandbox)autorises[c.id]=true;});
  if(!autorises[id]||!commActif_(commLire_(donnees[COMM_PREFIXE_+id])))return {ok:false,err:'CONSENTEMENT'};
  Object.keys(autorises).forEach(function(cid){
    if(cid===id)return;
    var r=commLire_(donnees[COMM_PREFIXE_+cid]);
    if(!commActif_(r))return;
    var visible=commProjection_(r.profil);
    if(v&&commNormaliser_(visible.ville).indexOf(v)<0)return;
    if(s&&commNormaliser_(visible.salle).indexOf(s)<0)return;
    liste.push({cid:cid,visible:visible,ph:Array.isArray(r.photos)?Math.min(COMM_PHOTOS_MAX_,r.photos.length):0});
  });
  liste.sort(function(a,b){
    function cle(x){return commNormaliser_(x.visible.ville)+'|'+commNormaliser_(x.visible.salle)+'|'+commNormaliser_(x.visible.instagram);}
    return cle(a).localeCompare(cle(b))||commMid_(a.cid).localeCompare(commMid_(b.cid));
  });
  return {ok:true,membres:liste.slice(page*taille,(page+1)*taille).map(function(x){
    var o=x.visible,res=nkFResumeServeur_(donnees,reg,x.cid);
    if(res){o.sp=res.pseudo;if(res.rang!==null){o.sc=res.score;o.rg=res.rang;}}
    o.mid=commMid_(x.cid);o.ph=x.ph;
    return o;
  }),plus:liste.length>(page+1)*taille};
}
function nkFRoute_(client,req,p,lireRegistre) {
  if(!client||client.coach||client.revoque||!client.id)return {ok:false,err:'ACCES'};
  try{
    var reg=nkFRegistre_(lireRegistre(),Date.now());
    if(typeof req.k!=='string'||(!reg[hash_(req.k)]||reg[hash_(req.k)].id!==client.id))return {ok:false,err:'ACCES'};
    if(req.op==='annuaire')return nkFAnnuaire_(client.id,req,p,reg);
    var out=commTraitement_(client,req,p,function(){return reg;});
    if(req.op==='photo'&&out.ok&&
       (typeof out.src!=='string'||out.src.length>300000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(out.src)))return {ok:false,err:'INTROUVABLE'};
    return out;
  }catch(e){return {ok:false,err:req.op==='photo'?'INTROUVABLE':'OCCUPE'};}
}
