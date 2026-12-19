const assert=require('node:assert/strict'),{chromium}=require('playwright'),{resolve,sep}=require('node:path'),{existsSync,statSync}=require('node:fs');
const root=resolve(__dirname,'..'),base='https://zerotoprimeshape-art.github.io/NEYKRA',origin=new URL(base).origin;
(async()=>{const browser=await chromium.launch({executablePath:process.env.QA_CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await ctx.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==origin||!u.pathname.startsWith('/NEYKRA/'))return route.abort();const f=resolve(root,'.'+decodeURIComponent(u.pathname.slice('/NEYKRA'.length)));if(!f.startsWith(root+sep)||!existsSync(f)||!statSync(f).isFile())return route.fulfill({status:404});return route.fulfill({path:f});});
const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
try{
 await p.goto(base+'/qa/client.html?lot=29&lot=26&lot=28&parcours=termine&client=a');await p.waitForFunction(()=>window.NK_ACCESS_READY?.());
 for(const width of [320,390,430]){
  await p.setViewportSize({width,height:844});await p.evaluate(()=>NK_OUVRIR('aujourdhui'));
  assert(await p.locator('#vue').evaluate(e=>Math.abs(e.getBoundingClientRect().width-innerWidth)<1));
 }
 assert.equal(await p.locator('#aj-infos .nk-video-alerte').count(),0);
 await p.evaluate(()=>NK_OUVRIR('communaute'));await p.locator('.nk-video-alerte').waitFor();
 await p.evaluate(()=>NK_OUVRIR('logbook'));await p.locator('[data-vue-seance="1"]').waitFor();
 // Simuler des illustrations lentes et un échec transitoire, sans aucun réseau réel.
 await p.evaluate(()=>{let f=window.fetch,active=0,max=0,calls=0,fail=true;window.imgStats=()=>({max,calls});window.fetch=async (u,i)=>{let q=JSON.parse(i?.body||'{}');if(q.a!=='illustration_exercice')return f(u,i);calls++;active++;max=Math.max(max,active);try{await new Promise(r=>setTimeout(r,350));if(fail){fail=false;throw new TypeError('transient');}const j=await f(u,i);return j;}finally{active--;}};});
 await p.locator('[data-vue-seance="1"]').click();await p.locator('#nk-vs .vs-e').first().waitFor();
 assert(await p.locator('#nk-vs .vs-im[data-image-etat=chargement]').count()>0);
 await p.waitForFunction(()=>![...document.querySelectorAll('#nk-vs .vs-im')].some(e=>e.dataset.imageEtat==='chargement'),null,{timeout:20000});
 assert((await p.evaluate(()=>imgStats())).max<=2);assert(await p.locator('#nk-vs .vs-im[data-image-etat=prete]').count()>0);
 await p.locator('#nk-vs .vs-f').click();
 console.log('PASS largeur 320/390/430, guide déplacé, images chargement/reprise et concurrence limitée');
 await p.evaluate(async()=>{let f=window.fetch,bad=1;window.fetch=(u,i)=>{let q=JSON.parse(i?.body||'{}');if(q.a==='tout'&&bad-->0)return Promise.reject(new TypeError('transient'));return f(u,i);};NK_QA.refuser26('ma_communaute');try{await nkApi({a:'ma_communaute',op:'lire'});}catch(e){if(e.err!=='ACCES')throw e;}});
 await p.waitForFunction(()=>NK_ACCESS_READY());assert.equal(await p.locator('#nk-acces-form').count(),0);
 console.log('PASS refus secondaire + panne ponctuelle : confirmation automatique, pas de déconnexion');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
