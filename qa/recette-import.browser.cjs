const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const files=['recette-import.js','recettes.js','qa/mock.js','aliments.js','style.css'];
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 let f=req.url.split('?')[0].slice(1);
 if(f===''){res.setHeader('content-type','text/html');return res.end('<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/style.css"><body><script src="/qa/mock.js"></script><script src="/recette-import.js"></script><script src="/aliments.js"></script><script src="/recettes.js"></script>');}
 if(!files.includes(f)){res.statusCode=404;return res.end();}
 res.setHeader('content-type',f.endsWith('.css')?'text/css':'application/javascript');res.end(fs.readFileSync(path.join(root,f)));
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await page.goto('http://127.0.0.1:'+server.address().port+'/?lot=12');
 await page.evaluate(()=>{window.qaToasts=[];window.qaOpen=(role)=>{const k=Object.keys(NK_QA.accounts)[role];NK_RCP.ouvrir({scope:k,api:async q=>{const r=NK_QA.handle({...q,k});if(!r.ok)throw r;return r;},toast:m=>qaToasts.push(m)});};qaOpen(0)});
 await page.getByRole('button',{name:'Importer une recette'}).click();
 await page.locator('#ri-url').fill('https://evil.fr/test');await page.locator('#ri-go').click();await page.getByText('Lien HTTPS de recette non pris en charge.').waitFor();
 await page.locator('#ri-url').fill('https://www.marmiton.org/recettes/test');await page.locator('#ri-go').click();
 await page.getByRole('heading',{name:'Aperçu de la recette'}).waitFor();
 assert.equal(await page.locator('#ri-po').inputValue(),'4');
 await page.locator('#ri-next').click();
 assert.equal(await page.locator('[data-qi="0"]').inputValue(),'100');
 assert.equal(await page.locator('[data-qi="1"]').inputValue(),'150');
 assert.equal(await page.locator('[data-qi="2"]').inputValue(),'');
 await page.locator('#rf-ok').click();
 assert.match((await page.evaluate(()=>qaToasts)).join(' '),/quantité valide/);
 await page.locator('[data-ai="2"]').click();
 // Catalogue existant : selection manuelle du troisième ingrédient.
 const dialog=page.locator('body'); await page.getByPlaceholder(/rechercher/i).last().fill('Pomme');
 await page.getByText('Pomme (test)',{exact:true}).last().click();
 await page.locator('[data-qi="2"]').fill('45');
 await page.locator('#rf-t').fill('Bowl personnalisé Alpha');await page.locator('#rf-ok').click();
 await page.getByRole('heading',{name:'Bowl personnalisé Alpha'}).waitFor();
 assert.equal(await page.evaluate(()=>Object.values(NK_QA.accounts)[0].recipe12[0].ing[2].q),45);
 await page.evaluate(()=>qaOpen(1));
 await page.getByText('Aucune recette pour ce filtre.').waitFor();
 assert.equal(await page.getByText('Bowl personnalisé Alpha',{exact:false}).count(),0);
 await page.getByRole('button',{name:'Importer une recette'}).click();await page.locator('#ri-url').fill('https://www.marmiton.org/recettes/test');await page.locator('#ri-go').click();
 await page.getByRole('heading',{name:'Bowl importé Bravo'}).waitFor();await page.getByRole('button',{name:'Annuler'}).click();
 assert.equal(await page.evaluate(()=>Object.values(NK_QA.accounts)[1].recipe12?.length||0),0);
 console.log('PASS navigateur mobile simulé : import, édition, blocage incomplet, catalogue, enregistrement et isolation Alpha/Bravo, annulation');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
