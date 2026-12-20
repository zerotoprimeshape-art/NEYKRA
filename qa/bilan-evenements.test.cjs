const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
const box={window:{}};vm.createContext(box);vm.runInContext(src('../bilan-evenements.js'),box);
const E=box.window.NK_BILAN_EVENEMENTS, arr=x=>Array.from(x), q='Un événement pourrait-il modifier ton programme la semaine prochaine ?\nVacances, mariage, déplacement… Si oui, précise la date.';
let n=0;function test(label,fn){fn();n++;console.log('PASS '+label)}
test('Question réelle du modèle repérée, pas de confusion avec objectif',()=>{assert.equal(E.index(['a','b','c','d','Quelle petite action la semaine prochaine ?',q]),5);assert.equal(E.index(['Remarques','Note','Autre','2']),-1)});
test('Pas de choix simultané avec aucun événement',()=>{const c=E.modifier(['Vacances','Autre'],E.options[7],true);assert.deepEqual(arr(c),[E.options[7]]);assert.deepEqual(arr(E.modifier(c,'Maladie en cours',true)),['Maladie en cours'])});
test('Plusieurs réponses, ordre stable, désélection',()=>{let c=E.modifier(['Vacances'],'Horaires inhabituels',true);assert.deepEqual(arr(c),['Vacances','Horaires inhabituels']);assert.deepEqual(arr(E.modifier(c,'Vacances',false)),['Horaires inhabituels'])});
test('Précision et réponse structurée lisible sans perte',()=>{const v=E.ecrire(['Vacances','Autre'],'Du 4 au 9\nPrécision : <test>');assert.match(v,/Vacances ; Autre/);assert.equal(E.lire(v).detail,'Du 4 au 9\nPrécision : <test>');assert.deepEqual(arr(E.lire(v).choix),['Vacances','Autre'])});
test('Ancienne réponse libre conservée',()=>assert.equal(E.lire('Mariage samedi').detail,'Mariage samedi'));
test('Aucun explicite différent de non-réponse',()=>{assert.equal(E.ecrire([],''),'');assert.match(E.ecrire([E.options[7]],''),/Aucun événement particulier/)});
test('Neutralisation du HTML et lecture seule',()=>{const h=E.rendu(q,6,E.ecrire(['Autre'],'</textarea><img>'),true,v=>String(v).replace(/</g,'&lt;').replace(/>/g,'&gt;'));assert(!h.includes('</textarea><img>'));assert.equal((h.match(/ disabled/g)||[]).length,9);assert.equal((h.match(/type="checkbox"/g)||[]).length,8)});
test('Champ structuré reste dans la réponse existante, sans API supplémentaire',()=>{const s=src('../app.js');assert(s.includes('b.reponses[i] = valeur;'));assert(s.includes("a: 'bilan_ecrire', sem: b.semaine, revision: b.revision, reponses: saisies"));assert(s.includes('bilanLocal.conflit.brouillon.reponses[i] = valeur;'));assert(s.includes('enregistrerBilanLocal();'))});
test('Cache client et sandbox cohérents',()=>{for(const f of ['../index.html','client.html','../sw.js'])assert(src(f).includes('bilan-evenements.js?v=lot29h'));assert(!src('../index.html').includes('qa/mock'))});
console.log(n+' tests ciblés réussis');
