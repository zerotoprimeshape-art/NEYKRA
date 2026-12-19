/* Calculs en centimes, partagés entre le portail et la validation Apps Script. */
var NK_COACH_PAIEMENTS = (function () {
  'use strict';
  function debits(s) {
    if (s.paiement!=='credit') return [];
    return Array.isArray(s.debitsCredit)?s.debitsCredit:s.avance?[{avance:s.avance,montant:s.prix}]:[];
  }
  function utilise(etat,id) {
    return etat.seances.reduce((total,s)=>total+debits(s).filter(d=>d.avance===id).reduce((n,d)=>n+d.montant,0),0);
  }
  function reste(etat,a){return a.montant-utilise(etat,a.id);}
  function disponible(etat,ref){return etat.avances.filter(a=>!ref||a.ref===ref).reduce((n,a)=>n+reste(etat,a),0);}
  function repartition(etat,s,memeTarif=false) {
    let aPayer=s.prix;
    if (!Number.isInteger(aPayer)||aPayer<=0) return null;
    const disponibles=etat.avances.filter(a=>a.ref===s.ref&&(!memeTarif||a.tarif===s.prix))
      .sort((a,b)=>a.date.localeCompare(b.date));
    const lignes=[];
    for(const a of disponibles){
      const m=Math.min(aPayer,reste(etat,a));
      if(m<=0)continue;
      lignes.push({avance:a.id,montant:m});
      aPayer-=m;
      if(!aPayer)return lignes;
    }
    return null;
  }
  function affecter(etat,s,memeTarif=false){
    const repart=repartition(etat,s,memeTarif);
    if(!repart)return false;
    s.paiement='credit';s.avance=repart[0].avance;s.debitsCredit=repart;
    return true;
  }
  function montantDirect(s){return s.encaisseMontant??s.prix;}
  function semaine(jour){
    const d=new Date(jour+'T12:00:00Z');
    d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));
    const debut=d.toISOString().slice(0,10);
    d.setUTCDate(d.getUTCDate()+6);
    return {debut,fin:d.toISOString().slice(0,10)};
  }
  function mouvements(etat) {
    const m=new Map(), pr=etat?.presentiel||{};
    for(const d of etat?.dossiers||[]) {
      for(const [echeance,p] of Object.entries(d.paye||{})){
        const id=JSON.stringify(['echeance',d.id,echeance]);
        m.set(id,{id,type:'echeance',ref:d.ref||d.id,nom:[d.prenom,d.nom].filter(Boolean).join(' '),
          dossier:d.id,echeance,date:p.date||echeance,montant:p.montant??d.montant,moyen:p.moyen||''});
      }
    }
    for(const a of pr.avances||[]){
      const id=JSON.stringify(['avance',a.id]);
      m.set(id,{id,type:'avance',ref:a.ref,avance:a.id,date:a.date,montant:a.montant,tarif:a.tarif});
    }
    for(const s of pr.seances||[]){
      if(!s.paiement)continue;
      const id=JSON.stringify(['seance',s.id]);
      m.set(id,{id,type:'seance',ref:s.ref,seance:s.id,date:s.paiement==='direct'?(s.encaisse||s.date):s.date,
        dateSeance:s.date,heure:s.heure,paiement:s.paiement,montant:s.paiement==='direct'?montantDirect(s):s.prix,
        debits:debits(s)});
    }
    return m;
  }
  function journal(avant,apres,motif,date) {
    const a=mouvements(avant),b=mouvements(apres);
    return [...new Set([...a.keys(),...b.keys()])].flatMap(id=>{
      const x=a.get(id)||null,y=b.get(id)||null;
      if(JSON.stringify(x)===JSON.stringify(y))return [];
      const operation=!x?'Enregistrement':!y?'Annulation':'Correction';
      return [{id,date,ref:(y||x).ref,operation,motif:motif||operation,avant:x,apres:y}];
    });
  }
  return {debits,utilise,reste,disponible,repartition,affecter,montantDirect,semaine,mouvements,journal};
})();

const COACH_PAIEMENTS_JOURNAL_ = 'Journal paiements';

function coachPaiementsEcrire_(feuille, valeurs, avant, apres, req) {
  const motif=typeof req.motifFinance==='string'?req.motifFinance.trim().slice(0,500):'';
  const date=new Date().toISOString();
  const evenements=NK_COACH_PAIEMENTS.journal(avant,apres,motif,date);
  const classeur=feuille.getParent(), requests=[{updateCells:{
    start:{sheetId:feuille.getSheetId(),rowIndex:0,columnIndex:0},
    rows:[{values:valeurs.map(v=>({userEnteredValue:typeof v==='number'?{numberValue:v}:{stringValue:v}}))}],
    fields:'userEnteredValue'
  }}];
  if(evenements.length){
    const journal=classeur.getSheetByName(COACH_PAIEMENTS_JOURNAL_)||classeur.insertSheet(COACH_PAIEMENTS_JOURNAL_);
    if (!journal.getLastRow()) {
      journal.getRange(1,1,1,3).setValues([['Horodatage','Dossier','Écriture']]);
      journal.setFrozenRows(1);
    }
    requests.push({appendCells:{sheetId:journal.getSheetId(),fields:'userEnteredValue',
      rows:evenements.map(e=>({values:[e.date,e.ref,JSON.stringify(e)].map(v=>({userEnteredValue:{stringValue:v}}))}))}});
  }
  SpreadsheetApp.flush();
  Sheets.Spreadsheets.batchUpdate({requests},classeur.getId());
}

function coachPaiementsJournal_(client,req) {
  if(client?.coach!==true)return {ok:false,err:'ACCES'};
  if(typeof req.ref!=='string'||req.ref.length>120||
      (req.curseur!==undefined&&(!Number.isSafeInteger(req.curseur)||req.curseur<2)))return {ok:false,err:'REQUETE'};
  const id=PropertiesService.getScriptProperties().getProperty('COACH_GESTION_ID');
  const f=id&&SpreadsheetApp.openById(id).getSheetByName(COACH_PAIEMENTS_JOURNAL_), resultat=[];
  if(!f)return {ok:true,evenements:resultat};
  let ligne=Math.min(f.getLastRow(),req.curseur||Infinity);
  const limite=Math.max(2,ligne-599);
  while(ligne>=limite&&resultat.length<30){
    const debut=Math.max(limite,ligne-99);
    const valeurs=f.getRange(debut,2,ligne-debut+1,2).getValues();
    for(let i=valeurs.length-1;i>=0&&resultat.length<30;i--){
      ligne=debut+i-1;
      const [ref,data]=valeurs[i];
      if(!data||req.ref&&req.ref!==ref)continue;
      try{resultat.push(JSON.parse(data));}catch(_){}
    }
  }
  return {ok:true,evenements:resultat,curseur:ligne>1?ligne:null};
}

function coachPaiementsCreditValide_(depots,s) {
  const d=NK_COACH_PAIEMENTS.debits(s);
  if(!s.realisee||!d.length||!adminMontant_(s.prix)||s.prix<=0||
    (s.debitsCredit!==undefined&&(!Array.isArray(s.debitsCredit)||s.debitsCredit.length>100)))return false;
  const ids=new Set();
  let total=0;
  for(const a of d){
    const avance=a&&depots[a.avance];
    if(!avance||avance.ref!==s.ref||ids.has(a.avance)||!adminMontant_(a.montant)||a.montant<=0||
      (s.debitsCredit===undefined&&avance.tarif!==s.prix)||avance.reste<a.montant)return false;
    ids.add(a.avance);avance.reste-=a.montant;total+=a.montant;
  }
  return total===s.prix;
}
