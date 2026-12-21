/* Full production entry point plus strictly local fictitious API. No real account or write. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),A='A'.repeat(40),B='B'.repeat(40),X='X'.repeat(40),calls=[];
let mode='ok', delayRead=0, delayWrite=0;
const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'].map((nom,i)=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+i);return {nom,date:d.toISOString().slice(0,10)}});
const ch=['I','P','AI','AJ','AK','AL','AM','AR','AS','BO','BP','BQ','BJ','BK','BL','BM','BW','BX'];
const val=[75,5000,80,8/24,'23:00','07:00',5,4,2,150,0,150,2100,150,220,70,true,224.2];
const profile=k=>k===A?'Alpha fictif':'Bêta fictif';
const states=Object.fromEntries([A,B].map(k=>[k,{v:days.map(()=>val.slice()),validated:Array(7).fill(true),meals:Array(7).fill(false),answers:['','','','']}]));
function api(q){
 const {a,k}=q;calls.push({a,k,op:q.op,projection:q.indicateursV3===1});
 if(!states[k])return {ok:false,err:'ACCES'};const s=states[k];
 const sem='S1',seances=[{i:0,titre:profile(k)+' — séance',nbExo:1}];
 const trk={ok:true,sem,semaine:sem,jours:days,champs:ch.map(c=>({c,t:({I:'Poids',P:'Pas',AK:'Coucher',AL:'Réveil'})[c]||c,g:['I'].includes(c)?'POIDS':['P','BO','BP','BQ'].includes(c)?'ACTIVITÉ':'RÉCUPÉRATION',y:['AK','AL'].includes(c)?'time':'num',l:!['I','P','AK','AL','AM','AR','AS'].includes(c),obligatoire:['I','P','AK','AL'].includes(c)})),v:s.v,a:days.map(()=>ch.map(()=>'')),validations:s.validated};
 if(a==='tout')return {ok:true,semaine:sem,seances,donnees:[{semaine:sem,titre:seances[0].titre,exos:[{e:0,nom:'Tirage fictif',series:[{reps:null,kg:null}],repos:'2:00'}]}]};
 if(a==='tracking'){
  if(q.indicateursV3!==1)return trk;
  if(mode==='legacy')return trk;
  if(mode==='error')return {ok:false,err:'FIXTURE_INDISPONIBLE'};
  if(mode==='denied')return {ok:false,err:'ACCES'};
  if(mode==='wrongweek')return {...trk,sem:'S2',semaine:'S2'};
  return {...trk,indicateursV3:{version:1,semaine:1,projection:'MESURES_JOUR_V1',plan:null,jours:days.map((d,i)=>({index:i,mesures:{BO:150},activiteJournalisee:{valeur:s.validated[i]?150:null,raison:s.validated[i]?null:'jour_non_valide'}})),programmeActuel:{modele:'CALCU_F32_PROGRAMME_ACTUEL_V1',semaine:1,f31:2000,f52:100,f33:200,f32:2300}}};
 }
 if(a==='tracking_ecrire'){if(q.sem!==undefined&&String(q.sem).replace('S','')!=='1')return {ok:false,err:'SEMAINE'};if(!Number.isInteger(q.j)||!ch.includes(q.c))return {ok:false,err:'CHAMP'};s.v[q.j][ch.indexOf(q.c)]=['I','P','AM','AR','AS'].includes(q.c)?Number(q.v):q.v;return {ok:true}}
 if(a==='suivi_validation'){if(q.type==='tracking')s.validated[q.j]=!!q.valide;else s.meals[q.j]=!!q.valide;return {ok:true,valide:!!q.valide}}
 if(a==='repas')return {ok:true,semaine:sem,jours:days.map(d=>({...d,sections:[{m:1,label:'Repas fictif',items:[],libre:0}],totaux:{},objectifs:{}})),validations:s.meals};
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
 if(a==='recettes_liste'||a==='recettes')return {ok:true,fiches:[]};
 if(a==='plan')return {ok:true,micro:[],jours:[]};
 // Explicit refusal of all unspecified operations: no simulated write accepted by default.
 return {ok:false,err:'FIXTURE_INDISPONIBLE'};
}
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
async function main(){
 const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'); const reply=(status,type,body)=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Content-Security-Policy':"connect-src 'self'; form-action 'self'; object-src 'none'; frame-src 'self'"});res.end(body)};
 if(u.pathname==='/fixture-api'){let b='';req.on('data',d=>b+=d);req.on('end',()=>{try{const q=JSON.parse(b),out=JSON.stringify(api(q)),delay=q.a==='tracking'&&q.indicateursV3===1?delayRead:q.a==='tracking_ecrire'||q.a==='suivi_validation'||q.a==='repas_validation'?delayWrite:0;setTimeout(()=>reply(200,'application/json',out),delay)}catch{reply(400,'application/json','{"ok":false}')}});return}
 // Replace only config transport, never execute a real API URL.
 if(u.pathname==='/config.js')return reply(200,'application/javascript',"window.NEKRA_API=location.origin+'/fixture-api';");
 if(u.pathname==='/connaissances.json')return reply(200,'application/json','[]');
 const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return reply(404,'text/plain','Fixture asset absent');
 reply(200,MIME[path.extname(f)]||'application/octet-stream',fs.readFileSync(f));
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
 const br=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});
 const ctx=await br.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});const p=await ctx.newPage();p.setDefaultTimeout(12000);
 const errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():(external.push(new URL(r.request().url()).origin),r.abort()));
 // Only synthetic preferences and account data in this new browser context.
 await ctx.addInitScript(()=>{localStorage.setItem('nk_splash_v2','1');localStorage.setItem('nk_tuto','1')});

 let n=0;const t=async(label,fn)=>{await fn();console.log('PASS '+(++n)+' '+label)};
 const values=()=>p.locator('.nk-v3i-value').allTextContents();
 const waitValues=async(expected)=>p.waitForFunction(a=>JSON.stringify([...document.querySelectorAll('.nk-v3i-value')].map(e=>e.textContent))===JSON.stringify(a),expected,{timeout:10000});
 const normal=['80','89','2 300','150'], empty=['—','—','—','—'];
 const projections=()=>calls.filter(x=>x.projection).length;
 const goto=async token=>{await p.goto(base+'/#k='+token);await p.reload();await p.waitForFunction(()=>window.NK_ACCESS_READY?.());await p.locator('.aj-entete').waitFor()};
 const status=()=>p.locator('.nk-v3i-status').textContent();
 async function open(tab){await p.evaluate(tab=>window.NK_OUVRIR(tab),tab);}
 try{
 await t('accès et quatre valeurs confirmées',async()=>{await goto(A);await waitValues(normal);assert.equal(await p.locator('.nk-v3i-item').count(),4);assert(!await p.evaluate(()=>Object.values(localStorage).some(x=>String(x).includes('MESURES_JOUR_V1'))));});
 await t('écriture en arrière-plan invalide puis actualise sans recharger Accueil',async()=>{const before=projections();delayWrite=380;await p.evaluate(()=>{window.fixtureWrite=nkApi({a:'tracking_ecrire',sem:'S1',j:0,c:'AM',v:3},5000)});await waitValues(empty);await p.evaluate(()=>window.fixtureWrite);await waitValues(['80','86','2 300','150']);assert(projections()>before);delayWrite=0;});
 await t('réponses tardives exclues, deux écritures regroupées',async()=>{delayRead=650;delayWrite=200;await p.locator('.nk-v3i-item').nth(1).click();await p.evaluate(()=>{window.fixtureWrite=nkApi({a:'tracking_ecrire',sem:'S1',j:0,c:'AM',v:4},5000)});await p.waitForTimeout(100);await p.evaluate(()=>{window.fixtureWrite2=nkApi({a:'tracking_ecrire',sem:'S1',j:0,c:'AM',v:5},5000)});await p.evaluate(()=>Promise.all([window.fixtureWrite,window.fixtureWrite2]));await waitValues(normal);assert.equal(await p.locator('.nk-v3i-item').nth(1).getAttribute('aria-expanded'),'true');delayRead=delayWrite=0;});
 await t('une projection ancienne en vol ne peut pas écraser la nouvelle',async()=>{delayRead=2200;const before=projections();await open('tracking');await open('aujourdhui');await p.waitForFunction(()=>document.querySelector('.nk-v3i-status')?.textContent==='Chargement des indicateurs…');for(let i=0;i<30&&projections()===before;i++)await p.waitForTimeout(30);assert(projections()>before);delayRead=0;await p.evaluate(()=>nkApi({a:'tracking_ecrire',sem:'S1',j:0,c:'AM',v:3},5000));await waitValues(['80','86','2 300','150']);await p.waitForTimeout(2400);assert.deepEqual(await values(),['80','86','2 300','150']);await p.evaluate(()=>nkApi({a:'tracking_ecrire',sem:'S1',j:0,c:'AM',v:5},5000));await waitValues(normal);});
 await t('validation repas réactualise sans écriture additionnelle',async()=>{const before=projections();await p.evaluate(()=>nkApi({a:'suivi_validation',type:'repas',sem:'S1',j:0,valide:true},5000));await waitValues(normal);assert(projections()>before);assert(states[A].meals[0]);});
 await t('file durable en attente : aucune relance avant confirmation de la file',async()=>{const before=projections();await p.evaluate(()=>{window.fixtureOldPending=window.NK_TRACKING_PENDING;window.NK_TRACKING_PENDING=()=>1;NK_SYNC_REFRESH()});await waitValues(empty);assert.match(await status(),/Saisies en cours/);await p.waitForTimeout(600);assert.equal(projections(),before);await p.evaluate(()=>{window.NK_TRACKING_PENDING=window.fixtureOldPending;NK_SYNC_REFRESH()});await waitValues(normal);assert(projections()>before);});
 await t('échec de lecture : message, statut à vérifier, bouton de reprise puis succès',async()=>{mode='error';await open('tracking');await open('aujourdhui');await p.locator('.nk-v3i-retry').waitFor({state:'visible'});assert.match(await status(),/indisponibles|non confirmées/);await p.waitForFunction(()=>document.querySelector('#sync')?.textContent==='À vérifier',{},{timeout:10000});assert.deepEqual(await values(),empty);mode='ok';await p.locator('.nk-v3i-retry').click();await waitValues(normal);});
 await t('projection absente et semaine incohérente ne sont pas déclarées à jour',async()=>{mode='legacy';await open('tracking');await open('aujourdhui');await p.locator('.nk-v3i-retry').waitFor({state:'visible'});assert.match(await status(),/non confirmée/);assert.equal((await values())[2],'—');mode='wrongweek';await p.locator('.nk-v3i-retry').click();await p.locator('.nk-v3i-retry').waitFor({state:'visible'});assert.deepEqual(await values(),empty);mode='ok';await p.locator('.nk-v3i-retry').click();await waitValues(normal);});
 await t('route optionnelle refusée : accès principal conservé, pas de boucle de requêtes',async()=>{mode='denied';await open('tracking');await open('aujourdhui');await p.locator('.nk-v3i-retry').waitFor({state:'visible'});assert.match(await status(),/non autorisée/);assert(await p.evaluate(()=>NK_ACCESS_READY()));const before=projections();await p.waitForTimeout(1200);assert.equal(projections(),before);mode='ok';await p.locator('.nk-v3i-retry').click();await waitValues(normal);});
 await t('lecture de 19 secondes réussie au-delà de l’ancien délai de 18 s',async()=>{delayRead=19200;await open('tracking');await open('aujourdhui');await p.waitForFunction(()=>document.querySelector('.nk-v3i-status')?.textContent==='Chargement des indicateurs…');await p.waitForFunction(a=>JSON.stringify([...document.querySelectorAll('.nk-v3i-value')].map(e=>e.textContent))===JSON.stringify(a),normal,{timeout:26000});delayRead=0;});
 await t('sans jour validé, dépense du programme disponible et absence de données expliquée',async()=>{states[A].validated.fill(false);await open('tracking');await open('aujourdhui');await waitValues(['—','—','2 300','—']);assert.match(await status(),/Aucun jour.*validé/);assert.equal(await p.locator('.nk-v3i-retry').isVisible(),false);states[A].validated.fill(true);});
 await t('offline masque valeurs en mémoire, retour réseau les relit sans changer les saisies',async()=>{await open('tracking');await open('aujourdhui');await waitValues(normal);await ctx.setOffline(true);await waitValues(empty);assert(!await p.locator('.nk-v3i-retry').isVisible());await ctx.setOffline(false);await waitValues(normal);});
 await t('compte B fictif isolé, données confirmées propres, vieux compte non affiché',async()=>{states[B].v.forEach(r=>{r[2]=60;r[3]=6/24;r[4]='23:00';r[5]='05:00'});await goto(B);await waitValues(['60','89','2 300','150']);assert(states[A].v.every(r=>r[2]===80));});
 await t('aucune exception JS, aucun stockage de la projection et aucun appel externe autorisé',async()=>{assert.deepEqual(errors,[]);assert(!await p.evaluate(()=>Object.values(localStorage).some(x=>String(x).includes('MESURES_JOUR_V1'))));assert.equal(calls.filter(x=>x.k!==A&&x.k!==B).length,0)});
 }catch(e){console.error('ERREUR',n+1,e.message,'\nErreurs JS:',errors,'\nAppels:',calls.map(x=>x.a));throw e}finally{await br.close();srv.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
