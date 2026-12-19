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
  async function visible(element){
    await element.waitFor();
    const box=await element.boundingBox();
    assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=1366&&box.y+box.height<=768,JSON.stringify(box));
  }
  async function ouvrirSavoir(){
    await nav.getByRole('button',{name:/Contenus/}).click();
    await page.getByRole('heading',{name:'Savoir',exact:true}).waitFor();
    await page.locator('[data-kn-recherche]').waitFor();
  }
  async function ouvrirDossier(ref){
    await nav.getByRole('button',{name:/Clients/}).click();
    await page.locator('#cl-sel').selectOption(ref);
    const onglet=page.locator('[data-cl-tuile=conseils]');
    if(await onglet.getAttribute('open')===null)await onglet.locator(':scope > summary').click();
    await onglet.getByRole('searchbox',{name:'Chercher un conseil'}).waitFor();
    return onglet;
  }
  try{
    await page.goto(base+'/qa/coach.html?lot=coach14');
    await ouvrirSavoir();
    const k=page.locator('.ck-fiche[data-kid=K005]');
    assert.equal(await page.locator('.ck-fiche').first().getAttribute('data-kid'),'K005');
    for(const element of [nav,page.locator('[data-kn-recherche]'),k.locator('summary'),page.locator('.ck-modeles').getByRole('searchbox')])await visible(element);
    const recherche=page.getByRole('searchbox',{name:'Chercher une fiche'});
    await recherche.fill('aucune fiche de ce nom');
    await page.getByText('Aucune fiche trouvée.',{exact:true}).waitFor();
    await recherche.fill('sangles de tirage');
    await k.locator('summary').click();
    await k.getByRole('button',{name:'Aperçu mobile'}).click();
    const preview=page.getByRole('dialog',{name:'Aperçu mobile'});
    await preview.getByRole('heading',{name:/Sangles de tirage/}).waitFor();
    assert.equal(await preview.getByText(/Note confidentielle/).count(),0);
    const largeur=await preview.locator('.ck-apercu-mobile').boundingBox();
    assert.ok(largeur.width<=390);
    await visible(preview);
    await preview.getByRole('button',{name:'Fermer'}).click();
    await k.getByRole('button',{name:/Modifier$/}).first().click();
    await k.locator('.kn-t').fill('Sangles de tirage en pratique');
    await k.locator('.kn-p').first().fill('Teste d’abord tes sangles sur une charge légère.');
    await k.getByRole('button',{name:/Enregistrer/}).click();
    await k.locator('summary').getByText('Sangles de tirage en pratique',{exact:true}).waitFor();
    await k.getByRole('button',{name:'Aperçu mobile'}).click();
    await preview.getByText('Teste d’abord tes sangles sur une charge légère.',{exact:true}).waitFor();
    await preview.getByRole('button',{name:'Fermer'}).click();
    await k.getByRole('button',{name:'Publier',exact:true}).click();
    await k.locator('[data-pt]').getByText('Publié',{exact:true}).waitFor();
    await k.getByRole('button',{name:'Retirer de la publication'}).click();
    await k.locator('[data-pt]').getByText('À trier',{exact:true}).waitFor();

    const modeles=page.locator('.ck-modeles');
    await modeles.getByRole('button',{name:'Nouveau modèle'}).click();
    await modeles.getByLabel('Titre',{exact:true}).fill('Prise au rowing');
    await modeles.getByLabel('Conseil',{exact:true}).fill('Essayer avec une charge légère. Exemple masqué : personne@example.invalid');
    await modeles.getByRole('button',{name:'Enregistrer le modèle'}).click();
    await modeles.getByRole('status').getByText(/Retire les liens/).waitFor();
    await modeles.getByLabel('Conseil',{exact:true}).fill('Essaie une charge légère et garde les poignets dans l’axe.');
    await modeles.getByRole('button',{name:'Enregistrer le modèle'}).click();
    await modeles.getByRole('status').getByText('Modèle enregistré.').waitFor();
    const alpha=await ouvrirDossier('fake-alpha');
    await alpha.getByRole('searchbox').fill('rowing');
    await alpha.getByText('Prise au rowing',{exact:true}).click();
    await alpha.getByRole('button',{name:'Créer une copie'}).click();
    await alpha.locator('[data-ck-edition]').getByLabel('Conseil').fill('Notes privées Alpha — ajouts individuels.');
    await alpha.getByRole('button',{name:'Enregistrer le brouillon'}).click();
    await alpha.getByRole('status').getByText('Brouillon enregistré.').waitFor();
    const bravo=await ouvrirDossier('fake-bravo');
    assert.equal(await bravo.getByText(/Notes privées Alpha/).count(),0);
    await bravo.getByRole('searchbox').fill('PRISE');
    await bravo.getByText('Prise au rowing',{exact:true}).click();
    await bravo.getByRole('button',{name:'Créer une copie'}).click();
    assert.equal(await bravo.locator('[data-ck-edition]').getByLabel('Conseil').inputValue(),'Essaie une charge légère et garde les poignets dans l’axe.');
    await bravo.getByRole('button',{name:'Enregistrer le brouillon'}).click();
    await bravo.getByRole('status').getByText('Brouillon enregistré.').waitFor();
    const data=await page.evaluate(()=>window.NK_QA.handle({a:'coach_gestion_lire',k:localStorage.getItem('nk_coach_token')}).etat.conseils);
    assert.deepEqual(Object.keys(data.modeles[0]).sort(),['id','texte','titre']);
    assert.equal(data.brouillons.filter(b=>b.ref==='fake-bravo').length,1);
    assert.ok(!JSON.stringify(data.brouillons.filter(b=>b.ref==='fake-bravo')).includes('Alpha'));
    assert.ok(!JSON.stringify(data.modeles).includes('example.invalid'));
    assert.ok(!JSON.stringify(data).includes('data:image'));
    await page.reload();
    await ouvrirSavoir();
    await modeles.getByRole('searchbox').fill('rowing');
    await modeles.getByText('Prise au rowing',{exact:true}).click();
    await modeles.getByRole('button',{name:'Modifier'}).click();
    assert.match(await modeles.getByLabel('Conseil',{exact:true}).inputValue(),/poignets dans l’axe/);
    await modeles.getByRole('button',{name:'Annuler',exact:true}).click();
    await modeles.getByText('Prise au rowing',{exact:true}).click();
    page.once('dialog',d=>d.accept());
    await modeles.getByRole('button',{name:'Supprimer'}).click();
    await modeles.getByRole('status').getByText('Suppression enregistrée.').waitFor();
    assert.deepEqual(errors,[]);
    console.log('Coach 14 PASS · 1366 × 768 · priorité, aperçu, édition et publication fictive · modèle et brouillons isolés après rechargement.');
  }finally{await browser.close();}
}
lancer().catch(e=>{console.error(e);process.exitCode=1;});
