const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../capacite.js','utf8');
function monter(serveur){
 const appels=[],w={NEKRA_API:'x'};
 const c=vm.createContext({window:w,Promise,JSON,Math:Object.assign(Object.create(Math),{random:()=>0,min:Math.min}),Object,Error,DOMException,Array,clearTimeout,setTimeout:(f,ms)=>setTimeout(f,Math.min(ms,30)/10),
  fetch:async(u,o)=>{const b=JSON.parse(o.body);appels.push(b);const r=await serveur(b,appels.length);return{text:async()=>typeof r==='string'?r:JSON.stringify(r)};}});
 vm.runInContext(src,c);return{cap:w.NK_CAPACITE,appels};
}
const un=b=>({ok:true,a:b.a});
const nouveau=b=>b.a==='lot'?{ok:true,r:b.l.map(un)}:un(b);
const L=['repas','tracking','plan','physio','sante','bilan','protocole'];
test('sept lectures partent en un seul lot, chacune reçoit sa réponse',async()=>{
 const {cap,appels}=monter(nouveau),r=await Promise.all(L.map(a=>cap.envoyer({a,k:'K'})));
 assert.deepEqual(r.map(x=>x.a),L);assert.equal(appels.length,1);assert(appels.every(b=>b.a==='lot'&&b.l.every(x=>!('k' in x))));
});
test('les écritures et le programme ne sont jamais regroupés',async()=>{
 const {cap,appels}=monter(nouveau);await Promise.all([{a:'tout'},{a:'ecrire'},{a:'tracking_ecrire'},{a:'kn_etat',op:'sauver'},{a:'aliments_perso',operation:'favori'}].map(b=>cap.envoyer({...b,k:'K'})));
 assert.equal(appels.length,5);assert(!appels.some(b=>b.a==='lot'));
});
for(const err of ['ACTION','LECTURE_SEULE'])test('repli individuel si le lot n’existe pas : '+err,async()=>{
 const {cap,appels}=monter(b=>b.a==='lot'?{ok:false,err}:un(b));const r=await Promise.all(L.map(a=>cap.envoyer({a,k:'K'})));
 assert.deepEqual(r.map(x=>x.a),L);const n=appels.length;await cap.envoyer({a:'repas',k:'K'});assert.equal(appels.length,n+1);assert.equal(appels.at(-1).a,'repas');
});
test('serveur saturé : lecture relancée, écriture jamais renvoyée',async()=>{
 const {cap,appels}=monter((b,n)=>n<3?'<html>':un(b));assert.equal((await cap.envoyer({a:'tout',k:'K'})).ok,true);assert.equal(appels.length,3);
 const x=monter(()=>'<html>');await assert.rejects(x.cap.envoyer({a:'tracking_ecrire',k:'K'}),e=>x.cap.estOccupe(e)&&e.err===undefined);assert.equal(x.appels.length,1);
});
test('relances limitées',async()=>{const {cap,appels}=monter(()=>'<html>');await assert.rejects(cap.envoyer({a:'tout',k:'K'}));assert.equal(appels.length,7);});
test('deux comptes ne partagent jamais un lot',async()=>{
 const {cap,appels}=monter(nouveau);await Promise.all(['A','B'].flatMap(k=>['repas','plan'].map(a=>cap.envoyer({a,k}))));
 assert.deepEqual(appels.map(b=>b.k).sort(),['A','B']);
});
test('délai dépassé : seule la lecture concernée échoue',async()=>{
 const {cap}=monter(async b=>{await new Promise(r=>setTimeout(r,40));return nouveau(b);}),c=new AbortController();
 const p=cap.envoyer({a:'repas',k:'K'},{signal:c.signal}),q=cap.envoyer({a:'plan',k:'K'});setTimeout(()=>c.abort(),15);
 await assert.rejects(p,e=>e.name==='AbortError');assert.equal((await q).a,'plan');
});
test('accès refusé transmis à chaque lecture',async()=>{const {cap}=monter(()=>({ok:false,err:'ACCES'}));for(const r of await Promise.all(['repas','plan'].map(a=>cap.envoyer({a,k:'K'}))))assert.equal(r.err,'ACCES');});
test('module présent dans la page, le bac à sable et le cache',()=>{for(const f of ['index.html','qa/client.html','sw.js'])assert(fs.readFileSync(__dirname+'/../'+f,'utf8').includes('capacite.js?v=lot2a'));});
test('réponse partielle : la suite est redemandée, rien n’est perdu',async()=>{
 const {cap,appels}=monter(b=>b.a==='lot'?{ok:true,r:b.l.slice(0,2).map(un)}:un(b)),r=await Promise.all(L.map(a=>cap.envoyer({a,k:'K'})));
 assert.deepEqual(r.map(x=>x.a),L);assert(appels.every(b=>b.a!=='lot'||b.p===1));
});
