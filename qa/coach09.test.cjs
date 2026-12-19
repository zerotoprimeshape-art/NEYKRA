const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {test}=require('node:test');
require('../coach-alertes-suivi.js');
const {dossier}=globalThis.NK_COACH_ALERTES;

const code=['CoachSemaines.gs','CoachAlertesSuivi.gs'].map(n=>fs.readFileSync(require.resolve('../apps-script/'+n),'utf8')).join('\n');
const ctx=vm.createContext({norm_:s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()});
vm.runInContext(code,ctx);
const jour=(date,{bas=true,valide=true,echelle='1:5',cle='energie'}={})=>({date,valide,mesures:[{cle,titre:'Énergie',bas,echelle}]});
const a=jour('2026-12-17'), b=jour('2026-12-18'), c=jour('2026-12-19');
const signal=(jours,ancien=null,aujourdhui='2026-12-19')=>ctx.coachRecuperationSignal_(jours,ancien,aujourdhui);

test('Coach 09 · deux jours réellement consécutifs, validés et au même barème',()=>{
 assert.equal(signal([a]),null);
 assert.equal(signal([a,c]),null);
 assert.equal(signal([a,{...b,valide:false}]),null);
 assert.equal(signal([a,jour(b.date,{echelle:'1:10'})]),null);
 assert.equal(signal([a,jour(b.date,{cle:'sommeil'})]),null);
 assert.equal(signal([a,b],null,'2026-12-17'),null);
 const s=signal([a,b]);
 assert.equal(s.depuis,a.date);
 assert.equal(s.date,b.date);
 assert.deepEqual(Array.from(s.indicateurs),['Énergie']);
});

test('Coach 09 · pas de doublon après traitement, récupération et dévalidation',()=>{
 const s={...signal([a,b]),id:'recup-test',traite:true};
 assert.equal(signal([a,b,c],s).id,s.id);
 assert.equal(signal([a,b,c],s).traite,true);
 assert.equal(signal([a,b,jour(c.date,{bas:false})],s),null);
 assert.equal(signal([a,{...b,valide:false}],s),null);
 assert.equal(signal([a,b],s,'2026-12-25'),null);
 const reprise=signal([a,b,jour(c.date,{bas:false}),jour('2026-12-20'),jour('2026-12-21')],s,'2026-12-21');
 assert.equal(reprise.depuis,'2026-12-20');
 assert.equal(reprise.id,'');
});

test('Coach 09 · seules les échelles connues et non ambiguës sont utilisées',()=>{
 const echelle=['1','2','3','4','5'];
 const champ={g:'RESSENTI',t:'Énergie',o:echelle};
 assert.equal(ctx.coachRecuperationEchelles_([champ]).length,1);
 assert.equal(ctx.coachRecuperationEchelles_([champ,champ]).length,0);
 assert.equal(ctx.coachRecuperationEchelles_([{...champ,l:true}]).length,0);
 assert.equal(ctx.coachRecuperationEchelles_([{...champ,t:'Stress'},{...champ,o:['1','5']}]).length,0);
});

test('Coach 09 · un dossier n’affiche que ses signaux, les records ne sont pas des actions',()=>{
 const prives=[{ref:'a',id:'s'},{ref:'b',id:'r'}];
 const liste=[{ref:'a',items:[{type:'record'}]},{ref:'b',items:[{type:'stagnation'}]}];
 assert.deepEqual(dossier('a',prives,liste,liste),{prives:[prives[0]],stagnations:[],records:[liste[0]]});
 assert.equal(dossier('b',prives,liste,[]).stagnations.length,1);
});

test('Coach 09 · relecture serveur des jours validés et traitement réservé au coach',()=>{
 const props=new Map(), lu=[];
 const profil={id:'alpha',nom:'Alpha'};
 const api=vm.createContext({
  norm_:ctx.norm_
 });
 Object.assign(api,{
  trkLigne0_:()=>5, nomFeuille_:()=> 'Tracking', q_:s=>s+'!',
  validSuiviLire_:(id,_type,sem)=>{lu.push(id);return sem==='S8'?[false,false,false,false,true,true,false]:[];},
  trkChamps_:()=>({champs:[{g:'RESSENTI',t:'Énergie',o:['1','2','3','4','5']}],
    v:[[5],[5],[5],[5],[1],[2],[5]]}),
  lire_:()=>[['2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19'].map(d=>[d])],
  hash_:id=>id.padEnd(12,'_'),
  Utilities:{formatDate:()=> '2026-12-19',getUuid:()=> '11111111-2222-3333-4444-555555555555'},
  PropertiesService:{getScriptProperties:()=>({getProperties:()=>Object.fromEntries(props),getProperty:k=>props.get(k),
    setProperty:(k,v)=>props.set(k,v),deleteProperty:k=>props.delete(k)})},
  LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},
  soutienAvecMaladie_:()=>({ok:true,alertes:[]})
 });
 vm.runInContext(code,api);
 api.coachRecuperationSynchro_(profil,'S8');
 const lire=()=>api.coachAlertesPrivees_({coach:true},{a:'coach_soutien_liste'}).alertes;
 const [s]=lire();
 assert.ok(s.id);
 assert.deepEqual(lu,['alpha','alpha']);
 assert.equal(s.depuis,'2026-12-17');
 assert.equal(Object.keys(s).includes('valeur'),false);
 assert.equal(api.coachAlertesPrivees_(profil,{a:'coach_soutien_liste'}).err,'ACCES');
 assert.equal(api.coachAlertesPrivees_({coach:true},{a:'coach_soutien_traiter',id:s.id}).traite,true);
 api.coachRecuperationSynchro_(profil,'S8');
 assert.equal(lire().length,0);
});
