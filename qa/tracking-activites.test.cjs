const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('tracking.js','utf8');
const env={setInterval(){},window:{addEventListener(){}},document:{createElement:()=>({}),head:{appendChild(){}}}};
vm.createContext(env);
vm.runInContext(source.replace(/\}\)\(\);\s*$/,'window.qa={contenuGroupe,afficherCalculee,champ};})();'),env);
const {contenuGroupe,afficherCalculee,champ}=env.window.qa;
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const cols=['P','Q','R','S','U','V','W','X','Y','Z','AA','AB','AC','AD','AE'];
function data(){
 const champs=cols.map(c=>({c,t:c,g:'ACTIVITÉ QUOTIDIENNE',y:['Q','U','X','AA'].includes(c)?'list':'num',l:['S','W','Z','AC','AD','AE'].includes(c),o:c==='Q'?['Marche inclinée','Marche à plat']:['Modérée']}));
 const v=cols.map(c=>c==='Q'?'Marche inclinée':c==='S'?250:c==='AE'?250:'');
 return {champs,v:[v],a:[v.map((x,i)=>champs[i].l&&typeof x==='number'?x+' kcal':x)]};
}
function render(d){return contenuGroupe({g:'ACTIVITÉ QUOTIDIENNE',items:d.champs.map((c,i)=>({c,i}))},0,d,esc,'');}
test('Six sous-blocs : chaque champ conserve son identifiant et sa catégorie',()=>{
 const d=data(),h=render(d);
 const sections=[...h.matchAll(/<section[^>]*aria-label="([^"]+)">([\s\S]*?)<\/section>/g)];
 assert.deepEqual(sections.map(x=>x[1]),['Pas','Marche inclinée','Escaliers','Vélo d’appartement','Activité secondaire','Synthèse']);
 for(const [i,ids] of [['0',['P']],['1',['Q','R','S']],['2',['U','V','W']],['3',['X','Y','Z']],['4',['AA','AB','AC']],['5',['AD','AE']]]){
  for(const id of ids) assert.match(sections[i][2],new RegExp('data-(?:c|ro)="'+id+'"'));
 }
 for(const id of cols)assert.equal([...h.matchAll(new RegExp('data-(?:c|ro)="'+id+'"','g'))].length,1,id);
 assert.match(h,/aria-label="Escaliers : Minutes"/);assert.match(h,/aria-label="Marche inclinée : Intensité"/);
 assert(!h.includes('Marche à plat</option>'));
});
test('Pas de champs inventés, pas de changement dans les autres groupes',()=>{
 const d=data();d.champs=d.champs.filter(c=>c.c==='P');d.v=[[123]];d.a=[[123]];
 assert.equal((render(d).match(/<section/g)||[]).length,1);
 const c={c:'I',t:'Poids',g:'MESURES',y:'num'};const e={champs:[c],v:[[77]],a:[[77]]};
 assert.equal(contenuGroupe({g:'MESURES',items:[{c,i:0}]},0,e,esc,''),champ(c,0,0,e,esc,''));
});
function element(){const set=new Set();return {textContent:'',closest:()=>true,classList:{remove:(...a)=>a.forEach(x=>set.delete(x)),add:x=>set.add(x),toggle:(x,v)=>v?set.add(x):set.delete(x),contains:x=>set.has(x)},style:{setProperty(){}}};}
test('Flamme et unité uniquement sur les calories estimées positives du serveur',()=>{
 const d=data(),i=cols.indexOf('S'),c=d.champs[i],el=element();
 for(const [raw,aff,expected,fire] of [[250,'250','250 kcal',true],[250,'250 kcal','250 kcal',true],[0,0,'0 kcal',false],[1234.5,'1 234,5','1 234,5 kcal',true],['','','—',false]]){
  d.v[0][i]=raw;d.a[0][i]=aff;afficherCalculee(el,c,i,d,0);
  assert.equal(el.textContent,expected);assert.equal(el.classList.contains('tk-activity-energy'),fire);
 }
 d.v[0][1]='';d.a[0][i]='250';afficherCalculee(el,c,i,d,0);
 assert.equal(el.textContent,'—');assert(!el.classList.contains('tk-activity-energy'));
 assert.match(render(d),/data-ligne="R" hidden/);
});
test('Les champs masqués et requêtes de synchronisation restent identiques',()=>{
 assert(source.includes('.tk-activity-block .tk-l[hidden]{display:none!important}'));
 for(const f of ['index.html','qa/client.html','sw.js'])assert(fs.readFileSync(f,'utf8').includes('tracking.js?v=actcards1'));
 assert(source.includes("a: 'tracking_ecrire'")||source.includes("a:'tracking_ecrire'"));
});
