const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const test=require('node:test');
const code=fs.readFileSync(require.resolve('../apps-script/CoachPaiements.gs'),'utf8');
const lib=fs.readFileSync(require.resolve('../coach-paiements.js'),'utf8');
const contexte=(globals={})=>{
  const ctx=vm.createContext({adminMontant_:n=>Number.isSafeInteger(n)&&n>=0&&n<=99999999,...globals});
  vm.runInContext(code,ctx);
  return ctx;
};
const avance=(id,ref,date)=>({id,ref,date,montant:5000,tarif:5000});
const seance=(id,ref,prix)=>({id,ref,prix,date:'2026-12-19',realisee:true});
test('Centimes, ancien format, cumul FIFO et aucun transfert entre clients',()=>{
  assert.ok(code.startsWith(lib));
  const {NK_COACH_PAIEMENTS:f,coachPaiementsCreditValide_:valide}=contexte();
  assert.equal(f.semaine('2027-01-03').debut,'2026-12-28');
  const a=avance('a','client','2026-12-15'), b=avance('b','client','2026-12-16');
  const autre=avance('c','autre','2026-12-14');
  const s=seance('s','client',3000), t=seance('t','client',5000);
  const etat={avances:[b,autre,a],seances:[s,t]};
  assert.equal(f.affecter(etat,s,true),false);
  assert.equal(f.affecter(etat,s),true);
  assert.equal(f.disponible(etat,'client'),7000);
  assert.equal(f.affecter(etat,t,true),true);
  assert.equal(JSON.stringify(t.debitsCredit),JSON.stringify([{avance:'a',montant:2000},{avance:'b',montant:3000}]));
  assert.equal(f.disponible(etat,'client'),2000);
  assert.equal(f.disponible(etat,'autre'),5000);
  const depots=()=>Object.fromEntries(etat.avances.map(a=>[a.id,{...a,reste:a.montant}]));
  const calc=depots();
  assert.ok(valide(calc,s));assert.ok(valide(calc,t));assert.equal(calc.a.reste,0);
  assert.equal(valide(depots(),{...t,debitsCredit:[{avance:'c',montant:5000}]}),false);
  assert.equal(valide(depots(),{...t,debitsCredit:[{avance:'b',montant:3000},{avance:'b',montant:2000}]}),false);
  assert.equal(valide(depots(),{...s,debitsCredit:[{avance:'a',montant:5000}]}),false);
  assert.ok(valide(depots(),{...seance('legacy','client',5000),paiement:'credit',avance:'a'}));
  delete s.paiement;delete s.avance;delete s.debitsCredit;
  assert.equal(f.disponible(etat,'client'),5000);
});
test('État et journal envoyés ensemble, correction idempotente et journal privé',()=>{
  const appels=[];
  const journal={
    getSheetId:()=>2,getLastRow:()=>journal.rows.length+1,rows:[],
    getRange:(row,col,longueur)=>({getValues:()=>journal.rows.slice(row-2,row-2+longueur)})
  };
  const doc={getId:()=>1,getSheetByName:()=>journal};
  const principal={getParent:()=>doc,getSheetId:()=>1};
  const ctx=contexte({SpreadsheetApp:{flush(){},openById:()=>doc},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>1})},
    Sheets:{Spreadsheets:{batchUpdate(data,id){
      appels.push({data,id});
      for(const row of data.requests[1]?.appendCells.rows||[])journal.rows.push(row.values.slice(1).map(c=>c.userEnteredValue.stringValue));
    }}}});
  const etat=(montant)=>({presentiel:{avances:[{...avance('a','client','2026-12-19'),montant}],seances:[]}});
  ctx.coachPaiementsEcrire_(principal,[4,'etat',''],etat(5000),etat(4500),{motifFinance:'Correction vérifiée'});
  assert.equal(appels[0].data.requests.length,2);
  assert.equal(appels[0].data.requests[0].updateCells.rows[0].values[0].userEnteredValue.numberValue,4);
  ctx.coachPaiementsEcrire_(principal,[5,'etat',''],etat(4500),etat(4500),{motifFinance:'Même donnée'});
  assert.equal(appels[1].data.requests.length,1);
  assert.equal(ctx.coachPaiementsJournal_({coach:false},{ref:''}).err,'ACCES');
  assert.equal(ctx.coachPaiementsJournal_({coach:true},{ref:'autre'}).evenements.length,0);
  const [e]=ctx.coachPaiementsJournal_({coach:true},{ref:'client'}).evenements;
  assert.equal(e.avant.montant,5000);
  assert.equal(e.apres.montant,4500);
  assert.equal(e.motif,'Correction vérifiée');
});
