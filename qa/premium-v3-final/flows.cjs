/* Full production entry point plus strictly local fictitious API. No real account or write. */
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),A='A'.repeat(40),B='B'.repeat(40),X='X'.repeat(40),calls=[];
const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'].map((nom,i)=>{const d=new Date();d.setDate(d.getDate()-d.getDay()+i);return {nom,date:d.toISOString().slice(0,10)}});
const ch=['I','P','AI','AJ','AK','AL','AM','AR','AS','BO','BP','BQ','BJ','BK','BL','BM','BW','BX'];
const val=[75,5000,80,8/24,'23:00','07:00',5,4,2,150,0,150,2100,150,220,70,true,224.2];
const profile=k=>k===A?'Alpha fictif':'Bêta fictif';
const states=Object.fromEntries([A,B].map(k=>[k,{v:days.map(()=>val.slice()),validated:Array(7).fill(false),meals:Array(7).fill(false),answers:['','','','']}]));
function api(q){
 const {a,k}=q;calls.push({a,k,op:q.op});
 if(!states[k])return {ok:false,err:'ACCES'};const s=states[k];
 const sem='S1',seances=[{i:0,titre:profile(k)+' — séance',nbExo:1}];
 const trk={ok:true,sem,semaine:sem,jours:days,champs:ch.map(c=>({c,t:({I:'Poids',P:'Pas',AK:'Coucher',AL:'Réveil'})[c]||c,g:['I'].includes(c)?'POIDS':['P','BO','BP','BQ'].includes(c)?'ACTIVITÉ':'RÉCUPÉRATION',y:['AK','AL'].includes(c)?'time':'num',l:!['I','P','AK','AL','AM','AR','AS'].includes(c),obligatoire:['I','P','AK','AL'].includes(c)})),v:s.v,a:days.map(()=>ch.map(()=>'')),validations:s.validated};
 if(a==='tout')return {ok:true,semaine:sem,seances,donnees:[{semaine:sem,titre:seances[0].titre,exos:[{e:0,nom:'Tirage fictif',series:[{reps:null,kg:null}],repos:'2:00'}]}]};
 if(a==='tracking')return trk; // missing approved projection intentionally: four neutral values, never invented.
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
 await t('entrée sans code, aucun appel serveur',async()=>{await p.goto(base+'/');await p.locator('#code').waitFor();assert.equal(calls.length,0)});
 await t('connexion refusée, ni programme ni indicateurs',async()=>{await p.goto(base+'/#k='+X);await p.reload();await p.locator('#nk-acces-form').waitFor();assert(!await p.evaluate(()=>NK_ACCESS_READY()));assert.equal(await p.locator('.nk-v3i-item').count(),0)});
 await t('compte A fictif, vraie application et lecture authentifiée',async()=>{await p.goto(base+'/#k='+A);await p.reload();await p.waitForFunction(()=>window.NK_ACCESS_READY?.());await p.locator('.aj-entete').waitFor();assert(calls.some(x=>x.a==='tout'&&x.k===A));});
 await t('quatre indicateurs en Accueil, valeurs manquantes honnêtes',async()=>{await p.locator('.nk-v3i-item').first().waitFor();assert.equal(await p.locator('.nk-v3i-item').count(),4);assert(!await p.evaluate(()=>Object.values(localStorage).some(x=>String(x).includes('MESURES_JOUR_V1'))));});
 await t('Training vrai logbook, séance de A',async()=>{await open('logbook','.log28-choice');assert.match(await p.locator('.log28-choice').innerText(),/Alpha fictif/)});
 await t('Repas vrai rendu, changement de jour',async()=>{await open('repas','.rp-jours');await p.locator('.rp-jours [data-j="1"]').click();assert.equal(await p.locator('.rp-jours [data-j="1"]').getAttribute('aria-pressed'),'true');});
 await t('Repas : validation confirmée uniquement par API fictive',async()=>{await p.locator('#rp-validation').check();await p.waitForTimeout(300);assert(states[A].meals[1]);assert(await p.locator('#rp-validation').isChecked())});
 await t('Tracking vrai rendu, préférence sans effacer une saisie',async()=>{await open('tracking','.tk-jours');await p.locator('#tk-I').fill('76');await p.locator('#tk-I').blur();await p.locator('#nk-theme').selectOption('classic');assert.equal(await p.locator('html').getAttribute('data-nk-theme'),'classic');await p.locator('#nk-theme').selectOption('premium');assert.equal(await p.locator('html').getAttribute('data-nk-theme'),'premium');await p.waitForTimeout(1400);assert(states[A].v.some(row=>Number(row[0])===76),'écriture fictive confirmée');assert(states[B].v.every(row=>Number(row[0])===75),'B inchangé');});
 await t('Roadmap réelle, absence de doublon indicateurs',async()=>{await open('roadmap','.rm-box');assert.equal(await p.locator('.nk-v3i-item').count(),0)});
 await t('Photos vrai rendu et état vide',async()=>{await open('photos','#ph-depot');assert(calls.some(x=>x.a==='photo_liste'&&x.k===A)||calls.some(x=>x.a==='photo_sync'&&x.k===A))});
 await t('Bilan vrai formulaire, tutoriel compact',async()=>{await open('bilan','#bilan-form');assert.equal(await p.locator('[data-nk-tuto-bilan]').count(),1);await p.locator('#bilan-0').fill('Réponse fictive A')});
 await t('Communauté sans adhésion, pas de requête annuaire',async()=>{await open('communaute','.commun-tete');assert(!calls.some(x=>x.a==='ma_communaute'&&x.op==='annuaire'))});
 await t('Rappels vrai module',async()=>{await open('messages','.msg-rappels');});
 await t('compte B : pas de séance A, nouvelle portée',async()=>{await p.goto(base+'/#k='+B);await p.reload();await p.waitForFunction(()=>window.NK_ACCESS_READY?.());await open('logbook','.log28-choice');assert.match(await p.locator('.log28-choice').innerText(),/Bêta fictif/);assert.doesNotMatch(await p.locator('#vue').innerText(),/Alpha fictif/)});
 await t('réseau coupé, aucun appel API réel',async()=>{await ctx.setOffline(true);const before=calls.length;await p.evaluate(()=>NK_OUVRIR('tracking'));await p.waitForTimeout(500);assert.equal(calls.length,before);await ctx.setOffline(false)});
 await t('aucune exception JS non gérée',async()=>assert.deepEqual(errors,[]));
 console.log(n+'/'+n+' parcours réels sur serveur fictif ; '+external.length+' tentatives d’assets externes bloquées');
 }catch(e){console.error('ERREUR',n+1,e.message,'\nErreurs JS:',errors,'\nAppels:',calls.map(x=>x.a));throw e}finally{await br.close();srv.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
