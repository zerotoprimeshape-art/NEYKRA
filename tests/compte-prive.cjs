const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const cloud=new Map();
const token=()=>crypto.randomUUID().replaceAll('-','');
const a=token(),b=token();
const source=f=>fs.readFileSync(require('node:path').join(__dirname,'..',f+'.js'),'utf8');
const read=(k,storage)=>JSON.parse(storage.get(k)||'null');
async function device(t,db=new Map(),width=390){
 db.set('nk_token',JSON.stringify(t));
 const d={crypto,TextEncoder,TextDecoder,atob,btoa,Event,StorageEvent:Event,innerWidth:width,location:{search:'',hash:'#k='+t},
 navigator:{onLine:true},addEventListener(){},dispatchEvent(){},document:{addEventListener(){}},setInterval(){},clearInterval(){},
 localStorage:{get length(){return db.size},key:i=>[...db.keys()][i],setItem:(k,v)=>db.set(k,String(v)),getItem:k=>db.get(k)??null,removeItem:k=>db.delete(k)}};
 d.window=d;d.NK_RGPD={suiviAutorise:id=>id===t&&d.authorized!==false};vm.createContext(d);
 for(const f of ['compte-prive','regularite','portions','brouillons'])vm.runInContext(source(f),d);
 const k=x=>d.NK_PRIVATE.key('nk_'+x);
 const api=async q=>{
  assert.equal(q.a,'prive_v1');
  if(!cloud.has(t))cloud.set(t,{ok:true,key:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64'),data:'',rev:'0'});
  const o=cloud.get(t);if(q.op==='read')return {...o};
  assert(!JSON.stringify(q).includes(t));assert(!q.data.includes('Exemple'));
  if(d.fail)throw Error('offline');
  if(d.stale){d.stale=false;o.rev=token()}
  if(q.rev!==o.rev)throw {err:'SYNC_CONFLICT'};
  if(d.late)d.late();
  o.rev=token();o.data=q.data;return {ok:true,rev:o.rev};
 };
 const st=await d.NK_PRIVATE.start(t,api,()=>true,()=>{},()=>1);
 const actions={};st.detail((tag,txt)=>actions[txt]={style:{}},()=>{});
 assert(!actions['Activer la sauvegarde']);
 const enable=()=>st.run(true);
 return {d,db,st,k,enable,get:n=>read(k(n),db),put:(n,v)=>db.set(k(n),JSON.stringify(v)),save:()=>st.run(true)};
}
(async()=>{
 const A=await device(a);assert.equal(A.st.status(),'');assert(!cloud.get(a).data);
 A.put('rcp_fav_v3',['Exemple']);A.db.set(A.k('rcp_cat_v3'),'pd');
 A.put('courses_v2',{v:1,manual:[{id:'m:1',n:'Exemple'}],plan:[{jour:'dimanche'}],jours:['dimanche'],coches:['m:1'],retires:[]});
 A.put('kn_rep',{test:2});A.put('outils',{t:{test:1}});A.put('theme_v3','test');
 A.d.NK_DRAFT.context(a,1);A.d.NK_DRAFT.save('repas','id',{value:'Essai'});
 A.d.NK_PORTIONS.store(A.d.localStorage,a).enregistrer('id','Exemple',120);
 await A.d.NK_REGULARITE.noterSavoir(a,1,'test','quiz');
 A.db.set('nk_kn_rep','{"other":1}');A.db.set('nk_achat','{"other":2}');
 const hash=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a))).toString('hex');
 const title='nk_ph_titrenk_bilan18:'+hash;A.db.set(title,'"Titre test"');
 await A.enable();assert.equal(A.st.status(),'');
 const B=await device(b,new Map(A.db),412);assert.equal(B.get('kn_rep'),null);B.put('rcp_fav_v3',['B']);await B.enable();
 const C=await device(a,new Map(),768),D=await device(b,new Map(),390);
 await C.enable();await D.enable();assert.deepEqual(D.get('rcp_fav_v3'),['B']);assert.equal(D.get('kn_rep'),null);
 assert.deepEqual(C.get('rcp_fav_v3'),['Exemple']);assert.equal(C.db.get(title),'"Titre test"');
 assert.equal(C.get('courses_v2').plan,null);assert.deepEqual(C.get('courses_v2').coches,['m:1']);
 assert.equal(C.get('outils').t.test,1);assert.equal(C.get('portions_v1')[0].q,120);
 C.d.NK_DRAFT.context(a,1);assert.equal(C.d.NK_DRAFT.get('repas','id').data.value,'Essai');
 assert.equal((await C.d.NK_REGULARITE.resumeMensuel(a,{start:1,end:4})).connaissances.quiz,1);
 C.d.navigator.onLine=false;C.put('rcp_fav_v3',['Exemple','C']);C.st.tick();assert(C.st.status());
 A.put('rcp_fav_v3',['Exemple','A']);await A.save();C.d.navigator.onLine=true;await C.save();await A.save();
 assert.deepEqual(A.get('rcp_fav_v3'),['Exemple','A','C']);
 A.db.set(title,'"Modif 1"');C.db.set(title,'"Modif 2"');await A.save();await C.save();
 assert.equal(C.st.status(),'À vérifier');await C.st.resolve('title',true);assert.equal(C.db.get(title),'"Modif 1"');
 C.d.fail=true;C.put('kn_rep',{test:1});await C.save();assert.equal(C.st.status(),'À réessayer');
 C.d.fail=false;C.d.stale=true;await C.save();assert.equal(C.st.status(),'À réessayer');await C.save();
 await A.save();assert.equal(A.get('kn_rep').test,1);
 C.put('kn_lus',{a:1});C.d.late=()=>C.put('kn_lus',{a:1,b:2});await C.save();assert.equal(C.st.status(),'En attente');C.d.late=null;await C.save();await A.save();assert.equal(A.get('kn_lus').b,2);
 const rev=cloud.get(a).rev;
 A.d.authorized=false;A.st.checkAccess();A.put('kn_seed',3);await A.save();assert.equal(cloud.get(a).rev,rev);
 const paused=token(),store=new Map();
 const h=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(paused))).toString('hex');
 store.set('nk_cloud2:'+h+':choice','no');const off=await device(paused,store);
 await off.save();assert(!cloud.has(paused));assert.equal(off.st.status(),'Local');
 A.d.authorized=true;A.db.set('nk_token',JSON.stringify(b));A.put('kn_seed',2);await A.save();assert.equal(cloud.get(a).rev,rev);
 const bad=cloud.get(b);bad.data=cloud.get(a).data;await B.save();assert.equal(B.st.status(),'À réessayer');assert.deepEqual(B.get('rcp_fav_v3'),['B']);
 console.log('OK 2 comptes, 4 contextes, consentement, isolation, reprise, conflit, hors ligne, révision, écritures concurrentes, intégrité');
})().catch(e=>{console.error(e);process.exitCode=1});
