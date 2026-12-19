const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),crypto=require('node:crypto');
const code=fs.readFileSync(require('node:path').join(__dirname,'../apps-script/Soutien.gs'),'utf8');
const storage=new Map(),props={getProperty:k=>storage.get(k)||null,setProperty:(k,v)=>storage.set(k,v),getProperties:()=>Object.fromEntries(storage),deleteProperty:k=>storage.delete(k)};
function runtime(){
 const box={PropertiesService:{getScriptProperties:()=>props},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},Utilities:{formatDate:()=> '2026-12-19',getUuid:()=>crypto.randomUUID()},hash_:x=>crypto.createHash('sha256').update(x).digest('hex')};vm.createContext(box);vm.runInContext(code,box);return box.soutienJournee_;
}
const a={id:'fakeA',nom:'Alpha'},b={id:'fakeB',nom:'Bravo'},c={id:'',coach:true};
let r=runtime(),q=(who,a,extra={})=>r(who,{a,...extra});
assert.equal(q(null,'soutien_signaler').err,'ACCES');
assert.equal(q(c,'soutien_signaler').err,'ACCES');
assert.equal(q(a,'coach_soutien_liste').err,'ACCES');
assert.equal(q(a,'soutien_signaler',{ref:'fakeB'}).err,'ACCES');
assert.equal(q(a,'soutien_signaler',{id:'fakeB'}).err,'ACCES');
assert.equal(q(a,'soutien_etat').recu,false);
assert(q(a,'soutien_signaler').recu);
assert(q(a,'soutien_signaler').deja);
assert.equal(q(b,'soutien_etat').recu,false);
assert(q(b,'soutien_signaler').recu);
r=runtime(); // nouvelle exécution (stockage persistant)
let l=q(c,'coach_soutien_liste').alertes;
assert.equal(l.length,2);
assert.equal(q(a,'coach_soutien_traiter',{id:l[1].id}).err,'ACCES');
assert(q(c,'coach_soutien_traiter',{id:l[0].id}).traite);
assert(q(c,'coach_soutien_traiter',{id:l[0].id}).traite);
assert.equal(q(c,'coach_soutien_liste').alertes.length,1);
assert(q(a,'soutien_etat').recu);
assert(q(a,'soutien_signaler').deja);
assert.equal(q(c,'coach_soutien_liste').alertes.length,1);
assert.equal(q(c,'coach_soutien_traiter',{id:'unknown'}).err,'ACCES');
console.log('PASS 19 assertions serveur : authentification, isolation, attribution, idempotence, persistance, traitement');
