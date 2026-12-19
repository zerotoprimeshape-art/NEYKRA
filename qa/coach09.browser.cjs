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
    await page.goto(base+'/qa/coach.html?lot=coach09');
    await page.getByRole('button',{name:'Alpha Test · Stagnation à vérifier · S8'}).waitFor();
    await page.getByRole('button',{name:'Alpha Test · Signalement privé'}).waitFor();
    assert.equal(await page.getByText('Qualité du sommeil',{exact:true}).count(),0);
    assert.equal(await page.getByRole('button',{name:/Record/}).count(),0);
    for(const element of [nav,page.locator('[data-tuiles]'),page.locator('.nk-jour thead'),
      page.getByRole('button',{name:'Alpha Test · Stagnation à vérifier · S8'})]){
      const box=await element.boundingBox();
      assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=1366 && box.y+box.height<=768,JSON.stringify(box));
    }
    await page.getByRole('button',{name:'Alpha Test · Stagnation à vérifier · S8'}).click();
    await page.getByRole('button',{name:'Ouvrir l’alerte',exact:true}).click();
    const dossier=page.locator('[data-dossier-alertes]');
    await dossier.getByRole('heading',{name:'Stagnations',exact:true}).waitFor();
    await dossier.getByText('Rowing Alpha',{exact:true}).waitFor();
    await dossier.getByRole('button',{name:'Référence S6 · séance 1',exact:true}).click();
    const carnet=page.locator('[data-g-training]');
    await carnet.locator('[data-tr-exercice-cible] summary').getByText('Rowing Alpha',{exact:true}).waitFor();
    assert.equal(await carnet.locator('select[name=w]').inputValue(),'6');
    assert.equal(await carnet.locator('select[name=s]').inputValue(),'0');
    await dossier.getByText(/S8 · 1 stagnation/).click();
    await dossier.getByRole('button',{name:'Ouvrir S8 · séance 1',exact:true}).click();
    await carnet.locator('[data-tr-exercice-cible]').waitFor();
    assert.equal(await carnet.locator('select[name=w]').inputValue(),'8');

    const prive=dossier.locator('details').filter({hasText:'Récupération basse'});
    await prive.getByText(/Récupération basse/).click();
    await prive.getByText(/Qualité du sommeil/).waitFor();
    await prive.getByRole('button',{name:'Marquer traité',exact:true}).click();
    await prive.waitFor({state:'detached'});
    await dossier.getByText(/S8 · 1 stagnation/).click();
    await dossier.getByRole('button',{name:'Marquer traité',exact:true}).click();
    await page.getByRole('heading',{name:'Aujourd’hui',exact:true}).waitFor();
    assert.equal(await page.getByRole('button',{name:/Stagnation à vérifier/}).count(),0);

    await nav.getByRole('button',{name:/Clients/}).click();
    await page.locator('#cl-sel').selectOption('fake-bravo');
    await page.getByRole('button',{name:'Alertes et progression',exact:true}).click();
    assert.equal(await dossier.getByText('Rowing Alpha',{exact:true}).count(),0);
    assert.equal(await dossier.getByText(/Récupération basse/).count(),0);
    await page.locator('#cl-sel').selectOption('fake-alpha');
    if (!await dossier.getByRole('heading',{name:/Progression/}).isVisible()) {
      await page.getByRole('button',{name:'Alertes et progression',exact:true}).click();
    }
    await dossier.getByText(/S8 · 1 record/).click();
    await dossier.getByText('Développé Alpha',{exact:true}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('Coach 09 PASS · 1366 × 768 · file, détails privés, récupération, références et records conservés');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
