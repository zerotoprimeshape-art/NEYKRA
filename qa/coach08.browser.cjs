/* Servir les fichiers du candidat sous l’origine attendue par la CSP de la sandbox. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { resolve, sep } = require('node:path');
const { existsSync, statSync } = require('node:fs');

const base = 'https://zerotoprimeshape-art.github.io/NEYKRA';
const prefix = new URL(base).origin;
const racine = resolve(__dirname, '..');

async function lancer() {
  const browser = await chromium.launch({
    ...(process.env.QA_CHROMIUM ? {executablePath:process.env.QA_CHROMIUM} : {}),
    args:['--no-sandbox']
  });
  const errors = [];
  const contexte = await browser.newContext({viewport:{width:1366,height:768}});
  const page = await contexte.newPage();
  await page.context().route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== prefix || !url.pathname.startsWith('/NEYKRA/')) return route.abort();
    const fichier = resolve(racine, '.'+decodeURIComponent(url.pathname.slice('/NEYKRA'.length)));
    if (!fichier.startsWith(racine+sep) || !existsSync(fichier) || !statSync(fichier).isFile()) return route.fulfill({status:404});
    return route.fulfill({path:fichier});
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(e.message));
  const nav = page.locator('#tabs');
  try {
    await page.clock.install({time:new Date('2026-12-19T15:00:00Z')});
    await page.goto(base+'/qa/coach.html?lot=coach08');
    const ouvrir = async () => {
      await nav.getByRole('button',{name:/Suivi/}).click();
      await page.locator('.nk-coach-sousnav').getByRole('button',{name:'Corrections',exact:true}).click();
    };
    await ouvrir();
    const carte=page.locator('[data-correction="coach08-video-alpha"]');
    await carte.getByText('Semaine 8 · Haut du corps · Rowing · Série 2',{exact:true}).waitFor();
    for(const element of [page.getByRole('region',{name:'Vidéos reçues'}), page.getByRole('region',{name:'Brouillons'}),
      page.getByRole('region',{name:'Corrections publiées'}),carte.getByRole('button',{name:'Effectuer la correction'})]){
      const box=await element.boundingBox();
      assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=1366 && box.y+box.height<=768,JSON.stringify(box));
    }
    await carte.getByRole('button',{name:'Effectuer la correction'}).click();
    await carte.getByRole('button',{name:'Lancer la correction',exact:false}).waitFor();
    const dl=page.waitForEvent('download');
    await carte.getByRole('button',{name:'Télécharger la vidéo'}).click();
    assert.match((await dl).suggestedFilename(),/Rowing.*webm/);

    const data=await page.evaluate(()=>NK_QA.handle({a:'coach_morceau',k:'TESTCOACHFAKE000000000000000000000',id:'coach08-video-alpha',o:0}).d);
    await carte.locator('input[type=file]').setInputFiles({name:'prise-fictive.webm',mimeType:'video/webm',buffer:Buffer.from(data,'base64')});
    await carte.getByPlaceholder('Point clé 1',{exact:true}).fill('Consigne du brouillon');
    await page.waitForFunction(async()=>Boolean((await neykraVideoCoach.lireSaisie('coach08-video-alpha'))?.points?.p?.[0]));
    await page.reload();
    await ouvrir();
    await page.getByRole('region',{name:'Brouillons'}).getByRole('button',{name:'Reprendre le brouillon'}).click();
    assert.equal(await carte.getByPlaceholder('Point clé 1',{exact:true}).inputValue(),'Consigne du brouillon');
    page.once('dialog',d=>d.accept());
    await carte.getByRole('button',{name:'Envoyer au client'}).click();
    await carte.getByText('Correction et sous-titres envoyés.',{exact:true}).waitFor();
    const miseEnLigne=await page.evaluate(()=>NK_QA.handle({a:'coach_liste',k:'TESTCOACHFAKE000000000000000000000'}).videos[0]);
    assert.ok(await page.evaluate(exp=>
      Math.abs(exp-Date.now()-7*86400000)<15000,miseEnLigne.exp));
    assert.deepEqual(miseEnLigne.pts,['Consigne du brouillon']);
    assert.equal(await page.evaluate(()=>neykraVideoCoach.lireSaisie('coach08-video-alpha')),undefined);

    const k='TESTCOACHFAKE000000000000000000000';
    await page.evaluate(()=>NK_QA.setScribeCoach08('SCRIBE_QUOTA'));
    await carte.getByRole('button',{name:/Régénérer et publier/}).click();
    await carte.getByText('Vérifie le crédit ou les limites du compte ElevenLabs.',{exact:true}).waitFor();
    await page.evaluate(()=>NK_QA.setScribeCoach08(''));
    await carte.getByRole('button',{name:/Régénérer et publier/}).click();
    await carte.getByText('Sous-titres ElevenLabs · Scribe v3 publiés côté client.',{exact:true}).waitFor();
    assert.equal(await page.evaluate(k=>NK_QA.handle({a:'coach_liste',k}).videos[0].exp,k),miseEnLigne.exp);

    await carte.getByRole('button',{name:'Lire la correction publiée'}).click();
    const dlCorr=page.waitForEvent('download');
    await carte.getByRole('button',{name:'Télécharger la correction'}).click();
    assert.match((await dlCorr).suggestedFilename(),/^Correction.*Rowing/);
    const client=await page.context().newPage();
    await client.goto(base+'/qa/client.html?lot=coach08');
    const acces=await client.evaluate(({exp,id})=>{
      const [a,b]=Object.keys(NK_QA.accounts);
      return [NK_QA.handle({a:'correction_morceau',k:a,id}).ok,NK_QA.handle({a:'correction_morceau',k:b,id}).err,
        NK_QA.handle({a:'media_liste',k:a}).videos[0].exp===exp];
    },{exp:miseEnLigne.exp,id:miseEnLigne.corr});
    assert.deepEqual(acces,[true,'REQUETE',true]);
    await client.close();
    await page.clock.fastForward(7*86400000+10);
    await carte.getByText('Correction expirée',{exact:true}).waitFor();
    assert.equal(await carte.getByRole('button',{name:/Régénérer et publier/}).count(),0);
    assert.deepEqual(await page.evaluate(({k,id})=>{
      const [a]=Object.keys(NK_QA.accounts);
      return [NK_QA.handle({a:'coach_morceau',k,id}).err,NK_QA.handle({a:'correction_morceau',k:a,id}).err];
    },{k,id:miseEnLigne.corr}),['EXPIREE','EXPIREE']);
    assert.deepEqual(errors,[]);
    console.log('Coach 08 PASS · 1366 × 768 · reprise IndexedDB, vidéo fictive, téléchargement, publication, Scribe v3 et expiration');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
