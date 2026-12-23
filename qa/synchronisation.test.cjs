const assert=require('node:assert/strict'),fs=require('fs'),S=require('../synchronisation.js');
let n=0;function test(t,f){f();n++;console.log('PASS '+t)}
const train=(v=10,kg=20,nom='Presse',sem=8)=>({semaine:sem,donnees:{0:{semaine:sem,exos:[{e:0,nom,series:[{n:1,reps:v,kg}]}]}}});
const p={sem:8,s:0,cells:[{e:0,n:0,serie:1,nom:'Presse',c:'reps',avant:10,v:12},{e:0,n:0,serie:1,nom:'Presse',c:'kg',avant:20,v:25}]};
test('entièrement appliqué : aucun renvoi',()=>assert.equal(S.training(train(12,25),p).state,'done'));
test('partiellement appliqué : seulement la cellule restante',()=>assert.deepEqual(S.training(train(12,20),p),{state:'write',items:[{e:0,n:0,c:'kg',v:25}]}));
test('divergence : aucune écriture du groupe',()=>assert.equal(S.training(train(12,30),p).state,'conflict'));
test('exercice remplacé ou semaine changée : aucun renvoi',()=>{assert.equal(S.training(train(10,20,'Squat'),p).state,'conflict');assert.equal(S.training(train(10,20,'Presse',9),p).state,'closed')});
test('ancienne file sans référence : lecture seule sauf valeur déjà confirmée',()=>{const q={...p,cells:[{e:0,n:0,c:'reps',v:12}]};assert.equal(S.training(train(),q).state,'conflict');assert.equal(S.training(train(12),q).state,'done')});
test('effacement null et chaîne vide équivalents, zéro distinct',()=>{assert.equal(S.decision(null,'',[5]),'done');assert.equal(S.decision(0,'',[5]),'conflict')});
const tr=(v,sem=8,valid=false)=>({sem,champs:[{c:'P',y:'num'}],v:[[v]],validations:[valid]});
const t={sem:8,j:0,c:'P',type:'num',brute:8000,bases:[7000,7500]};
test('tracking : ancien ou précédent envoi connu, valeur confirmée et conflit',()=>{for(const x of [7000,7500])assert.equal(S.tracking(tr(x),t).state,'write');assert.equal(S.tracking(tr(8000),t).state,'done');assert.equal(S.tracking(tr(9000),t).state,'conflict')});
test('tracking fermé, champ supprimé non écrasés ; jour coché non bloquant',()=>{assert.equal(S.tracking(tr(7000,9),t).state,'closed');assert.notEqual(S.tracking(tr(7000,8,true),t).state,'conflict');assert.equal(S.tracking({sem:8,champs:[],v:[[]]},t).state,'conflict')});
test('comparaison heure numérique et booléens',()=>{assert.equal(S.decision(0.5+1e-10,0.5,[0.4]),'done');assert.equal(S.decision(false,true,[false]),'write')});
test('stockage en panne ne confirme ni archive',()=>{const s={getItem:()=>null,setItem:()=>{throw Error('quota')},removeItem:()=>{throw Error('quota')}};assert.equal(S.durable(s,'k',[],false),false);assert.equal(S.durable(s,'k',[],true),false);assert.equal(S.archive(s,'k',[p]),false)});
test('archives et conflits isolés au compte exact',()=>{const m=new Map([['nk_pending:A',[{...p,bloque:true}]],['nk_pending:AB',[{...p,bloque:true}]],['nk_trk:envois:A:7',[{...t,sem:7}]]]);const s={getItem:k=>JSON.stringify(m.get(k)),key:i=>[...m.keys()][i],get length(){return m.size},setItem:(k,v)=>m.set(k,JSON.parse(v))};const r=S.collect(s,'A',8);assert.equal(r.length,2);assert.equal(S.collect(s,'AB',8).length,1);assert(S.archive(s,'nk_pending:A:conflits',[p]));assert.equal(S.collect(s,'A',8).length,3)});
test('versions et module commun, aucun mock SW ou production',()=>{for(const f of ['../index.html','client.html','../sw.js'])assert(fs.readFileSync(__dirname+'/'+f,'utf8').includes('synchronisation.js?v=cap50a'));assert(!fs.readFileSync(__dirname+'/../sw.js','utf8').includes('qa/mock.js'))});
console.log('TOTAL '+n+' PASS');
