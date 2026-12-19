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
  const ouvrir = (suffix='') => page.goto(base+'/qa/coach.html?lot=coach03'+suffix);
  const titre = text => page.getByRole('heading',{name:text, exact:true}).waitFor();
  const nav = page.locator('#tabs');
  const hero = page.locator('.cl-dossier-hero');
  const raccourcis = page.locator('[data-dossier-actions]');
  const liste = page.locator('#cl-sel');
  const annuaire = page.locator('.cl-annuaire');
  try {
    await ouvrir();
    await titre('Aujourd’hui');
    await page.locator('[data-filtre=bilans]').click();
    await page.getByRole('button',{name:'Alpha Test · Bilan · S7'}).click();
    await page.locator('[data-action-detail]').getByRole('button',{name:'Fiche client'}).click();
    await titre('👤 Clients');
    await titre('Alpha Test');
    assert.match(await hero.textContent(),/Contexte · semaine 7/);
    const lien=raccourcis.getByRole('link',{name:'Ouvrir le classeur'});
    await lien.waitFor();
    assert.match(await lien.getAttribute('href'),/1_ALPHA_FICTIF_NEYKRA_03/);
    for(const locator of [nav,annuaire,hero,raccourcis,hero.getByRole('button',{name:'Accès et rattachement'})]) {
      const box = await locator.boundingBox();
      assert.ok(box && box.y+box.height<768 && box.x+box.width<=1366,JSON.stringify(box));
    }
    await raccourcis.getByRole('button',{name:'Bilans'}).click();
    await titre('Bilans à réaliser');
    await page.locator('.nk-bilan-fiche[open] summary').filter({hasText:'Semaine 7'}).waitFor();
    assert.equal(await page.locator('#nk-bilans-coach [data-client]').inputValue(),'fake-alpha');
    await page.getByRole('button',{name:'Retour au dossier'}).click();
    await titre('Alpha Test');

    await raccourcis.getByRole('button',{name:'Programme',exact:true}).click();
    await page.locator('[data-g-training] select[name=w]').waitFor();
    assert.equal(await page.locator('[data-g-training] select[name=w]').inputValue(),'7');
    await page.getByText('Exercice fake-alpha S7',{exact:true}).waitFor();
    await raccourcis.getByRole('button',{name:'Photos et mensurations',exact:true}).click();
    await titre('📸 Photos et mensurations');
    assert.equal(await liste.inputValue(),'fake-alpha');
    await page.getByRole('button',{name:'Retour au dossier'}).click();
    await raccourcis.getByRole('button',{name:'Corrections'}).click();
    await titre('🎥 Corrections vidéo');
    assert.ok(await page.getByText('Squat · série 2',{exact:false}).first().isVisible());
    assert.equal(await page.getByText('Rowing · série 1',{exact:false}).count(),0);
    await page.getByRole('button',{name:'Retour au dossier'}).click();

    await raccourcis.getByRole('button',{name:'Paiements'}).click();
    await titre('Paiements et crédits');
    assert.equal(await page.locator('.paie-defilement tbody tr').count(),1);
    assert.match(await page.locator('.paie-defilement tbody').textContent(),/Alpha Test/);
    await page.getByRole('button',{name:'Retour au dossier'}).click();
    await raccourcis.getByRole('button',{name:'Formulaires'}).click();
    await titre('Formulaires');
    assert.ok(await page.locator('[data-client=fake-alpha]').count()>0);
    assert.equal(await page.locator('[data-client=fake-bravo]').count(),0);
    await page.getByRole('button',{name:'Retour au dossier'}).click();

    const acces = page.locator('[data-dossier-acces]');
    await raccourcis.getByRole('button',{name:'Accès et rattachement'}).click();
    await acces.getByText('Jeton masqué',{exact:true}).waitFor();
    assert.equal(await acces.locator('[data-secret] input').count(),0);
    await acces.getByRole('button',{name:'Copier le lien personnel'}).click();
    await acces.getByText(/Lien copié pour WhatsApp|Lien sélectionné/).waitFor();
    await acces.getByRole('button',{name:'Afficher le jeton'}).click();
    await acces.getByLabel('Jeton d’accès').waitFor();
    await acces.getByRole('button',{name:'Masquer',exact:true}).click();
    assert.equal(await acces.locator('[data-secret] input').count(),0);
    await acces.getByText('Gérer un accès compromis',{exact:true}).click();
    page.once('dialog', d=>d.accept());
    await acces.getByRole('button',{name:'Régénérer et invalider les anciens liens'}).click();
    await acces.getByText('Accès mis à jour.',{exact:true}).waitFor();
    await acces.getByText('Gérer un accès compromis',{exact:true}).click();
    page.once('dialog', d=>d.accept());
    await acces.getByRole('button',{name:'Révoquer tous les liens'}).click();
    await acces.getByText('Révoqué',{exact:false}).waitFor();

    const recherche=annuaire.getByRole('searchbox');
    await annuaire.getByLabel('Type de suivi').selectOption('enLigne');
    await recherche.fill('beta');
    await recherche.press('Enter');
    await titre('Bravo Test');
    await raccourcis.getByRole('link',{name:'Ouvrir le classeur'}).waitFor();
    assert.match(await raccourcis.getByRole('link',{name:'Ouvrir le classeur'}).getAttribute('href'),/1_BRAVO_FICTIF_NEYKRA_03/);
    assert.doesNotMatch(await hero.textContent(),/semaine 7/);
    await hero.getByRole('button',{name:'Retour à la liste'}).click();
    assert.equal(await recherche.inputValue(),'beta');
    assert.equal(await annuaire.getByLabel('Type de suivi').inputValue(),'enLigne');
    await annuaire.getByLabel('Type de suivi').selectOption('presentiel');
    await recherche.fill('horizon');
    await recherche.press('Enter');
    await titre('Célia Sans Classeur');
    assert.match(await hero.textContent(),/Sans classeur/);
    assert.equal(await raccourcis.getByRole('button',{name:'Programme',exact:true}).count(),0);
    assert.equal(await raccourcis.getByRole('link',{name:'Ouvrir le classeur'}).count(),0);
    await raccourcis.getByRole('button',{name:'Paiements'}).click();
    await titre('Paiements et crédits');
    assert.match(await page.locator('.paie-defilement tbody').textContent(),/Célia Sans Classeur/);

    await ouvrir('&k=TESTCOACHFAKE000000000000000000000');
    await titre('Aujourd’hui');
    assert.ok(!new URL(page.url()).searchParams.has('k'));
    await nav.getByRole('button',{name:/Clients/}).click();
    await titre('👤 Clients');
    assert.ok(await page.getByText('Isolation des rôles : OK').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Coach 03 PASS · 1366 × 768 · dossiers, alias, périodes, accès, filtres, sans classeur et ancien lien');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
