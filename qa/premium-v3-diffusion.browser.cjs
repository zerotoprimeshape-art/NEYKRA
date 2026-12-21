/* True old/current SW migration on a local synthetic HTTPS-equivalent origin. No real client/API. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{chromium,devices}=require('playwright');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sw.js'),'utf8'),client=fs.readFileSync(path.join(root,'release-v3.js'),'utf8');
const env={URL,self:{registration:{scope:'http://127.0.0.1/NEYKRA/'},addEventListener(){}}};vm.runInNewContext(source,env);
const build=env.BUILD,futureBuild='premiumv3-fixture-next';
const oldSW=process.env.QA_OLD_SW?fs.readFileSync(process.env.QA_OLD_SW,'utf8'):`
var V='neykra-fixture-lotD1';self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(['./','index.html'])));self.skipWaiting()});self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{var u=new URL(e.request.url);if(e.request.mode==='navigate'&&!u.search)e.respondWith(caches.open(V).then(async c=>{var m=await c.match(e.request);if(m){e.waitUntil(fetch(e.request).then(r=>c.put(e.request,r)).catch(()=>{}));return m}return fetch(e.request)}))});`;
const oldBuild=oldSW.match(/var BUILD = '([^']+)'/)?.[1]||'premiumv3-lotD1';
let release='old',mismatch=false,missing='',optionalFail=false,requests=[],passes=0,navCount=0;
function pass(s){console.log('PASS '+(++passes)+' '+s)}
function fixtureHtml(v){return '<!doctype html><meta charset="utf-8"><meta name="neykra-build" content="'+v+'"><title>'+v+'</title><meta name="viewport" content="width=device-width,initial-scale=1"><main id="vue" data-tab="aujourdhui"><h1>'+v+'</h1><input id="f" value=""></main><footer class="signature-client"></footer><script>window.NK_RELEASE_SAFE=()=>!window.fixtureBusy;document.querySelector("#f").addEventListener("input",e=>localStorage.setItem("nk_fixture_draft",e.target.value));document.querySelector("#f").value=localStorage.getItem("nk_fixture_draft")||"";</script>'+(v===oldBuild?'':'<script src="release-v3.js?v='+build+'"></script>')}
const srv=http.createServer((req,res)=>{
 let u=new URL(req.url,'http://127.0.0.1'),f=u.pathname.replace(/^\/NEYKRA\//,'')+u.search;requests.push({f,method:req.method,auth:!!req.headers.authorization});
 function send(status,type,b){res.writeHead(status,{'Content-Type':type,'Cache-Control':'public,max-age=600','Referrer-Policy':'no-referrer'});res.end(b)}
 if(u.pathname==='/NEYKRA/sw.js'){res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});return res.end(release==='old'?oldSW:source);}
 if(u.pathname==='/NEYKRA/'||u.pathname==='/NEYKRA/index.html'){navCount++;return send(200,'text/html',fixtureHtml(release==='old'||mismatch?oldBuild:release==='next'?futureBuild:build))}
 if(u.pathname==='/NEYKRA/release-v3.js')return send(200,'application/javascript',client);
 if(missing&&f===missing)return send(404,'text/plain','missing core');
 if(optionalFail&&env.FACULTATIFS.includes(f))return send(404,'text/plain','optional absent');
 if(u.pathname==='/NEYKRA/coach.html'||u.pathname==='/NEYKRA/fixture-private')return send(200,'text/html','fiction');
 return send(200,'text/plain','FICTION ONLY');
});
const fixtures={'nk_token':JSON.stringify('F'.repeat(40)),'nk_fixture_draft':'brouillon fictif',['nk_trk:envois:'+'F'.repeat(40)+':1']:'{"fiction":true}',['nk_pending:'+'F'.repeat(40)]:'[{"fiction":true}]','nk_theme_v3':'aurore-stars'};
(async()=>{let br;await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/NEYKRA/';
try{
 br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
 const ctx=await br.newContext({...devices['iPhone 13 Pro'],defaultBrowserType:'chromium'});const p=await ctx.newPage();p.setDefaultTimeout(15000);
 await p.goto(base);
 await p.evaluate(async f=>{for(const [k,v] of Object.entries(f))localStorage.setItem(k,v);await caches.open('independent-fixture');await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready},fixtures);
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const keys=await p.evaluate(()=>caches.keys());assert(keys.some(k=>k.startsWith('neykra-')));pass('ancienne enveloppe contrôlée sur profil iPhone émulé');
 release='new';optionalFail=true;mismatch=true;requests=[];
 await p.evaluate(async()=>{let r=await navigator.serviceWorker.getRegistration();try{await r.update()}catch(_){};let w=r.installing;if(w)await new Promise(ok=>{if(['redundant','activated'].includes(w.state))return ok();w.addEventListener('statechange',()=>{if(['redundant','activated'].includes(w.state))ok()})});});
 assert(!(await p.evaluate(()=>caches.keys())).includes(env.V));assert(await p.evaluate(()=>!!navigator.serviceWorker.controller));pass('publication partielle : ancien worker conservé, candidat incomplet supprimé');
 mismatch=false;missing=env.FICHIERS.find(x=>x.startsWith('app.js?'));requests=[];
 await p.evaluate(async()=>{let r=await navigator.serviceWorker.getRegistration();try{await r.update()}catch(_){};let w=r.installing;if(w)await new Promise(ok=>{if(['redundant','activated'].includes(w.state))return ok();w.addEventListener('statechange',()=>{if(['redundant','activated'].includes(w.state))ok()})});});
 assert(!(await p.evaluate(()=>caches.keys())).includes(env.V));pass('fichier essentiel absent : pas d’activation partielle');
 missing='';requests=[];
 await p.evaluate(async()=>{try{await (await navigator.serviceWorker.getRegistration()).update()}catch(_){}});
 // Playwright waitForFunction can resolve a truthy Promise before its inner async assertion.
 let active=false,diag;
 for(let attempt=0;attempt<80;attempt++){
   diag=await p.evaluate(async v=>{let r=await navigator.serviceWorker.getRegistration(),keys=await caches.keys(),entry=keys.includes(v)?await(await caches.open(v)).match('index.html'):null;
    let build=await new Promise(ok=>{const c=new MessageChannel(),t=setTimeout(()=>ok(null),200);c.port1.onmessage=e=>{clearTimeout(t);ok(e.data)};navigator.serviceWorker.controller?.postMessage('NK_BUILD',[c.port2])});
    return {state:r.active?.state,installing:r.installing?.state,keys,entry:!!entry,build};},env.V);
   if(diag.state==='activated'&&!diag.installing&&diag.entry&&diag.build===build){active=true;break;}
   await p.waitForTimeout(250);
 }
 assert(active,JSON.stringify(diag));
 assert(!requests.some(r=>env.FACULTATIFS.includes(r.f)));assert((await p.evaluate(()=>caches.keys())).includes('independent-fixture'));pass('activation réussie même avec tous les médias facultatifs indisponibles');
 assert.equal(await p.title(),oldBuild);assert(await p.evaluate(async v=>{let c=await caches.open(v);return !!await c.match(new URL('index.html',location.href).href)},env.V));pass('aucun rechargement imposé de la page ouverte');
 await p.reload();assert.equal(await p.title(),build);await p.locator('#nk-release-version').waitFor();assert((await p.locator('#nk-release-version').innerText()).includes(build));pass('une réouverture normale reçoit réellement la nouvelle page');
 assert.deepEqual(await p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(fixtures)),fixtures);pass('jeton, brouillon, envois Tracking/Logbook et thème inchangés octet pour octet');
 await p.locator('#f').fill('note en cours');await ctx.setOffline(true);await p.reload();assert.equal(await p.title(),build);assert.equal(await p.locator('#f').inputValue(),'note en cours');pass('réouverture hors ligne : dernière enveloppe cohérente et brouillon restauré');
 await ctx.setOffline(false);await p.locator('#nk-release button').click();await p.waitForFunction(()=>document.querySelector('#nk-release [role=status]').textContent.includes('Application à jour'));pass('vérification explicite distingue version affichée et worker actif');
 release='next';await p.locator('#nk-release button').click();await p.waitForFunction(()=>document.querySelector('#nk-release button').textContent==='Appliquer la mise à jour');pass('nouvelle version détectée par requête publique sans cache');
 await p.evaluate(()=>window.fixtureBusy=true);await p.locator('#nk-release button').click();assert.equal(await p.title(),build);assert.match(await p.locator('#nk-release [role=status]').innerText(),/termine|terminé/);pass('mise à jour bloquée pendant une saisie/envoi simulé');
 await p.evaluate(()=>window.fixtureBusy=false);await p.locator('#nk-release button').click();await p.waitForFunction(v=>document.title===v,futureBuild);assert.equal(await p.locator('#f').inputValue(),'note en cours');pass('mise à jour explicite sans effacement, même ancien worker');
 await p.evaluate(async()=>{await fetch('coach.html');await fetch('index.html?k=FICTION');await fetch('fixture-private',{method:'POST',body:'fiction'});await fetch('fixture-private?v=fiction',{headers:{Authorization:'Bearer FICTION'}})});
 assert(await p.evaluate(async()=>!(await caches.match('coach.html'))&&!(await caches.match('index.html?k=FICTION'))&&!(await caches.match('fixture-private?v=fiction'))));pass('portail Coach, token URL, autorisation et POST non cachés');
 await ctx.close();console.log(passes+'/'+passes+' contrôles diffusion');
}finally{await br?.close();srv.close()}})().catch(e=>{console.error(e);process.exitCode=1});
