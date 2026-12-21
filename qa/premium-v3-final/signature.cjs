/* Lot I: execute exact production boot on loopback, with fictitious states only. */
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),index=fs.readFileSync(path.join(root,'index.html'),'utf8'),qa=fs.readFileSync(path.join(root,'qa/client.html'),'utf8'),extract=h=>h.match(/<script id="nk-signature-v3-boot">[\s\S]*?<\/script>/)[0],boot=extract(index);
assert.equal(boot,extract(qa));assert(!/fetch\(|XMLHttpRequest|new Audio|\.play\(/.test(boot));
(async()=>{const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main id="vue"></main><script>window.NK_ACCESS_READY=()=>false;window.NK_DEMARRAGE={avecCode:true};const mode=new URLSearchParams(location.search).get("mode");localStorage.setItem("nk_splash_v2",mode==="first"?"0":"1");localStorage.setItem("nk_confort_nuit",JSON.stringify({actif:mode==="night"}));if(mode==="ready")document.querySelector("#vue").innerHTML="<button>Ready</button>";if(mode==="offline")Object.defineProperty(navigator,"onLine",{get:()=>false});</script>'+boot);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});let n=0;try{
for(const w of [320,390,430,1366]){let p=await br.newPage({viewport:{width:w,height:844}});await p.goto('http://127.0.0.1:'+server.address().port+'/?mode=hold');await p.locator('#nk-signature-v3').waitFor();assert.equal(await p.locator('#nk-signature-v3 polygon').evaluate(e=>getComputedStyle(e).fill),'rgb(255, 255, 255)');assert.equal(await p.locator('#nk-signature-v3').evaluate(e=>getComputedStyle(e).pointerEvents),'auto');await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:2800});console.log('PASS '+(++n)+' signature A blanche '+w+'px, disparition');await p.close()}
for(const mode of ['first','ready','night','offline','reduce']){const p=await br.newPage({reducedMotion:mode==='reduce'?'reduce':'no-preference'});await p.goto('http://127.0.0.1:'+server.address().port+'/?mode='+mode);assert.equal(await p.locator('#nk-signature-v3').count(),0);console.log('PASS '+(++n)+' pas de voile '+mode);await p.close()}
const p=await br.newPage();await p.goto('http://127.0.0.1:'+server.address().port+'/?mode=hold');await p.locator('#nk-signature-v3').waitFor();await p.evaluate(()=>{const vue=document.querySelector('#vue');vue.dataset.tab='aujourdhui';vue.innerHTML='<header class="aj-entete">Accueil fictif</header><button id="action">Prêt</button>';window.NK_PRET=true;document.querySelector('#action').onclick=()=>window.underlyingClicked=true});await p.waitForTimeout(650);assert(await p.locator('#nk-signature-v3').isVisible());assert(Number(await p.locator('#nk-signature-v3 svg').evaluate(e=>getComputedStyle(e).opacity))>.95);await p.waitForTimeout(650);assert(await p.locator('#nk-signature-v3').isVisible());await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:1500});console.log('PASS '+(++n)+' accueil prêt très vite : logo visible environ deux secondes');
await p.goto('http://127.0.0.1:'+server.address().port+'/?mode=hold');await p.locator('#nk-signature-v3').waitFor();await p.evaluate(()=>{const vue=document.querySelector('#vue');vue.dataset.tab='aujourdhui';vue.innerHTML='<header class="aj-entete">Accueil fictif</header><button style="position:fixed;inset:0" id="action">Prêt</button>';document.querySelector('#action').onclick=()=>window.underlyingClicked=true});await p.locator('#nk-signature-v3').click({force:true});assert.equal(await p.locator('#nk-signature-v3').count(),0);assert(!await p.evaluate(()=>window.underlyingClicked));console.log('PASS '+(++n)+' tap : passage sans déclencher le bouton dessous');
for(const kind of ['access','modal','focus','other-tab']){await p.goto('http://127.0.0.1:'+server.address().port+'/?mode=hold');await p.locator('#nk-signature-v3').waitFor();await p.evaluate(kind=>{const vue=document.querySelector('#vue');if(kind==='access')vue.innerHTML='<button id="nk-acces-reessai">Réessayer</button>';if(kind==='modal'){const d=document.createElement('dialog');document.body.appendChild(d);d.showModal()}if(kind==='focus'){const f=document.createElement('input');document.body.appendChild(f);f.focus()}if(kind==='other-tab')vue.dataset.tab='tracking'},kind);await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});console.log('PASS '+(++n)+' interruption '+kind)}

// Mesurer la boîte réelle durant tous les temps-clés : le blur ne modifie pas la géométrie.
for(const w of [320,375,390,430,1366]){
 const q=await br.newPage({viewport:{width:w,height:844},hasTouch:w<500});
 await q.goto('http://127.0.0.1:'+server.address().port+'/?mode=hold');
 await q.locator('#nk-signature-v3').waitFor();
 const frames=await q.evaluate(()=>{
  const v=document.querySelector('#nk-signature-v3'), el=v.querySelector('svg');
  const a=el.getAnimations()[0], b=v.getAnimations()[0];a.pause();b.pause();
  const frames=[0,80,150,275,500,1300,1775,1900,1990].map(t=>{
   a.currentTime=Math.min(t,275);b.currentTime=t;
   const r=el.getBoundingClientRect(),s=getComputedStyle(el),sv=getComputedStyle(v);
   return {t,x:r.x,y:r.y,w:r.width,h:r.height,opacity:+s.opacity,filter:s.filter,transform:s.transform,veil:+sv.opacity};
  });return frames;
 });
 const f=frames[0];
 assert(Math.abs(f.x+f.w/2-w/2)<.1&&Math.abs(f.y+f.h/2-422)<.1);
 assert(frames.every(r=>['x','y','w','h'].every(k=>Math.abs(r[k]-f[k])<.01)&&r.transform===f.transform));
 assert.match(f.filter,/blur\(4px\)/);assert(f.opacity>.3&&f.opacity<.6);
 assert(frames[1].opacity>f.opacity&&frames[1].opacity<1);
 assert(frames.slice(3).every(r=>r.opacity===1&&r.filter.startsWith('blur(0px)')));
 assert(frames.filter(r=>r.t<=1775).every(r=>r.veil===1));assert(frames[7].veil>0&&frames[7].veil<1);assert(frames[8].veil<frames[7].veil);
 assert.equal(await q.locator('#nk-signature-v3 polygon').getAttribute('points'),'190,437 262,437 446,228 632,437 703,437 447,147');
 console.log('PASS '+(++n)+' '+w+'px : position/taille strictement fixes, flou 275ms, plateau 1500ms, fondu final');
 await q.close();
}
const start=async()=>{await p.setViewportSize({width:390,height:844});await p.goto('http://127.0.0.1:'+server.address().port+'/?mode=hold');await p.locator('#nk-signature-v3 svg').waitFor();};
await start();
const rect=()=>p.locator('#nk-signature-v3 svg').boundingBox();
const initial=await rect();
for(const size of [{width:390,height:720},{width:390,height:900},{width:430,height:844}]){
 await p.setViewportSize(size);await p.waitForTimeout(80);assert.deepEqual(await rect(),initial);
}
await p.setViewportSize({width:844,height:390});await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});
console.log('PASS '+(++n)+' hauteur/largeur changent : ancre inchangée, rotation qui couperait le logo interrompt');
await start();await p.emulateMedia({reducedMotion:'reduce'});await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});await p.emulateMedia({reducedMotion:'no-preference'});
console.log('PASS '+(++n)+' réduction de mouvement activée pendant animation');
await start();await p.evaluate(()=>window.dispatchEvent(new Event('offline')));await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});
console.log('PASS '+(++n)+' passage hors ligne interrompt immédiatement');
await start();await p.evaluate(()=>{window.NK_DEMARRAGE={avecCode:false};});await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});
console.log('PASS '+(++n)+' absence de code : laisser l’accès visible');
await start();await p.evaluate(()=>{document.documentElement.classList.add('nk-nuit-actif');});await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});
console.log('PASS '+(++n)+' mode nuit activé durant la signature');
await start();
await p.evaluate(()=>{let now=Date.now();Date.now=()=>now;window.advanceSignatureClock=ms=>now+=ms;Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:500});
await p.evaluate(()=>{window.advanceSignatureClock(60000);Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
assert.equal(await p.locator('#nk-signature-v3').count(),0);
await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));window.advanceSignatureClock(310000);Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
await p.locator('#nk-signature-v3').waitFor();await p.locator('#nk-signature-v3').waitFor({state:'detached',timeout:2800});
console.log('PASS '+(++n)+' retour court sans répétition, retour long sur chargement rejoue une fois');
await p.evaluate(()=>{document.querySelector('#vue').innerHTML='<button>Déjà prêt</button>';window.NK_PRET=true;Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));window.advanceSignatureClock(310000);Object.defineProperty(document,'hidden',{configurable:true,value:false});document.dispatchEvent(new Event('visibilitychange'));});
assert.equal(await p.locator('#nk-signature-v3').count(),0);
console.log('PASS '+(++n)+' retour long sur écran déjà utilisable : aucune interruption');
console.log(n+'/'+n+' scénarios signature');await p.close();
}finally{await br.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
