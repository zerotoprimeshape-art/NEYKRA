/* Security regression in the real service worker. Local synthetic responses only. */
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),sw=fs.readFileSync(process.env.QA_SW||path.join(root,'sw.js'),'utf8'),manifest=JSON.parse(sw.match(/var FICHIERS = (\[.*?\]);/)[1].replace(/'/g,'"')),ver=sw.match(/var V = '([^']+)'/)[1];
(async()=>{let b;const s=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'),f=u.pathname.slice(1)+u.search;let h={'Content-Type':'text/plain','Cache-Control':'public,max-age=600'};
if(u.pathname==='/sw.js'){h['Content-Type']='application/javascript';res.writeHead(200,h);return res.end(sw)}
if(u.pathname==='/'||u.pathname==='/index.html'){h['Content-Type']='text/html';res.writeHead(200,h);return res.end('<!doctype html><meta name="neykra-build" content="'+sw.match(/var BUILD = '([^']+)'/)[1]+'"><title>Fixture cache</title>')}
if(u.pathname==='/app.js'&&!u.search)h['Cache-Control']='private, max-age=600';
if(u.pathname==='/style.css'&&!u.search)h['Cache-Control']='no-store';
if(u.pathname==='/tracking.js'&&!u.search)h.Vary='Authorization';
if(u.pathname==='/theme-v3.js'&&!u.search)h['Cache-Control']='no-cache';
if(u.pathname==='/roadmap.js'&&!u.search&&req.headers.authorization)h['Cache-Control']='public,max-age=600';
res.writeHead(200,h);res.end('FICTION ONLY');});
await new Promise(r=>s.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+s.address().port;
try{b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});const c=await b.newContext(),p=await c.newPage();await p.goto(base+'/');await p.evaluate(async()=>{await caches.open('neykra-fixture-old');await caches.open('independent-fixture');await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready});await p.waitForFunction(()=>navigator.serviceWorker.controller);
const t=async(label,urls)=>{await p.evaluate(async urls=>{for(const x of urls)await fetch(x[0],x[1]||{}).then(r=>r.text())},urls);await p.waitForTimeout(100);const cached=await p.evaluate(async urls=>{let out=[];for(const x of urls){if(await caches.match(x[0]))out.push(x[0])}return out},urls);assert.deepEqual(cached,[],label);console.log('PASS '+label)};
await t('chemin GET non déclaré, même avec pseudo-version', [['/fixture-private'],['/fixture-private?v=fiction']]);
await t('réponses private, no-store, no-cache, Vary Authorization exclues',[['/app.js'],['/style.css'],['/theme-v3.js'],['/tracking.js']]);
await t('autorisation explicite, jeton URL, POST, portail coach exclus',[['/roadmap.js',{headers:{Authorization:'Bearer FICTION'}}],['/index.html?k=FICTION'],['/fixture-post',{method:'POST',body:'fiction'}],['/coach.html']]);
assert(await p.evaluate(async v=>{let k=await caches.keys();return k.includes(v)&&!k.includes('neykra-fixture-old')&&k.includes('independent-fixture')},ver));console.log('PASS migration conserve cache indépendant');
await p.evaluate(async()=>await fetch('/images/accueil-premium-v3.webp?v=07b'));await p.waitForFunction(async()=>!!await caches.match('/images/accueil-premium-v3.webp?v=07b'));console.log('PASS décor facultatif public conservé');
await c.setOffline(true);
for(const img of ['images/accueil-cosmos-etoiles.webp?v=1','images/accueil-aurore-etoiles.webp?v=1']){
assert(manifest.includes(img));assert(await p.evaluate(async f=>!!await caches.match('/'+f),img));assert.equal(await p.evaluate(async f=>await(await fetch('/'+f)).text(),img),'FICTION ONLY')}
console.log('PASS Cosmos et Aurore disponibles hors ligne');
assert.equal(await p.evaluate(async f=>await(await fetch('/'+f)).text(),manifest.find(x=>x.startsWith('app.js?v='))),'FICTION ONLY');await p.reload();assert.equal(await p.title(),'Fixture cache');console.log('PASS app versionnée et page racine disponibles hors ligne');
console.log('7/7 contrôles de sécurité cache');await c.close();
}finally{await b?.close();s.close()}})().catch(e=>{console.error(e);process.exitCode=1});
