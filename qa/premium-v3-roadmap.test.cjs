const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('playwright');
const root=path.join(__dirname,'..'), output=process.env.QA_OUTPUT||path.join(root,'captures');fs.mkdirSync(output,{recursive:true});
(async()=>{
 const server=require('http').createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'); const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.css')?'text/css; charset=utf-8':'application/javascript; charset=utf-8');res.end(fs.readFileSync(f));});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const engines=[['Chromium',chromium,{...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']}]];
 if(fs.existsSync(webkit.executablePath()))engines.push(['WebKit',webkit,{}]);
 try{for(const [engine,browserType,opts] of engines){const browser=await browserType.launch(opts);try{
 const cases=[[320,0,26],[360,7,26],[390,8,26],[393,16,26],[430,24,26],[1366,24,26],[320,16,52],[390,24,52],[430,24,24],[390,0,26,true]];
 for(const [w,done,total,empty] of cases){
 const page=await browser.newPage({viewport:{width:w,height:w>500?900:844},deviceScaleFactor:1});
 let errors=[],external=[];page.on('pageerror',e=>errors.push(String(e)));await page.route('**/*',route=>{if(route.request().url().startsWith(base+'/'))return route.continue();external.push(route.request().url());return route.abort();});
 await page.goto(base+'/qa/premium-v3-roadmap-preview.html?done='+done+'&length='+total+(empty?'&empty=1':''));
 await page.locator('.rc28-toggle').waitFor();
 const p=page.getByRole('progressbar',{name:'Progression du programme'});assert.equal(await p.getAttribute('aria-valuenow'),String(done));assert.equal(await p.getAttribute('aria-valuemax'),String(total));
 assert.equal(await page.locator('.rm-jalon[data-atteint=true]').count(),[8,16,24].filter(x=>x<=done).length);
 for(const j of [8,16,24]){const pt=page.locator('[data-jalon="'+j+'"] .rm-jalon-point');const b=await pt.boundingBox(),r=await p.boundingBox(); assert.ok(Math.abs((b.x+b.width/2)-(r.x+r.width*j/total))<1.6,'Position S'+j);}
 assert.equal(await page.getByText('Ton premier récapitulatif sera disponible',{exact:false}).count(),0);
 if(done>=4)assert.ok(await page.locator('[data-rm-mois]').count()>0);else assert.equal(await page.locator('[data-rm-mois]').count(),0);
 const m=await page.locator('[data-rm=mensurations]').evaluate(e=>getComputedStyle(e).borderLeftColor);assert.equal(m,'rgb(236, 72, 153)');
 if(done<total){assert.equal(await page.locator('[data-rm-bio]').count(),1);assert.ok((await page.locator('[data-rm-bio]').boundingBox()).y<(await page.locator('#rm-regularite').boundingBox()).y);
 assert.notEqual(await page.locator('[data-rm-bio] summary').evaluate(e=>getComputedStyle(e).color),await page.locator('.rc28-toggle strong').evaluate(e=>getComputedStyle(e).color));
 await page.locator('[data-rm-bio] summary').click();await page.waitForFunction(t=>document.querySelector('[data-rm-bio-texte]')?.textContent.includes(t),empty?'Il manque des horaires validés':'Temps entre coucher et lever');await page.locator('[data-rm-bio] summary').click();
 }
 const overflow=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,bad:[...document.querySelectorAll('.rm-jalon-label,.rm-aventure-entete,.rm-box')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className)}));assert.ok(overflow.scroll<=overflow.width+1,JSON.stringify(overflow));assert.deepEqual(overflow.bad,[]);
 const labels=await page.locator('.rm-jalon-label').evaluateAll(es=>es.map(e=>{let range=document.createRange();range.selectNodeContents(e);let b=range.getBoundingClientRect();return [b.left,b.right,b.top,b.bottom]}));for(let i=1;i<labels.length;i++)assert.ok(labels[i-1][1]<=labels[i][0]+1||labels[i-1][3]<=labels[i][2]+1||labels[i][3]<=labels[i-1][2]+1,'Jalons superposés');
 await page.locator('.rc28-toggle').click();assert.equal(await page.locator('.rc28-toggle').getAttribute('aria-expanded'),'true');await page.locator('.rc28-toggle').click();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await page.screenshot({path:path.join(output,`${engine}-${w}-S${done}-${total}${empty?'-vide':''}.png`),fullPage:true});
 // simulate large text without changing data
 await page.addStyleTag({content:'html{font-size:32px!important}'});const large=await page.locator('.rm-jalon-label').evaluateAll(es=>es.map(e=>{let range=document.createRange();range.selectNodeContents(e);let b=range.getBoundingClientRect();return [b.left,b.right,b.top,b.bottom]}));for(let i=1;i<large.length;i++)assert.ok(large[i-1][1]<=large[i][0]+1||large[i-1][3]<=large[i][2]+1||large[i][3]<=large[i-1][2]+1,'Jalons zoom texte superposés '+w);
 console.log('PASS',engine,w,'semaines terminées',done,'/',total,empty?'vide':'');await page.close();
 }
 }finally{await browser.close()}}}finally{server.close()}
})().catch(err=>{console.error(err);process.exit(1)});
