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
    await page.goto(base+'/qa/coach.html?lot=coach07');
    const tuile = page.getByRole('button',{name:/Photos et mesures/});
    await tuile.click();
    const ligne = page.getByRole('button',{name:'Alpha Test · Photos et mensurations · S8'});
    await ligne.waitFor();
    assert.equal(await ligne.count(),1);
    assert.equal(await page.locator('tbody button[data-ligne]').count(),1);
    await ligne.click();
    await page.getByRole('button',{name:'Ouvrir le comparateur'}).click();

    const photos = page.locator('[data-photos-comparer]');
    const titre = photos.getByRole('heading',{name:'Comparer photos et mensurations'});
    await titre.waitFor();
    await photos.getByRole('img',{name:'Face · S8',exact:true}).waitFor();
    const avant=photos.getByRole('combobox',{name:'Semaine A'});
    const apres=photos.getByRole('combobox',{name:'Semaine B'});
    const pose=photos.getByRole('combobox',{name:'Pose'});
    assert.equal(await avant.inputValue(),'0');
    assert.equal(await apres.inputValue(),'8');
    assert.equal(await photos.getByRole('img').count(),2);
    for(const element of [titre,photos.locator('.nk-photos-echeances'),avant,apres,pose,
      photos.getByRole('img',{name:'Face · S8',exact:true}),photos.getByRole('table')]){
      const box=await element.boundingBox();
      assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=1366 && box.y+box.height<=768,JSON.stringify(box));
    }
    const proportions = await photos.getByRole('img',{name:'Face · S8'}).evaluate(img=>[
      getComputedStyle(img).objectFit,img.naturalWidth,img.naturalHeight]);
    assert.deepEqual(proportions,['contain',320,400]);
    assert.equal(await photos.getByRole('row',{name:/Nombril/}).getByText('-3 cm',{exact:true}).count(),1);
    await photos.getByRole('row',{name:/Bras/}).getByText('Non renseignée',{exact:true}).waitFor();
    await pose.selectOption('dos');
    await photos.getByRole('img',{name:'Dos · S0'}).waitFor();
    await photos.getByText('Pose non reçue',{exact:true}).waitFor();
    assert.equal(await photos.getByRole('img',{name:'Dos · S8'}).count(),0);
    await page.getByRole('button',{name:'Retour à la file'}).click();
    await ligne.waitFor();
    assert.equal(await page.locator('tbody button[data-ligne]').count(),1);
    await nav.getByRole('button',{name:/Clients/}).click();
    await page.locator('#cl-sel').selectOption('fake-bravo');
    await page.getByRole('button',{name:'Photos et mensurations',exact:true}).click();
    await photos.locator('.nk-photos-echeances').getByText('S8 · 02/01/2027',{exact:true}).waitFor();
    await photos.getByRole('img',{name:'Face · S0'}).waitFor();
    assert.equal(await photos.getByRole('img',{name:'Face · S8'}).count(),0);
    assert.equal(await photos.getByText('82 cm',{exact:true}).count(),0);
    await photos.getByText('96 cm',{exact:true}).waitFor();
    assert.deepEqual(await page.evaluate(()=>{
      const k='TESTCOACHFAKE000000000000000000000';
      const a=Object.keys(NK_QA.accounts)[0];
      return [NK_QA.handle({a:'coach_photo_donnee',k,ref:'fake-bravo',id:'coach07-face-s8'}).err,
        NK_QA.handle({a:'coach_photo_donnee',k:a,ref:'fake-alpha',id:'coach07-face-s8'}).err];
    }),['REQUETE','ACCES']);
    assert.deepEqual(errors,[]);
    console.log('Coach 07 PASS · 1366 × 768 · échéances, même pose, proportions, mesures et isolation Alpha/Bravo');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
