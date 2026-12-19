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
  const nav=page.locator('#tabs');
  try {
    await page.clock.setFixedTime(new Date('2026-12-19T13:00:00Z'));
    const title=name=>page.getByRole('heading',{name,exact:true}).waitFor();
    await page.goto(base+'/qa/coach.html?lot=coach12');
    await nav.getByRole('button',{name:/Gestion/}).click();
    await page.getByRole('button',{name:'Présentiel',exact:true}).click();
    await title('Présentiel');
    await page.getByLabel('Client présentiel').waitFor();
    const inViewport=async element=>{
      const b=await element.boundingBox();
      assert.ok(b&&b.x>=0&&b.y>=0&&b.x+b.width<=1366&&b.y+b.height<=768,JSON.stringify(b));
    };
    for(const element of [nav,page.locator('[data-pr-ajouter=manuel]'),page.locator('[data-pr-ajouter=liaison]'),page.locator('.ad-pr-prochaines'),page.locator('#pr-sel')])await inViewport(element);
    await page.getByRole('button',{name:'Ajouter une séance ponctuelle'}).click();
    const manuel=page.getByRole('dialog',{name:'Ajouter une séance ponctuelle'});
    await manuel.getByLabel('Nom du client').fill('Nora Ponctuelle');
    assert.equal(await manuel.getByLabel('Tarif').inputValue(),'70');
    await manuel.getByLabel('Date',{exact:true}).fill('2026-12-18');
    await manuel.getByLabel('Horaire').fill('11:30');
    await manuel.getByLabel('Exercices et notes').fill('Série de reprise');
    await manuel.getByLabel('Payée à l’unité').check();
    await inViewport(manuel.getByRole('button',{name:'Enregistrer la séance'}));
    await manuel.getByRole('button',{name:'Enregistrer la séance'}).click();
    await manuel.waitFor({state:'hidden'});
    const agenda=page.locator('[data-pr-agenda]');
    const nora=agenda.locator('[data-seance]');
    await nora.getByText('Série de reprise').waitFor();
    await inViewport(nora.locator('summary'));
    assert.equal(await nora.getByLabel('Réalisée',{exact:true}).isChecked(),true);
    assert.equal(await nora.getByLabel('Payée à l’unité').isChecked(),true);
    await nora.getByRole('button',{name:'Ouvrir le paiement'}).click();
    await title('Paiements et crédits');
    const capture=page.locator('[data-admin-finance] details[data-seance][open]');
    await capture.getByRole('button',{name:'Corriger l’encaissement'}).click();
    const corr=page.getByRole('dialog',{name:'Corriger l’encaissement'});
    await corr.getByLabel('Montant encaissé').fill('65');
    await corr.getByLabel('Motif de la correction').fill('Tarif effectivement reçu');
    await corr.getByRole('button',{name:'Enregistrer'}).click();
    await corr.waitFor({state:'hidden'});
    await capture.getByText(/65,00/).waitFor();
    await capture.getByRole('button',{name:'Historique du paiement'}).click();
    const audit=page.locator('[data-paie-journal]');
    await audit.getByText(/70,00.*65,00.*Tarif effectivement reçu/).waitFor();
    assert.equal(await audit.locator('li').count(),2);
    await audit.getByText(/Tarif effectivement reçu/).locator('..').getByRole('button',{name:'Ouvrir l’écriture'}).click();
    await capture.getByText(/65,00/).waitFor();
    await page.getByRole('button',{name:'Présentiel',exact:true}).click();

    await page.getByRole('button',{name:'Rattacher un suivi Google Sheets'}).click();
    const lier=page.getByRole('dialog',{name:'Rattacher un suivi Google Sheets'});
    await lier.getByLabel('Nom du client').fill('Léa Sheets');
    await lier.getByLabel('Lien ou identifiant Google Sheets').fill('https://docs.google.com/spreadsheets/d/1_COACH12_TEST_SHEETS_00000000/edit');
    await lier.getByRole('button',{name:'Rattacher le suivi'}).click();
    await lier.waitFor({state:'hidden'});
    assert.equal(await page.getByLabel('Client présentiel').inputValue(),'fake-lie-coach12');
    await page.locator('[data-tr-presentiel]').waitFor();
    await agenda.getByRole('button',{name:'Programmer une séance'}).click();
    const prog=page.getByRole('dialog',{name:'Séance en présentiel'});
    assert.equal(await prog.getByLabel('Prix').inputValue(),'60');
    await prog.getByLabel('Date de la séance').fill('2026-12-20');
    await prog.getByLabel('Horaire').fill('09:00');
    await prog.getByLabel('Exercices et notes').fill('Presse et tirage');
    await prog.getByRole('button',{name:'Enregistrer'}).click();
    await prog.waitFor({state:'hidden'});
    await page.locator('.ad-pr-prochaines').getByRole('button',{name:/Léa Sheets/}).click();
    const lea=agenda.locator('[data-seance]');
    await lea.getByText('Presse et tirage').waitFor();
    assert.equal(await lea.getByLabel('Réalisée',{exact:true}).isDisabled(),true);
    await lea.getByRole('button',{name:'Ouvrir le rappel'}).click();
    const rappel=page.locator('[data-source-rappel=presentiel]');
    await rappel.getByText(/Léa Sheets · 20\/12\/2026/).waitFor();
    await rappel.getByRole('button',{name:'Ouvrir cette séance'}).click();
    await lea.getByRole('button',{name:'Modifier'}).click();
    await prog.getByLabel('Date de la séance').fill('2026-12-19');
    await prog.getByLabel('Exercices et notes').fill('Tirage seul');
    await prog.getByRole('button',{name:'Enregistrer'}).click();
    await prog.waitFor({state:'hidden'});
    await lea.getByText('Tirage seul').waitFor();

    await nav.getByRole('button',{name:/Aujourd’hui/}).click();
    const aujourdhui=page.getByRole('button',{name:'Léa Sheets · Séance en présentiel · 09:00'});
    await aujourdhui.click();
    await page.getByRole('button',{name:'Ouvrir le rappel',exact:true}).click();
    await rappel.getByText(/19\/12\/2026/).waitFor();
    await rappel.getByRole('button',{name:'Ouvrir cette séance'}).click();

    await agenda.getByRole('button',{name:'Enregistrer une avance'}).click();
    const avance=page.getByRole('dialog',{name:'Paiement anticipé'});
    assert.equal(await avance.getByLabel('Tarif d’une séance').inputValue(),'60');
    await avance.getByLabel('Montant encaissé').fill('100');
    await avance.getByRole('button',{name:'Enregistrer'}).click();
    await avance.waitFor({state:'hidden'});
    await lea.getByLabel('Réalisée',{exact:true}).check();
    await lea.getByText(/Réglée par crédit/).waitFor();
    await lea.getByRole('button',{name:/Crédit utilisé · 60,00/}).click();
    await agenda.locator('[data-avance-id]').getByText(/40,00.*restants/).waitFor();
    await agenda.locator('[data-avance-id]').getByRole('button',{name:/09:00/}).click();
    await lea.getByRole('button',{name:'Historique du paiement'}).click();
    await audit.getByText(/60,00/).waitFor();
    await nav.getByRole('button',{name:/Aujourd’hui/}).click();
    await page.waitForFunction(()=>document.querySelector('[data-etat-jour]')?.textContent==='');
    assert.equal(await aujourdhui.count(),0);
    await page.reload();
    await nav.getByRole('button',{name:/Gestion/}).click();
    await page.getByRole('button',{name:'Présentiel',exact:true}).click();
    await page.getByLabel('Client présentiel').selectOption('fake-lie-coach12');
    assert.equal(await lea.count(),1);
    await lea.locator('summary').click();
    await lea.getByText('Tirage seul').waitFor();
    assert.deepEqual(errors,[]);
    console.log('Coach 12 PASS · 1366 × 768 · séances ponctuelle et Sheets, tarif configuré, notes et date, rappel bidirectionnel, paiement corrigé, crédit et historique.');
  } finally { await browser.close(); }
}

lancer().catch(e=>{console.error(e);process.exitCode=1;});
