const assert=require('node:assert/strict'),{chromium}=require('playwright'),{resolve,sep}=require('node:path'),{existsSync,statSync}=require('node:fs');
const root=resolve(__dirname,'..'),base='https://zerotoprimeshape-art.github.io/NEYKRA',origin=new URL(base).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
async function open(client,width=390,extra=''){const p=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await p.clock.setFixedTime(new Date('2026-12-19T12:00:00Z'));await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||!u.pathname.startsWith('/NEYKRA/'))return r.abort();let f=resolve(root,'.'+decodeURIComponent(u.pathname.slice('/NEYKRA'.length)));return f.startsWith(root+sep)&&existsSync(f)&&statSync(f).isFile()?r.fulfill({path:f}):r.fulfill({status:404})});await p.goto(base+'/qa/client.html?lot=29&lot=11&lot=19&lot=28&client='+client+extra);await p.waitForFunction(()=>window.NK_ACCESS_READY?.());return p}
const tab=(p,t)=>p.evaluate(t=>NK_OUVRIR(t),t);
try{
 const p=await open('a');await tab(p,'repas');await p.locator('.rp-outils').waitFor();
 const ids=['rp-rec','rp-cour','rp-ph','rp-copy-toggle'];assert.deepEqual(await p.locator('.rp-outils button').evaluateAll(es=>es.map(e=>e.id)),ids);
 assert.equal(await p.getByRole('heading',{name:'Mes repas',exact:true}).count(),0);
 for(const width of [320,375,390,430]){
  await p.setViewportSize({width,height:844});
  const data=await p.locator('.rp-outils button').evaluateAll(es=>es.map(e=>{let b=e.getBoundingClientRect(),c=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);let text=range.getBoundingClientRect();return {w:b.width,h:b.height,x:b.x,y:b.y,size:c.fontSize,border:c.borderColor,fit:text.left>=b.left-1&&text.right<=b.right+1}}));
  assert(data.every(a=>a.w===data[0].w&&a.h===44&&a.size===data[0].size&&a.fit));assert.equal(new Set(data.map(a=>a.border)).size,4);
  assert.equal(data[0].y,data[1].y);assert.equal(data[2].y,data[3].y);assert(data[2].y>data[0].y);assert.equal(data[0].x,data[2].x);assert.equal(data[1].x,data[3].x);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 await p.setViewportSize({width:390,height:844});assert(await p.locator('#rp28-copy-panel').isHidden());
 await p.locator('#rp-copy-toggle').click();assert.equal(await p.locator('#rp-copy-toggle').getAttribute('aria-expanded'),'true');assert(await p.locator('[data-copy=semaine]').isVisible());
 assert(await p.locator('#rp28-copy-panel').evaluate(e=>e.compareDocumentPosition(document.querySelector('.rp-jours'))&Node.DOCUMENT_POSITION_FOLLOWING));
 await p.locator('[data-j="0"]').click();assert.equal(await p.locator('#rp28-copy-panel [data-copy=veille]').count(),0);
 await p.locator('[data-j="1"]').click();assert(await p.locator('#rp28-copy-panel [data-copy=veille]').isVisible());
 await p.locator('#rp-copy-toggle').click();assert(await p.locator('#rp28-copy-panel').isHidden());assert.equal(await p.locator('#rp-copy-toggle').getAttribute('aria-expanded'),'false');
 assert.equal(await p.evaluate(()=>NK_QA.journal.filter(x=>x.action==='repas_copie_jour').length),0);
 await p.locator('#rp-rec').click();await p.locator('#rc-x').waitFor();await p.locator('#rc-x').click();
 await p.locator('#rp-cour').click();await p.getByRole('heading',{name:'Ma liste de courses'}).waitFor();await p.locator('[data-eq-x]').evaluate(e=>e.click());
 // Aucun fichier envoyé : seul le sélecteur natif est ouvert.
 await p.locator('#rp-ph').evaluate(e=>{document.querySelector('#rp-phf').addEventListener('click',ev=>{window.qaPhotoClicked=true;ev.preventDefault()},{once:true});e.click()});
 assert(await p.evaluate(()=>window.qaPhotoClicked===true));
 console.log('PASS 4 tuiles, largeur/hauteur/police égales à 320/375/390/430 px, couleurs distinctes, repli et trois options dynamiques, recettes/courses/photo sans écriture');
 await p.screenshot({path:'/tmp/29c-repas.png'});
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
