const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../recettes.js'),'utf8');
const segment=src.slice(src.indexOf('  var fiches ='),src.indexOf('  // L\'ancien stockage'));
let now=1000,ready=true,calls=0,resolvers=[];
const c={Map,Promise,Date:{now:()=>now},setTimeout,clearTimeout,window:{NK_ACCESS_READY:()=>ready}};
vm.createContext(c);vm.runInContext(segment,c);
const o={scope:'A',actif:()=>true,api:()=>{calls++;return new Promise(resolve=>resolvers.push(resolve));}};
const f={n:'Crêpe',ing:[{q:20,al:'Farine'}],prep:'Mélanger'};
async function run(){
c.S.o=o;
const a=c.lireFiche(o,'Crêpe'),b=c.lireFiche(o,'Crêpe');assert.equal(a,b);
await Promise.resolve();assert.equal(calls,1);resolvers.shift()(f);await a;
assert.equal((await c.lireFiche(o,'Crêpe')).ing[0].q,20);assert.equal(calls,1);
now+=30001;const d=c.lireFiche(o,'Crêpe');await Promise.resolve();assert.equal(calls,2);resolvers.shift()(f);await d;
c.videFiches();const e=c.lireFiche(o,'Crêpe');await Promise.resolve();assert.equal(calls,3);
const autre={...o,scope:'B'};c.S.o=autre;c.videFiches();resolvers.shift()(f);await assert.rejects(e);
const z=c.lireFiche(autre,'Crêpe');await Promise.resolve();resolvers.shift()({...f,ing:[{q:40}]});await z;assert.equal((await c.lireFiche(autre,'Crêpe')).ing[0].q,40);
ready=false;await assert.rejects(c.lireFiche(autre,'Crêpe'));ready=true;
c.videFiches();const err=c.lireFiche(autre,'Crêpe');await Promise.resolve();resolvers.shift()({n:'Autre',ing:[]});await assert.rejects(err);assert.equal(c.fiches.size,0);
for(let i=0;i<20;i++)c.gardeFiche(autre,String(i),{n:String(i)});assert.equal(c.fiches.size,8);
console.log('PASS : dédoublonnage, cache 30 s, invalidation, isolement, refus accès, format, capacité');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
