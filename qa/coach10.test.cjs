const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
require('../coach-programmes.js');
const {differences}=globalThis.NK_PROGRAMMES;
const scripts=['CoachSemaines.gs','CoachProgrammes.gs'].map(n=>fs.readFileSync(require.resolve('../apps-script/'+n),'utf8')).join('\n');

function plan(repetitions){
 return {ok:true,semaine:'S8',seances:[{i:0,titre:'Tirage'}],donnees:{0:{exos:[{
  e:0,nom:'Rowing',notes:'Note privée client',notesBase:'Consigne coach',variante:'poulie',
  series:[{cible:String(repetitions),rir:'2',repos:'90 s',reps:14,kg:35}]
 }]}}};
}

test('Coach 10 · instantané et différences ciblés sur le programme prescrit',()=>{
 const box=vm.createContext({});
 vm.runInContext(scripts,box);
 const src=plan(10), a=box.coachProgrammeInstantane_(src);
 src.donnees[0].exos[0].series[0].kg=50;
 assert.deepEqual(box.coachProgrammeInstantane_(src),a);
 assert.doesNotMatch(JSON.stringify(a),/Note privée client|"kg"|14/);
 assert.equal(differences(a,box.coachProgrammeInstantane_(plan(12))).length,1);
});

test('Coach 10 · persistance privée RAW, versions, références et rejouabilité',()=>{
 const rows=[], props=new Map(), appels=[];
 const plans={alpha:plan(10),bravo:plan(12)};
 const sheet={
   getLastRow:()=>rows.length,getMaxRows:()=>1000,setFrozenRows(){},setName(){},
   getRange:(row,col,n)=>({setValues:data=>{rows[row-1]=data[0];},
    getValues:()=>rows.slice(row-1,row-1+n).map(r=>[r[col-1]])})
 };
 const box=vm.createContext({
  hash_:s=>'ref-'+s, q_:s=>"'"+s+"'!",
  profilIdDe_:ref=>plans[ref]?{id:ref}:null,
  coachGestionEtat_:()=>({etat:{presentiel:{clients:[{ref:'presentation',classeur:'alpha'}]}}}),
  tout_:id=>{appels.push(['lecture',id]);return plans[id];},
  Utilities:{formatDate:()=> '2026-12-19'},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v),getProperties:()=>Object.fromEntries(props)})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
  SpreadsheetApp:{
   create:()=>({getId:()=> 'journal-prive',getSheets:()=>[sheet]}),flush(){},
   openById:id=>({getSheetByName:n=>id==='journal-prive'?sheet:
    id==='alpha'&&n==='HISTORIQUE BILANS'?{getMaxRows:()=>30,getRange:()=>({getValues:()=>Array.from({length:26},(_,i)=>i===7?[true,'v-bilan']:[])})}:null})
  },
  coachBilanVrai_:x=>x===true,coachBilanVersion_:x=>String(x),
  lire_:(id,ranges)=>{assert.equal(id,'journal-prive');return ranges.map(s=>{
   const [,a,b]=/!B(\d+):I(\d+)$/.exec(s);return rows.slice(+a-1,+b).map(r=>r.slice(1));});},
  Sheets:{Spreadsheets:{Values:{batchUpdate:(data,id)=>{
   assert.equal(id,'journal-prive');assert.equal(data.valueInputOption,'RAW');rows.push(data.data[0].values[0]);
  }}}}
 });
 vm.runInContext(scripts,box);
 const get=(ref,op='lire',extras={})=>box.coachProgrammes_({coach:true},{ref,op,...extras});
 const save=(data,demande,plus={})=>get('alpha','enregistrer',{
  revision:data.revision,empreinte:data.empreinte,demande,source:'',application:'2026-12-19',motif:'=motif privé',...plus});
 assert.equal(box.coachProgrammes_({id:'alpha'},{a:'coach_programmes',ref:'alpha',op:'lire'}).err,'ACCES');
 const initial=get('alpha');assert.equal(initial.historique.length,0);assert.equal(rows.length,0);
 assert.equal(save(initial,'demande-fictive-1',{source:'lien inventé'}).err,'SOURCE');
 const a=save(initial,'demande-fictive-1',{source:'bilan:8:v-bilan'});
 assert.equal(a.entree.version,1);assert.equal(rows[1][6],'=motif privé');
 assert.equal(a.entree.source.version,'v-bilan');
 assert.equal(save(initial,'demande-fictive-1').entree.id,a.entree.id);
 assert.equal(rows.length,2);
 const second=get('alpha');
 plans.alpha.donnees[0].exos[0].series[0].cible='12';
 assert.equal(save(second,'demande-fictive-2').err,'CONFLIT');
 const b=save(get('alpha'),'demande-fictive-2');assert.equal(b.entree.version,2);
 assert.equal(get('alpha','detail',{id:a.entree.id}).entree.programme.seances[0].exercices[0].series[0].reps,'10');
 assert.equal(get('alpha','detail',{id:a.entree.id}).entree.source.version,'v-bilan');
 assert.equal(get('bravo','detail',{id:a.entree.id}).err,'INTROUVABLE');
 assert.equal(get('bravo').historique.length,0);
 assert.equal(get('presentation','lire',{presentiel:true}).historique.length,2);
 const c=save(get('alpha'),'demande-fictive-3');
 assert.equal(c.entree.type,'decision');assert.equal(c.entree.version,2);
 assert.equal(get('alpha','detail',{id:c.entree.id}).avant.seances[0].exercices[0].series[0].reps,'12');
 assert.deepEqual(plans.alpha.donnees[0].exos[0].series[0],{cible:'12',rir:'2',repos:'90 s',reps:14,kg:35});
 assert.ok(appels.every(x=>x[0]==='lecture'));
});
