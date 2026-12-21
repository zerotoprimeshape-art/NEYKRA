/* Lot B — same production renderer, completely fictional read-only fixture. */
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),scripts=['theme-v3','regularite','mensuel','roadmap'];
const shell='<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/style.css"><main id="vue" data-tab="roadmap"></main><footer id="nk-apparence"><select id="nk-theme">'+['classic','premium','cosmos-stars','aurore','aurore-stars'].map(t=>'<option>'+t+'</option>').join('')+'</select></footer>'+scripts.map(s=>'<script src="/'+s+'.js"></script>').join('');
const server=http.createServer((req,res)=>{if(req.method!=='GET'){res.statusCode=405;return res.end()}const u=new URL(req.url,'http://127.0.0.1');if(u.pathname==='/'){res.setHeader('content-type','text/html');return res.end(shell)}const f=path.resolve(root,'.'+u.pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;return res.end()}res.setHeader('content-type',f.endsWith('.css')?'text/css':'application/javascript');res.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;let b,n=0;try{
b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox']});const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{if(r.request().url().startsWith(base+'/'))return r.continue();external.push(r.request().url());return r.abort()});await p.goto(base);
await p.evaluate(()=>{
 const esc=x=>String(x??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[v]);
 window.fixture=(phase='SURPLUS',current=81)=>({ok:true,tailleCm:180,strat:['↪ OPTION 1 / "PAS" : 56000 pas/sem, ou 8000 pas/j','↪ OPTION 2 / "NEAT" : 4000 pas/j + brûler 120 kcal/j'],semaines:Array.from({length:26},(_,i)=>({s:i+1,st:i<4?'TERMINÉ':i===4?'EN COURS':'À VENIR',ch:[['Phase',phase]],mesures:{nut:[[2442,2500],[130,135],[258,270],[82,90]],jours:4,pas:[24550,56000],energie:[481,1440]}})),poids:[{s:4,p:80},{s:5,p:current}],cartes:[{t:'Poids',champs:[['Poids initial',80],['Dernier poids',current]]},{t:'Mensurations nombril',champs:[['Initial','82,10 cm'],['Actuelle','80,30 cm'],['Résultat','−1,80 cm']]}]});
 window.calls=[];window.render=d=>new Promise(resolve=>{const el=document.querySelector('#vue');el.innerHTML='';rendreRoadmap(el,async o=>{calls.push(o.a);if(o.a==='roadmap')return structuredClone(d);throw Error('Toute autre route est interdite dans ce test')},esc,'fiction-'+calls.length);setTimeout(resolve,30)});
});await p.evaluate(()=>render(fixture()));
const labels=await p.locator('[data-rm=poids] .rm-c b').allTextContents();assert.deepEqual(labels,['Poids S−1','Poids actuel','Résultat','Poids initial','Poids actuel','Résultat total','Variation en %']);
assert.equal(await p.locator('[data-rm=poids] > section.rm-poids-groupe').count(),2);assert.deepEqual(await p.locator('[data-rm=mensurations] .rm-c b').allTextContents(),['Initial','Actuel','Résultat']);
assert.deepEqual(await p.locator('[data-rm=poids] .rm-c span').allTextContents(),['80 kg','81 kg','+1 kg','80 kg','81 kg','+1 kg','+1,25 %']);assert.deepEqual(await p.locator('[data-rm=mensurations] .rm-c>span').allTextContents(),['82,10 cm','80,30 cm','−1,80 cm']);n++;
assert.deepEqual(await p.locator('.rm-macro .rm-emoji').allTextContents(),['🔥','🥩','🍚','🥑']);
for(const [s,e] of [['#rm-regularite','🏋️'],['[data-rm=strategie] h2','🧭'],['[data-rm=pas] .rm-paire','👣'],['[data-rm=poids] h2','⚖️']])assert.equal(await p.locator(s+' .rm-emoji').first().textContent(),e);
assert.equal(await p.locator('[data-rm=mensurations] h2 .rm-tape svg').count(),1);assert.equal(await p.locator('.rm-emoji:not([aria-hidden=true])').count(),0);
assert.deepEqual(await p.locator('.rm-strat-option').allTextContents(),await p.evaluate(()=>fixture().strat));n++;
const color=async s=>p.locator(s).first().evaluate(e=>getComputedStyle(e).backgroundColor);
for(const [phase,value,count] of [['DEFICIT',79,3],['DEFICIT',81,0],['DEFICIT',80,0],['SURPLUS',81,3],['SURPLUS',79,0],['SURPLUS',80,0],['MAINTENANCE',81,0],['MAINTENANCE',79,0],['PRIMING',79,0],['INCONNU',81,0]]){
 await p.evaluate(([a,v])=>render(fixture(a,v)),[phase,value]);assert.equal(await p.locator('[data-rm=poids] [data-rm-sens=conforme]').count(),count);
 if(count)assert.equal(await color('[data-rm-metric=result]'),'rgb(32, 55, 44)');else assert.notEqual(await color('[data-rm-metric=result]'),'rgb(32, 55, 44)');n++;
}
await p.evaluate(()=>render(fixture()));
const rep=await p.evaluate(()=>NK_REPERE_ACTIVITE_JOUR(fixture(),5));assert.equal(rep.pasCible,8000);assert.equal(rep.cible,1440/7);assert.equal(rep.parPas,(1440/7)/8000);n++;
for(const w of [320,360,390,430,1366])for(const theme of ['classic','premium','cosmos-stars','aurore','aurore-stars']){
 await p.setViewportSize({width:w,height:844});await p.locator('#nk-theme').selectOption(theme);
 const checks=await p.evaluate(()=>{
 const get=s=>document.querySelector(s),rgb=s=>s.match(/[\d.]+/g).map(Number),L=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0),contrast=(a,b)=>(Math.max(L(a),L(b))+.05)/(Math.min(L(a),L(b))+.05);
 const rows=['.rm-poids-groupe .rm-poids','.rm-mensuration-ligne'].map(s=>Array.from(get(s).children,e=>e.getBoundingClientRect().top));
 const opts=['1','2'].map(s=>get('[data-rm-option="'+s+'"]').getBoundingClientRect());
 const styles=['previous','current','result','initial','latest','total-result','percent-result','waist-initial','waist-current','waist-result'].flatMap(s=>Array.from(document.querySelectorAll('[data-rm-metric="'+s+'"]'),e=>({id:s,bg:getComputedStyle(e).backgroundColor,ratios:['b','span'].map(k=>contrast(rgb(getComputedStyle(e.querySelector(k)).color),rgb(getComputedStyle(e).backgroundColor)))})));
 const outline=getComputedStyle(get('[data-rm=mensurations]'));
 const iconPlacement=['[data-rm=poids] h2','[data-rm=mensurations] h2'].map(s=>{const el=get(s),r=document.createRange();r.selectNodeContents(el.firstChild);const t=r.getBoundingClientRect(),i=el.querySelector('.rm-emoji').getBoundingClientRect();return {gap:i.left-t.right,wrap:Math.abs(i.top-t.top),right:i.right<=el.getBoundingClientRect().right+1}});
 return {iconPlacement,gold:getComputedStyle(get('[data-rm=activite]')).borderTopColor,rows,strategies:opts.map(x=>[x.width,x.height]),styles,scroll:document.documentElement.scrollWidth,width:innerWidth,overflow:Array.from(document.querySelectorAll('.rm-c,.rm-strat-option,.rm-macro,.rm-activite-chiffres')).filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText),outline:[outline.borderLeftWidth,outline.borderRightWidth],waistResult:getComputedStyle(get('[data-rm-metric=waist-result]>span')).color,waistOutline:outline.borderTopColor}
 });
 assert.equal(checks.gold,'rgb(230, 185, 85)');for(const i of checks.iconPlacement){assert(i.gap>=-3&&i.gap<12&&i.wrap<8&&i.right,JSON.stringify(i));}
 for(const row of checks.rows){assert.equal(row.length,3);assert(Math.max(...row)-Math.min(...row)<1,'single row '+w)}
 assert.deepEqual(checks.strategies[0],checks.strategies[1]);assert.notEqual(await color('[data-rm-option="1"]'),await color('[data-rm-option="2"]'));
 assert.notEqual(await color('[data-rm-metric=previous]'),await color('[data-rm-metric=current]'));assert.notEqual(await color('[data-rm-metric=waist-initial]'),await color('[data-rm-metric=waist-current]'));
 assert.deepEqual(checks.outline,['1px','1px']);assert.equal(checks.waistResult,checks.waistOutline);assert(checks.scroll<=w,JSON.stringify(checks));assert.deepEqual(checks.overflow,[]);
 for(const m of checks.styles)for(const r of m.ratios)assert(r>=4.5,m.id+' contraste '+r);
 n++;
}console.log('PASS 25 combinaisons largeur/thème, contrastes et disposition');
await p.setViewportSize({width:390,height:844});await p.locator('#nk-theme').selectOption('premium');
if(process.env.QA_OUT){await p.locator('#vue').screenshot({path:path.join(process.env.QA_OUT,'roadmap-390.png')});await p.setViewportSize({width:320,height:844});await p.locator('#vue').screenshot({path:path.join(process.env.QA_OUT,'roadmap-320.png')});await p.setViewportSize({width:390,height:844})}
await p.locator('[data-rc-toggle]').click();assert.equal(await p.locator('[data-rc-toggle]').getAttribute('aria-expanded'),'true');assert(await p.locator('.rc28-grid button').count()>25);await p.locator('[data-rc-toggle]').click();assert.equal(await p.locator('[data-rc-toggle]').getAttribute('aria-expanded'),'false');n++;
await p.locator('[data-rm-activite]').click();await p.locator('.rm-act-dialog[open]').waitFor();await p.locator('.rm-act-close').click();assert.equal(await p.locator('.rm-act-dialog').count(),0);n++;
await p.evaluate(()=>{const d=fixture();d.cartes=[{t:'Mensurations nombril',champs:[['Actuelle',null],['Note','<img src=x onerror=alert(1)>']]}];d.poids=[];d.strat.push('<img src=x onerror=alert(1)>');return render(d)});
assert.deepEqual(await p.locator('.rm-mensuration-ligne .rm-c>span').allTextContents(),['—','—','—']);assert.equal(await p.locator('[data-rm=poids] [data-rm-sens]').count(),0);assert.equal(await p.locator('#vue img').count(),0);assert.match(await p.locator('[data-rm=mensurations]').innerText(),/<img src=x/);assert.match(await p.locator('[data-rm=strategie]').innerText(),/<img src=x/);n++;
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert((await p.evaluate(()=>calls)).every(a=>a==='roadmap'));n++;
console.log('PASS '+n+'/'+n+' contrôles Lot B, aucune écriture ni réseau externe');
}finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
