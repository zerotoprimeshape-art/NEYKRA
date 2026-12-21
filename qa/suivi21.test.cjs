const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const sandbox={window:{addEventListener(){},visuelsPhotos:{photosJalon:(list,sem)=>Object.fromEntries(list.filter(p=>p.jalon===sem&&p.id).map(p=>[p.pose,p]))}},document:{createElement(){return {}},head:{appendChild(){}}}};
vm.runInNewContext(src('aujourdhui.js'),sandbox);
const {rappelPhotos,calendrier}=sandbox.window.NK_AUJOURDHUI;
const fri=calendrier(new Date('2027-02-26T08:00:00+01:00')),sat=calendrier(new Date('2027-02-27T08:00:00+01:00'));
assert.equal(fri.nom,'vendredi');assert.equal(sat.nom,'samedi');
for(const sem of [8,16,24]){
 const photos=Array.from({length:4},(_,i)=>({id:String(i),pose:String(i),jalon:sem}));
 assert.match(rappelPhotos(sem,fri,{photos:[]},true).titre,/aujourd’hui/);
 assert.match(rappelPhotos(sem,sat,{photos:photos.slice(0,2)},true).texte,/2 photos/);
 assert.equal(rappelPhotos(sem,sat,{photos},true),null);
 assert.equal(rappelPhotos(sem,fri,{photos},true),null);
 assert.equal(rappelPhotos(sem,sat,null,true),null);
 assert.equal(rappelPhotos(sem,sat,{photos:[]},false),null);
 assert.equal(rappelPhotos(sem,{nom:'dimanche'},{photos:[]},true),null);
 assert.match(rappelPhotos(sem,sat,{photos:photos.map(p=>({...p,jalon:sem-8}))},true).texte,/4 photos/);
}
assert.equal(rappelPhotos(7,fri,{photos:[]},true),null);
const app=src('app.js');
const f=app.slice(app.indexOf('  function texteBilan'),app.indexOf('  function lireBilanLocal'));
const v=vm.runInNewContext(f+';reponsesConfirmees');
const rep=Array(11).fill('');rep[3]='01';rep[6]='Événements : Vacances ; Horaires inhabituels\nPrécision : du 5 au 9';
const ok=rep.slice();ok[3]=1;assert.equal(v(rep,ok),true);ok[6]='';assert.equal(v(rep,ok),false);assert.equal(v(rep,[]),false);
const ev={};const ret=[];let calls=0;
const ctx={TOKEN:'fake',accesIncertain:true,S:{},navigator:{onLine:true},document:{hidden:false,addEventListener:(k,fn)=>ev[k]=fn},window:{addEventListener:(k,fn)=>ev[k]=fn},setTimeout:(fn,delay)=>{ret.push({fn,delay});return ret.length},clearTimeout(){},charger(){calls++},verificationAcces:null};
vm.createContext(ctx);
vm.runInContext(app.slice(app.indexOf('  var repriseAccesTimer'),app.indexOf('  window.NK_ACCESS_READY')),ctx);
ctx.planifierRepriseAcces(false);assert.equal(ret.at(-1).delay,5000);ret.at(-1).fn();assert.equal(calls,1);
ctx.accesIncertain=false;ctx.planifierRepriseAcces(true);assert.equal(ret.length,1); // real refusal: no automatic retry
ctx.accesIncertain=true;ctx.document.hidden=true;ctx.planifierRepriseAcces(false);assert.equal(ret.length,1);
ctx.document.hidden=false;ev.visibilitychange();assert.equal(ret.at(-1).delay,0);
for(const n of ['index.html','qa/client.html','sw.js']){assert.match(src(n),/app\.js\?v=suivi21a/);assert.match(src(n),/aujourdhui\.js\?v=suivi21a/)}
console.log('OK rappels S8/16/24, photos complètes/partielles, jours, confirmation des 11 réponses, reconnexion bornée, cache.');
