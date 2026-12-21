/* Cache migration on loopback; missing unrelated app assets are inert fixture stubs. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const spec={URL,self:{registration:{scope:'http://127.0.0.1/'},addEventListener(){}}};vm.runInNewContext(source,spec);
const version='premiumv3-05b',script='mensuel.js?v='+version;
assert(spec.V.endsWith(version));assert.equal(spec.FICHIERS.filter(x=>x.startsWith('mensuel.js?')).join(),script);assert.equal(new Set(spec.FICHIERS).size,spec.FICHIERS.length);
for(const p of ['index.html','qa/client.html'])assert(fs.readFileSync(path.join(root,p),'utf8').includes(script));
const listed=new Set(spec.FICHIERS.map(f=>new URL(f,'http://127.0.0.1/').pathname));
const counters=new Map();const previous='neykra-fixture-previous';
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');counters.set(req.method+' '+req.url,(counters.get(req.method+' '+req.url)||0)+1);res.setHeader('Cache-Control','no-store');if(u.pathname==='/sw-fixture'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><title>Fictitious SW migration</title>')}
if(u.pathname==='/sw.js'){res.setHeader('Content-Type','application/javascript');return res.end(source)}
if(u.pathname==='/fixture-api'){res.setHeader('Content-Type','application/json');return res.end('{"ok":true,"fixture":true}')}
if(u.pathname==='/coach.html'){res.setHeader('Content-Type','text/html');return res.end('fictitious coach fixture')}
if(!listed.has(u.pathname)){res.writeHead(404);return res.end()}
if(u.pathname==='/index.html'||u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end(fs.readFileSync(path.join(root,'index.html'),'utf8'))}
if(u.pathname==='/mensuel.js'){res.setHeader('Content-Type','application/javascript');return res.end(fs.readFileSync(path.join(root,'mensuel.js'),'utf8'))}
res.end('static synthetic fixture');});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{const ctx=await browser.newContext(),page=await ctx.newPage();await page.goto(base+'/sw-fixture');
await page.evaluate(async({previous})=>{await (await caches.open(previous)).put('/mensuel.js?v=lot23a',new Response('old'));await caches.open('unrelated-fixture');await navigator.serviceWorker.register('/sw.js');await navigator.serviceWorker.ready;},{previous});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
const state=await page.evaluate(async({name,script})=>({keys:await caches.keys(),cache:(await (await caches.open(name)).keys()).map(x=>new URL(x.url).pathname+new URL(x.url).search),cached:await(await caches.match('/'+script)).text()}),{name:spec.V,script});
assert(state.keys.includes(spec.V));assert(state.keys.includes('unrelated-fixture'));assert(!state.keys.includes(previous));assert.equal(state.cached,fs.readFileSync(path.join(root,'mensuel.js'),'utf8'));assert(state.cache.includes('/'+script));assert.equal(state.cache.length,spec.FICHIERS.length);console.log('PASS installation, activation, remplacement ancien cache et conservation cache indépendant');
await page.evaluate(async()=>{await fetch('/fixture-api?k=fixture-only');await fetch('/fixture-api',{method:'POST',body:'{"fiction":true}'});await fetch('/coach.html')});const keys=await page.evaluate(async name=>(await(await caches.open(name)).keys()).map(x=>x.url),spec.V);assert(!keys.some(x=>x.includes('fixture-api')||x.endsWith('/coach.html')));console.log('PASS requête avec paramètre privé, POST et portail coach non mis en cache');
await ctx.setOffline(true);const offline=await page.evaluate(async script=>await(await fetch('/'+script)).text(),script);assert.equal(offline,state.cached);assert.equal(counters.get('GET /'+script),1);console.log('PASS script versionné exact disponible hors ligne');await ctx.close();
}finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exit(1)});
