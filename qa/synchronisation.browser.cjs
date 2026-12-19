const assert=require('node:assert/strict'),{chromium}=require('playwright'),{resolve,sep}=require('node:path'),{existsSync,statSync}=require('node:fs');
const root=resolve(__dirname,'..'),base='https://zerotoprimeshape-art.github.io/NEYKRA',origin=new URL(base).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origin||!u.pathname.startsWith('/NEYKRA/'))return route.abort();const f=resolve(root,'.'+decodeURIComponent(u.pathname.slice('/NEYKRA'.length)));if(!f.startsWith(root+sep)||!existsSync(f)||!statSync(f).isFile())return route.fulfill({status:404});return route.fulfill({path:f});});
const url=base+'/qa/client.html?lot=25&parcours=termine&client=a';
let p;
async function ouvrir(){p=await ctx.newPage();await p.clock.setFixedTime(new Date('2026-12-16T12:00:00Z'));p.on('pageerror',e=>console.log('PAGE ERROR',e.message));await p.goto(url);await p.waitForFunction(()=>['nk_cache','nk_plan','nk_repas','nk_trk','nk_aliments_profil'].every(k=>localStorage.getItem(k+':'+JSON.parse(localStorage.getItem('nk_token')))));return p;}
const tab=async t=>p.evaluate(t=>NK_OUVRIR(t),t);
const token=()=>JSON.parse(localStorage.getItem('nk_token')); // only inside page
const logbook=async()=>{await tab('logbook');if(await p.locator('[data-s]').count())await p.locator('[data-s]').first().evaluate(el=>el.click());if(await p.locator('[data-i]').count())await p.locator('[data-i]').first().evaluate(el=>el.click());await p.locator('details[data-sr]').first().evaluate(el=>el.open=true);};
async function logval(v){await logbook();await p.locator('[data-c="reps"]').first().evaluate((el,val)=>{el.value=val;el.dispatchEvent(new Event('change',{bubbles:true}));},v)}
async function trval(v){await tab('tracking');await p.locator('#vue [data-c="P"]').first().evaluate((el,val)=>{el.value=val;el.dispatchEvent(new Event('change',{bubbles:true}));},v)}
async function count(a){return p.evaluate(a=>NK_QA.journal.filter(x=>x.action===a).length,a)}
try{
await ouvrir();
await p.evaluate(()=>NK_QA.perdre25('ecrire',15000));await logval('17');
await p.waitForFunction(()=>{const t=JSON.parse(localStorage.getItem('nk_token'));return NK_QA.accounts[t].training.donnees[0].exos[0].series[0].reps===17;});
assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('nk_pending:'+JSON.parse(localStorage.getItem('nk_token')))).length));
await p.close();await ouvrir();
await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('nk_pending:'+JSON.parse(localStorage.getItem('nk_token')))||'[]').length);
assert.equal(await count('ecrire'),0);await logbook();assert.equal(await p.locator('[data-c="reps"]').first().inputValue(),'17');console.log('PASS fermeture forcée après écriture Training avant réponse, aucune réécriture');
await p.evaluate(()=>NK_QA.perdre25('tracking_ecrire'));await trval('7654');
await p.waitForFunction(()=>!localStorage.getItem('nk_trk:envois:'+JSON.parse(localStorage.getItem('nk_token'))+':24'),{},{timeout:20000});assert.equal(await count('tracking_ecrire'),1);console.log('PASS réponse Tracking perdue, vérification et nouvelle tentative sans doublon');
await p.evaluate(()=>NK_QA.perdre25('repas_ecrire'));await tab('repas');await p.locator('.rp-ajout').first().evaluate(el=>el.click());await p.locator('dialog[open] [data-filtre="favoris"]').evaluate(el=>el.click());await p.locator('dialog[open] button[title="Riz cuit (test)"]').evaluate(el=>el.click());await p.locator('dialog[open] [data-quantite]').fill('123');await p.locator('dialog[open] [data-enregistrer]').evaluate(el=>el.click());
await p.waitForFunction(()=>!localStorage.getItem('nk_repas:envois:'+JSON.parse(localStorage.getItem('nk_token'))+':24'),{},{timeout:20000});assert.equal(await count('repas_ecrire'),1);assert.equal(await p.evaluate(()=>{let a=NK_QA.accounts[JSON.parse(localStorage.getItem('nk_token'))];return a.repas.jours.flatMap(j=>j.sections.flatMap(s=>s.items)).filter(i=>i.a==='Riz cuit (test)'&&i.q===123).length;}),1);console.log('PASS réponse ajout repas perdue : un seul aliment distant');
await ctx.setOffline(true);await p.evaluate(()=>NK_QA.setOffline(true));await logval('18');await trval('8000');
await p.evaluate(()=>{let t=JSON.parse(localStorage.getItem('nk_token')),d=NK_QA.accounts[t];d.training.donnees[0].exos[0].series[0].reps=19;let q=JSON.parse(localStorage.getItem('nk_trk:envois:'+t+':24'));let e=Object.values(q)[0];d.tracking.v[e.j][d.tracking.champs.findIndex(x=>x.c===e.c)]=9000;NK_QA.sauverServeur25();});
await ctx.setOffline(false);await p.evaluate(()=>{NK_QA.setOffline(false);dispatchEvent(new Event('online'));});
await p.waitForFunction(()=>{let t=JSON.parse(localStorage.getItem('nk_token'));return JSON.parse(localStorage.getItem('nk_pending:'+t)||'[]')[0]?.bloque&&Object.values(JSON.parse(localStorage.getItem('nk_trk:envois:'+t+':24')||'{}')).some(x=>x.bloque);},{},{timeout:20000});
assert.equal(await count('ecrire'),0);assert.equal(await count('tracking_ecrire'),1);
assert.equal(await p.evaluate(()=>NK_QA.accounts[JSON.parse(localStorage.getItem('nk_token'))].training.donnees[0].exos[0].series[0].reps),19);console.log('PASS conflits simulés Sheets Training et Tracking : valeurs distantes non écrasées, saisies locales bloquées');
await tab('logbook');await p.locator('#log-sync button').waitFor();p.once('dialog',d=>d.accept());await p.locator('#log-sync button').evaluate(el=>el.click());await p.waitForFunction(()=>!JSON.parse(localStorage.getItem('nk_pending:'+JSON.parse(localStorage.getItem('nk_token')))||'[]').length);assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('nk_pending:'+JSON.parse(localStorage.getItem('nk_token'))+':conflits')).length));console.log('PASS résolution explicite du conflit et archivage durable');
await tab('tracking');p.once('dialog',d=>d.accept());await p.locator('#tk-retry').evaluate(el=>el.click());await p.waitForFunction(()=>!localStorage.getItem('nk_trk:envois:'+JSON.parse(localStorage.getItem('nk_token'))+':24'));assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('nk_trk:envois:'+JSON.parse(localStorage.getItem('nk_token'))+':24:conflits')).length));console.log('PASS archivage du conflit Tracking et recharge');
await p.locator('#sync').evaluate(el=>el.click());await p.locator('dialog[open]').getByText('Saisies conservées').waitFor();const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[data-sync-export]').evaluate(el=>el.click())]);const data=JSON.parse(require('fs').readFileSync(await download.path(),'utf8'));assert(data.length>=2);assert(!JSON.stringify(data).includes('TESTCLIENTAAAA'));console.log('PASS journal exportable sans jeton, données du seul compte');
await p.locator('[data-sync-close]').evaluate(el=>el.click());
await ctx.setOffline(true);await p.evaluate(()=>NK_QA.setOffline(true));await logval('21');await trval('8100');
await p.evaluate(()=>{let d=NK_QA.accounts[JSON.parse(localStorage.getItem('nk_token'))];d.training.semaine=25;for(const z of Object.values(d.training.donnees))z.semaine=25;d.tracking.sem=25;d.repas.semaine=25;NK_QA.sauverServeur25();});
await ctx.setOffline(false);await p.evaluate(()=>{NK_QA.setOffline(false);dispatchEvent(new Event('online'));});
await p.waitForFunction(()=>document.querySelector('#sem').textContent==='25'&&JSON.parse(localStorage.getItem('nk_pending:'+JSON.parse(localStorage.getItem('nk_token'))+':cloture:24')||'[]').length,{},{timeout:20000});
assert.equal(await count('ecrire'),0);assert.equal(await count('tracking_ecrire'),1);assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('nk_trk:envois:'+JSON.parse(localStorage.getItem('nk_token'))+':24')||'{}')['3|P']||Object.keys(JSON.parse(localStorage.getItem('nk_trk:envois:'+JSON.parse(localStorage.getItem('nk_token'))+':24')||'{}')).length));console.log('PASS changement de semaine : anciennes saisies conservées, aucune écriture S25');

}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
