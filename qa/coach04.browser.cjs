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
  const ouvrir = () => page.goto(base+'/qa/coach.html?lot=coach04');
  const titre = text => page.getByRole('heading',{name:text, exact:true}).waitFor();
  const nav = page.locator('#tabs');
  const espace = page.locator('.nk-rappels');
  const carte = txt => espace.locator('[data-rappel-id]').filter({has:page.getByText(txt,{exact:true})});
  const raccourci = () => page.getByRole('button',{name:'Tâches et formulaires'}).click();
  async function ajouter(nom,type,date) {
    await espace.getByRole('button',{name:'Ajouter une tâche ou un achat'}).click();
    const f=espace.locator('[data-creer-tache]');
    await f.getByLabel('Intitulé').fill(nom);
    await f.getByLabel('Type').selectOption(type);
    if(date) await f.getByLabel('Échéance').fill(date);
    await f.getByRole('button',{name:'Ajouter',exact:true}).click();
    await carte(nom).waitFor();
  }
  try {
    await page.clock.setFixedTime(new Date('2026-12-19T12:00:00Z'));
    await ouvrir();
    await titre('Aujourd’hui');
    await raccourci();
    await titre('Formulaires');
    await carte('Bilan de satisfaction à 3 mois').waitFor();
    await ajouter('Préparer la semaine','tache','2026-12-19');
    await ajouter('Acheter du café','achat','');
    assert.match(await espace.getByRole('region',{name:'Aujourd’hui'}).textContent(),/Préparer la semaine/);
    assert.match(await espace.getByRole('region',{name:'Sans échéance'}).textContent(),/Acheter du café/);
    assert.match(await espace.getByRole('region',{name:'En retard'}).textContent(),/Bilan de satisfaction/);
    for(const locator of [nav,espace.locator('.nk-rappels-barre'),carte('Préparer la semaine'),carte('Bilan de satisfaction à 3 mois')]){
      const box=await locator.boundingBox();
      assert.ok(box&&box.y+box.height<768&&box.x+box.width<=1366,JSON.stringify(box));
    }

    await nav.getByRole('button',{name:/Aujourd’hui/}).click();
    await page.locator('[data-filtre=messages]').click();
    await page.getByRole('button',{name:'Coach · Préparer la semaine'}).click();
    await page.locator('[data-action-detail]').getByRole('button',{name:'Ouvrir la tâche'}).click();
    await titre('Formulaires');
    const tache=carte('Préparer la semaine');
    await tache.getByRole('button',{name:'Reporter',exact:true}).click();
    await tache.getByLabel('Nouvelle échéance').fill('2026-12-21');
    await tache.getByRole('button',{name:'Confirmer le report'}).click();
    await titre('Aujourd’hui');
    assert.equal(await page.getByRole('button',{name:'Coach · Préparer la semaine'}).count(),0);
    await raccourci();
    await titre('Formulaires');
    assert.match(await espace.locator('[data-rappels-groupe=avenir]').textContent(),/Préparer la semaine.*21/);
    await page.reload();
    await titre('Aujourd’hui');
    await raccourci();
    await titre('Formulaires');
    assert.match(await espace.locator('[data-rappels-groupe=avenir]').textContent(),/Préparer la semaine/);

    await page.clock.setFixedTime(new Date('2026-12-21T11:00:00Z'));
    await page.reload();
    await titre('Aujourd’hui');
    await page.getByRole('button',{name:'Coach · Préparer la semaine'}).waitFor();
    await raccourci();
    await titre('Formulaires');
    assert.match(await espace.getByRole('region',{name:'Aujourd’hui'}).textContent(),/Préparer la semaine/);
    await carte('Acheter du café').getByRole('button',{name:'Fait',exact:true}).evaluate(b=>{b.click();b.click();});
    await carte('Acheter du café').getByText('Acheté',{exact:true}).waitFor();
    assert.match(await espace.locator('[data-rappels-groupe=historique]').textContent(),/Acheter du café.*Acheté/);
    assert.equal(await carte('Acheter du café').count(),1);
    await page.reload();
    await titre('Aujourd’hui');
    await raccourci();
    await titre('Formulaires');
    const historique=espace.locator('[data-rappels-groupe=historique]');
    await historique.locator('summary').click();
    await carte('Acheter du café').getByRole('button',{name:'Annuler Fait'}).click();
    await espace.getByRole('region',{name:'Sans échéance'}).getByText('Acheter du café',{exact:true}).waitFor();
    assert.match(await espace.getByRole('region',{name:'Sans échéance'}).textContent(),/Acheter du café/);

    const rappel=carte('Bilan de satisfaction à 3 mois');
    const lien=await rappel.getByRole('link',{name:'Ouvrir le formulaire'}).getAttribute('href');
    assert.equal(lien,'https://example.invalid/formulaire');
    await rappel.getByRole('button',{name:'Préparer le message'}).click();
    await rappel.getByRole('button',{name:'Marquer envoyé'}).click();
    await rappel.getByText('Envoyé',{exact:true}).waitFor();
    assert.match(await historique.textContent(),/Bilan de satisfaction à 3 mois.*Envoyé/);
    assert.equal(await rappel.getByRole('link',{name:'Ouvrir le formulaire'}).getAttribute('href'),lien);
    await page.reload();
    await titre('Aujourd’hui');
    await raccourci();
    await titre('Formulaires');
    await historique.locator('summary').click();
    await rappel.getByText('Envoyé',{exact:true}).waitFor();
    assert.match(await historique.textContent(),/Bilan de satisfaction à 3 mois.*Envoyé/);
    assert.equal(await rappel.getByRole('link',{name:'Ouvrir le formulaire'}).getAttribute('href'),lien);
    await page.getByText('Configurer les formulaires',{exact:true}).click();
    assert.equal(await page.getByLabel('Bilan de satisfaction à 3 mois',{exact:true}).inputValue(),lien);
    assert.ok(await page.getByText('Isolation des rôles : OK').isVisible());
    assert.deepEqual(errors,[]);
    console.log('Coach 04 PASS · 1366 × 768 · retards, achats, report, retour à échéance, annulation et historique');
  } finally { await browser.close(); }
}

lancer().catch(error => { console.error(error); process.exitCode=1; });
