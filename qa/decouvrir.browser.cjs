/* Découvrir : défilement par écran, ordre, visibilité, fin, mémoire, accès depuis les fiches. */
const A=require('assert');const {ouvrir,net}=require(process.env.VUE||'/home/claude/aud/vue.cjs');const S=process.env.CAPTURES;
(async()=>{for(const [w,h] of [[390,844],[320,568]]){
 const {b,p}=await ouvrir(w,h);await net(p);
 A.equal(await p.locator('#aj-infos [data-decouvrir]').count(),1);
 if(S){await p.locator('#aj-infos [data-decouvrir]').scrollIntoViewIfNeeded();await p.screenshot({path:S+'/0-accueil-'+w+'.png'});}
 await p.evaluate(L=>{window.fetch=u=>u==='decouvrir.json'?Promise.resolve(new Response(JSON.stringify(L))):Promise.reject(new Error('hors test'));const f=window.nkApi;window.nkApi=r=>r.a==='kn_public'?Promise.resolve({ok:true,d:window.__kn||{}}):f(r);},require('../decouvrir.json'));
 await p.locator('#aj-infos [data-decouvrir]').tap();await p.waitForSelector('.dc-p[data-s]');await p.waitForTimeout(500);
 const total=await p.locator('.dc-p').count();A.equal(await p.locator('.dc-une[data-s]').count(),12);
 A.equal(await p.locator('.dc-rub',{hasText:'Santé'}).count(),0);console.log('ok',w,'12 sujets, santé masquée,',total,'écrans');
 if(S)await p.screenshot({path:S+'/1-une-'+w+'.png'});
 const d=await p.evaluate(()=>{const f=document.querySelector('.dc-fil');return{x:f.scrollWidth-f.clientWidth,trop:[...document.querySelectorAll('.dc-p')].filter(s=>s.offsetHeight>f.clientHeight+1).map(s=>s.textContent.slice(0,50))};});
 A.equal(d.x,0);A.deepEqual(d.trop,[]);
 await p.evaluate(()=>{const f=document.querySelector('.dc-fil');f.scrollTo(0,f.clientHeight*2);});await p.waitForTimeout(700);
 A.equal(await p.locator('.dc-barres .on').count(),3);if(S)await p.screenshot({path:S+'/2-page-'+w+'.png'});
 await p.tap('[data-dc-suivant]');await p.waitForTimeout(1500);A.equal(await p.locator('.dc-barres .on').count(),1);
 A.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('nk_dc_vus')).length),2);console.log('ok barres, passer le sujet, mémoire');
 // vrai geste du doigt
 const c=await p.context().newCDPSession(p),y0=await p.evaluate(()=>document.querySelector('.dc-fil').scrollTop);
 await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:w/2,y:h*.75}]});for(let i=1;i<=10;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:w/2,y:h*.75-h*.04*i}]});await p.waitForTimeout(16);}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(1300);
 A.equal(Math.round((await p.evaluate(()=>document.querySelector('.dc-fil').scrollTop)-y0)/await p.evaluate(()=>document.querySelector('.dc-fil').clientHeight)),1);console.log('ok un geste = un écran');
 await p.evaluate(()=>{const f=document.querySelector('.dc-fil');f.scrollTo(0,f.scrollHeight);});await p.waitForTimeout(800);if(S)await p.screenshot({path:S+'/3-fin-'+w+'.png'});
 await p.tap('[data-dc-encore]');await p.waitForTimeout(400);A.equal(await p.evaluate(()=>document.querySelector('.dc-fil').scrollTop),0);
 await p.tap('[data-dc-fermer]');await p.waitForTimeout(150);A.equal(await p.locator('dialog.dc').count(),0);
 // choix du coach : publier la santé, retirer un sujet
 await p.evaluate(()=>{window.__kn={K521:{st:'g',ed:{t:'Titre corrigé'}},K501:{st:'m'},K502:{st:'s'}};window.NK_DECOUVRIR.ouvrir('Santé');});await p.waitForSelector('.dc-une[data-s]');
 A.equal(await p.locator('.dc-une[data-s]').count(),11);A.equal(await p.locator('.dc-une h2').first().textContent(),'Titre corrigé');await p.keyboard.press('Escape');await p.waitForTimeout(200);console.log('ok choix du coach respectés');
 // depuis la fiche du jour
 const f=p.locator('.aj-savoir-open');if(await f.count()){await f.tap();const q=p.locator('#nk-savoir-dialog [data-qi]');if(await q.count()){A.equal(await p.locator('#nk-savoir-dialog [data-decouvrir]').isVisible(),false);await q.nth(0).tap();if(!await p.locator('#nk-savoir-dialog [data-decouvrir]').isVisible())await q.nth(1).tap();}
  if(S){await p.locator('#nk-savoir-dialog [data-decouvrir]').scrollIntoViewIfNeeded();await p.screenshot({path:S+'/4-fiche-'+w+'.png'});}
  await p.locator('#nk-savoir-dialog [data-decouvrir]').tap();await p.waitForSelector('dialog.dc .dc-une[data-s]');A.equal(await p.locator('#nk-savoir-dialog').count(),0);console.log('ok ouverture depuis la fiche du jour');}else console.log('-- pas de fiche du jour dans le bac à sable');
 A.deepEqual(p.errs,[]);await b.close();}
})().catch(e=>{console.error('ECHEC',e);process.exit(1);});
