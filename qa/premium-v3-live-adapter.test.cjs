'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const engine=require('../indicateurs-v3.js'),src=fs.readFileSync(path.join(__dirname,'sandbox/premium-v3-live-adapter.gs'),'utf8');
const ctx=vm.createContext({});vm.runInContext(src,ctx);
const clone=o=>JSON.parse(JSON.stringify(o)),col=c=>[...c].reduce((x,y)=>x*26+y.charCodeAt(0)-64,0),fields=['AI','AJ','AK','AL','AM','AR','AS','P','Q','R','U','V','X','Y','AA','AB'];
function fixture(sem='S1',count=2){
 const row=Array(30).fill(''), put=(c,v)=>row[col(c)-16]=v;
 for(const [c,v] of Object.entries({P:5000,X:'Vélo',Y:20,Z:100,AE:100,AI:80,AJ:8/24,AK:23/24,AL:7/24,AM:5,AR:4,AS:2}))put(c,v);
 const validations=Array.from({length:7},(_,i)=>i<count),signature=JSON.stringify([5000,['velo','Vélo',20]]);
 const native={ok:true,sem,champs:fields.map(c=>({c})),v:Array.from({length:7},()=>fields.map(c=>row[col(c)-16])),validations,pasActivites:Array.from({length:7},()=>({requis:true,confirme:true,signature}))};
 const a={semaine:sem,rows:Array.from({length:7},()=>row.slice()),activity:Array.from({length:7},()=>[150,100,250]),programme:[[2000],[2420],[220]],cardio:[[200]],validations,confirmations:Object.fromEntries(Array.from({length:7},(_,i)=>[i,signature]))};
 return {native,a};
}
const project=(n,a,b=clone(a))=>clone(ctx.nkPremiumV3Compose_(n,a,b));
const draw=(f)=>engine.calculer(project(f.native,f.a),Number(f.native.sem.slice(1))).indicateurs;
let pass=0;function test(name,fn){fn();pass++;console.log('PASS',name);}
test('S1 native conservée, projection numérique S1',()=>{let f=fixture(),p=project(f.native,f.a);assert.equal(p.sem,'S1');assert.equal(p.indicateursV3.semaine,1);delete p.indicateursV3;assert.deepEqual(p,f.native)});
test('quatre indicateurs : activité réelle journalisée et DEJ programme actuel distincte',()=>{let m=draw(fixture());assert.deepEqual([m.sommeil.valeur,m.recuperation.valeur,m.activite.valeur,m.depense.valeur],[80,89,250,2420]);assert.equal(m.activite.jours,2);assert.equal(m.depense.etat,'estime_actuel');assert.equal(m.depense.total,0)});
test('S2 différent, sans recours à un historique',()=>{let m=draw(fixture('S2',1));assert.equal(m.activite.jours,1);assert.equal(m.depense.valeur,2420)});
test('pas de donnée de programme à la place du 0',()=>{let f=fixture();f.a.programme=[[2000],[''],[220]];assert.equal(draw(f).depense.valeur,null)});
test('total CALCU incohérent refusé',()=>{let f=fixture();f.a.programme[1][0]=2001;assert.equal(draw(f).depense.valeur,null)});
test('pas de base si programme incomplet',()=>{let f=fixture();f.a.cardio=[];assert.equal(draw(f).depense.valeur,null)});
test('dépense du programme disponible sans jour suivi, jamais affichée comme moyenne',()=>{let m=draw(fixture('S1',0));assert.equal(m.depense.valeur,2420);assert.equal(m.sommeil.valeur,null);assert.equal(m.activite.valeur,null)});
test('source modifiée pendant lecture',()=>{let f=fixture(),b=clone(f.a);b.activity[0][0]=151;assert.deepEqual(project(f.native,f.a,b),f.native)});
test('semaine différente ou non canonique',()=>{let f=fixture();f.a.semaine='S2';assert.deepEqual(project(f.native,f.a),f.native);f.native.sem='S01';assert.deepEqual(project(f.native,f.a),f.native)});
test('validations modifiées',()=>{let f=fixture();f.a.validations=Array(7).fill(false);assert.deepEqual(project(f.native,f.a),f.native)});
test('valeur native et lecture brute différentes',()=>{let f=fixture();f.a.rows[0][col('P')-16]=5500;assert.deepEqual(project(f.native,f.a),f.native)});
test('signature périmée exclut activité',()=>{let f=fixture();f.a.confirmations={};assert.equal(draw(f).activite.valeur,null)});
test('confirmation native discordante refuse extension',()=>{let f=fixture();f.native.pasActivites[0].confirme=false;assert.deepEqual(project(f.native,f.a),f.native)});
test('BO zéro avec pas positifs invalide',()=>{let f=fixture();f.a.activity=Array.from({length:7},()=>[0,100,100]);assert.equal(draw(f).activite.valeur,null)});
test('BQ incohérent invalide',()=>{let f=fixture();f.a.activity=Array.from({length:7},()=>[150,100,999]);assert.equal(draw(f).activite.valeur,null)});
test('vrai zéro activité distinct du vide',()=>{let f=fixture();for(let i=0;i<7;i++){for(let c of ['X','Y','Z'])f.a.rows[i][col(c)-16]='';f.a.rows[i][0]=i===0?0:'';f.a.rows[i][col('AE')-16]=0;f.native.v[i]=fields.map(c=>f.a.rows[i][col(c)-16]);f.a.activity[i]=[0,0,0];f.native.pasActivites[i]={requis:false,confirme:false,signature:''};}f.a.confirmations={};let m=draw(f).activite;assert.equal(m.valeur,0);assert.equal(m.jours,1)});
test('projection ne transmet ni identifiant ni nutrition cachée',()=>{let f=fixture(),e=project(f.native,f.a).indicateursV3;assert.deepEqual(Object.keys(e.jours[0].mesures),['BO']);assert(!JSON.stringify(e).includes('Vélo'));assert.equal(e.plan,null)});
test('activité serveur malformée rejetée',()=>{let f=fixture(),p=project(f.native,f.a);p.indicateursV3.jours[0].activiteJournalisee={valeur:1,raison:'inconnu'};assert.equal(engine.calculer(p,1).indicateurs.activite.jours,1)});
test('route adaptateur s’appuie exclusivement sur ID résolu, semaine native et lecture seule',()=>{let f=fixture(),ids=[],calls=0;Object.assign(ctx,{tracking17Lire_:(id)=>(ids.push(id),clone(f.native)),trkLigne0_:()=>5,q_:x=>"'"+x+"'!",nomFeuille_:()=> 'TRACKING',noms_:()=>({ROADMAP:'ROADMAP'}),lire_:(id,ranges,fmt)=>(ids.push(id),calls++,assert.equal(ranges.length,5),assert(ranges[1].endsWith('P9:AS15')),[['S1'],clone(f.a.rows),clone(f.a.activity),clone(f.a.programme),clone(f.a.cardio)]),semaineDe_:()=> 'S1',validSuiviLire_:(id,kind,sem)=>(ids.push(id),assert.equal(sem,'S1'),clone(f.a.validations)),trk17Confirmees_:(id,sem)=>(ids.push(id),clone(f.a.confirmations))});let r=clone(ctx.nkPremiumV3Tracking_('fixture-A'));assert.equal(r.indicateursV3.programmeActuel.f32,2420);assert.equal(calls,2);assert(ids.every(x=>x==='fixture-A'));});
test('refus native avant toute lecture optionnelle',()=>{Object.assign(ctx,{tracking17Lire_:()=>({ok:false,err:'ACCES'}),lire_:()=>{throw Error('forbidden')}});assert.deepEqual(clone(ctx.nkPremiumV3Tracking_('fixture-denied')),{ok:false,err:'ACCES'})});
console.log('TOTAL '+pass+' scénarios réussis');
