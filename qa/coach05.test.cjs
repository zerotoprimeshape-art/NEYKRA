const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
require('../bilans-coach.js');
const {uniques,synthese,date}=globalThis.NK_BILANS_COACH;
const source=fs.readFileSync(path.join(__dirname,'../apps-script/CoachBilans.gs'),'utf8');
const version='2026-12-19 10:00:00';
const version7='2026-12-12 10:00:00';

function environnement(){
  const store=new Map();
  const archives=new Map([
    [8,['Quatre répétitions', '⭐⭐⭐⭐', 'Déplacement', 4,'','','','','','','','',true,version]],
    [7,['Ancien bilan','','','','','','','','','','','',true,version7]]
  ]);
  let ecritures=0, verrous=0, compte=0;
  const vide=()=>Array(14).fill('');
  const historique={getSheetId:()=>12,getRange(a,b,c,d){
    if(a==='X5:Y30')return{getValues:()=>Array.from({length:26},(_,i)=>(archives.get(i+1)||vide()).slice(12))};
    const rang=archives.get(a-4)||vide();
    return {getValues:()=>[rang.slice(b-12,b-12+d)]};
  }};
  const saisie={getRange:a=>a==='F4'?{getValue:()=>9}:{getDisplayValues:()=>Array.from({length:17},(_,i)=>['Question '+(i+26)])}};
  const props={getProperty:k=>store.get(k)||null,setProperties:maps=>{ecritures++;Object.entries(maps).forEach(([k,v])=>store.set(k,v));}};
  const contexte={
    ContentService:{MimeType:{JSON:'JSON'},createTextOutput:t=>({setMimeType(){return this;},getContent:()=>t})},
    PropertiesService:{getScriptProperties:()=>props},
    SpreadsheetApp:{openById:id=>({getId:()=>id,getSheetByName:n=>n==='BILAN'?saisie:historique})},
    LockService:{getScriptLock:()=>({waitLock(){verrous++;},releaseLock(){verrous--;}})},
    Utilities:{getUuid:()=>String(++compte),newBlob:s=>({getBytes:()=>Buffer.from(s)})}
  };
  vm.createContext(contexte);vm.runInContext(source,contexte);
  const api=(args,auth={k:'coach-fictif',sessionCoach:'session-fictive'})=>{
    const req={a:'coach_bilans',ref:'alpha',...auth,...args};
    const reponse=contexte.coachBilansPost_({postData:{contents:JSON.stringify(req)}},e=>{
      const r=JSON.parse(e.postData.contents);
      if(r.k!=='coach-fictif'||r.sessionCoach!=='session-fictive'||r.ref!=='alpha')return{getContent:()=>JSON.stringify({ok:false,err:'ACCES'})};
      return{getContent:()=>JSON.stringify({ok:true,classeur:'https://docs.google.com/spreadsheets/d/alpha/edit'})};
    });
    return JSON.parse(reponse.getContent());
  };
  return {api,archives,lireRetour:(id,s)=>JSON.parse(JSON.stringify(contexte.coachRetourBilanClient_(id,s))),nombreEcritures:()=>ecritures,verrous:()=>verrous};
}
test('déduplique chaque semaine et différencie reçu, brouillon et traité',()=>{
  const a={semaine:8,version,statut:'a-faire'};
  assert.deepEqual(uniques([a,{...a,statut:'en-cours'},a,{...a,semaine:0}]),[{...a,statut:'en-cours'}]);
  assert.match(date(version),/19\/12\/2026.*10:00/);
  assert.deepEqual(synthese([{question:'Séances',valeur:0},{question:'Vide',valeur:'  '}]),[{question:'Séances',valeur:'0'}]);
});
test('listage, date historique, attente et lecture du bon sous-ensemble de cellules',()=>{
  const {api}=environnement();
  const l=api({op:'lire'});
  assert.equal(l.suiviBilans,2);
  assert.deepEqual(l.attendus,[9]);
  assert.equal(l.bilans.find(b=>b.semaine===8).envoyeLe,version);
  assert.equal(l.bilans.some(b=>Object.hasOwn(b,'reponses')),false);
  const d=api({op:'detail',semaine:8,version});
  assert.equal(d.bilan.reponses[3].valeur,'4');
  assert.equal(d.bilan.reponses[3].question,'Question 33');
  assert.equal(d.bilan.reponses.length,11);
  assert.equal(api({op:'detail',semaine:7,version}).err,'CONFLIT');
});
test('le brouillon reste privé et l’approbation publie seulement le retour du bon client et de la bonne semaine',()=>{
  const e=environnement();
  const params={semaine:8,version,revision:'',statut:'en-cours',note:'Décision privée',retour:'Retour de la semaine 8'};
  assert.equal(e.api({...params,op:'valider',retour:' '}).err,'REQUETE');
  assert.equal(e.nombreEcritures(),0);
  const b=e.api({...params,op:'enregistrer'}).bilan;
  assert.equal(b.statut,'en-cours');
  assert.equal(e.lireRetour('alpha',8),null);
  assert.equal(e.api({op:'lire'}).bilans.find(b=>b.semaine===7).retour,'');
  assert.equal(e.api({...params,op:'valider'}).err,'CONFLIT');
  const confirme=e.api({...params,op:'valider',revision:b.revision}).bilan;
  assert.equal(confirme.statut,'termine');
  const retour=e.lireRetour('alpha',9);
  assert.equal(retour.texte,params.retour);
  assert.equal(retour.semaine,8);
  assert.equal(Object.hasOwn(retour,'note'),false);
  assert.equal(e.lireRetour('bravo',9),null);
  assert.equal(e.lireRetour('alpha',7),null);
  assert.equal(e.api({...params,op:'valider',revision:confirme.revision}).err,'DEJA_VALIDE');
  assert.equal(e.nombreEcritures(),2);
  assert.equal(e.verrous(),0);
  e.archives.get(8)[13]='2026-12-19 13:15:00';
  assert.equal(e.lireRetour('alpha',9),null);
});
test('autorisation coach et session requises, taille refusée sans écriture partielle',()=>{
  const e=environnement();
  assert.equal(e.api({op:'lire'},{k:'client-fictif'}).err,'ACCES');
  assert.equal(e.api({op:'lire'},{k:'coach-fictif'}).err,'ACCES');
  const texte='🍏'.repeat(750);
  assert.equal(e.api({op:'enregistrer',semaine:8,version,revision:'',statut:'en-cours',note:texte,retour:texte}).ok,true);
  assert.equal(e.api({op:'enregistrer',semaine:8,version,revision:'1',statut:'en-cours',note:'x'.repeat(1501)}).err,'REQUETE');
  assert.equal(e.nombreEcritures(),1);
});
