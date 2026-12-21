const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
test('Tracking : activités groupées, valeurs serveur, saisie et isolation', async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const base='https://zerotoprimeshape-art.github.io/NEYKRA/';
 await p.route('**/*',async r=>{let u=r.request().url();if(!u.startsWith(base))return r.abort();let f=path.join(__dirname,'..',new URL(u).pathname.slice('/NEYKRA/'.length));if(!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();let ext=path.extname(f),ct={'.js':'text/javascript','.css':'text/css','.html':'text/html'}[ext]||'application/octet-stream';await r.fulfill({status:200,contentType:ct,body:fs.readFileSync(f)});});
 async function ouvrir(client){await p.goto(base+'qa/client.html?lot=actcards&client='+client);await p.locator('[data-t="tracking"]').click();await p.locator('.tk-activity-block').first().waitFor();await p.locator('.tk-jours [data-j="0"]').click();}
 await ouvrir('a');
 const blocks=p.locator('.tk-activity-block');
 assert.equal(await blocks.count(),6);
 for(const [nom,ids,kcal] of [['Marche inclinée',['Q','R'],'S'],['Escaliers',['U','V'],'W'],['Vélo d’appartement',['X','Y'],'Z'],['Activité secondaire',['AA','AB'],'AC']]){
  const block=p.locator('.tk-activity-block').filter({has:p.getByRole('heading',{name:nom,exact:true})});
  for(const id of ids)assert.equal(await block.locator('#tk-'+id).count(),1);
  assert.equal(await block.locator('[data-ro="'+kcal+'"]').count(),1);
 }
 const kcal=p.locator('[data-ro=S]');
 assert.equal(await kcal.innerText(),'250 kcal');
 assert.equal(await kcal.evaluate(e=>getComputedStyle(e).color),'rgb(255, 189, 102)');
 assert.match(await kcal.evaluate(e=>getComputedStyle(e,'::before').content),/🔥/);
 assert.equal(await p.locator('[data-ro=AC]').innerText(),'—');
 for(const width of [320,375,390,430,1366]){
  await p.setViewportSize({width,height:844});
  const bad=await blocks.evaluateAll(es=>es.flatMap(e=>{let b=e.getBoundingClientRect();return [...e.querySelectorAll('.tk-l:not([hidden]) > *')].filter(x=>{let a=x.getBoundingClientRect();return a.width>0&&(a.left<b.left-1||a.right>b.right+1||a.bottom>b.bottom+1)}).map(x=>x.outerHTML.slice(0,100))}));
  assert.deepEqual(bad,[], 'overflows '+width);
 }
 await p.setViewportSize({width:390,height:844});await blocks.first().scrollIntoViewIfNeeded();
 if(process.env.TRACKING_SCREENSHOT)await p.screenshot({path:process.env.TRACKING_SCREENSHOT});
 // Native select change exercises exactly the application handlers without bypassing server mock.
 await p.locator('#tk-U').selectOption('Intensité élevée — test');
 await p.waitForFunction(()=>document.querySelector('[data-ro=W]').textContent==='100 kcal');
 await p.locator('#tk-Q').selectOption('');
 await p.waitForFunction(()=>document.querySelector('[data-ro=S]').textContent==='—');
 assert.equal(await p.locator('#tk-R').isVisible(),false);
 assert.equal(await kcal.evaluate(e=>e.classList.contains('tk-activity-energy')),false);
 await p.locator('.tk-jours [data-j="1"]').click();
 assert.equal(await p.locator('[data-ro=AE]').innerText(),'0 kcal');
 await ouvrir('b');
 assert.equal(await p.locator('[data-ro=S]').innerText(),'—');
 assert.equal(await p.locator('#tk-U').inputValue(),'');
 assert.deepEqual(errors,[]);
 }finally{await b.close();}
});
