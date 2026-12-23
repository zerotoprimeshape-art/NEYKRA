const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const sandbox={document:{createElement:()=>({}),head:{appendChild(){}}},window:{}};
vm.runInNewContext(read('roadmap.js').replace(/\}\)\(\);\s*$/,'window.test={sensPhase,poids,activite};})();'),sandbox);
const {sensPhase,poids,activite}=sandbox.window.test;
for(const [phase,delta,expected] of [
 ['DÉFICIT',-.4,true],['DEFICIT',.4,false],['Déficit calorique',0,false],
 ['SURPLUS',.25,true],['SURPLUS',-.25,false],['SURPLUS',0,false],
 ['MAINTENANCE',-.4,false],['PRIMING',.4,false],['DELOAD',-.4,false],
 ['INCONNU',.4,false],['',-.4,false],['DEFICIT',null,false],['SURPLUS',NaN,false],
 ['DEFICIT',-.001,false],['SURPLUS',.001,false],['PERTE DE GRAS',-.4,true]
]) assert.equal(sensPhase(phase,delta),expected,phase+' '+delta);
const esc=String;
for(const [phase,p,expected] of [['DEFICIT',79.8,4],['SURPLUS',80.2,4],['MAINTENANCE',80.2,0],['SURPLUS',79.8,0],['DEFICIT',80,0]]){
 const w={s:2,st:'EN COURS',ch:[['Phase',phase]]}, d={semaines:[{s:1,ch:[['Phase','PRIMING']]},w],poids:[{s:1,p:80},{s:2,p}],cartes:[{t:'Poids',champs:[['Poids initial',80],['Dernier poids',p]]}]};
 const html=poids(esc,d,w); assert.match(html,/Poids cette semaine/); assert.equal((html.match(/data-rm-sens="conforme"/g)||[]).length,expected);
}
assert.doesNotMatch(poids(esc,{},undefined),/data-rm-sens/);
const termine={s:2,st:'TERMINÉ',ch:[['Phase','SURPLUS']]};
assert.doesNotMatch(poids(esc,{semaines:[termine],poids:[{s:1,p:80},{s:2,p:81}]},termine),/data-rm-sens/);
const h=activite({mesures:{pas:[4321,70000],energie:[200,1500]}});
assert.match(h,/1500|1[\s\u202f]500/); assert.equal((h.match(/🔥/g)||[]).length,1);
assert.doesNotMatch(read('app.js'),/id="bilan-reprendre"/);
assert.match(read('tutoriel-bilan.js'),/nk-tuto-bilan-summary/);
console.log('Progression : 16 cas de phase, 5 rendus, valeurs manquantes, flamme et Bilan OK');
