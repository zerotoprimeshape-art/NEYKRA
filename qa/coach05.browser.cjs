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
  const ouvrir = () => page.goto(base+'/qa/coach.html?lot=coach05');
  const titre = text => page.getByRole('heading',{name:text, exact:true}).waitFor();
  const nav = page.locator('#tabs');
  const fiche = sem => page.locator('.nk-bilan-fiche').filter({has:page.locator('summary').filter({hasText:new RegExp('Alpha Test.*Semaine '+sem)})});
  const decision = 'Consigner la décision privée';
  const retour = 'On ajuste la semaine suivante.';
  try {
    await page.clock.install();
    await ouvrir();
    await titre('Aujourd’hui');
    const ligne=page.getByRole('button',{name:'Alpha Test · Bilan · S8'});
    await ligne.waitFor();
    assert.equal(await ligne.count(),1);
    await ligne.click();
    await page.getByRole('button',{name:'Ouvrir le bilan'}).click();
    await titre('Bilans à réaliser');
    const f=fiche(8);
    await f.locator('[data-reponses]').getByText('2 réponse(s) renseignée(s).').waitFor();
    assert.match(await f.locator('summary').first().textContent(),/Reçu le 19\/12\/2026 à 10:00/);
    const zone=page.locator('#nk-bilans-coach');
    assert.equal(await zone.locator('[data-client]').inputValue(),'fake-alpha');
    for(const locator of [nav,zone.locator('[data-client]'),f.getByLabel('Note privée',{exact:false}),f.getByRole('button',{name:'Relire et valider le retour'})]){
      const box=await locator.boundingBox();
      assert.ok(box&&box.x>=0&&box.x+box.width<=1366,JSON.stringify(box));
    }
    await f.getByText('Synthèse factuelle · réponses renseignées',{exact:true}).click();
    assert.ok(await f.getByText('Déplacement professionnel <test>',{exact:true}).first().isVisible());
    await f.getByLabel('Note privée',{exact:false}).fill(decision);
    await f.getByLabel('Retour au client',{exact:true}).fill(retour);
    await f.getByRole('button',{name:'Enregistrer',exact:true}).click();
    await f.locator('.nk-bilan-pill').getByText('Brouillon',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>window.NK_QA.journal.filter(x=>x.action==='coach_bilans'&&x.role!=='coach').length),0);
    const client=await page.context().newPage();
    await client.goto(base+'/qa/client.html?lot=coach05');
    await client.locator('[data-t=bilan]').evaluate(el=>el.click());
    await client.getByRole('heading',{name:'📝 Bilan hebdomadaire'}).waitFor();
    await client.locator('#bilan-form').waitFor();
    assert.equal(await client.locator('[data-retour-coach]').count(),0);
    await client.close();
    await page.reload();
    await titre('Aujourd’hui');
    await ligne.click();
    await page.getByRole('button',{name:'Ouvrir le bilan'}).click();
    await f.getByLabel('Retour au client',{exact:true}).waitFor();
    assert.equal(await f.getByLabel('Retour au client',{exact:true}).inputValue(),retour);
    assert.equal(await f.getByLabel('Note privée',{exact:false}).inputValue(),decision);
    await fiche(7).locator('summary').first().click();
    assert.equal(await fiche(7).getByLabel('Retour au client',{exact:true}).inputValue(),'');
    await f.getByRole('button',{name:'Relire et valider le retour'}).click();
    await page.getByRole('button',{name:'Revenir au brouillon'}).click();
    assert.equal(await f.getByLabel('Retour au client',{exact:true}).inputValue(),retour);
    await f.getByRole('button',{name:'Relire et valider le retour'}).click();
    const boite=page.getByRole('dialog',{name:'Valider le retour au client'});
    assert.doesNotMatch(await boite.textContent(),/Décision privée/i);
    await boite.getByRole('button',{name:'Confirmer la publication'}).click();
    await titre('Aujourd’hui');
    assert.equal(await ligne.count(),0);
    await nav.getByRole('button',{name:/Suivi/}).click();
    await page.locator('[data-coach-route=bilans]').click();
    await titre('Bilans à réaliser');
    await zone.getByText('À recevoir (1)',{exact:true}).waitFor();
    const nouvelle=await page.context().newPage();
    await nouvelle.goto(base+'/qa/client.html?lot=coach05');
    await nouvelle.locator('[data-t=bilan]').evaluate(el=>el.click());
    await nouvelle.locator('[data-retour-coach]').waitFor();
    assert.match(await nouvelle.locator('[data-retour-coach]').textContent(),/Semaine 8.*On ajuste/);
    assert.doesNotMatch(await nouvelle.locator('[data-retour-coach]').textContent(),/Décision privée/i);
    await nouvelle.goto(base+'/qa/client.html?lot=coach05&client=b');
    await nouvelle.locator('[data-t=bilan]').evaluate(el=>el.click());
    await nouvelle.locator('#bilan-form').waitFor();
    assert.equal(await nouvelle.locator('[data-retour-coach]').count(),0);
    await nouvelle.close();

    await nav.getByRole('button',{name:/Aujourd’hui/}).click();
    await titre('Aujourd’hui');
    const avant=await page.evaluate(()=>NK_QA.journal.filter(x=>x.action==='coach_liste').length);
    await page.evaluate(()=>NK_QA.setMfaCoach05('interne'));
    await page.clock.fastForward(35000);
    await page.waitForFunction(n=>NK_QA.journal.filter(x=>x.action==='coach_liste').length>n,avant);
    assert.equal(await page.locator('#coach-mfa').count(),0);
    assert.ok(await nav.getByRole('button',{name:/Aujourd’hui/}).isVisible());
    await page.evaluate(()=>NK_QA.setMfaCoach05('expire'));
    await page.clock.fastForward(35000);
    await page.locator('#coach-mfa').waitFor();
    assert.equal(await nav.getByRole('button').count(),0);
    assert.deepEqual(errors,[]);
    console.log('Coach 05 PASS · 1366 × 768 · déduplication, réponses, brouillon, confirmation et retour au seul client concerné');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
