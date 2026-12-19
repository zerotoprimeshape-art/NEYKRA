const assert=require('node:assert/strict'),{chromium}=require('playwright'),{resolve,sep}=require('node:path'),{existsSync,statSync}=require('node:fs');
const root=resolve(__dirname,'..'),base='https://zerotoprimeshape-art.github.io/NEYKRA',origin=new URL(base).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
async function pageFor(client){const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await page.clock.setFixedTime(new Date('2026-12-16T12:00:00Z'));await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origin||!u.pathname.startsWith('/NEYKRA/'))return route.abort();const f=resolve(root,'.'+decodeURIComponent(u.pathname.slice('/NEYKRA'.length)));if(!f.startsWith(root+sep)||!existsSync(f)||!statSync(f).isFile())return route.fulfill({status:404});return route.fulfill({path:f});});await page.goto(base+'/qa/client.html?lot=22&lot=18&client='+client);await page.locator('#aj-bonjour').waitFor({state:'visible',timeout:15000});await page.waitForFunction(()=>Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).some(k=>k?.endsWith(':reprise21')));return page;}
try{
const p=await pageFor('a');const pref=p.locator('#aj-preferences');await pref.waitFor();await p.locator('#aj-encouragement').waitFor();
assert.match(await p.locator('#aj-encouragement').textContent(),/Choisis une action|séance est en cours/);
await pref.locator('summary').click();
await pref.locator('[data-aj-ton]').selectOption('factuel');assert(!(await p.locator('#aj-encouragement').isVisible()));
await pref.locator('[data-aj-score]').uncheck();assert(!(await p.locator('#aj-serie').isVisible()));assert(!(await p.locator('#aj-compteur').isVisible()));
console.log('PASS mode factuel et compteurs masqués');
await pref.locator('[data-aj-focus]').selectOption('tracking');
await p.waitForFunction(()=>['logbook','tracking'].includes(document.querySelector('#aj-priorites [data-aj]:not([hidden])')?.dataset.aj)&&Array.from(document.querySelectorAll('#aj-priorites [data-aj]:not([hidden])')).slice(0,2).some(x=>x.dataset.aj==='tracking'));
console.log('PASS priorité personnalisée');
await pref.locator('[data-aj-succes]').click();await p.locator('.sc-ov').waitFor();await p.locator('.sc-ov [data-x]').click();
console.log('PASS récompenses toujours accessibles');
await p.locator('[data-t="tracking"]').evaluate(el=>el.click());await p.locator('[data-nk-maladie]').waitFor();await p.locator('[data-t="aujourdhui"]').evaluate(el=>el.click());await pref.waitFor();await pref.locator('summary').click();
assert.equal(await pref.locator('[data-aj-ton]').inputValue(),'factuel');assert.equal(await pref.locator('[data-aj-focus]').inputValue(),'tracking');assert.equal(await pref.locator('[data-aj-score]').isChecked(),false);
console.log('PASS choix mémorisés après navigation');
await pref.locator('[data-aj-ton]').selectOption('guide');await pref.locator('[data-aj-score]').check();await p.locator('#aj-encouragement').waitFor();await p.locator('#aj-serie').waitFor();
console.log('PASS réactivation sans perte de données');
const b=await pageFor('b');await b.locator('#aj-preferences').waitFor();await b.locator('#aj-encouragement').waitFor();assert.match(await b.locator('#aj-encouragement').textContent(),/repères utiles/);await b.locator('#aj-preferences summary').click();assert.equal(await b.locator('[data-aj-focus]').inputValue(),'');assert.equal(await b.locator('#aj-preferences [data-aj-score]').isChecked(),true);
console.log('PASS Bravo isolé et retour contextualisé par validations réelles QA');
for(const pg of [p,b])assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'débordement mobile');
console.log('PASS largeur 390 px');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
