/* Full production entry point plus strictly local fictitious API. No real account or write. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),A='A'.repeat(40),B='B'.repeat(40),X='X'.repeat(40),calls=[];
const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'].map((nom,i)=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+i);return {nom,date:d.toISOString().slice(0,10)}});
const ch=['I','P','AI','AJ','AK','AL','AM','AR','AS','BO','BP','BQ','BJ','BK','BL','BM','BW','BX'];
const val=[75,5000,80,8/24,'23:00','07:00',5,4,2,150,0,150,2100,150,220,70,true,224.2];
const profile=k=>k===A?'Alpha fictif':'Bêta fictif';
const states=Object.fromEntries([A,B].map(k=>[k,{v:days.map(()=>val.slice()),validated:Array(7).fill(false),meals:Array(7).fill(false),answers:['','','','']}]));
function api(q){
 const {a,k}=q;calls.push({a,k,op:q.op});
 if(!states[k])return {ok:false,err:'ACCES'};const s=states[k];
 const sections=[{m:0,label:'Compléments',items:[],libre:-1},...['Petit-déjeuner','Collation 1','Déjeuner','Dîner'].map((label,i)=>({m:i+1,label,items:i===0?[{n:0,a:'Avoine fictive',q:60,qa:'60 g',note:'',kcal:100}]:[],libre:i===0?1:0,macros:{kcal:100,p:20,g:20,l:5,f:3}}))];
 const sem='S1',seances=[{i:0,titre:profile(k)+' — séance',nbExo:1}];
 const trk={ok:true,sem,semaine:sem,jours:days,champs:ch.map(c=>({c,t:({I:'Poids',P:'Pas',AK:'Coucher',AL:'Réveil'})[c]||c,g:['I'].includes(c)?'POIDS':['P','BO','BP','BQ'].includes(c)?'ACTIVITÉ':'RÉCUPÉRATION',y:['AK','AL'].includes(c)?'time':'num',l:!['I','P','AK','AL','AM','AR','AS'].includes(c),obligatoire:['I','P','AK','AL'].includes(c)})),v:s.v,a:days.map(()=>ch.map(()=>'')),validations:s.validated};
 if(a==='tout')return {ok:true,semaine:sem,seances,donnees:[{semaine:sem,titre:seances[0].titre,exos:[{e:0,nom:'Tirage fictif',series:[{reps:null,kg:null}],repos:'2:00'}]}]};
 if(a==='tracking')return trk; // missing approved projection intentionally: four neutral values, never invented.
 if(a==='tracking_ecrire'){if(q.sem!==undefined&&String(q.sem).replace('S','')!=='1')return {ok:false,err:'SEMAINE'};if(!Number.isInteger(q.j)||!ch.includes(q.c))return {ok:false,err:'CHAMP'};s.v[q.j][ch.indexOf(q.c)]=['I','P','AM','AR','AS'].includes(q.c)?Number(q.v):q.v;return {ok:true}}
 if(a==='suivi_validation'){if(q.type==='tracking')s.validated[q.j]=!!q.valide;else s.meals[q.j]=!!q.valide;return {ok:true,valide:!!q.valide}}
 if(a==='repas')return {ok:true,semaine:sem,jours:days.map(d=>({...d,sections,totaux:{kcal:200,p:25,g:30,l:10,f:5},objectifs:{kcal:2000,p:100,g:200,l:65,f:30}})),validations:s.meals};
 if(a==='repas_validation'){s.meals[q.j]=!!q.valide;return {ok:true,valide:!!q.valide}}
 if(a==='roadmap')return {ok:true,semaines:[{s:1,st:'EN COURS',ch:[['Phase','Maintenance']],mesures:{pas:[2000,35000],energie:[60,1050]}}],poids:[],cartes:[]};
 if(a==='bilan')return {ok:true,semaine:1,questions:['Réponse fictive','Note','Commentaire','Nombre'],reponses:s.answers,notes:['⭐','⭐⭐'],valide:false};
 if(a==='bilan_ecrire'){return {ok:true,semaine:1,reponses:s.answers}}
 if(a==='photo_liste')return {ok:true,photos:[]};
 if(a==='photo_sync')return {ok:true,restant:0};
 if(a==='photo_mesures')return {ok:true,mesures:[]};
 if(a==='ma_communaute'&&q.op==='profil')return {ok:true,actif:false};
 if(a==='soutien_etat'||a==='maladie_etat')return {ok:true};
 if(a==='historique')return {ok:true,lignes:[]};
 if(a==='evolution')return {ok:true,seances:[]};
 if(a==='recettes_liste')return {ok:true,fiches:[],libres:[]};
 if(a==='recettes')return {ok:true,recettes:['Recette fictive']};
 if(a==='aliments'||a==='aliments_recherche')return {ok:true,aliments:[]};
 if(a==='plan')return {ok:true,micro:[],jours:days.map(d=>({...d,repas:sections.slice(1).map(s=>({...s,items:[{n:'Aliment fictif',q:'60 g'}]})),totaux:{},objectifs:{}}))};
 // Explicit refusal of all unspecified operations: no simulated write accepted by default.
 return {ok:false,err:'FIXTURE_INDISPONIBLE'};
}
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
async function main(){
 const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'); const reply=(status,type,body)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Content-Security-Policy':"connect-src 'self'; form-action 'self'; object-src 'none'; frame-src 'self'"});res.end(body)};
 if(u.pathname==='/fixture-api'){let b='';req.on('data',d=>b+=d);req.on('end',()=>{try{reply(200,'application/json',JSON.stringify(api(JSON.parse(b))))}catch{reply(400,'application/json','{"ok":false}')}});return}
 // Replace only config transport, never execute a real API URL.
 if(u.pathname==='/config.js')return reply(200,'application/javascript',"window.NEKRA_API=location.origin+'/fixture-api';");
 if(u.pathname==='/connaissances.json')return reply(200,'application/json','[]');
 const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return reply(404,'text/plain','Fixture asset absent');
 reply(200,MIME[path.extname(f)]||'application/octet-stream',fs.readFileSync(f));
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
 const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
 const ctx=await br.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});const p=await ctx.newPage();p.setDefaultTimeout(7500);
 const errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(external.push(new URL(r.request().url()).origin),r.abort()));
 // Only synthetic preferences and account data in this new browser context.
 await ctx.addInitScript(()=>{localStorage.setItem('nk_splash_v2','1');localStorage.setItem('nk_tuto','1')});
 let n=0; const t=async(label,fn)=>{await fn();console.log('PASS '+(++n)+' '+label)};
 const open=async(tab,selector)=>{await p.evaluate(tab=>window.NK_OUVRIR(tab),tab);await p.locator(selector).first().waitFor({state:'visible'})};
 try{

 const css=async(sel,property)=>p.locator(sel).first().evaluate((el,prop)=>getComputedStyle(el)[prop],property);
 const nav=async(tab,color)=>assert.equal(await css('#tabs [data-t="'+tab+'"]','color'),color,tab);
 const green=c=>{const m=c.match(/rgba?\((\d+), (\d+), (\d+)/);return m&&+m[2]>+m[1]&&+m[2]>+m[3]};
 const checkGreen=async(sel,prop='borderTopColor')=>assert(green(await css(sel,prop)),sel+' '+await css(sel,prop));
 await t('connexion factice et quatre indicateurs',async()=>{await p.goto(base+'/#k='+A);await p.waitForFunction(()=>window.NK_ACCESS_READY?.());await p.locator('.nk-v3i-item').first().waitFor();assert.equal(await p.locator('.nk-v3i-item').count(),4);await nav('aujourdhui','rgb(218, 228, 238)')});
 await t('Training : nav et Corrections bleues',async()=>{await open('logbook','.log28-choice');await nav('logbook','rgb(181, 211, 255)');assert.equal(await css('[data-st=medias]','color'),'rgb(139, 188, 255)')});
 await t('Repas : deux sous-menus colorés, calendrier vert',async()=>{await open('repas','.rp-jours');await p.locator('[data-rec="1"]').waitFor();await nav('repas','rgb(166, 230, 194)');for(const sel of ['[data-st=repas]','[data-st=plan]'])await checkGreen(sel,'color');await checkGreen('.rp-jours [aria-pressed=true]','backgroundColor');await checkGreen('.rp-jours [aria-current=date]')});
 await t('Quatre cartes vertes distinctes; macros inchangées',async()=>{const colors=await p.locator('[data-rp-card]').evaluateAll(els=>els.map(e=>getComputedStyle(e).borderTopColor));assert.equal(colors.length,4);assert(colors.every(green));assert.equal(new Set(colors).size,4);const acc=await p.locator('.nt-macros').first().locator('.nt-macro').evaluateAll(els=>els.map(e=>getComputedStyle(e).getPropertyValue('--nt-accent')));assert.deepEqual(acc,['#ffe9a9','#fac9c9','#b6e2d3','#d8c9f1','#cde3c3'])});
 await t('Deux commandes en haut, 44 px, vraie confirmation recette',async()=>{let card=p.locator('[data-rp-card="1"]');const r=card.locator('[data-rec]'),f=card.locator('.rp-ajout'),m=card.locator('.nt-macros');assert((await r.boundingBox()).height>=44);assert((await f.boundingBox()).height>=44);assert((await f.boundingBox()).y<(await m.boundingBox()).y);await r.selectOption('Recette fictive');await card.locator('[data-conf=non]').click();assert(!calls.some(x=>x.a==='repas_recette'));await f.click();await p.locator('dialog.nk-aliments[open]').waitFor();assert.match(await p.locator('dialog.nk-aliments[open]').innerText(),/Petit-déj/);assert.equal(await css('.rp-outils','visibility'),'hidden');await p.locator('dialog.nk-aliments [data-fermer]').first().click();await p.locator('dialog.nk-aliments[open]').waitFor({state:'hidden'});await p.waitForTimeout(500)});
 await t('Outils emoji accessibles, sans collision avec aide',async()=>{const geometry=()=>p.evaluate(()=>{const tool=document.querySelector('.rp-outils'),g=document.querySelector('#nk-gb');if(!tool||!g||!g.getClientRects().length||getComputedStyle(tool).visibility!=='visible')return null;const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};return {r:rect(tool),g:rect(g),buttons:[...tool.querySelectorAll('button')].map(e=>({...rect(e),label:e.getAttribute('aria-label')}))}});let geom;for(let i=0;i<30&&!geom;i++){geom=await geometry();if(!geom)await p.waitForTimeout(100)}assert(geom);assert.equal(geom.buttons.length,3);for(const b of geom.buttons){assert(b.width>=44&&b.height>=44&&b.label)}assert(geom.r.y+geom.r.height<=geom.g.y+1);assert(geom.r.x>=0&&geom.r.x+geom.r.width<=390);await p.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));await p.getByRole('button',{name:'Copier des repas',exact:true}).click();await p.locator('#rp28-copy-panel').waitFor();assert.equal(await p.locator('#rp-copy-toggle').getAttribute('aria-expanded'),'true');assert.equal(await p.evaluate(()=>document.activeElement.id),'rp28-copy-panel');await p.locator('#rp-copy-toggle').click();assert(await p.locator('#rp28-copy-panel').isHidden())});

 await t('Contraste des commandes et focus clavier',async()=>{const lum=color=>{let v=color.match(/\d+/g).slice(0,3).map(Number).map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4});return v[0]*.2126+v[1]*.7152+v[2]*.0722};for(const sel of ['.rp-jours [aria-pressed=true]','.rp-insert select[data-rec]','.rp-insert button.rp-ajout','.rp-jours [data-j="2"]','.nk-tuto-repas']){let fg=lum(await css(sel,'color')),bg=lum(await css(sel,'backgroundColor'));assert((Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)>=4.5,sel)}await p.locator('#rp-ph').focus();await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'rp-copy-toggle');await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.id),'rp-rec')});
 await t('Photo : sélecteur natif uniquement; bibliothèque de recettes',async()=>{const chooser=p.waitForEvent('filechooser');await p.locator('#rp-ph').click();await chooser;await p.locator('#rp-rec').click();await p.locator('#rc-x').waitFor();assert.equal(await css('.rp-outils','visibility'),'hidden');await p.locator('#rc-x').click();await p.locator('#rc-x').waitFor({state:'hidden'})});
 await t('Validation Repas verte et confirmée par API factice',async()=>{await p.locator('.rp-jours [data-j="1"]').click();await checkGreen('.rp-validation');await p.locator('#rp-validation').check();await p.waitForTimeout(300);assert(states[A].meals[1]);assert(await p.locator('#rp-validation').isChecked())});
 await t('Plan : navigation verte, outils absents, lecture seule',async()=>{await open('plan','.rp-jours');await nav('repas','rgb(166, 230, 194)');assert.equal(await p.locator('.rp-outils').count(),0);for(const sel of ['[data-mode=jour]','[data-mode=supp]','#pl-courses'])await checkGreen(sel,'color');assert.equal(await p.locator('[data-rec],.rp-ajout').count(),0)});
 await t('Tracking : orange, jours et validation',async()=>{await open('tracking','.tk-jours');await nav('tracking','rgb(255, 191, 149)');assert.equal(await css('.tk-jours [aria-pressed=true]','backgroundColor'),'rgb(150, 80, 39)');const val=p.locator('[data-tk-validation]:visible').first();assert.equal(await val.evaluate(e=>getComputedStyle(e).accentColor),'rgb(255, 138, 76)')});
 await t('Progression : trois nuances dorées, navigation de groupe',async()=>{for(const t of ['roadmap','photos','bilan']){await open(t,'[data-st="'+t+'"].on');await nav('progression','rgb(255, 224, 160)');assert.equal(await p.locator('[data-st="'+t+'"]').getAttribute('aria-pressed'),'true')}});
 await t('15 combinaisons mobile/apparence : lisibilité et zones tactiles',async()=>{await open('repas','.rp-jours');for(const width of [320,390,430])for(const theme of ['classic','premium','cosmos-stars','aurore','aurore-stars']){await p.setViewportSize({width,height:844});await p.locator('#nk-theme').selectOption(theme);await p.locator('#rp-ph').waitFor();const r=await p.locator('.rp-outils').boundingBox();assert(r.x>=0&&r.x+r.width<=width);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);await checkGreen('.rp-jours [aria-pressed=true]','backgroundColor');assert.equal(await p.locator('.rp-insert button.rp-ajout').first().evaluate(e=>e.getBoundingClientRect().height>=44),true)}await p.setViewportSize({width:390,height:844});await p.evaluate(()=>window.scrollTo(0,0));if(process.env.NK_SCREENSHOT){await p.waitForTimeout(3000);await p.screenshot({path:process.env.NK_SCREENSHOT})}});
 await t('Aucune écriture client, aucune exception et réseau isolé',async()=>{assert.deepEqual(errors,[]);assert(calls.every(x=>x.k===A));assert(!calls.some(x=>['repas_ecrire','repas_recette','repas_vider','tracking_ecrire'].includes(x.a)));assert(states[B].meals.every(x=>!x))});
 console.log(n+'/'+n+' parcours réels sur serveur fictif ; '+external.length+' tentatives d’assets externes bloquées');
 }catch(e){if(process.env.NK_SCREENSHOT)await p.screenshot({path:process.env.NK_SCREENSHOT});console.error(await p.evaluate(()=>({vue:document.querySelector('#vue')?.dataset.tab,overlays:[...document.querySelectorAll('dialog[open],#rc-ecran,#nk-tuto,#nk-splash,.rp-fond')].map(e=>e.id||e.className),tools:document.querySelector('.rp-outils')?.outerHTML,guide:document.querySelector('#nk-gb')?.outerHTML})));console.error('ERREUR',n+1,e.message,'\nErreurs JS:',errors,'\nAppels:',calls.map(x=>x.a));throw e}finally{await br.close();srv.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
