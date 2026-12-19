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
    const ouvrir = async () => {
      await nav.getByRole('button',{name:/Gestion/}).click();
      await page.getByRole('heading',{name:'Paiements et crédits'}).waitFor();
      await page.locator('.paie-grille').waitFor();
    };
    await page.goto(base+'/qa/coach.html?lot=coach11');
    await ouvrir();
    for(const element of [nav,page.locator('.paie-reperes'),page.locator('.paie-grille'),page.locator('[data-admin-finance] summary').first()]){
      const box=await element.boundingBox();
      assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=1366&&box.y+box.height<=768,JSON.stringify(box));
    }
    const montant=async(label,attendu)=>{
      const x=page.locator('.paie-reperes>div').filter({has:page.getByText(label,{exact:true})});
      await x.locator('dd').getByText(new RegExp('^'+attendu+',00')).waitFor();
      assert.equal(Number((await x.locator('dd').textContent()).replace(/[^\d,]/g,'').replace(',','.')),attendu);
    };
    const attendu=page.getByRole('heading',{name:'Attendus d’ici dimanche'}).locator('..');
    await attendu.getByRole('button',{name:/Alpha Test/}).click();
    let paiement=page.locator('[data-g-form=paiement][data-id=coach02-cejour]');
    assert.equal(await paiement.isVisible(),true);
    await paiement.getByLabel('Moyen').selectOption('Virement');
    await paiement.getByLabel('Paiement reçu').check();
    await paiement.getByRole('button',{name:'Enregistrer',exact:true}).click();
    await paiement.getByText('Annuler le pointage').waitFor();
    await paiement.getByText('Corriger le paiement').click();
    await paiement.getByLabel('Montant reçu').fill('100');
    await paiement.getByLabel('Motif de la correction').fill('Montant du virement vérifié');
    await paiement.getByRole('button',{name:'Enregistrer la correction'}).click();
    await paiement.getByText(/100,00/).waitFor();
    const detail=page.locator('[data-admin-finance]');
    await detail.locator('summary').first().click();
    await detail.getByLabel('Client').selectOption('fake-alpha');
    async function avance(){
      await detail.getByRole('button',{name:'Enregistrer une avance'}).click();
      const dlg=page.getByRole('dialog',{name:'Paiement anticipé'});
      await dlg.getByLabel('Montant encaissé').fill('50');
      await dlg.getByLabel('Tarif d’une séance').fill('50');
      await dlg.getByRole('button',{name:'Enregistrer'}).click();
      await dlg.waitFor({state:'hidden'});
    }
    await avance();
    await avance();
    await montant('Solde de crédit',100);
    await montant('Encaissé cette semaine',200);
    await detail.getByRole('button',{name:'Programmer une séance'}).click();
    const dlg=page.getByRole('dialog',{name:'Séance en présentiel'});
    await dlg.getByLabel('Horaire').fill('11:00');
    await dlg.getByLabel('Prix').fill('30');
    await dlg.getByLabel(/Utiliser automatiquement/).uncheck();
    await dlg.getByRole('button',{name:'Enregistrer'}).click();
    await dlg.waitFor({state:'hidden'});
    const seance=detail.locator('details[data-seance]');
    await seance.getByLabel('Réalisée',{exact:true}).waitFor();
    await seance.getByLabel('Réalisée',{exact:true}).check();
    await seance.getByRole('button',{name:'Utiliser un crédit'}).click();
    await seance.getByText(/Réglée par crédit/).waitFor();
    await montant('Crédit utilisé',30);
    await montant('Solde de crédit',70);
    await montant('Encaissé cette semaine',200);
    await detail.getByText('Détail des avances',{exact:true}).click();
    const utilisee=detail.locator('[data-avance-id]').filter({hasText:/30,00.*utilisés/});
    await utilisee.getByRole('button',{name:'Corriger cette avance'}).click();
    const corr=page.getByRole('dialog',{name:'Corriger l’avance'});
    await corr.getByLabel('Montant encaissé').fill('25');
    await corr.getByLabel('Motif de la correction').fill('Montant rectifié');
    await corr.getByRole('button',{name:'Enregistrer'}).click();
    await corr.getByRole('status').getByText(/inférieur au crédit déjà utilisé/).waitFor();
    await corr.getByLabel('Montant encaissé').fill('45');
    await corr.getByRole('button',{name:'Enregistrer'}).click();
    await corr.waitFor({state:'hidden'});
    await montant('Crédit utilisé',30);
    await montant('Solde de crédit',65);
    await montant('Encaissé cette semaine',195);
    await page.reload();
    if(!(await page.getByRole('heading',{name:'Paiements et crédits'}).isVisible()))await ouvrir();
    await montant('Crédit utilisé',30);
    await montant('Solde de crédit',65);
    const journal=page.locator('[data-paie-journal]');
    await journal.locator('summary').click();
    await journal.getByText(/Montant rectifié/).waitFor();
    assert.equal(await journal.locator('li').count(),6);
    await journal.getByText(/Montant rectifié/).locator('..').getByRole('button',{name:'Ouvrir l’écriture'}).click();
    assert.equal(await detail.locator('[data-avance-id]').count(),2);
    const retraite = detail.locator('[data-avance-id]').filter({has:page.getByRole('button',{name:'Annuler cette avance'})});
    page.once('dialog', d=>d.accept());
    await retraite.getByRole('button',{name:'Annuler cette avance'}).click();
    await retraite.waitFor({state:'detached'});
    await montant('Solde de crédit',15);
    await montant('Encaissé cette semaine',145);
    assert.deepEqual(errors,[]);
    console.log('Coach 11 Chromium 1366 × 768 : échéance liée et corrigée, 2 × 50 €, débit de 30 €, correction, rechargement et annulation validés.');
  } finally { await browser.close(); }
}

lancer().catch(e=>{console.error(e);process.exitCode=1;});
