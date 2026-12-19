/* Le journal est créé dans un classeur privé du coach, séparé du classeur client. */
const COACH_PROGRAMMES_CLE_ = 'NK_COACH_PROGRAMMES_CLASSEUR_V1';
const COACH_PROGRAMMES_FEUILLE_ = 'Journal';
const COACH_PROGRAMMES_COLONNES_ = ['Dossier','Demande','Version','Type','Date application','Horodatage','Motif','Source','Programme'];

function coachProgrammeInstantane_(entrainement) {
  if (!entrainement?.ok || !Array.isArray(entrainement.seances) || !entrainement.donnees) return null;
  const texte=x=>String(x??'').trim();
  const seances=entrainement.seances.map(s=>{
    const d=entrainement.donnees[s.i];
    if (!Array.isArray(d?.exos)) throw Error('Séance indisponible');
    return {i:s.i,titre:texte(d.titre||s.titre),exercices:d.exos.map(ex=>({
      e:ex.e,nom:texte(ex.nom),variante:texte(ex.variante),consignes:texte(ex.notesBase??ex.notes),
      series:ex.series.map(serie=>({reps:texte(serie.cible),rir:texte(serie.rir),repos:texte(serie.repos)}))
    }))};
  });
  return seances.length ? {seances} : null;
}

function coachProgrammeDossier_(req) {
  if (req.presentiel !== true) return profilIdDe_(req.ref);
  const clients=coachGestionEtat_({a:'coach_gestion_lire'}).etat?.presentiel?.clients||[];
  const x=clients.find(c=>c.ref===req.ref&&c.classeur);
  return x ? {id:x.classeur} : null;
}

function coachProgrammeFeuille_(creer,props) {
  let id=props.getProperty(COACH_PROGRAMMES_CLE_);
  if (!id && !creer) return null;
  if (!id) {
    const doc=SpreadsheetApp.create('NEYKRA Coach — Historique des programmes');
    doc.getSheets()[0].setName(COACH_PROGRAMMES_FEUILLE_);
    SpreadsheetApp.flush();
    id=doc.getId();
    props.setProperty(COACH_PROGRAMMES_CLE_,id);
  }
  const doc=SpreadsheetApp.openById(id);
  const feuille=doc.getSheetByName(COACH_PROGRAMMES_FEUILLE_);
  if (!feuille) throw Error('Journal indisponible');
  if (creer && !feuille.getLastRow()) {
    feuille.getRange(1,1,1,COACH_PROGRAMMES_COLONNES_.length).setValues([COACH_PROGRAMMES_COLONNES_]);
    feuille.setFrozenRows(1);
    SpreadsheetApp.flush();
  }
  return {id,feuille};
}

function coachProgrammeLignes_(journal,dossier) {
  if (!journal || journal.feuille.getLastRow()<2) return [];
  const n=journal.feuille.getLastRow()-1;
  const refs=journal.feuille.getRange(2,1,n,1).getValues();
  const lignes=refs.flatMap(([ref],i)=>ref===dossier?[i+2]:[]);
  if (!lignes.length) return [];
  const plage=q_(COACH_PROGRAMMES_FEUILLE_);
  const groupes=[];
  lignes.forEach(n=>{
    const g=groupes.at(-1);
    if (g && g[1]===n-1) g[1]=n; else groupes.push([n,n]);
  });
  return lire_(journal.id,groupes.map(([a,b])=>plage+'B'+a+':I'+b),false)
    .flatMap(rows=>rows.map(r=>({
      id:r[0],version:Number(r[1]),type:r[2],application:r[3],date:r[4],motif:r[5],
      source:JSON.parse(r[6]||'null'),programme:JSON.parse(r[7])
    })));
}

function coachProgrammeSources_(id,ref,props) {
  const sources=[];
  const bilan=SpreadsheetApp.openById(id).getSheetByName('HISTORIQUE BILANS');
  if (bilan && bilan.getMaxRows()>=30) bilan.getRange('X5:Y30').getValues().forEach(([valide,date],i)=>{
    if (!coachBilanVrai_(valide)) return;
    const version=coachBilanVersion_(date),semaine=i+1;
    sources.push({type:'bilan',id:'bilan:'+semaine+':'+version,semaine,version,libelle:'Bilan · S'+semaine});
  });
  const propr=props.getProperties(), pref='NK_AT10_'+hash_(id)+'_';
  const groupes=new Map();
  for (const [k,v] of Object.entries(propr)) {
    if (!k.startsWith(pref) && !k.startsWith('NK_SOUTIEN_V1_') &&
        !k.startsWith('NK_MAL20_EVT_') && k!=='NK_COACH_RECUP_'+ref) continue;
    let x;
    try { x=JSON.parse(v); } catch (_) { continue; }
    if (!x || x.ref!==ref) continue;
    if (k.startsWith(pref) && coachSemNumero_(x.semaine) && x.items?.some(i=>i.type==='stagnation')) {
      const g=groupes.get(x.semaine)||[];
      g.push(...x.items.filter(i=>i.type==='stagnation').map(i=>String(i.exo||'').slice(0,160)));
      groupes.set(x.semaine,g);
    } else if (x.id) {
      const libelle={maladie_debut:'Épisode de maladie',maladie_fin:'Rétablissement',recuperation:'Récupération'}[x.type]||'Demande de contact';
      sources.push({type:'alerte',id:'soutien:'+x.id,date:x.date,libelle});
    }
  }
  for (const [semaine,exercices] of groupes) sources.push({
    type:'alerte',id:'training:'+ref+':'+semaine,semaine,
    libelle:'Stagnation · S'+semaine,exercices:[...new Set(exercices)]
  });
  return sources;
}

function coachProgrammes_(client,req) {
  if (client?.coach!==true) return {ok:false,err:'ACCES'};
  if (typeof req.ref!=='string' || !req.ref || !['lire','detail','enregistrer'].includes(req.op)) {
    return {ok:false,err:'REQUETE'};
  }
  const cible=coachProgrammeDossier_(req);
  if (!cible) return {ok:false,err:'CLIENT'};
  const id=cible.id, dossier=hash_(id), props=PropertiesService.getScriptProperties();
  const resume=({programme,...entry})=>entry;
  const lire=()=>coachProgrammeLignes_(coachProgrammeFeuille_(false,props),dossier);
  const programme=()=>{try{return coachProgrammeInstantane_(tout_(id));}catch(_){return null;}};
  try {
    if (req.op==='detail') {
      const lignes=lire(),i=lignes.findIndex(x=>x.id===req.id);
      if (i<0) return {ok:false,err:'INTROUVABLE'};
      const entree=lignes[i],precedente=lignes.slice(0,i).reverse().find(x=>x.version<entree.version);
      return {ok:true,entree,avant:entree.type==='decision'?entree.programme:precedente?.programme||null};
    }
    const aujourd=Utilities.formatDate(new Date(),'Europe/Paris','yyyy-MM-dd');
    if (req.op==='lire') {
      const lignes=lire(),dernier=lignes.at(-1),courant=programme();
      return {ok:true,aujourd,historique:lignes.slice().reverse().map(resume),revision:dernier?.id||'',
        courant,avant:dernier?.programme||null,empreinte:courant?hash_(JSON.stringify(courant)):'',
        sources:req.presentiel===true?[]:coachProgrammeSources_(id,req.ref,props)};
    }
    if (!/^[\w-]{16,80}$/.test(String(req.demande||'')) || typeof req.motif!=='string' ||
      !req.motif.trim() || req.motif.length>1000 || typeof req.revision!=='string' ||
      typeof req.empreinte!=='string' || typeof req.source!=='string' ||
      typeof req.application!=='string' || coachSemDate_(req.application)!==req.application || req.application>aujourd) {
      return {ok:false,err:'REQUETE'};
    }
    const lock=LockService.getScriptLock();
    if (!lock.tryLock(10000)) return {ok:false,err:'OCCUPE'};
    try {
      const lignes=lire(),rejeu=lignes.find(x=>x.id===req.demande),dernier=lignes.at(-1);
      if (rejeu) return {ok:true,entree:resume(rejeu)};
      if ((dernier?.id||'')!==req.revision) return {ok:false,err:'CONFLIT'};
      if (dernier && req.application<dernier.application) return {ok:false,err:'DATE'};
      const courant=programme();
      if (!courant) return {ok:false,err:'PROGRAMME'};
      const contenu=JSON.stringify(courant);
      if (hash_(contenu)!==req.empreinte) return {ok:false,err:'CONFLIT'};
      if (contenu.length>48000) return {ok:false,err:'TAILLE'};
      const source=req.source && req.presentiel!==true ? coachProgrammeSources_(id,req.ref,props).find(s=>s.id===req.source) : null;
      if (req.source && !source) return {ok:false,err:'SOURCE'};
      const identique=dernier && JSON.stringify(dernier.programme)===contenu;
      const entree={id:req.demande,version:identique?dernier.version:(dernier?.version||0)+1,
        type:identique?'decision':'version',application:req.application,date:new Date().toISOString(),
        motif:req.motif.trim(),source:source||null};
      const journal=coachProgrammeFeuille_(true,props);
      const ligne=[dossier,entree.id,entree.version,entree.type,entree.application,entree.date,
        entree.motif,JSON.stringify(entree.source),contenu];
      const row=journal.feuille.getLastRow()+1;
      if(row>journal.feuille.getMaxRows())journal.feuille.insertRowsAfter(row-1,100);
      Sheets.Spreadsheets.Values.batchUpdate({valueInputOption:'RAW',
        data:[{range:q_(COACH_PROGRAMMES_FEUILLE_)+'A'+row+':I'+row,values:[ligne]}]},journal.id);
      return {ok:true,entree};
    } finally { lock.releaseLock(); }
  } catch (_) { return {ok:false,err:'PROGRAMME_INDISPONIBLE'}; }
}
