const assert=require('node:assert/strict'),{chromium}=require('playwright'),{resolve,sep}=require('node:path'),{existsSync,statSync}=require('node:fs');
const root=resolve(__dirname,'..'),base='https://zerotoprimeshape-art.github.io/NEYKRA',origin=new URL(base).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
async function open(client,width=390,extra=''){const p=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});await p.clock.setFixedTime(new Date('2026-12-20T12:00:00Z'));await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin||!u.pathname.startsWith('/NEYKRA/'))return r.abort();let f=resolve(root,'.'+decodeURIComponent(u.pathname.slice('/NEYKRA'.length)));if(f===resolve(root,'qa/mock.js'))return r.fulfill({contentType:'application/javascript',body:require('fs').readFileSync(f,'utf8')+';Object.values(NK_QA.accounts)[0].training.donnees[1].exos[0].video="https://example.invalid/demo.mp4";'});return f.startsWith(root+sep)&&existsSync(f)&&statSync(f).isFile()?r.fulfill({path:f}):r.fulfill({status:404})});await p.goto(base+'/qa/client.html?lot=29&lot=11&lot=19&lot=28&client='+client+extra);await p.waitForFunction(()=>window.NK_ACCESS_READY?.());return p}
const tab=(p,t)=>p.evaluate(t=>NK_OUVRIR(t),t);

try{
 const p=await open('a');await tab(p,'logbook');await p.locator('[data-vue-seance="4"]').waitFor();
 assert.equal(await p.locator('#st-bar button').count(),2);assert.equal(await p.getByText('Accueil du Logbook',{exact:true}).count(),0);
 assert.match(await p.locator('.log29-resume').innerText(),/fin samedi \(dans 6 jours\)/);
 for(const width of [320,390,430]){await p.setViewportSize({width,height:844});for(const row of await p.locator('.log29-choix-ligne').all()){assert(await row.evaluate(e=>{let [a,b]=e.children,ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();return Math.abs(ar.height-br.height)<1&&ar.right<br.left&&e.scrollWidth<=e.clientWidth+1;}));}}
 await p.setViewportSize({width:390,height:844});
 const snapshot=()=>p.evaluate(()=>{let k=JSON.parse(localStorage.getItem('nk_token'));return JSON.stringify({choix:JSON.parse(localStorage.getItem('nk_s:'+k)||'null'),donnees:NK_QA.accounts[k].training.donnees})});
 const before=await snapshot();
 for(let i=0;i<5;i++){await p.locator('[data-vue-seance="'+i+'"]').click();const expected=await p.evaluate(i=>{let k=JSON.parse(localStorage.getItem('nk_token'));let d=NK_QA.accounts[k].training.donnees[i];return {titre:d.titre,noms:d.exos.map(x=>x.nom)}},i);assert.equal(await p.locator('#nk-vs .vs-h b').innerText(),expected.titre);assert.deepEqual(await p.locator('#nk-vs .vs-t b').allTextContents(),expected.noms.map((x,j)=>(j+1)+'. '+x));await p.locator('#nk-vs .vs-f').click();assert.equal(await snapshot(),before);}
 console.log('PASS cinq aperçus indépendants, ordre, noms, état inchangé, 320/390/430 px');
 await p.screenshot({path:resolve(root,'../liste.png')});
 await p.locator('[data-vue-seance="1"]').click();await p.locator('#nk-vs .vs-e').first().click();await p.locator('#log-seance-titre').waitFor();
 assert.match(await p.locator('#log-seance-titre').innerText(),/DELT.MOY/);assert.equal(await p.locator('#st-bar button').count(),1);assert.equal(await p.locator('#st-bar [data-st=medias]').count(),0);assert.equal(await p.locator('#log-seance-titre select').count(),0);
 assert(await p.locator('.log29-titre-detail').evaluate(e=>{let [a,b]=e.children;return Math.abs(a.getBoundingClientRect().height-b.getBoundingClientRect().height)<1}));
 assert.equal(await p.locator('#log-avancement .log29-nombre').innerText(),'0');assert.equal(await p.locator('#log-avancement .log29-nombre').evaluate(e=>getComputedStyle(e).color),'rgb(117, 178, 255)');
 assert.equal(await p.locator('#vid').evaluate(e=>getComputedStyle(e).borderColor),'rgb(91, 156, 255)');await p.locator('#vid summary').click();assert(await p.locator('#vid').evaluate(e=>e.open));
 assert.equal(await p.locator('#exo-consignes').evaluate(e=>getComputedStyle(e).borderLeftColor),'rgb(59, 130, 246)');assert.equal(await p.locator('.log-echauffements button').first().evaluate(e=>getComputedStyle(e).borderColor),'rgb(106, 201, 154)');
 await p.screenshot({path:resolve(root,'../detail.png')});await p.locator('#logbook-retour').click();await p.locator('[data-vue-seance="4"]').waitFor();assert.equal(await p.locator('#st-bar button').count(),2);assert.equal(await snapshot(),before);
 console.log('PASS retour pleine largeur, titre fixe, progression bleue, vidéo et échauffements contrastés, conservation du carnet');
 await p.locator('#st-bar [data-st=medias]').click();await p.locator('#md-consignes').waitFor();assert.equal(await p.locator('#md-consignes').evaluate(e=>getComputedStyle(e,'::before').content),'none');assert.equal(await p.locator('#md-consignes').evaluate(e=>getComputedStyle(e).borderColor),'rgb(230, 108, 115)');
 console.log('PASS guide 1080p contour rouge sans bande latérale');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
