'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const NK=require('../indicateurs-v3.js');
const fields=['AI','AJ','AK','AL','AM','AR','AS','P','Q','R','S','U','V','W','X','Y','Z','AA','AB','AC','AE','BO','BP','BQ','BJ','BK','BL','BM','BW','BX','BY','CC'];
const base={AI:80,AJ:8/24,AK:'23:00',AL:'07:00',AM:5,AR:4,AS:2,P:5000,BO:150,
  Q:'',R:'',S:'',U:'',V:'',W:'',X:'Vélo',Y:20,Z:100,AA:'',AB:'',AC:'',AE:100,BP:100,BQ:250,
  BJ:2100,BK:150,BL:220,BM:70,BW:true,BX:224.2,BY:999999,CC:999999};
const fixture=(n=7,overrides={},options={})=>{
  const sem=options.semaine??1;
  return {ok:true,sem,champs:fields.map(c=>({c})),v:Array.from({length:7},(_,i)=>fields.map(k=>({...base,...(overrides[i]||{})})[k])),
    validations:Array.from({length:7},(_,i)=>i<n),indicateursV3:{version:1,semaine:sem,
      plan:{modele:'CALCU_F31_F52_BX_V1',snapshotSemaine:true,composantsSansRecouvrement:true,f31:2000,f52:200},
      jours:Array.from({length:7},()=>({pasHorsActivitesConfirmes:true}))}};
};
const scores=(d,s=1)=>NK.calculer(d,s).indicateurs;
let pass=0;
function test(name,fn){fn();pass++;console.log('PASS',name);}
for(const n of [0,1,3,7])test(n+' jours validés, quatre dénominateurs indépendants',()=>{
  let v=scores(fixture(n));for(const x of Object.values(v)){assert.equal(x.jours,n);assert.equal(x.total,7);assert.equal(x.etat,n===0?'indisponible':n<7?'partiel':'complet');}
  assert.deepEqual(Object.values(v).map(x=>x.valeur),n?[80,89,250,2424]:[null,null,null,null]);
});
test('moyennes sans arrondi quotidien et sans jour non validé',()=>{
  const x=scores(fixture(3,{1:{AI:70,AJ:7/24,AL:'06:00',AM:4,AR:3,AS:3},2:{AI:60,AJ:6/24,AL:'05:00',AM:1,AR:1,AS:5},6:{AI:100}}));
  assert.equal(x.sommeil.valeur,70);assert.equal(x.recuperation.valeur,59);
});
test('sommeil >100 conservé brut, affichage plafonné',()=>{
  const x=scores(fixture(1,{0:{AI:110,AJ:11/24,AL:'10:00'}})).sommeil;assert.equal(x.brut,110);assert.equal(x.valeur,100);
});
test('sommeil de nuit, heure numérique Sheets et fallback sans AI',()=>{
  const x=scores(fixture(1,{0:{AI:'',AJ:'',AK:23/24,AL:7/24}})).sommeil;assert.equal(x.valeur,80);
});
test('sommeil zéro, incohérent ou >18h écarté',()=>{
  const x=scores(fixture(3,{0:{AI:0,AJ:0,AL:'23:00'},1:{AI:90},2:{AI:200,AJ:20/24,AL:'19:00'}})).sommeil;assert.equal(x.jours,0);
});
test('scores récupération extrêmes et stress inversé',()=>{
  let a=scores(fixture(1,{0:{AM:1,AR:1,AS:5}}));assert.equal(a.recuperation.valeur,20);
  let b=scores(fixture(1,{0:{AM:'5',AR:'5',AS:'1'}}));assert.equal(b.recuperation.valeur,100);
});
test('biofeedback incomplet/hors plage/fraction/bool',()=>{
  const a=scores(fixture(4,{0:{AM:''},1:{AR:6},2:{AS:2.5},3:{AM:true}}));assert.equal(a.recuperation.jours,0);assert.equal(a.sommeil.jours,4);
});
test('jours invalidés et pseudo-booléens refusés',()=>{
  let d=fixture(3);d.validations=[false,'true',1,false,false,false,false];for(const v of Object.values(scores(d)))assert.equal(v.jours,0);
});
const noAct={X:'',Y:'',Z:'',AE:0,BP:0,BQ:0,P:0,BO:0};
test('zéro activité explicite compté et pas vide exclu',()=>{
  const x=scores(fixture(2,{0:noAct,1:{...noAct,P:''}})).activite;assert.equal(x.valeur,0);assert.equal(x.jours,1);
});
test('pas + activité sans exclusion certifiée = indisponible',()=>{
  const d=fixture(1);delete d.indicateursV3.jours;const x=scores(d).activite;
  assert.equal(x.valeur,null);assert.equal(x.exclusions.chevauchement_non_resolu,1);
});
test('confirmation native tracking, signature exacte et absence de plan',()=>{
  const d=fixture(1);delete d.indicateursV3;d.pasActivites=[{requis:true,confirme:true,signature:JSON.stringify([5000,['velo','Vélo',20]])}];
  assert.equal(scores(d).activite.valeur,250);assert.equal(scores(d).depense.valeur,null);
  d.pasActivites[0].signature=JSON.stringify([5000,['velo','Vélo',21]]);
  assert.equal(scores(d).activite.valeur,null);
  d.pasActivites[0].signature=JSON.stringify([5000,['velo','Vélo',20]]);d.pasActivites[0].confirme=false;
  assert.equal(scores(d).activite.valeur,null);
  d.pasActivites[0].confirme=true;d.champs[fields.indexOf('BO')].c='BO_ABSENT';
  assert.equal(scores(d).activite.valeur,null);
});
test('pas seul / sport seul calculables sans preuve chevauchement',()=>{
  const d=fixture(2,{0:{...noAct,P:5000,BO:150,BQ:150},1:{P:0,BO:0,BQ:100}});
  delete d.indicateursV3.jours;const x=scores(d).activite;assert.equal(x.valeur,125);assert.equal(x.jours,2);
});
test('valeurs fantômes, poids absent, activités incomplètes ou checksum incohérent',()=>{
  const d=fixture(4,{0:{BO:0},1:{Y:''},2:{BQ:999},3:{P:-1}});assert.equal(scores(d).activite.jours,0);
});
test('colonnes absentes/dupliquées ne sont pas assimilées à zéro',()=>{
  const d=fixture(1);d.champs[fields.indexOf('R')].c='Q';assert.equal(scores(d).activite.jours,0);
  d.champs[fields.indexOf('AM')].c='AR';assert.equal(scores(d).recuperation.jours,0);
});
test('DEJ indépendante de la valeur apport et des kcal journalisées',()=>{
  const a=scores(fixture(1)).depense;const b=scores(fixture(1,{0:{BJ:2500,BO:800,BQ:900,CC:-999}})).depense;
  assert.equal(a.valeur,b.valeur);assert.equal(a.valeur,2424);
});
test('DEJ base absente, autre semaine, ou snapshot non attesté',()=>{
  const d=fixture(1);delete d.indicateursV3;assert.equal(scores(d).depense.valeur,null);
  const x=fixture(1);x.indicateursV3.semaine=2;assert.equal(scores(x).depense.valeur,null);
  x.indicateursV3.semaine=1;x.indicateursV3.plan.snapshotSemaine=false;assert.equal(scores(x).depense.valeur,null);
});
test('DEJ recouvrement du sport planifié non résolu',()=>{
  const d=fixture(1);delete d.indicateursV3.plan.composantsSansRecouvrement;assert.equal(scores(d).depense.valeur,null);
});
test('DEJ nutrition non validée, macros manquantes, thermogenèse incohérente',()=>{
  const d=fixture(3,{0:{BW:false},1:{BK:''},2:{BX:0}});assert.equal(scores(d).depense.jours,0);
});
test('cardio programme zéro explicite accepté, absent refusé',()=>{
  const d=fixture(1);d.indicateursV3.plan.f52=0;assert.equal(scores(d).depense.valeur,2224);
  delete d.indicateursV3.plan.f52;assert.equal(scores(d).depense.valeur,null);
});
test('semaine historique explicite / mauvais périmètre',()=>{
  const d=fixture(1,{}, {semaine:8});assert.equal(scores(d,8).sommeil.valeur,80);
  assert.equal(scores(d,9).sommeil.valeur,null);assert.equal(NK.calculer(d,9).contratValide,false);
  d.ok=false;assert.equal(scores(d,8).sommeil.valeur,null);
});
test('aucun usage du tableau affiché ou des valeurs non numériques',()=>{
  const d=fixture(1,{0:{AM:'5 pts',AI:'80 points'}});d.a=d.v.map(r=>r.map(String));assert.equal(scores(d).recuperation.valeur,null);assert.equal(scores(d).sommeil.valeur,null);
});
test('module navigateur sans effet réseau ni stockage, résultat identique',()=>{
  const ctx={window:{}};vm.runInNewContext(fs.readFileSync(require.resolve('../indicateurs-v3.js'),'utf8'),ctx);
  assert.equal(JSON.stringify(ctx.window.NK_INDICATEURS_V3.calculer(fixture(3),1)),JSON.stringify(NK.calculer(fixture(3),1)));
});
async function asyncTests(){
  let request=0,resolve,active='A',reader=NK.createReader();
  const api=()=>{request++;return new Promise(r=>resolve=r);};
  const query=(scope,sem=1)=>reader.read({api,scope,semaine:sem,isCurrent:()=>active===scope});
  const a=query('A'),b=query('A');await Promise.resolve();assert.equal(request,1);resolve(fixture(1));
  assert.equal((await a).indicateurs.sommeil.valeur,80);assert.equal((await b).indicateurs.sommeil.valeur,80);pass++;console.log('PASS lecture concurrente dédoublonnée');
  const stale=query('A');await Promise.resolve();const resolveA=resolve;active='B';const fresh=query('B');await Promise.resolve();resolveA(fixture(7));resolve(fixture(1));
  assert.equal(await stale,null);assert.equal((await fresh).indicateurs.sommeil.jours,1);pass++;console.log('PASS changement compte, réponse tardive écartée');
  const staleEdit=query('B');await Promise.resolve();reader.invalidate();resolve(fixture(7));assert.equal(await staleEdit,null);pass++;console.log('PASS invalidation après modification / logout');
  const oldWeek=query('B',1);await Promise.resolve();const resolveOld=resolve;const newWeek=query('B',2);await Promise.resolve();resolveOld(fixture(7));resolve(fixture(1,{}, {semaine:2}));
  assert.equal(await oldWeek,null);assert.equal((await newWeek).semaine,2);pass++;console.log('PASS changement semaine et aucun cache après lecture');
  const error=await reader.read({api:async()=>{throw Error('offline');},scope:'B',semaine:2,isCurrent:()=>true});assert.equal(error,null);
  pass++;console.log('PASS panne réseau sans données inventées');
  console.log('TOTAL',pass,'scénarios réussis');
}
asyncTests().catch(e=>{console.error(e);process.exitCode=1;});
