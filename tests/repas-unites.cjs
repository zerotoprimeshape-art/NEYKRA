const assert=require('node:assert/strict');
const fs=require('node:fs');
const src=fs.readFileSync('repas.js','utf8');
const {preparerCopie,afficherQte,ligneCopie}=Function(src.slice(src.indexOf('  function cleRepas'),src.indexOf('  window.NK_REPAS_COPIE'))+'function chiffres(){return null}return {preparerCopie,afficherQte,ligneCopie}')();
const fixtures=[
 ['Iode ',1,'1 comprimé',100],
 ['Vitamine D3 + k2 weightWorld 4000Ui 125ug K2',1,'1 comprimé',100],
 ['Iode (1 = 1 gélule : 400 µg)',1,'1 gélule',1],
 ['Vitamine D3+K2 Nutripure (gouttes)',3,'3 gouttes',3],
 ['Oméga (1 = 1 capsule)',2,'2 capsules',2],
 ['Créatine',0.05,'5 g',5],
 ['DIM',1,'1 gélule',100],
 ['Berbérine',1,'1 comprimé',100]
];
const jours=Array.from({length:7},(_,i)=>({nom:'Jour'+i,repas:Array.from({length:6},(_,m)=>({label:'Bloc'+m,items:fixtures.map(([n,fact,q,qCopie])=>({n,fact,q,qCopie,note:'test'}))}))}));
const dest={semaine:'S1',jours:jours.map(j=>({nom:j.nom,sections:j.repas.map((r,m)=>({label:r.label,m,libre:0,items:[]}))}))};
const c=preparerCopie(dest,{jours},'semaine');
assert.equal(c.repas,42);
assert.equal(c.file.length,336);
for(const {edit:e} of c.file){
 const f=fixtures.find(x=>x[0]===e.aliment);
 assert.equal(e.qa,f[2]);assert.equal(e.q,parseFloat(f[2]));
 assert.equal(afficherQte(e.aliment,e.q,e.q+' g'),f[2]);
 assert.equal(e.note,'test');
}
assert.equal(ligneCopie({n:'Iode',fact:1,q:'100 g',qCopie:100},false,true).q,1);
assert.equal(ligneCopie({n:'Iode',q:'',qCopie:100},false,true).q,null);
assert.equal(ligneCopie({n:'Metformine',q:'500 mg',qCopie:500},false,true).q,null);
assert.equal(ligneCopie({n:'Test (1 = 1 gélule)',q:'',qCopie:1},false,true).q,1);
assert.equal(ligneCopie({a:'Iode ',q:1,qa:'1 g'},true,false).qa,'1 comprimé');
assert.equal(ligneCopie({n:'Iode',q:'2 gouttes'},false,false).q,null);
assert.equal(ligneCopie({n:'Riz',q:'100 g'},false,false).q,100);
dest.jours[1].sections[0].items.push({a:'existant'});
assert.equal(preparerCopie(dest,{jours},'semaine').repas,41);
console.log('OK 7 jours, 42 blocs, 336 lignes, unités et conflits');
