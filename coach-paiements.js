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
