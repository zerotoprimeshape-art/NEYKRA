const assert=require('node:assert/strict'),fs=require('fs'),{test}=require('node:test'),vm=require('vm');
const api=require('../recettes-visuels.js'),src=path=>fs.readFileSync(path,'utf8');
test('42 entrées uniques avec les deux WebP et quantités valides',()=>{
 assert.equal(api.entries.length,42);assert.equal(new Set(api.entries.map(x=>x.c)).size,42);
 for(const e of api.entries){assert(e.portions>=1);for(const b of [false,true]){const path=api.resolve(e,b);assert(path);const image=fs.readFileSync(path);assert.equal(image.toString('ascii',0,4),'RIFF');assert.equal(image.toString('ascii',8,12),'WEBP');assert(image.length<300000);}}
});
test('Identités et variantes : ni recette privée, ni homonyme, ni ID inconnu',()=>{
 const a=api.entries.find(x=>x.c===24),b=api.entries.find(x=>x.c===560);assert.notEqual(api.resolve(a),api.resolve(b));
 assert.equal(api.resolve({...a,c:560}), '');assert.equal(api.resolve({...a,pe:true}), '');
 assert.equal(api.resolve({...a,photo:'private'}),'');assert.equal(api.resolve({...a,titreCatalogue:'autre'}),'');assert.equal(api.resolve({...a,titreCatalogue:undefined}),'');
 assert.equal(api.resolve({...a,c:99999}),'');assert.equal(api.resolve(null),'');
});
test('Insertion dans catalogue et fiche, fallback et épinglage cache',()=>{
 const env={window:{NK_RECETTES_VISUELS:api},document:{createElement:()=>({}),head:{appendChild(){}}}};
 vm.createContext(env);vm.runInContext(src('recettes.js').replace(/\}\)\(\);\s*$/,'window.qa={photoCatalogue};})();'),env);
 const a={...api.entries[0],img:'source 123'};
 assert.match(env.window.qa.photoCatalogue(a,false),/4-480.webp/);assert.match(env.window.qa.photoCatalogue(a,true),/4-1200.webp/);
 assert.match(env.window.qa.photoCatalogue(a,true),/source%20123/);assert.match(env.window.qa.photoCatalogue({...a,pe:true},true),/drive.google.com/);
 for(const p of ['index.html','qa/client.html','sw.js']){assert(src(p).includes('recettes-visuels.js?v=rec08a'));assert(src(p).includes('recettes.js?v=recspeed1'));}
 assert(!src('sw.js').includes('7680'));assert(!src('sw.js').includes('4-480.webp'));
});

