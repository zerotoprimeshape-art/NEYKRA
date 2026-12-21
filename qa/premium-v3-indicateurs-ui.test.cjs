const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {dispatch}=require('./sandbox/indicateurs-v3-fixture.cjs');
const root=path.join(__dirname,'..'), output=process.env.QA_OUTPUT||path.join(root,'captures-v3');fs.mkdirSync(output,{recursive:true});
(async()=>{
 const server=require('http').createServer(async(req,res)=>{if(req.url==='/sandbox-tracking'&&req.method==='POST'){let body='';for await(const c of req)body+=c;const [status,data]=dispatch(req.headers.authorization,JSON.parse(body));res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data));return;}const u=new URL(req.url,'http://127.0.0.1'); const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8');res.end(fs.readFileSync(f));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 for(const [w,state] of [[320,'full'],[360,'full'],[390,'full'],[430,'full'],[1366,'full'],[390,'partial'],[390,'empty'],[390,'legacy'],[390,'missing'],[390,'wrongweek'],[390,'error'],[390,'stale'],[393,'server'],[320,'programme'],[390,'programme'],[430,'programme-empty'],[1366,'programme']]){
 const page=await browser.newPage({viewport:{width:w,height:844},deviceScaleFactor:1});
 let errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));await page.route('**/*',route=>{if(route.request().url().startsWith(base+'/'))return route.continue();external.push(route.request().url());return route.abort();});
 await page.goto(base+'/qa/premium-v3-indicateurs-preview.html?state='+state);
 if(state==='stale'){await page.waitForFunction(()=>typeof window.resolveOld==='function');await page.evaluate(()=>window.fixtureRender('fixture-B'));await page.waitForFunction(()=>document.querySelector('.nk-v3i-value')?.textContent==='80');await page.evaluate(()=>window.resolveOld());}
 await page.waitForFunction(()=>document.querySelector('.nk-v3i-status')?.textContent!=='Chargement des indicateurs…'&&document.querySelectorAll('.nk-v3i-item').length===4);
 const actual=await page.locator('.nk-v3i-value').allTextContents();
 const expected=state==='programme'?['80','89','2 420','250']:state==='programme-empty'?['—','—','2 420','—']:['empty','wrongweek','error'].includes(state)?['—','—','—','—']:state==='legacy'?['80','89','—','250']:state==='missing'?['80','89','—','—']:['80','89','2 424','250'];
 assert.deepEqual(actual,expected);
 assert.equal(await page.locator('[data-rm-bio]').count(),0);
 assert.ok(await page.locator('.aj-entete > p + #aj-indicateurs + #aj-serie').count());assert.equal(await page.locator('.nk-v3i-item').evaluateAll(items=>new Set(items.map(i=>Math.round(i.getBoundingClientRect().top))).size),1);
 assert.equal(await page.evaluate(()=>window.fixtureCalls.filter(x=>x==='tracking').length),state==='stale'?2:1);
 await page.locator('.nk-v3i-item').first().focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.nk-v3i-item').first().getAttribute('aria-expanded'),'true');
 assert.ok(await page.locator('.nk-v3i-detail').isVisible());assert.match(await page.locator('.nk-v3i-detail').innerText(),/Horaires déclarés|Tendance des horaires/);
 await page.keyboard.press('Enter');assert.ok(await page.locator('.nk-v3i-detail').isHidden());
 await page.locator('.nk-v3i-item').nth(2).click();assert.ok(await page.locator('.nk-v3i-detail').isVisible());if(state.startsWith('programme')){assert.match(await page.locator('.nk-v3i-detail').innerText(),/programme actuel.*ni une moyenne de jours observés/s);assert.equal(await page.locator('.nk-v3i-days').nth(2).innerText(),'Programme');assert.doesNotMatch(await page.locator('.nk-v3i-detail').innerText(),/0\/7 jours/);}if(state==='server')assert.match(await page.locator('.nk-v3i-detail').innerText(),/Base du programme.*cardio planifié.*thermogenèse estimée/);await page.locator('.nk-v3i-item').nth(2).click();
 const geometry=()=>page.evaluate(()=>{const items=[...document.querySelectorAll('.nk-v3i-item')];return {overflow:document.documentElement.scrollWidth>innerWidth+1,bad:items.flatMap(item=>[...item.querySelectorAll('.nk-v3i-value,.nk-v3i-label')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>item.getBoundingClientRect().right+1).map(e=>e.textContent))};});
 assert.deepEqual(await geometry(),{overflow:false,bad:[]});
 await page.screenshot({path:path.join(output,`${w}-${state}.png`),fullPage:true});
 await page.addStyleTag({content:'html{font-size:32px!important}'});assert.deepEqual(await geometry(),{overflow:false,bad:[]});
 await page.evaluate(()=>window.NK_INDICATEURS_UI.invalider());assert.deepEqual(await page.locator('.nk-v3i-value').allTextContents(),['—','—','—','—']);
 assert.equal(await page.evaluate(()=>Object.values(localStorage).some(v=>v.includes('MESURES_JOUR_V1'))),false);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await page.evaluate(()=>window.fixtureRoadmap());await page.locator('.rm-aventure').waitFor();assert.equal(await page.locator('.nk-v3i').count(),0);console.log('PASS',w,state);await page.close();}
 }finally{await browser.close();server.close();}
})().catch(err=>{console.error(err);process.exit(1)});
