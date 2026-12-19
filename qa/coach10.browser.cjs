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
    await page.goto(base+'/qa/coach.html?lot=coach10');
    const ouvrir=async ref=>{
      await nav.getByRole('button',{name:/Clients/}).click();
      await page.locator('#cl-sel').selectOption(ref);
    };
    await ouvrir('fake-alpha');
    await page.locator('[data-dossier-route=historiqueProgramme]').click();
    const zone=page.locator('[data-programme-zone]');
    await zone.getByText('Cycle fictif initial',{exact:true}).waitFor();
    for(const element of [nav,page.locator('[data-dossier-route=historiqueProgramme]'),zone.getByLabel('Historique'),zone.getByRole('button',{name:'Consigner une mise à jour'})]){
      const box=await element.boundingBox();
      assert.ok(box && box.x>=0 && box.y>=0 && box.x+box.width<=1366 && box.y+box.height<=768,JSON.stringify(box));
    }
    await zone.getByText('Programme complet',{exact:true}).click();
    await zone.locator('details[open]').getByText(/S1 · 10 rép/).waitFor();

    const perf=page.locator('[data-g-training]');
    await page.locator('[data-dossier-route=programme]').click();
    const champ=perf.locator('input[data-c=kg]');
    const modifier=async (w,kg)=>{
      await perf.locator('select[name=w]').selectOption(String(w));
      await perf.getByText('Rowing Alpha',{exact:true}).click();
      await champ.fill(String(kg));
      await perf.getByRole('button',{name:'Enregistrer les performances'}).click();
      await perf.getByText('Performances enregistrées dans le classeur du client.',{exact:true}).waitFor();
    };
    await modifier(8,41);
    await modifier(6,31);
    await page.locator('[data-dossier-route=programme]').click();

    await page.evaluate(()=>NK_QA.ajusterProgramme10(12));
    await zone.getByRole('button',{name:'Actualiser depuis Sheets'}).click();
    await page.waitForFunction(()=>!document.querySelector('[data-prg-actualiser]')?.disabled);
    await zone.getByRole('button',{name:'Consigner une mise à jour'}).click();
    await zone.getByLabel('Bilan ou alerte').selectOption('bilan:8:1');
    await zone.getByLabel('Motif de la décision').fill('Augmenter les répétitions après le bilan.');
    await zone.getByText('Vérifier les éléments modifiés',{exact:true}).click();
    const table=zone.locator('[data-prg-apercu]').getByRole('table',{name:'Éléments modifiés'});
    await table.getByText(/S1 · 12 rép/).waitFor();
    await zone.getByRole('button',{name:'Enregistrer la version'}).click();
    await zone.getByText('Version enregistrée.',{exact:true}).waitFor();
    await zone.getByText('Source · Bilan · S8',{exact:true}).waitFor();

    await page.reload();
    await ouvrir('fake-alpha');
    await page.locator('[data-dossier-route=historiqueProgramme]').click();
    await zone.getByText('Augmenter les répétitions après le bilan.',{exact:true}).waitFor();
    await zone.getByLabel('Historique').selectOption('initial-fictif-10');
    await zone.getByText('Cycle fictif initial',{exact:true}).waitFor();
    await zone.getByText('Programme complet',{exact:true}).click();
    await zone.locator('details[open]').getByText(/S1 · 10 rép/).waitFor();

    await page.locator('[data-dossier-route=programme]').click();
    for(const [w,kg] of [[6,'31'],[8,'41']]){
      await perf.locator('select[name=w]').selectOption(String(w));
      await perf.getByText('Rowing Alpha',{exact:true}).click();
      assert.equal(await champ.inputValue(),kg);
    }
    await ouvrir('fake-bravo');
    await page.locator('[data-dossier-route=historiqueProgramme]').click();
    await zone.getByText('Aucune version enregistrée.',{exact:true}).waitFor();
    assert.equal(await zone.getByText('Cycle fictif initial',{exact:true}).count(),0);

    await ouvrir('fake-alpha');
    await page.locator('[data-dossier-route=progression]').click();
    const alerte=page.locator('[data-alertes-dossier] details').filter({hasText:'stagnation'});
    await alerte.getByText(/S8 · 1 stagnation/).click();
    await alerte.getByRole('button',{name:'Consigner une décision',exact:true}).click();
    const source=zone.getByLabel('Bilan ou alerte');
    await source.waitFor();
    await page.waitForFunction(()=>document.querySelector('[data-prg-form] select[name=source]')?.value==='training:fake-alpha:8');
    assert.equal(await source.inputValue(),'training:fake-alpha:8');
    assert.deepEqual(errors,[]);
    console.log('Coach 10 PASS · 1366 × 768 · versions, bilan lié, rechargement et performances active et archivée');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
