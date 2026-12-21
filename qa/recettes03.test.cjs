const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const src=p=>fs.readFileSync(p,'utf8');
const env={RCP_SLOTS:[940],rcpNomNet_:s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()};
vm.createContext(env);vm.runInContext(src('apps-script/RecettesCatalogue03.gs'),env);
const m={n:'Snack pomme cannelle protéiné',t:'pd',prep:'Laver la pomme. Mélanger et servir.',tp:3,tc:0,tpSet:true,tcSet:true,signature:'yaourt|pomme'};
const old={prep:'',signature:'yaourt|pomme',tp:0,tc:0,tpSet:false,tcSet:false};
function run(over={},b=old,meta=m,ancien={tp:8,tc:8,e:['Ancienne étape']}){return env.rcp03Applique_({n:'Snack Pomme canelle protéiné',t:'dj',c:62,tp:b.tp,tc:b.tc,po:2,k:233,ing:[{al:'Pomme',q:145}],...over},b,meta,true,ancien);}
let f=run();assert.equal(f.n,'Snack Pomme canelle protéiné');assert.equal(f.titreCatalogue,m.n);assert.equal(f.t,'pd');assert.equal(f.prep,m.prep);assert.equal(f.et.length,0);assert.equal(f.tc,0);assert.equal(f.tt,3);assert.equal(f.po,2);assert.equal(f.k,233);assert.equal(f.ing[0].q,145);
f=run({}, {...old,prep:'Mon adaptation personnelle.',tp:2,tc:0,tpSet:true,tcSet:true});assert.equal(f.prep,'Mon adaptation personnelle.');assert.equal(f.tc,0);assert.equal(f.tt,2);
f=run({pe:1,c:940,t:'pd'}, {...old,prep:'Ma recette perso',tp:2,tc:0,tpSet:true,tcSet:true});assert.equal(f.titreCatalogue,undefined);assert.equal(f.prep,'Ma recette perso');assert.equal(f.tc,0);
f=run({n:'Autre recette'},old);assert.equal(f.titreCatalogue,undefined);assert.equal(f.et[0],'Ancienne étape');
f=run({}, {...old,signature:'thon|pain'});assert.equal(f.prep,'');assert.equal(f.et.length,0);assert.equal(f.prepAConfirmer,true);
assert.equal(env.rcp03Type_('dv','Pain aux graines'),'pd');assert.equal(env.rcp03Type_('dv','Autre'),'dj');assert.equal(env.rcp03Temps_(0),true);assert.equal(env.rcp03Temps_(''),false);assert.equal(env.rcp03Temps_(' '),false);
const js=src('recettes.js');assert(!js.includes("['tous', 'Toutes']"));assert(!js.includes("['dv', 'Divers']"));assert(js.includes("categorie(f)!==S.categorie"));assert(js.includes("CF+':'+scope"));assert(src('repas.js').includes('favoris?.(R.scope)'));
for(let p of ['index.html','qa/client.html','sw.js'])for(let x of ['recettes.js','recettes-partage.js','repas.js'])assert(src(p).includes(x+'?v='+(x==='recettes.js'?'recspeed1':'rec03a')));
console.log('PASS : alias stable, priorité texte local/maître, cuisson 0, signature différente, données client inchangées, catégories, cache et favoris isolés');

