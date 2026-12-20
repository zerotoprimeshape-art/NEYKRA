const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),R=require('../regularite.js');
const tests=[];function test(n,f){tests.push([n,f]);}
const today=R.aujourdHui(),sun=R.ajoute(today,-new Date(today+'T12:00:00Z').getUTCDay()),ds=Array.from({length:7},(_,i)=>R.ajoute(sun,i)),nom=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const jours=ds.map((date,i)=>({date,nom:nom[i]}));
const ch=[{c:'I',t:'Poids',y:'num'},{c:'P',t:'Pas',y:'num'},{c:'X',t:'Entraînement',g:'ACTIVITÉ',y:'list'},{c:'Z',t:'Calcul',l:true}];
const track={ok:true,sem:8,jours,champs:ch,v:ds.map(()=>['','','',75]),validations:ds.map(()=>false)};
const food={ok:true,semaine:8,jours:jours.map(j=>({...j,sections:[{m:0,items:[]},{m:1,items:[]}]})),validations:ds.map(()=>false)};
const clone=x=>structuredClone(x);
test('date Paris et passage UTC, sans décalage DST',()=>{assert.equal(R.aujourdHui(new Date('2026-03-28T23:30:00Z')),'2026-03-29');assert.equal(R.ajoute('2026-03-29',1),'2026-03-30');assert.equal(R.ajoute('2026-12-31',1),'2027-01-01')});
test('date française et passage d’année, aucune date inventée',()=>{assert.equal(R.dateJour('31/12','2027-01-02'),'2026-12-31');assert.equal(R.dateJour('01/01','2026-12-31'),'2027-01-01');assert.equal(R.dateJour('31/02','2026-12-19'),null);assert.equal(R.dateJour('02/03','2026-12-19'),null);assert.equal(R.dateJour('dimanche','2026-12-19'),null)});
test('grille dimanche-samedi, mois bissextile et mois à 42 cellules',()=>{let x=R.grille('2024-02');assert.equal(x.filter(Boolean).length,29);assert.equal(x.indexOf('2024-02-01'),4);assert.equal(R.grille('2026-08').length,42);assert.equal(R.moisDecale('2026-12',1),'2027-01')});
test('dates explicites, continuité et noms contrôlés',()=>{assert.deepEqual(R.dates(track,today),ds);let t=clone(track);t.jours[0].date='';assert.equal(R.dates(t,today),null);t=clone(track);t.jours[2].nom='lundi';assert.equal(R.dates(t,today),null);t=clone(track);t.jours[3].date=R.ajoute(ds[3],7);assert.equal(R.dates(t,today),null)});
test('tracking vide : valeurs calculées et zéro poids exclus',()=>{assert.deepEqual(R.tracking(track,0),{s:0,repos:false});let t=clone(track);t.v[0][0]=0;assert.equal(R.tracking(t,0).s,0);t.v[0][1]=0;assert.equal(R.tracking(t,0).s,1);t.validations[0]=true;assert.equal(R.tracking(t,0).s,2)});
test('repos explicite distinct du vide et indépendant des validations',()=>{let t=clone(track);t.v[0][2]='Repos';assert.deepEqual(R.tracking(t,0),{s:0,repos:true});t.v[0][1]=1000;assert.deepEqual(R.tracking(t,0),{s:1,repos:true});assert.equal(R.etat({t:2,r:2,repos:true},today,today),'complet')});
test('repas : pas de supplément ni quantités nulles, plan non validé seulement partiel',()=>{let j=clone(food.jours[0]);j.sections[0].items.push({a:'Test',q:1});assert.equal(R.repas(j,false),0);j.sections[1].items.push({a:'Test',q:'0 g'});assert.equal(R.repas(j,false),0);j.sections[1].items[0].q=150;assert.equal(R.repas(j,false),1);assert.equal(R.repas(j,true),2)});
test('états neutres, aucun futur compté, deux validations exigées',()=>{assert.equal(R.etat({},today,today),'inconnu');assert.equal(R.etat({t:0,r:0},today,today),'vide');assert.equal(R.etat({t:2,r:0},today,today),'partiel');assert.equal(R.etat({t:2,r:2},today,today),'complet');assert.equal(R.etat({repos:true},today,today),'repos');assert.equal(R.etat({t:2,r:2},R.ajoute(today,1),today),'futur')});
function runtime(mem=new Map(),storage=true){const root={TextEncoder,crypto:require('node:crypto').webcrypto,localStorage:{getItem:k=>{if(!storage)throw Error('disabled');return mem.get(k)||null},setItem:(k,v)=>{if(!storage)throw Error('disabled');mem.set(k,v)}}};let ctx={window:root,Intl,Date,Map,Set,Promise,Array,Object,Number,JSON,String,RegExp};vm.createContext(ctx);vm.runInContext(src('regularite.js'),ctx);return {r:root.NK_REGULARITE,mem};}
const observe=(r,k,q,rep)=>r.observer(k,q,rep,r.debut(q));
test('capture serveur limitée aux dates observées, aucune donnée future',async()=>{let {r}=runtime();let t=clone(track),f=clone(food);t.validations[0]=f.validations[0]=true;await observe(r,'A',{a:'tracking'},t);await observe(r,'A',{a:'repas'},f);let c=r.compte('A');assert.equal(r.etat(c.rows[ds[0]],ds[0],today),'complet');assert(Object.keys(c.rows).every(d=>d<=today));assert.equal(c.rows[R.ajoute(ds[0],-1)],undefined)});
test('validation confirmée, réouverture et réponse refusée',async()=>{let {r}=runtime();await observe(r,'A',{a:'tracking'},track);let q={a:'suivi_validation',type:'tracking',sem:8,j:0,valide:true};await observe(r,'A',q,{ok:false,valide:true});assert.equal(r.compte('A').rows[ds[0]].t,0);await observe(r,'A',q,{ok:true,valide:true});assert.equal(r.compte('A').rows[ds[0]].t,2);await observe(r,'A',{...q,valide:false},{ok:true,valide:false});assert.equal(r.compte('A').rows[ds[0]].t,1)});
test('lecture tardive antérieure à validation ne l’écrase pas',async()=>{let {r}=runtime();await observe(r,'A',{a:'tracking'},track);let q={a:'tracking'},n=r.debut(q);await observe(r,'A',{a:'suivi_validation',type:'tracking',sem:8,j:0},{ok:true,valide:true});await r.observer('A',q,track,n);assert.equal(r.compte('A').rows[ds[0]].t,2)});
test('écriture partielle confirmée et suppression, semaine incohérente refusée',async()=>{let {r}=runtime();await observe(r,'A',{a:'repas'},food);let j=clone(food.jours[0]);j.sections[1].items.push({a:'sans stockage du nom',q:100});let q={a:'repas_ecrire',sem:8,j:0};await observe(r,'A',q,{ok:true,jour:j});assert.equal(r.compte('A').rows[ds[0]].r,1);await observe(r,'A',{...q,sem:9},{ok:true,jour:food.jours[0]});assert.equal(r.compte('A').rows[ds[0]].r,1);await observe(r,'A',q,{ok:true,jour:food.jours[0]});assert.equal(r.compte('A').rows[ds[0]].r,0)});
test('semaine passée conservée et nouvelle semaine distincte',async()=>{let {r}=runtime();let prev=clone(track);prev.sem=7;prev.jours=jours.map(x=>({...x,date:R.ajoute(x.date,-7)}));prev.validations[0]=true;await observe(r,'A',{a:'tracking'},prev);await observe(r,'A',{a:'tracking'},track);assert.equal(r.compte('A').rows[prev.jours[0].date].t,2);assert.equal(r.compte('A').rows[ds[0]].t,0)});
test('isolation A/B, stockage sans jeton ni poids ou aliments, restauration',async()=>{let {r,mem}=runtime();let t=clone(track);t.v[0][0]=123.456;t.validations[0]=true;await observe(r,'SECRET-A',{a:'tracking'},t);await observe(r,'SECRET-B',{a:'tracking'},track);assert.equal(r.compte('SECRET-A').rows[ds[0]].t,2);assert.equal(r.compte('SECRET-B').rows[ds[0]].t,0);assert.equal(mem.size,4);assert.equal([...mem.keys()].filter(k=>k.endsWith(':mensuel23')).length,2);assert(!JSON.stringify([...mem]).includes('SECRET'));assert(!JSON.stringify([...mem]).includes('123.456'));let z=runtime(mem).r;await z.compte('SECRET-A').ready;assert.equal(z.compte('SECRET-A').rows[ds[0]].t,2)});
test('stockage bloqué : fonctionnement mémoire sans erreur',async()=>{let {r}=runtime(new Map(),false);await observe(r,'A',{a:'tracking'},track);assert.equal(r.compte('A').rows[ds[0]].t,0);assert.equal(r.compte('A').durable,false)});
test('navigation du calendrier, détail et marquage de repos local sans écriture API',async()=>{
 const root={TextEncoder,crypto:require('node:crypto').webcrypto,localStorage:{getItem:()=>null,setItem:()=>{}},document:{activeElement:null}};
 let ctx={window:root,Intl,Date,Map,Set,Promise,Array,Object,Number,JSON,String,RegExp};vm.createContext(ctx);vm.runInContext(src('regularite.js'),ctx);
 let r=root.NK_REGULARITE,html='',elements={},calls=[];
 const make=(key,date)=>({dataset:date?{rcDate:date}:{},focus(){},onclick:null});
 const el={isConnected:true,contains:()=>false,querySelector(q){return elements[q]||null},querySelectorAll(q){return q==='[data-rc-date]'?Object.values(elements).filter(x=>x.dataset.rcDate):[];}};
 Object.defineProperty(el,'innerHTML',{get:()=>html,set:x=>{html=x;elements={};for(const k of ['prev','next','repos','retry'])if(x.includes('data-rc-'+k))elements['[data-rc-'+k+']']=make(k);for(const m of x.matchAll(/data-rc-date="(\d{4}-\d{2}-\d{2})"/g))elements['[data-rc-date="'+m[1]+'"]']=make(m[1],m[1]);}});
 r.mount(el,'A',async q=>{calls.push(q.a);let rep=q.a==='tracking'?track:food;await r.observer('A',q,rep,r.debut(q));return rep;});
 await r.compte('A').ready;await new Promise(ok=>setImmediate(ok));await new Promise(ok=>setImmediate(ok));
 assert.match(html,/Mon calendrier de régularité/);assert.match(html,/Non renseigné/);elements['[data-rc-repos]'].onclick();assert.match(html,/Retirer mon indication de repos/);assert.equal(r.compte('A').rows[today].repos,true);
 elements['[data-rc-prev]'].onclick();assert.match(html,/Données indisponibles/);elements['[data-rc-next]'].onclick();assert.match(html,/Retirer mon indication de repos/);elements['[data-rc-repos]'].onclick();assert.equal(r.compte('A').rows[today].repos,false);assert.deepEqual(calls,['tracking','repas']);
});
test('simulateur Alpha et Bravo proposent des validations différentes',()=>{
 let box={location:{pathname:'/qa/client.html',search:'?lot=18'},document:{addEventListener(){}},navigator:{},structuredClone,Date,Map,Response,setTimeout};box.window=box;vm.createContext(box);vm.runInContext(src('qa/mock.js'),box);
 let api=box.NK_QA,k=Object.keys(api.accounts);let a=api.handle({a:'tracking',k:k[0]}),b=api.handle({a:'tracking',k:k[1]});assert.equal(a.validations[0],true);assert.equal(b.validations[0],false);assert.equal(a.v[2][6],'Repos');assert.equal(b.v[1][6],'Repos');
});
test('intégration QA uniquement, versions concordantes et requêtes en lecture',()=>{for(const f of ['index.html','qa/client.html','sw.js'])for(const j of ['regularite','roadmap','app'])assert(src(f).includes(j+'.js?v='+(j==='app'?'lot29f':'lot28a')));assert(!src('index.html').includes('qa/mock'));assert(!src('sw.js').includes('qa/mock'));assert(src('app.js').includes('regSeq && body.k===TOKEN'));assert(src('roadmap.js').includes('NK_REGULARITE?.mountTraining'));assert(src('regularite.js').includes("['tracking','repas'].map"));assert(!src('regularite.js').includes('photo_'));});
test('calendrier training : date de saisie confirmée, statut, multi-séances, isolation, futur et repos distingués',async()=>{
 const {r,mem}=runtime();const d={semaine:8,seances:[{i:0,titre:'Push'},{i:1,titre:'Pull'}],donnees:{0:{exos:[{series:[{reps:10},{reps:null}]}]},1:{exos:[{series:[{reps:null}]}]}}};
 const p={s:0,sem:8,dateTraining:R.ajoute(today,-1),cells:[{c:'reps',v:10,avant:''}]};
 await r.noterTraining('A',d,p);let c=r.compte('A');let j=r.lireTraining(c);
 assert.equal(r.trainingDay(j,p.dateTraining,today).state,'partiel');
 d.donnees[0].exos[0].series[1].reps=12;await r.noterTraining('A',d,{...p,dateTraining:today});
 d.donnees[1].exos[0].series[0].reps=9;await r.noterTraining('A',d,{...p,s:1,dateTraining:today});
 j=r.lireTraining(c);assert.equal(r.trainingDay(j,today,today).list.length,2);
 assert.equal(r.trainingDay(j,p.dateTraining,today).state,'partiel');
 assert.equal(Object.values(j.events).filter(e=>e.status==='complet').length,2);
 assert.equal(r.trainingDay(j,R.ajoute(today,1),today).state,'futur');
 assert.equal(r.trainingDay(j,R.ajoute(today,-2),today).state,'inconnu');
 assert.equal(r.trainingDay({events:{},observed:{[p.dateTraining]:true}},p.dateTraining,today).state,'repos');
 await r.compte('B').ready;assert.equal(Object.keys(r.lireTraining(r.compte('B')).events).length,0);
 const restored=runtime(mem).r;await restored.compte('A').ready;assert.equal(restored.trainingDay(restored.lireTraining(restored.compte('A')),today,today).list.length,2);
 d.donnees[1].exos[0].series[0].reps=null;await r.noterTraining('A',d,{...p,s:1,dateTraining:today,cells:[{c:'reps',v:'',avant:9}]});
 assert.equal(r.trainingDay(r.lireTraining(c),today,today).list.length,1);
});
(async()=>{for(const [n,f] of tests){await f();console.log('PASS '+n);}console.log('TOTAL '+tests.length+' PASS')})().catch(e=>{console.error(e);process.exitCode=1;});

