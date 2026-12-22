/* Accord sur les données : signature, refus, photos à part, retrait, vue du coach. */
const A=require('assert');const {ouvrir,net}=require(process.env.VUE||'/home/claude/aud/vue.cjs');
const S=process.env.CAPTURES;
(async()=>{
 const {b,p}=await ouvrir(390,844,'?lot=26&client=a&rgpd=1');const etat=()=>p.evaluate(()=>window.__rgpd||null);
 await p.waitForSelector('dialog.nk-rgpd[open]');
 if(S)await p.screenshot({path:S+'/1-ouverture.png'});
 A.equal(await p.evaluate(()=>{const r=document.querySelector('.nk-rgpd').getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+40).closest('.nk-rgpd')!==null;}),true);
 A.equal(await p.locator('.nk-rgpd [type=checkbox]:checked').count(),0);A.equal(await p.locator('.nk-rgpd [type=submit]').isDisabled(),true);
 await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.waitForTimeout(200);A.equal(await p.locator('dialog.nk-rgpd[open]').count(),1);console.log('ok fenêtre bloquante, rien de coché');
 for(const s of await p.locator('.nk-rgpd summary').all())await s.tap();
 A.equal(await p.evaluate(()=>{const d=document.querySelector('.nk-rgpd');return d.scrollWidth-d.clientWidth;}),0);
 if(S){for(let i=0;i<4;i++){await p.evaluate(y=>document.querySelector('.nk-rgpd').scrollTop=y,i*760);await p.screenshot({path:S+'/2-texte'+i+'.png'});}}
 for(const s of await p.locator('.nk-rgpd summary').all())await s.tap();
 await p.locator('.nk-rgpd [name=images]').check();await p.locator('.nk-rgpd [name=nom]').fill('Client Test');A.equal(await p.locator('.nk-rgpd [type=submit]').isDisabled(),true);
 await p.locator('.nk-rgpd [name=images]').uncheck();await p.locator('.nk-rgpd [name=sante]').check();
 await p.evaluate(()=>{window.__rgpdPanne=1;});await p.locator('.nk-rgpd [type=submit]').tap();await p.waitForFunction(()=>/Réessaie/.test(document.querySelector('.nk-rgpd [role=status]').textContent),null,{timeout:90000});
 if(S)await p.screenshot({path:S+'/3-signature.png'});
 await p.evaluate(()=>{window.__rgpdPanne=0;});await p.locator('.nk-rgpd [type=submit]').tap();await p.waitForFunction(()=>!document.querySelector('.nk-rgpd'));
 let e=await etat();A.equal(e.nom,'Client Test');A(e.sante&&!e.images);console.log('ok panne puis signature sans photos');
 await net(p);await p.evaluate(()=>{window.__f=window.nkApi({a:'photo_ajout',pose:'face',date:'2026-01-01',data:'x'}).catch(x=>x.err);});
 await p.waitForSelector('.nk-rgpd [data-non]');await p.locator('[data-non]').tap();A.equal(await p.evaluate(()=>window.__f),'RGPD_IMAGES');console.log('ok photo refusée sans accord');
 await p.locator('[data-rgpd]').first().scrollIntoViewIfNeeded();if(S)await p.screenshot({path:S+'/4-accueil.png'});await p.locator('[data-rgpd]').first().tap();await p.waitForSelector('.nk-rgpd [data-images]');
 await p.locator('[data-images]').tap();await p.waitForFunction(()=>window.__rgpd.images);await p.waitForTimeout(200);if(S)await p.screenshot({path:S+'/5-mes-donnees.png'});
 A.equal(await p.evaluate(()=>window.NK_RGPD.imagesAValider()),false);
 await p.locator('[data-sante]').tap();A((await etat()).sante);await p.locator('[data-sante]').tap();await p.waitForSelector('.nk-rgpd form');e=await etat();A(!e.sante&&!e.images);console.log('ok retrait en deux temps, puis application bloquée');
 A.deepEqual(p.errs,[]);
 await b.close();
 const s=await ouvrir();A.equal(await s.p.locator('dialog.nk-rgpd').count(),0);await s.b.close();console.log('ok ancien serveur : rien ne s’affiche');
})().catch(e=>{console.error('ECHEC',e);process.exit(1);});
