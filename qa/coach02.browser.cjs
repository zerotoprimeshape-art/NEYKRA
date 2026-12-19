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
  const page = await browser.newPage({viewport:{width:1366,height:768}});
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== prefix || !url.pathname.startsWith('/NEYKRA/')) return route.abort();
    const fichier = resolve(racine, '.'+decodeURIComponent(url.pathname.slice('/NEYKRA'.length)));
    if (!fichier.startsWith(racine+sep) || !existsSync(fichier) || !statSync(fichier).isFile()) return route.fulfill({status:404});
    return route.fulfill({path:fichier});
  });
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => errors.push(e.message));
  const ouvrir = suffix => page.goto(base+'/qa/coach.html?lot=coach02'+suffix);
  const titre = text => page.getByRole('heading',{name:text, exact:true}).waitFor();
  const nav = page.locator('#tabs');
  const lignes = page.locator('.nk-jour tbody tr');
  const detail = page.locator('[data-action-detail]');
  try {
    await ouvrir('');
    await titre('Aujourd’hui');
    await page.waitForFunction(() => document.querySelectorAll('.nk-jour [data-ligne]').length >= 6);
    await page.waitForFunction(() => document.querySelector('[data-etat-jour]').textContent === '');
    assert.equal(await nav.getByRole('button').count(),5);
    assert.equal(await page.locator('[data-tuiles] button').count(),6);
    for(const locator of [nav,page.getByRole('searchbox'),page.locator('[data-tuiles]'),page.locator('.nk-jour thead'),lignes.nth(5),detail]) {
      const box = await locator.boundingBox();
      assert.ok(box && box.y+box.height<768 && box.x+box.width<=1366,JSON.stringify(box));
    }
    const toutes = await lignes.allTextContents();
    assert.equal(toutes.filter(t=>t.includes('Squat · série 2')).length,1);
    assert.ok(toutes.findIndex(t=>t.includes('En retard'))<toutes.findIndex(t=>t.includes('À traiter aujourd’hui')));
    assert.ok(toutes.findIndex(t=>t.includes('À traiter aujourd’hui'))<toutes.findIndex(t=>t.includes('À venir')));
    assert.ok(toutes.findIndex(t=>t.includes('À venir'))<toutes.findIndex(t=>t.includes('Sans échéance')));
    await nav.getByRole('button',{name:/Suivi/}).click();
    await titre('File de suivi');
    assert.deepEqual(await lignes.allTextContents(),toutes);
    await page.locator('[data-filtre=bilans]').click();
    await page.getByRole('button',{name:'Alpha Test · Bilan · S8'}).focus();
    await page.keyboard.press('Enter');
    await nav.getByRole('button',{name:/Aujourd’hui/}).click();
    await titre('Aujourd’hui');
    assert.match(await detail.textContent(),/Alpha Test.*Bilan · S8/);
    await detail.getByRole('button',{name:'Ouvrir le bilan'}).click();
    await titre('Bilans à réaliser');
    let fiche = page.locator('.nk-bilan-fiche[open]').filter({hasText:'Semaine 8'});
    await fiche.getByLabel('Statut').selectOption('termine');
    await fiche.getByRole('button',{name:'Enregistrer'}).click();
    await titre('Aujourd’hui');
    assert.equal(await page.getByRole('button',{name:'Alpha Test · Bilan · S8'}).count(),0);
    assert.match(await page.locator('[data-etat-jour]').textContent(),/Action suivante/);
    await nav.getByRole('button',{name:/Suivi/}).click();
    assert.equal(await page.getByRole('button',{name:'Alpha Test · Bilan · S8'}).count(),0);
    await page.getByRole('button',{name:'Rappels'}).click();
    const rappels = await lignes.count();
    const titreRappel = await detail.locator('p').first().textContent();
    await detail.getByRole('button',{name:'Ouvrir le rappel'}).click();
    await page.locator('[data-rappel-id]').filter({hasText:titreRappel.split(' · ')[0]}).getByRole('button',{name:'Préparer le message'}).click();
    await page.getByRole('button',{name:'Marquer envoyé'}).click();
    await titre('File de suivi');
    assert.equal(await lignes.count(),rappels-1);
    await page.getByRole('button',{name:'À encaisser'}).click();
    const paiements = await lignes.count();
    await detail.getByRole('button',{name:'Ouvrir le règlement'}).click();
    const reglement = page.locator('details[open] [data-g-form="paiement"]').filter({has:page.getByLabel('Paiement reçu')});
    await reglement.getByLabel('Moyen').selectOption('Virement');
    await reglement.getByLabel('Paiement reçu').check();
    await reglement.getByRole('button',{name:'Enregistrer'}).click();
    await titre('File de suivi');
    assert.equal(await lignes.count(),paiements-1);
    await page.locator('[data-filtre=alertes]').click();
    await detail.getByRole('button',{name:'Ouvrir l’alerte'}).click();
    await page.locator('[data-alertes-dossier]').getByRole('button',{name:'Marquer traité'}).click();
    await titre('File de suivi');
    assert.equal(await page.getByRole('button',{name:'Bravo Test · Demande de contact'}).count(),0);
    await page.getByRole('button',{name:'Actualiser les sources'}).click();
    await page.waitForFunction(()=>document.querySelector('[data-etat-jour]').textContent!=='Chargement des sources…');
    assert.equal(await page.getByRole('button',{name:'Bravo Test · Demande de contact'}).count(),0);
    await ouvrir('&etat=partiel');
    await page.getByText('Certaines données sont indisponibles.').waitFor();
    assert.match(await page.locator('[data-filtre=bilans]').textContent(),/2\+/);
    await page.getByText('État des sources',{exact:true}).click();
    assert.match(await page.locator('[data-sources]').textContent(),/Bilans Partiel/);
    await page.evaluate(()=>window.NK_QA.reprendreCoach02());
    await page.getByRole('button',{name:'Actualiser les sources'}).click();
    await page.waitForFunction(()=>document.querySelector('[data-etat-jour]').textContent==='');
    assert.match(await page.locator('[data-filtre=bilans]').textContent(),/4/);
    await ouvrir('&etat=conflit');
    await page.getByRole('button',{name:'Alpha Test · Bilan · S8'}).click();
    await detail.getByRole('button',{name:'Ouvrir le bilan'}).click();
    fiche = page.locator('.nk-bilan-fiche[open]').filter({hasText:'Semaine 8'});
    await fiche.getByLabel('Statut').selectOption('termine');
    await fiche.getByRole('button',{name:'Enregistrer'}).click();
    await page.getByText('Ce bilan a changé.',{exact:false}).waitFor();
    await page.getByRole('button',{name:'Retour à la file'}).click();
    await titre('Aujourd’hui');
    assert.ok(await page.getByRole('button',{name:'Alpha Test · Bilan · S8'}).isVisible());
    assert.ok(await page.getByText('Isolation des rôles : OK').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Coach 02 PASS · 1366 × 768 · déduplication, priorités, quatre traitements confirmés, conflit et reprise');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
