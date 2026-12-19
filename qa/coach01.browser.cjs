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
  const ouvrir = suffix => page.goto(base+'/qa/coach.html?lot=coach01'+suffix);
  const titre = text => page.getByRole('heading',{name:text, exact:true}).waitFor();
  const nav = page.locator('#tabs');
  const secondaire = page.locator('.nk-coach-sousnav');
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
    await page.getByRole('button',{name:'Vidéos'}).click();
    assert.equal(await lignes.count(),2);
    await page.getByRole('button',{name:'Bravo Test · Rowing · série 1'}).focus();
    await page.keyboard.press('Enter');
    assert.match(await detail.textContent(),/Bravo Test.*Rowing/);
    await detail.getByRole('button',{name:'Ouvrir la vidéo'}).click();
    await titre('🎥 Corrections vidéo');
    assert.ok(await page.getByRole('button',{name:'Fermer',exact:true}).isVisible());
    await page.goBack();
    await titre('Aujourd’hui');
    await page.getByRole('button',{name:'Bilans'}).click();
    await page.getByRole('button',{name:'Alpha Test · Bilan · S7'}).click();
    await detail.getByRole('button',{name:'Ouvrir le bilan'}).click();
    await titre('Bilans à réaliser');
    await page.locator('details[open] summary').filter({hasText:'Semaine 7'}).waitFor();
    assert.equal(await page.locator('#nk-bilans-coach [data-client]').inputValue(),'fake-alpha');
    await page.goBack();
    await titre('Aujourd’hui');
    await page.getByRole('searchbox').fill('bravo');
    await page.locator('[data-clients]').getByRole('button',{name:'Bravo Test'}).click();
    await titre('👤 Clients');
    assert.equal(await page.locator('#cl-sel').inputValue(),'fake-bravo');
    const groupes = [
      ['Suivi',['Corrections','Bilans','Photos et mensurations','Formulaires','Alertes']],
      ['Gestion',['Paiements','Présentiel']],
      ['Contenus',['Savoir','Recettes']]
    ];
    for(const [groupe,destinations] of groupes) {
      await nav.getByRole('button',{name:new RegExp(groupe)}).click();
      for(const destination of destinations) {
        const bouton=secondaire.getByRole('button',{name:destination,exact:true});
        await bouton.click();
        assert.equal(await bouton.getAttribute('aria-current'),'page');
      }
    }
    await page.getByText('Compte',{exact:true}).click();
    await page.getByRole('button',{name:'Sécurité',exact:true}).click();
    await titre('Sécurité');
    await ouvrir('&etat=partiel');
    await page.getByText('Certaines données sont indisponibles.').waitFor();
    assert.match(await page.getByRole('button',{name:'Bilans'}).textContent(),/2\+/);
    await ouvrir('&etat=vide');
    await page.getByText('Aucune action dans cette vue.').waitFor();
    await page.waitForFunction(() => document.querySelector('[data-etat-jour]').textContent === '');
    assert.ok(await page.getByText('Isolation des rôles : OK').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Coach 01 PASS · 1366 × 768 · navigation, liens directs, clavier, retour et états de sources');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
