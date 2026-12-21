const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const css=[],storage=new Map(),window={},ctx={window,document:{createElement:()=>({}),head:{appendChild(n){css.push(n.textContent)}}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
vm.runInNewContext(read('mensuel.js'),ctx); vm.runInNewContext(read('roadmap.js'),ctx);
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
const tick=()=>new Promise(r=>setImmediate(r));
const fake=(length,done,empty=false)=>({ok:true,semaines:Array.from({length},(_,i)=>({s:i+1,st:i<done?'TERMINÉ':i===done?'EN COURS':'À VENIR',ch:[['Phase','MAINTENANCE']],mesures:{}})),poids:[],cartes:[{t:'Mensurations nombril',champs:[['Initial',empty?null:'82 cm'],['Actuelle',null]]}]});
(async()=>{
for(const [length,done,empty] of [[26,0],[26,7],[26,8],[26,16],[26,24],[26,26],[52,0],[52,16],[52,24],[52,52],[24,24],[26,0,true],[6,0]]){
 let p={textContent:''},toggle,recapClicks=[],bio={open:true,isConnected:true,addEventListener:(e,fn)=>toggle=fn,querySelector:()=>p},calls=[],recapButton={dataset:{rmMois:String(Math.floor(done/4)*4)}};
 let v={innerHTML:'',isConnected:true,dataset:{tab:'roadmap'},querySelector:s=>s==='[data-rm-bio]'?bio:null,querySelectorAll:s=>s==='[data-rm-mois]'?[recapButton]:[]};
 const data=fake(length,done,empty),scope='fixture-'+length+'-'+done+'-'+!!empty;
 const api=async x=>{calls.push(x.a);return x.a==='roadmap'?data:{sem:done+1,champs:[{t:'Coucher'},{t:'Réveil'}],v:Array(7).fill(['23:00','07:00']),validations:Array(7).fill(!empty)}};
 window.rendreRoadmap(v,api,esc,scope);await tick();let h=v.innerHTML;
 assert.match(h,new RegExp('aria-valuemax="'+length+'" aria-valuenow="'+done+'"'));
 assert.match(h,new RegExp('<strong>'+done+' / '+length+'</strong> semaines terminées'));
 assert.ok(!h.includes('Ton premier récapitulatif'));
 for(const j of [8,16,24]){if(j>length){assert.ok(!h.includes('data-jalon="'+j+'"'));continue;}const m=h.match(new RegExp('data-jalon="'+j+'" data-atteint="(true|false)" style="--rm-pos:([\\d.]+)%"'));assert.ok(m);assert.equal(m[1],String(j<=done));assert.ok(Math.abs(+m[2]-100*j/length)<.00001);}
 assert.equal((h.match(/data-rm-mois=/g)||[]).length,Math.floor(done/4));
 assert.match(h,/data-rm="mensurations"/);
 if(done<length){assert.ok(h.indexOf('data-rm-bio')<h.indexOf('id="rm-regularite"'));await toggle();assert.match(p.textContent,empty?/Il manque des horaires/:/8 h 00/);}
 else{assert.ok(!h.includes('data-rm-bio>'));assert.match(h,/Bravo pour ton parcours/);}
 assert.deepEqual(calls,done<length?['roadmap','tracking']:['roadmap']);
 console.log('PASS',length,done,empty?'vide':'');
}
assert.ok(css[0].includes('--rm-accent:#ec4899'));assert.ok(css[0].includes('color:#d8c9f1'));assert.ok(css[0].includes('color:#a7cdff'));
console.log('PASS rendu, progression, jalons, récapitulatif, récupération, couleurs, données fictives');
})().catch(e=>{console.error(e);process.exit(1)});
