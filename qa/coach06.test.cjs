const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

require('../coach-semaines.js');
const { ecart } = globalThis.NK_COACH_SEMAINES;

test('Coach 06 · écarts limités aux mêmes critères de comparaison', () => {
  const a = {n:6, etat:'archive', partielle:false};
  const b = {n:7, etat:'archive', partielle:false};
  const masse = {n:79, unite:'kg', jours:[0,1,2]};
  assert.equal(ecart(masse,{...masse,n:78.5},a,b),-0.5);
  for (const valeur of [null,{...masse,unite:'lb'},{...masse,jours:[0,1,3]},
    {...masse,echelle:'1,2,3'},{...masse,couvertureInconnue:true}]) {
    assert.equal(ecart(masse,valeur,a,b),null);
  }
  for (const semaine of [a,{...b,partielle:null},{...b,partielle:true},{...b,etat:'active'}]) {
    assert.equal(ecart(masse,masse,a,semaine),null);
  }
  assert.equal(ecart({n:0,unite:'j'},{n:1,unite:'j'},a,b),1);
});

function backend() {
  const appels = [];
  const cibles = {alpha:'CLASSEUR_ALPHA',bravo:'CLASSEUR_BRAVO'};
  const nCol = col => [...col].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0);
  const cellules = {
    'B26:B42':Array.from({length:17},(_,i)=>[i===10?'Un événement pour la semaine prochaine ?':'Question '+i]),
    'B8:H8':[[true,false,true,false,false,false,false]], 'B9:H9':[[true,false,false,false,false,false,false]],
    I136:[[0]], I119:[[0]]
  };
  const ctx = vm.createContext({
    profilIdDe_:ref=>{appels.push(['ref',ref]); return cibles[ref]?{id:cibles[ref]}:null;},
    roadmap_:id=>{appels.push(['roadmap',id]);return {semaines:[
      {s:'S7',st:'TERMINÉ'},{s:'S8',st:'EN COURS'},{s:'S9',st:'À VENIR'}
    ]};},
    norm_:s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),
    SpreadsheetApp:{openById:id=>({getSheetByName:n=>n==='SUIVI SAISIE REPAS' && id===cibles.bravo ? null : ({
      getSheetId:()=>42,getName:()=>n,getLastRow:()=>27,getRange: (r, c)=> {
        if (typeof r==='number') {
          if (c===2) return {getValues:()=>cellules['B'+r+':H'+r]};
          const row = Array(14).fill('');
          if (r===11) {
            row[0]='Réponse '+id;
            row[6]='Événements : Vacances\nPrécision : Fictif';
            row[12]=true;
          }
          return {getValues:()=>[row]};
        }
        assert.equal(c,undefined);
        return {getValues:()=>cellules[r] || [[0]],getDisplayValues:()=>cellules[r],getValue:()=>cellules[r]?.[0][0]};
      }
    })})},
    Utilities:{formatDate:()=>'2026-12-15'},
    nomFeuille_:(_id,n)=>n, noms_:()=>({TRAINING:'TRAINING','BASE PERFORMANCES':'BASE PERFORMANCES'}), q_:s=>s+'!',
    trkLigne0_:s=>s==='S7'?107:124, colA1_:()=> 'CL', TRK_C1:90, lettreCol_:nCol,
    trkChamps_:()=>({champs:[{c:'I',y:'num'},{c:'AT',t:'Énergie',g:'RESSENTI',y:'list',n:1,o:['1','2','3','4','5']},
      {c:'AU',t:'Motivation',g:'RESSENTI',y:'list',n:1,o:['1','2','3','4','5']},{c:'AV',l:true}]}),
    lire_:(id,ranges)=>ranges.map(range=>{
      appels.push(['lire',id,range]);
      if(range.startsWith('BASE')){
        return [['S7',1,1,'Soulevé','',10],['S7',2,1,'Rowing','',0],['S7',1,2,'Curl','',8],['S8',7,1,'Autre','',9]];
      }
      const active=range.includes('G128');
      const serial=(Date.parse(active?'2026-12-13':'2026-12-06')-Date.UTC(1899,11,30))/86400000;
      return Array.from({length:7},(_,i)=>{
        const row = [];
        row[0]=serial+i;
        if(i!==1){
          row[2]=id===cibles.alpha?78+i:95+i;
          row[nCol('AT')-7]=i===0?4:i;
        }
        return row;
      });
    }),
    tout_:()=>({ok:true,semaine:'S8',seances:[{i:0},{i:1}],donnees:{0:{exos:[{series:[{reps:0,kg:40}]}]},1:{exos:[{series:[{reps:12}]}]}}}),
    coachBilanVrai_:x=>x===true,
    COACH_BILAN_QUESTIONS_:[26,29,30,33,34,35,36,37,38,39,42]
  });
  vm.runInContext(fs.readFileSync(require.resolve('../apps-script/CoachSemaines.gs'),'utf8'),ctx);
  const lire=(client,req)=>JSON.parse(JSON.stringify(ctx.coachSemLecture_(client,req)));
  return { lire, appels };
}

test('Coach 06 · lecture des archives et du suivi en cours, échelles et sources',()=>{
  const { lire }=backend();
  const coach={coach:true};
  assert.deepEqual(lire(coach,{ref:'alpha'}).choix,[{n:8,etat:'active'},{n:7,etat:'archive'}]);
  const { semaines:[archive,active] }=lire(coach,{ref:'alpha',semaines:[7,8]});
  assert.equal(archive.debut,'2026-12-06');
  assert.equal(archive.fin,'2026-12-12');
  assert.equal(archive.partielle,false);
  assert.equal(active.partielle,true);
  assert.deepEqual(active.poids.jours,[0,2]);
  assert.equal(active.poids.n,79);
  assert.equal(archive.seances.n,1);
  assert.match(archive.seances.url,/range=A2:Q4$/);
  assert.equal(active.seances.n,1);
  assert.equal(active.tracking.n,2);
  assert.equal(archive.repas.n,2);
  assert.equal(archive.bio[0].mesure.n,3.6);
  assert.equal(archive.bio[1].mesure,null);
  assert.equal(archive.bilan.reponses[1].question,'Un événement pour la semaine prochaine ?');
  assert.match(archive.bilan.reponses[1].url,/range=R11$/);
  assert.equal(active.bilan.recu,false);
});

test('Coach 06 · refuse les mauvais rôles et références, isole les dossiers et les sources manquantes',()=>{
  const { lire,appels }=backend();
  assert.equal(lire({coach:false},{ref:'alpha',semaines:[7]}).err,'ACCES');
  assert.deepEqual(appels,[]);
  assert.equal(lire({coach:true},{ref:'alpha',semaines:[7,7]}).err,'REQUETE');
  assert.equal(lire({coach:true},{ref:'alpha',semaines:[9]}).err,'SEMAINE');
  appels.length=0;
  assert.equal(lire({coach:true},{ref:'CLASSEUR_ALPHA',semaines:[7]}).err,'CLIENT');
  const [semaine]=lire({coach:true},{ref:'bravo',semaines:[7]}).semaines;
  assert.equal(semaine.repas,null);
  assert.ok(semaine.poids.n>95);
  assert.match(semaine.bilan.reponses[0].texte,/CLASSEUR_BRAVO/);
  assert.ok(appels.filter(([type])=>type==='lire').every(([,id])=>id==='CLASSEUR_BRAVO'));
});
