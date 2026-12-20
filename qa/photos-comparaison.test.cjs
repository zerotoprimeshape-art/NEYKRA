const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),{test}=require('node:test');
const src=fs.readFileSync('photos.js','utf8');
function envWithFixture(){
 const el=()=>({hidden:true,isConnected:true,dataset:{},classList:{s:new Set,toggle(k,on){on?this.s.add(k):this.s.delete(k)}},style:{setProperty(k,v){this[k]=v}},setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]},focus(){},clientWidth:320,clientHeight:480,getBoundingClientRect(){return {left:0,top:0,width:320,height:480}}});
 const selectors=['#ph-cmp-pose','#ph-cmp-stage','#ph-cmp-range','#ph-cmp-before','#ph-cmp-after','.ph-cmp-controls','.ph-cmp-retry','#ph-cmp-status','.ph-cmp-labels','#ph-cmp-reset','#ph-cmp-opacity','.ph-cmp-opacity','.ph-cmp-alignbar','#ph-cmp-align','#ph-cmp-unalign','#ph-cmp-align-status','.ph-cmp-guide','#ph-cmp-guide-text','.ph-cmp-marker','.ph-cmp-cursor','#ph-cmp-opacity-label','#ph-cmp-back','#ph-cmp-cancel'];
 const els=Object.fromEntries(selectors.map(k=>[k,el()]));const modeEls=['side','slider','overlay'].map(m=>{const e=el();e.dataset.phMode=m;return e});
 const v={querySelector:s=>els[s],querySelectorAll:s=>s==='[data-ph-mode]'?modeEls:[]};
 const dates={'2026-01-03':{date:'2026-01-03',poses:{face:{id:'avant'}}},'2026-03-07':{date:'2026-03-07',poses:{face:{id:'apres'}}}};
 let calls=0;const localStorage={cache:new Map(),getItem(k){return this.cache.get(k)||null},setItem(k,val){this.cache.set(k,val)}};
 const env={window:{},document:{createElement:()=>({}),head:{appendChild(){}}},Promise,Map,URL,console,localStorage,fixtures:{v,dates,load:id=>{calls++;return Promise.resolve({src:'fixture:'+id,naturalWidth:id==='avant'?240:320,naturalHeight:id==='avant'?480:400})}}};
 vm.createContext(env);
 vm.runInContext(src.replace(/\}\)\(\);\s*$/,`P.a='2026-01-03';P.b='2026-03-07';P.cmpPose='face';P.cmpPct=50;P.cmpMode='side';P.cmpAlpha=50;P.scope='fake';P.cmpMarks=Object.create(null);groupe=d=>fixtures.dates[d];communes=()=>[['face','Face']];actif=()=>true;donnee=fixtures.load;image=x=>Promise.resolve(x);window.qa={lierComparaison,comparaisonHtml,cmpFit,cmpPixel,cmpMatrix,cmpValidPair,cmpMarkKey,cmpLoad,cmpForget,P};})();`),env);
 return {els,modeEls,v,qa:env.window.qa,localStorage,calls:()=>calls};
}
test('Comparaison : les trois modes utilisent les mêmes photos et la transparence est bornée',async()=>{
 const {els,modeEls,v,qa,calls}=envWithFixture();
 qa.lierComparaison(v);await new Promise(r=>setImmediate(r));
 assert.equal(els['#ph-cmp-before'].src,'fixture:avant');assert.equal(els['#ph-cmp-after'].src,'fixture:apres');assert.equal(calls(),2);
 assert(els['#ph-cmp-stage'].classList.s.has('is-side'));assert.equal(els['.ph-cmp-controls'].hidden,true);
 modeEls[1].onclick();assert(!els['#ph-cmp-stage'].classList.s.has('is-side'));assert.equal(els['.ph-cmp-controls'].hidden,false);assert.equal(calls(),2);
 els['#ph-cmp-range'].value=75;els['#ph-cmp-range'].oninput();assert.equal(els['#ph-cmp-stage'].style['--ph-position'],'75%');
 modeEls[2].onclick();assert.equal(els['.ph-cmp-opacity'].hidden,false);assert.equal(els['.ph-cmp-controls'].hidden,true);
 for(const [input,want] of [[-5,0],[0,0],[60,.6],[100,1],[140,1]]){els['#ph-cmp-opacity'].value=input;els['#ph-cmp-opacity'].oninput();assert.equal(els['#ph-cmp-stage'].style['--ph-alpha'],want);}
 modeEls[0].onclick();assert.equal(els['.ph-cmp-opacity'].hidden,true);assert.equal(calls(),2);
 assert.match(src,/scope===P.scope&&revision===P.revision&&pose===P.cmpPose/);assert.match(src,/object-fit:contain/);
});
test('Similitude exacte sur les deux repères pour proportions et positions différentes : aucun étirement',()=>{
 const {qa}=envWithFixture();const br=qa.cmpFit(320,480,240,480),ar=qa.cmpFit(320,480,320,400);
 const bp=[[.5,.1],[.5,.9]],ap=[[.7,.2],[.62,.8]],m=qa.cmpMatrix(bp,ap,br,ar);assert(m);
 for(let i=0;i<2;i++){let p=qa.cmpPixel(ar,ap[i]),q=qa.cmpPixel(br,bp[i]);assert(Math.abs(m[0]*p[0]+m[2]*p[1]+m[4]-q[0])<1e-8);assert(Math.abs(m[1]*p[0]+m[3]*p[1]+m[5]-q[1])<1e-8);}
 assert.equal(m[0],m[3]);assert.equal(m[1],-m[2]);assert.equal(qa.cmpMatrix(bp,[[.5,.3],[.5,.31]],br,ar),null);assert.equal(qa.cmpMatrix(bp,[[.5,.9],[.5,.1]],br,ar),null);
});
test('Guide de repères, réutilisation par photo/pose, persistance locale isolée et reset',async()=>{
 const {els,modeEls,v,qa,localStorage,calls}=envWithFixture();qa.lierComparaison(v);await new Promise(r=>setImmediate(r));
 els['#ph-cmp-align'].onclick();assert(els['#ph-cmp-stage'].classList.s.has('is-calibrating'));assert.equal(els['#ph-cmp-stage'].dataset.alignSide,'before');
 const click=(x,y)=>els['#ph-cmp-stage'].onclick({clientX:x,clientY:y});
 click(160,48);click(160,432);assert.equal(els['#ph-cmp-stage'].dataset.alignSide,'after');
 click(200,120);click(190,360);
 assert(els['#ph-cmp-stage'].classList.s.has('is-overlay'));assert(els['#ph-cmp-after'].style.transform.startsWith('matrix('));assert.equal(calls(),2);
 assert.equal(Object.keys(qa.cmpLoad('fake')).length,2);assert.equal(Object.keys(qa.cmpLoad('other')).length,0);
 assert.equal(Object.keys(qa.P.cmpMarks).length,2);assert(!qa.P.cmpMarks[qa.cmpMarkKey('avant','dos')]);
 els['#ph-cmp-unalign'].onclick();assert.equal(els['#ph-cmp-after'].style.transform,'');assert.equal(Object.keys(qa.cmpLoad('fake')).length,0);
 els['#ph-cmp-align'].onclick();els['#ph-cmp-cancel'].onclick();assert.equal(Object.keys(qa.cmpLoad('fake')).length,0);
});
