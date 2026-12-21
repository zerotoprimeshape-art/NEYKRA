const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{test}=require('node:test');
const src=p=>fs.readFileSync(p,'utf8');
const env={window:{},document:{createElement:()=>({}),head:{appendChild(){}}}};
const js=src('recettes.js');
vm.createContext(env);
vm.runInContext(js.replace(/\}\)\(\);\s*$/,'window.qa={valeurMacro,ficheMacros,alimentFiche,unite};})();'),env);
const {valeurMacro,ficheMacros,alimentFiche,unite}=env.window.qa;
test('Macros inconnues explicites, vrais zéros conservés, décimales françaises',()=>{
 for(const x of [undefined,null,'',' ',NaN,Infinity,-1,'—','NaN',true,'12 g'])assert.equal(valeurMacro(x),null);
 for(const [a,b] of [[0,0],['0',0],['57,4',57.4],[' 9.1 ',9.1],[12.5,12.5]])assert.equal(valeurMacro(a),b);
 const h=ficheMacros({k:0,p:44,g:'57,4',l:null,f:undefined});
 assert.equal((h.match(/class="nt-/g)||[]).length,5);
 assert.match(h,/Calories : 0 kcal/);assert.match(h,/Glucides : 57,4 g/);assert.match(h,/Lipides : non renseigné/);assert.match(h,/Fibres : non renseigné/);assert(!h.includes('NaN'));
});
test('Notes distinctes, libellé original et unités intacts, vraie carotte préservée',()=>{
 const r={al:'Pain complet tranché — 4 tranches',note:'4 tranches',q:100};
 assert.equal(alimentFiche(r).nom,'Pain complet tranché');assert.equal(alimentFiche(r).note,'4 tranches');
 assert.equal(r.al,'Pain complet tranché — 4 tranches');
 assert.equal(alimentFiche({al:'Carotte crue'}).nom,'Carotte crue');
 assert.equal(alimentFiche({al:'Fromage en tranches — MARQUE',note:'2 tranches'}).nom,'Fromage en tranches — MARQUE');
 assert.equal(unite('Œuf (1 = 1 œuf)'), ''); assert.equal(unite('Pain'), ' g');assert(!js.includes('🥕 Ingrédients'));
});
test('Palette identique à Repas/Plan, contrôles et identité API inchangés',()=>{
 for(const c of ['#ffe9a9','#fac9c9','#b6e2d3','#d8c9f1','#cde3c3']){assert(js.includes(c));assert(src('nutrition.js').includes(c));}
 for(const id of ['rc-cuisine','rc-po','rc-pos','rc-cuit','rc-nb','rc-cru','rc-servi','rc-photo-balance','rc-qs','rc-ret','rc-fav','rc-visuel','rc-proposer'])assert(js.includes('id="'+id+'"'));
 assert(js.includes("a:'recette_qte',n:f.n,q:q"));assert(js.includes("a:'recette_portions',n:f.n,po:Number(po.value)"));assert(js.includes('if(!encoreActif())return;'));
 for(const f of ['index.html','qa/client.html','sw.js'])assert(src(f).includes('recettes.js?v=recspeed1'));
 assert(src('qa/client.html').includes('mock.js?v=rec08a'));
});
test('Poids balance : méthode et contrôle de saisie conservés',()=>{
 assert.equal(env.window.NK_POIDS_BALANCE(' 1,25 kg '),1250);
 assert.equal(env.window.NK_POIDS_BALANCE('500 g 700 g'),null);
 assert.equal(env.window.NK_POIDS_BALANCE('abc'),null);
});

