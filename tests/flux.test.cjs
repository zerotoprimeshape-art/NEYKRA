'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8');
const lib=require('../synchronisation.js'),steps=require('../tracking-activite-v3.js');
const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
assert(lib.durable(storage,'file',[1],false));
assert(!lib.durable({...storage,setItem(){}},'file',[2],false));
assert.equal(mem.get('file'),'[1]');
assert(lib.durable(storage,'file',[],true));
const draft=require('../brouillons.js').create(storage);
draft.context('alpha',1);assert(draft.save('repas','1',{q:17}));
draft.context('beta',1);assert(!draft.get('repas','1'));
draft.context('alpha',1);assert.equal(draft.get('repas','1').data.q,17);
const app=read('app.js');
const calc=read('roadmap.js');
const context={};
vm.runInNewContext(calc.slice(calc.indexOf('  function longueurPas('),calc.indexOf('  // Activités et préférences')),context);
for(const [h,rate] of [[167,null],[180,.04],[null,null]]){
 const total=context.calculActivite({total:10000,base:0,parPas:rate},65,0,1,0,h).kcal;
 const e=steps.estimate({champs:[{c:'I'},{c:'P'}],v:[[65,10000]]},0,{parPas:total/10000,pasCible:10000});
 assert.equal(e.pas,Math.round(total));assert.equal(e.pas,e.target);
}
const p={navigator:{connection:{}},document:{head:{append(x){p.links.push(x)}},createElement:()=>({remove(){}})},links:[],Image:class{}};
vm.runInNewContext(app.slice(app.indexOf('  function ytId('),app.indexOf('  // Une entrée par vidéo'))+app.slice(app.indexOf('  const lecteursPrepares='),app.indexOf('  function prechargerIllustration(')),p);
const video='https://youtu.be/aaaaaaaaaaa';
p.navigator.connection.saveData=true;p.prechargerVideo({video});assert(!p.links.length);
p.navigator.connection.saveData=false;p.prechargerVideo({video});p.prechargerVideo({video});
assert.equal(p.links.length,1);assert.equal(p.links[0].rel,'prefetch');
let writes=0,released=0,rows=[[],[]],fail=false;
const d={ok:true,sem:'2',jours:[{date:'01/02/2027'}],validations:[false],v:[[]],champs:['Q','R','AA','AB'].map((c,i)=>({c,y:i%2?'num':'list',o:[i?'Yoga':'Tapis']}))};
const srv={tracking17Lire_:()=>d,verrouClient_:()=>({waitLock(){},releaseLock(){released++}}),Utilities:{formatDate:()=>d.jours[0].date},
 trkLigne0_:()=>10,q_:()=>"'Tracking'!",nomFeuille_:()=>'',trk17APlat_:s=>s==='Plat',trkValeur_:(_,v)=>v,
 SHEETS_:{Spreadsheets:{Values:{batchGet:()=>({valueRanges:rows.map(r=>({values:[r]}))}),batchUpdate:b=>{
 assert.equal(b.valueInputOption,'RAW');assert.equal(b.data.map(a=>a.range).join(),"'Tracking'!Q14:R14,'Tracking'!AA14:AB14");
 if(fail)throw Error('offline');writes++;rows=b.data.map(x=>x.values[0]);
 }}}}};
vm.runInNewContext(read('server/ActivitesLot.gs'),srv);
const req={date:d.jours[0].date,sem:'2',j:0,items:[{nom:'Tapis',min:10},{nom:'Yoga',min:15}]};
const run=(q={})=>srv.nkSportsLot_('fiction',{...req,...q});
for(const q of [{date:'02/02/2027'},{sem:3},{j:-1},{items:[req.items[0],req.items[0]]},{items:[req.items[0],{nom:'Yoga',min:0}]},{items:[{nom:'autre',min:10}]}])assert(!run(q).ok);
d.validations[0]=true;assert(!run().ok);d.validations[0]=false;
d.champs[1].l=true;assert(!run().ok);d.champs[1].l=false;
rows[1]=['=A1'];assert(!run().ok);rows[1]=[];
fail=true;assert.throws(()=>run(),/offline/);assert.equal(writes,0);fail=false;
assert(run().ok);assert(run().ok);assert.equal(writes,1);assert.equal(released,11);
const can=app.slice(app.indexOf('window.NK_RELEASE_SAFE ='),app.indexOf('  setTimeout(function () { if (window.nkMsgInit'));
const safe={window:{},S:{tab:'aujourdhui',accueilVerifie:true,pending:[]},CR:{},NB:false,enCours:false,seanceAReprendre:()=>false,document:{querySelector:()=>null},bilanLocal:{}};
vm.runInNewContext(can,safe);
const ok=safe.window.NK_RELEASE_SAFE;
assert(ok());safe.S.tab='logbook';assert(!ok());safe.S.tab='repas';assert(!ok());safe.S.tab='aujourdhui';
safe.seanceAReprendre=()=>true;assert(!ok());safe.seanceAReprendre=()=>false;
safe.window.NK_REPAS_PENDING=()=>1;assert(!ok());safe.window.NK_REPAS_PENDING=()=>0;assert(ok());
console.log('OK stockage, reprise, pas, vidéo, lot serveur simulé, garde de mise à jour');
const timers=[];
const book={window:{NK_SYNC:lib,addEventListener(){}},document:{addEventListener(){}},S:{pending:[],s:1,data:{semaine:2,exos:[{nom:'Exercice',e:0,series:[{n:1}]}]}},
 localStorage:storage,cleFileLogbook:()=> 'training',cacheSauve(){},enPause:()=>false,vider(){},setTimeout(fn,ms){timers.push(ms);return 1}};
vm.runInNewContext(app.slice(app.indexOf('  function sauver(cells)'),app.indexOf('  function etatLogbook(')),book);
book.sauver([{e:0,n:0,c:'kg',avant:20,v:22}]);
assert.equal(JSON.parse(mem.get('training'))[0].cells[0].v,22);
book.sauver([{e:0,n:0,c:'kg',avant:22,v:24},{e:0,n:0,c:'reps',v:10}]);
const queued=JSON.parse(mem.get('training'));
assert.equal(queued.length,1);assert.equal(queued[0].cells.length,2);
assert.equal(queued[0].cells[0].avant,20);assert.equal(queued[0].cells[0].v,24);
assert.deepEqual(timers,[240]);console.log('OK file locale et regroupement Logbook');
