const assert=require('node:assert/strict'),{chromium}=require('playwright'),{resolve,sep}=require('node:path'),{existsSync,statSync}=require('node:fs');
const root=resolve(__dirname,'..'),base='https://zerotoprimeshape-art.github.io/NEYKRA',origin=new URL(base).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
async function pageFor(client){const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});await page.clock.setFixedTime(new Date('2026-12-16T12:00:00Z'));await page.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origin||!u.pathname.startsWith('/NEYKRA/'))return route.abort();const f=resolve(root,'.'+decodeURIComponent(u.pathname.slice('/NEYKRA'.length)));if(!f.startsWith(root+sep)||!existsSync(f)||!statSync(f).isFile())return route.fulfill({status:404});return route.fulfill({path:f});});await page.goto(base+'/qa/client.html?lot=22&lot=18&client='+client);await page.locator('#aj-bonjour').waitFor({state:'visible',timeout:15000});await page.waitForFunction(()=>Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).some(k=>k?.endsWith(':reprise21')));return page;}
try{
const p=await pageFor('a');await p.locator('#aj-serie [data-sc]').waitFor();
assert.equal(await p.locator('#aj-preferences').count(),0);
assert(!await p.getByText('Relancer mon aventure',{exact:true}).count());
assert(!((await p.locator('#aj-encouragement').textContent()).includes('Choisis une action')));
assert.equal(await p.locator('#aj-avancement').evaluate(e=>getComputedStyle(e).borderRadius),'999px');
await p.locator('#aj-serie [data-sc]').click();await p.locator('.sc-ov').waitFor();await p.locator('.sc-ov [data-x]').click();
console.log('PASS accueil fixe et succès accessibles, barre arrondie');
const b=await pageFor('b');await b.locator('#aj-encouragement').waitFor();assert.match(await b.locator('#aj-encouragement').textContent(),/repères utiles/);assert.equal(await b.locator('#aj-preferences').count(),0);assert(!await b.getByText('Relancer mon aventure',{exact:true}).count());
console.log('PASS encouragements contextualisés ; aucun bouton relance pour Alpha et Bravo');
await p.evaluate(async()=>{const account=NK_QA.accounts[JSON.parse(localStorage.getItem('nk_token'))];account.pseudo='ZeroToPrimeShape';account.score=0;await NK_SUCCES.charger(true);NK_AVENTURE.monter(document.querySelector('#aj-aventure'));});
await p.getByText('Relancer mon aventure',{exact:true}).waitFor();assert.match(await p.locator('#aj-serie').textContent(),/Pas encore de grade/);assert.equal(await p.locator('#aj-serie polygon').getAttribute('fill-opacity'),'.16');
await p.evaluate(async()=>{const account=NK_QA.accounts[JSON.parse(localStorage.getItem('nk_token'))];account.pseudo='Alpha';await NK_SUCCES.charger(true);NK_AVENTURE.monter(document.querySelector('#aj-aventure'));});
assert(!await p.getByText('Relancer mon aventure',{exact:true}).count());
console.log('PASS relance réservée au pseudo vérifié, grade grisé sans points');
for(const pg of [p,b])assert(await pg.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'débordement mobile');
console.log('PASS largeur 390 px');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
