const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), crypto=require('node:crypto');
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const box={window:{}};vm.createContext(box);vm.runInContext(read('../reglages.js'),box);
const R=box.window.NK_REGLAGES;
const clone=x=>JSON.parse(JSON.stringify(x));
let count=0;function test(n,f){f();count++;console.log('PASS '+n);}
test('plages exactes extraites du catalogue, aucune plage inventée',()=>{
 const f=R.champs('Position du siège (1–9) : [ ]   Boudin cuisses (1–4) : [ ]   Hauteur de poulie : [ ]\n1. Consigne');
 assert.deepEqual(clone(f.map(x=>x.opts)),[['1','2','3','4','5','6','7','8','9'],['1','2','3','4'],[]]);});
test('choix booléen et couleur, réglages historiques préservés',()=>{
 let m=R.modele({notesBase:'Élastique : [ OUI / NON ]   Couleur : [ ]',notes:'Élastique : [ Oui ]   Couleur : [ Bleu ]'});
 assert.equal(m.fields[0].value,'Oui');assert.equal(m.fields[1].value,'Bleu');
 assert.deepEqual(clone(m.fields[0].opts),['Oui','Non']);
});
test('le réglage enregistré prime, même vide et avec note libre, nouvelle catégorie',()=>{
 let m=R.modele({notes:'Hauteur du siège : [ 5 ]',reglages:{champs:{'Hauteur du siège':'','Position des pieds':'Large'},note:'Mon repère'}});
 assert.equal(m.fields[0].value,'');assert.equal(m.fields[1].value,'Large');assert.equal(m.note,'Mon repère');
});
test('aucune plage pour un exercice dont le catalogue ne décrit rien',()=>assert.equal(R.champs('1. Place tes pieds').length,0));
test('HTML accessible et échappé',()=>{let h=R.html({notes:'Hauteur de poulie : [ <script> ]'},s=>String(s).replace(/</g,'&lt;').replace(/"/g,'&quot;'));assert(h.includes('aria-label="Hauteur de poulie"'));assert(h.includes('&lt;script>'));assert(!h.includes('<script>'));assert(h.includes('Note personnelle'));});
const props=new Map();let locked=false, week=8;
const data={A:[{e:0,nom:'Poulie haute'},{e:1,nom:'Poulie basse'}],B:[{e:0,nom:'Poulie haute'}]};
const ctx={hash_:s=>crypto.createHash('sha256').update(s).digest('hex'),COACH_DEBUTS:[0,1],seance_:(id,s)=>({ok:true,semaine:week,exos:structuredClone(data[id])}),PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)})},LockService:{getScriptLock:()=>({waitLock(){assert(!locked);locked=true},releaseLock(){locked=false}})}};
vm.createContext(ctx);vm.runInContext(read('../apps-script/Reglages.gs'),ctx);
const req={s:0,e:0,nom:'Poulie haute',reglages:{champs:{'Hauteur du siège':'3'},note:'Test'}};
test('client A, mémoire serveur persistante et isolation B',()=>{
 assert(ctx.rg3Modifier_({id:'A'},req).ok);assert.equal(ctx.rg3Lire_('A','Poulie haute').champs['Hauteur du siège'],'3');assert.equal(ctx.rg3Lire_('B','Poulie haute'),null);
});
test('semaine suivante, autre position de l’exercice, autre séance',()=>{
 week=9;data.A.reverse();data.A.forEach((e,i)=>e.e=i);assert.equal(ctx.rg3Lire_('A','Poulie haute').note,'Test');assert(ctx.rg3Modifier_({id:'A'},{...req,s:1,e:1}).ok);assert.equal(ctx.rg3Lire_('A','Poulie basse'),null);
});
test('rejet coach, jeton absent et tentative de référence étrangère',()=>{
 for(const c of [null,{id:'A',coach:true}])assert.equal(ctx.rg3Modifier_(c,req).err,'ACCES');
 assert.equal(ctx.rg3Modifier_({id:'A'},{...req,id:'B'}).err,'ACCES');assert.equal(ctx.rg3Modifier_({id:'A'},req).err,'EXERCICE');
});
test('validation du contenu et libération du verrou',()=>{
 for(const r of [{champs:{x:'a'.repeat(61)},note:''},{champs:{x:'1'},note:'a'.repeat(351)},{champs:{x:'\x01'},note:''},{champs:[],note:''}])assert.equal(ctx.rg3Modifier_({id:'A'},{...req,reglages:r}).err,'REQUETE');assert(!locked);
});
test('simulation complète deux comptes, semaine et positions',()=>{
 const b={location:{pathname:'/qa/client.html',search:''},document:{addEventListener(){}},navigator:{},structuredClone,Date,Map,Response,setTimeout};b.window=b;vm.createContext(b);vm.runInContext(read('mock.js'),b);const q=b.NK_QA,[a,c]=Object.keys(q.accounts),get=k=>q.handle({a:'tout',k}).donnees[0];const ex=get(a).exos[0];const r={k:a,a:'reglages_ecrire',s:0,e:ex.e,nom:ex.nom,reglages:req.reglages};
 assert(q.handle(r).ok);assert.equal(get(a).exos[0].reglages.note,'Test');assert(!get(c).exos[0].reglages);q.accounts[a].training.semaine=9;q.accounts[a].training.donnees[0].semaine=9;assert.equal(get(a).exos[0].reglages.note,'Test');assert.equal(q.handle({...r,k:'TESTCOACHFAKE000000000000000000000'}).err,'ACCES');assert.equal(q.handle({...r,ref:'fake-bravo'}).err,'ACCES');
});
test('file locale par compte, resynchronisation et cache versionné',()=>{let a=read('../app.js');assert(a.includes("'nk_reglages_pending:'+TOKEN"));assert(a.includes("window.addEventListener('online',rgReprendre)"));assert(a.includes('rgAppliquer(c); S.cache = c'));for(const f of ['../index.html','client.html','../sw.js'])assert(read(f).includes('reglages.js?v=lot3a'));});
console.log(count+' scénarios réglages réussis');
