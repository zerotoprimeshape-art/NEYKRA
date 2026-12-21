/* Contrôles de cohérence du guide de démarrage, sans compte ni API. */
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const root=join(__dirname,'..');
const read=f=>readFileSync(join(root,f),'utf8');
const intro=read('intro.js'), guides=read('guides.js'), repas=read('guide-repas.js'), training=read('guide-training.js');
const src=intro.slice(intro.indexOf('  function pages()'),intro.indexOf('  var TXT_FIN'));
function cards(standalone){return vm.runInNewContext(src+';pages()', {standalone:()=>standalone});}
const installed=cards(true),browser=cards(false);
assert.equal(installed.length,10); assert.equal(browser.length,11);
assert.equal(installed.at(-1).fin,1); assert.equal(browser.at(-2).t,'Installe l’application');
assert.equal(new Set(installed.slice(0,-1).map(x=>x.t)).size,9);
assert.ok(installed.slice(0,-1).every(x=>x.x.length<300));
const all=installed.map(x=>x.x).join(' ');
for(const key of ['Logbook','Corrections','30 rangs','Déjeuner / dîner','Petit-déj / collation','cinq minuteurs','côte à côte','balayage','superposition','bilan','Communauté'])assert.ok(all.includes(key),key);
assert.ok(intro.includes("class=\"nk-n\">'+(liste[n+1]?.fin?'Terminer':'Suivant')+'</button><button type=\"button\" class=\"nk-s\">Passer le guide"));
assert.ok(intro.includes("ecrire('nk_tuto', '1')"));assert.ok(intro.includes("finale(o, fin)"));
for(const x of ['cinq minuteurs','trois dernières secondes','Aligner les photos','transparence','sommet de la tête','milieu entre les chevilles','30 rangs'])assert.ok(guides.includes(x),x);
const cat=repas.slice(repas.indexOf('const recipes='),repas.indexOf('const recipe='));
assert.ok(!cat.includes("'Toutes'")&&!cat.includes("'Divers'"));assert.ok(cat.includes('Déjeuner / dîner')&&cat.includes('Petit-déj / collation'));
assert.ok(repas.includes("['1','2','3','4','5'].map(x=>b('Minuteur '"));
const home=training.slice(training.indexOf('const home='),training.indexOf('const shell='));assert.ok(home.includes('Consulter le tutoriel · 1 min 30')&&home.indexOf('Consulter le tutoriel · 1 min 30')<home.indexOf('séances restantes'));
for(const f of ['index.html','qa/client.html','sw.js'])for(const js of ['intro.js','guides.js','guide-training.js','guide-repas.js'])assert.ok(read(f).includes(js+'?v=guide2027a'),f+' '+js);
console.log('OK : 9 chapitres installés, installation navigateur, commandes, liens avec les fonctionnalités et versions.');
