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
    await page.clock.install();
    await page.goto(base+'/qa/coach.html?lot=coach06');
    await nav.getByRole('button',{name:/Clients/}).click();
    await page.locator('#cl-sel').selectOption('fake-alpha');
    const ouvrir = page.getByRole('button',{name:'Comparer les semaines'});
    await ouvrir.click();
    const modal = page.getByRole('dialog',{name:'Comparer les semaines'});
    const poids = modal.locator('[data-sem-ligne="Poids moyen"] td');
    await poids.nth(1).getByRole('link',{name:'77 kg'}).waitFor();
    assert.match(await modal.getByRole('columnheader',{name:/S8/}).textContent(),/13\/12\/2026.*19\/12\/2026.*semaine partielle/);
    assert.equal(await poids.nth(2).textContent(),'—');
    await modal.locator('[data-sem-ligne="Jours de repas validés"]').getByText('Indisponible').waitFor();
    const evt=modal.locator('[data-sem-ligne="Événements annoncés"]');
    assert.match(await evt.textContent(),/Prévu pour S8.*Vacances.*Alpha <test>/);
    assert.match(await evt.getByRole('link',{name:'Vacances'}).getAttribute('href'),/ALPHA.*range=R11$/);
    for(const element of [modal,modal.getByRole('combobox',{name:'Semaine A'}),modal.getByRole('combobox',{name:'Semaine B'}),
      evt,modal.locator('[data-sem-ligne="Énergie · biofeedback"]')]){
      const box=await element.boundingBox();
      assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=1366 && box.y+box.height<=768,JSON.stringify(box));
    }
    await modal.getByRole('combobox',{name:'Semaine A'}).selectOption('6');
    await modal.getByRole('combobox',{name:'Semaine B'}).selectOption('7');
    await poids.nth(2).getByText('-1 kg',{exact:true}).waitFor();
    assert.equal(await modal.locator('[data-sem-ligne="Énergie · biofeedback"] td').nth(2).textContent(),'—');
    assert.equal(await modal.locator('[data-sem-ligne="Séances renseignées"] td').first().textContent(),'0 séance(s)');
    await modal.getByText('2 réponse(s)',{exact:true}).click();
    await modal.getByText('Planning fictif',{exact:true}).waitFor();
    await modal.getByRole('combobox',{name:'Semaine A'}).selectOption('7');
    await modal.getByRole('status').getByText('Choisis deux semaines différentes',{exact:false}).waitFor();
    await page.keyboard.press('Escape');
    await modal.waitFor({state:'detached'});
    assert.equal(await ouvrir.evaluate(b=>b===document.activeElement),true);

    await page.locator('#cl-sel').selectOption('fake-bravo');
    await ouvrir.click();
    await poids.nth(1).getByRole('link',{name:'95 kg'}).waitFor();
    assert.equal(await modal.getByText('Alpha <test>',{exact:true}).count(),0);
    assert.equal(await modal.getByText('Bravo <test>',{exact:true}).count(),1);
    assert.equal(await page.evaluate(()=>NK_QA.handle({a:'coach_semaines',k:Object.keys(NK_QA.accounts)[0],ref:'fake-alpha'}).err),'ACCES');

    await page.evaluate(()=>NK_QA.setMfaCoach06(true));
    await modal.getByRole('combobox',{name:'Semaine B'}).selectOption('6');
    await modal.getByRole('status').getByText('Données indisponibles.').waitFor();
    await page.clock.fastForward(35000);
    assert.equal(await page.locator('#coach-mfa').count(),0);
    assert.ok(await modal.isVisible());
    await page.evaluate(()=>NK_QA.setMfaCoach06(false));
    await modal.getByRole('button',{name:'Réessayer'}).click();
    await poids.nth(1).getByRole('link',{name:'97 kg'}).waitFor();
    await modal.getByRole('button',{name:'Fermer'}).click();
    assert.deepEqual(errors,[]);
    console.log('Coach 06 PASS · 1366 × 768 · semaines partielles et archivées, sources, isolation et session');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
