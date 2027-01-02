/* Repas • lecture des apports et horaires personnels. */
(function(){
'use strict';
const css=document.createElement('style');
css.textContent=`
#vue .rp-jours button.s{display:grid;grid-template-columns:100%;place-content:center}
#vue .rj-day{width:100%;position:relative;display:grid;place-items:center;min-height:42px}
.rj-day>svg,.rj-ring svg{position:absolute;width:100%;height:100%;inset:0;pointer-events:none}
.rj-day>svg{width:100%;max-width:42px;margin:auto}
.rj-path{animation:rj-fill .45s ease-out both}
@keyframes rj-fill{from{stroke-dashoffset:100}}
@media(prefers-reduced-motion:reduce){.rj-path{animation:none}}
#vue .rj-day small{font-size:10px;line-height:1}
#vue .rj-day i{position:absolute;top:-2px;right:-2px;font:800 11px/15px system-ui}
.rj-tick,.rj-day i{flex:none;display:grid;place-items:center;color:#fff;background:#14765e;border-radius:50%;width:17px;height:17px}
#vue .rp-tete>.rj-head{flex:1;min-width:0}
#vue .rj-title{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rj-title h1{flex:1;min-width:80px}
.rj-title time{font-weight:600;font-size:13px;font-variant-numeric:tabular-nums;color:var(--mut)}
#vue .rj-head .nt-items{justify-content:flex-start;font-size:calc(11px * var(--rz,1));margin-top:5px}
#vue details[open]>.rp-tete .rj-head .nt-items{display:none}
#vue .rj-dashboard .nt-macro{border-top:1px solid var(--line);padding:5px 0}
#vue .rj-dashboard .nt-macro .rj-ring{display:grid;position:relative;place-items:center;width:100%;height:clamp(42px,13vw,60px);font-size:calc(clamp(10px,2.7vw,13px) * var(--rz,1))!important}
#vue .rj-dashboard .rj-ring.rj-wide{height:auto;min-height:26px}
#vue .rj-dashboard .rj-wide svg{position:static;height:32px}
.rj-balance{display:flex;gap:4px 12px;flex-wrap:wrap;margin:5px 0 9px;font-size:13px;font-weight:750}
.rj-balance span{color:var(--nt-accent)}
#vue .rj-tools{display:flex;gap:6px;margin:6px 0 12px}
#vue .rj-tools button.s{font-size:13px;padding:5px 9px;min-height:44px}
#vue .rj-tools button:last-child{flex:1}
dialog.rj-sheet{box-sizing:border-box;margin:auto;width:min(94vw,540px);max-width:96vw;height:90vh;height:90dvh;max-height:92dvh;background:var(--bg);color:var(--txt);border:1px solid var(--line);border-radius:22px;padding:0 16px 22px;overscroll-behavior:contain;overflow:auto;touch-action:pan-y}
dialog.rj-sheet::backdrop{background:rgba(8,16,30,.46)}
.rj-sheet header{padding:14px 0;justify-content:space-between;background:var(--bg);top:0}
.rj-sheet header button.s{padding:0;width:44px;min-height:44px;font-size:23px}
.rj-sheet label{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px solid var(--line);font-size:14px}
.rj-sheet input[type=time]{width:122px;min-width:0;height:44px;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--txt);font-size:16px}
.rj-sheet .rj-action{display:block;width:100%;margin-top:12px;font-size:14px}
.rj-sheet .nt-items{justify-content:flex-start;margin-top:8px;font-weight:700}
.rj-sheet .card{overflow-wrap:anywhere}
.rj-sheet details{margin-top:10px;font-size:14px}
`;
document.head.append(css);
const lightStyle=document.createElement('style');
lightStyle.dataset.palette='';
lightStyle.textContent='html[data-jour] #vue :is(.rj-tick,.rj-day i){background:#14765e;color:white}html[data-jour] #vue .rj-day>svg{color:#097369}';
lightStyle.textContent+=`
#vue .rj-tick,#vue .rj-day i{display:grid;place-items:center;line-height:0;padding:0;box-sizing:border-box;overflow:visible}
#vue :is(.rj-tick,.rj-day i) svg.rj-check{display:block;position:static;width:100%;height:100%;color:white;margin:0}
#vue[data-tab=repas] .rp-outils :is(#rp-rec,#rp-ph,#rp-copy-toggle)>span{
 width:38px;height:38px;box-sizing:border-box;background:rgba(20,22,24,.55);color:#e8eefb;
 border:1px solid rgba(255,255,255,.24);box-shadow:none
}
html[data-jour] #vue[data-tab=repas] .rp-outils :is(#rp-rec,#rp-ph,#rp-copy-toggle)>span{
 background:rgba(255,255,255,.68);border-color:rgba(65,89,116,.36);color:#115e57
}
#vue[data-tab=repas] .rp-outils button:is(:active,[aria-expanded=true])>span{outline:2px solid var(--acc)}
`;
document.head.append(lightStyle);
const number=x=>{
 if(x==null||typeof x==='boolean')return null;
 const n=String(x).trim().replace(',','.');
 return /^\d+(?:\.\d+)?$/.test(n)&&Number.isFinite(+n)?+n:null;
};
// Même lecture des apports que le tableau, y compris les espaces et unités.
const vals=x=>NK_NUTRITION.valeurs(x);
const check='<svg class="rj-check" viewBox="0 0 20 20" aria-hidden="true" fill="none"><path d="M4.6 10.1 8.3 13.8 15.4 6.2" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const fmt=n=>n.toLocaleString('fr-FR',{maximumFractionDigits:1});
const filled=s=>!!(s?.items?.length||s?.recette);
function arc(r,color){
 return '<svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke-width="3"><circle cx="24" cy="24" r="21" stroke="var(--line)"/><circle class="rj-path" cx="24" cy="24" r="21" pathLength="100" transform="rotate(-90 24 24)" stroke="'+color+'" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="'+(100-100*Math.min(1,Math.max(0,r)))+'"/></svg>';
}
function day(label,j,ok){
 const count=j.sections.filter(filled).length,total=j.sections.length;
 return '<span class="rj-day" title="'+count+' / '+total+' repas renseignés">'+arc(ok?1:count/(total||1),'currentColor')+'<small>'+label+'</small>'+(ok?'<i aria-label="Journée validée">'+check+'</i>':'')+'</span>';
}
function key(c){return 'nk_horaires:'+c.scope+':'+c.sem}
function times(c){try{return JSON.parse(localStorage.getItem(key(c)))||{}}catch{return {}}}
const time=x=>typeof x==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(x)?x:'';
function heading(c,s,esc,pending){
 const t=time(times(c)[c.j]?.[s.m]);
 const ok=filled(s)&&!pending;
 return '<div class="rj-head"><div class="rj-title">'+(ok?'<span class="rj-tick" role="img" aria-label="Repas renseigné">'+check+'</span>':'')+'<h1>'+esc(s.label||'Repas')+'</h1>'+(t?'<time>'+t+'</time>':'')+'</div>'+(filled(s)&&s.macros?NK_NUTRITION.aliment(esc,s):'');
}
function balance(t,o){
 return '<div class="rj-balance">'+['kcal','p'].map((k,i)=>{
  if(!(o[i]>0)||t[i]===null)return '';
  const rem=+(o[i]-t[i]).toFixed(1);
  const msg=i?(rem>0?fmt(rem)+' g de protéines restantes':'✓ Protéines atteintes'):(rem>0?fmt(rem)+' kcal restantes':rem<0?'+'+fmt(-rem)+' kcal au-dessus de la cible':'✓ Calories atteintes');
  return '<span class="nt-'+k+'">'+msg+'</span>';
 }).join('')+'</div>';
}
function dashboard(esc,total,j,refs){
 return '<div class="rj-dashboard">'+NK_NUTRITION.macros(esc,total,j.objectifs,j.micro||refs)+balance(vals(total),vals(j.objectifs))+'</div><div class="rj-tools"><button class="s" id="rj-time" type="button">Horaires</button><button class="s" id="rj-food" type="button">Que puis-je encore manger ?</button></div>';
}
function panel(title,valid){
 document.querySelector('dialog.rj-sheet')?.close();
 const d=document.createElement('dialog');
 d.className='rj-sheet';d.setAttribute('aria-labelledby','rj-title');
 d.innerHTML='<header><h1 id="rj-title"></h1><button class="s" aria-label="Fermer">×</button></header><main style="padding:0"></main>';
 d.querySelector('h1').textContent=title;
 d.querySelector('button').onclick=()=>d.close();
 let start=null;
 d.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('input,select')?e.touches[0]:null},{passive:true});
 d.addEventListener('touchend',e=>{
  const end=e.changedTouches[0];if(!start||!end)return;
  const dx=start.clientX-end.clientX;
  if(dx>72&&dx>1.6*Math.abs(start.clientY-end.clientY))d.close();
  start=null;
 },{passive:true});
 const stop=()=>d.close();
 const monitor=new MutationObserver(()=>{if(!valid())stop()});
 monitor.observe(document.getElementById('vue'),{childList:true,attributes:true,attributeFilter:['data-tab']});
 window.addEventListener('nk-acces-revoque',stop);
 d.onclose=()=>{monitor.disconnect();window.removeEventListener('nk-acces-revoque',stop);d.remove()};
 document.body.append(d);d.showModal();return d;
}
function hours(c,days,esc,valid,refresh){
 const day=days[c.j],existing=times(c)[c.j]||{};
 const d=panel('Horaires · '+day.nom,valid),body=d.querySelector('main');
 body.innerHTML='<p class="lib">Facultatifs · enregistrés sur cet appareil pour cette semaine.</p>'+day.sections.map(s=>'<label>'+esc(s.label||'Repas')+'<input type="time" data-natif value="'+time(existing[s.m])+'"></label>').join('')+
 '<button class="p rj-action" type="button">Enregistrer pour ce jour</button><button class="s rj-action" type="button">Appliquer ces horaires aux autres jours</button><p class="lib">Les heures renseignées remplaceront celles des mêmes repas cette semaine. Les horaires laissés vides seront conservés sur les autres jours.</p><p role="status"></p>';
 body.querySelectorAll('button').forEach((btn,all)=>btn.onclick=()=>{
  if(!valid()){d.close();return}
  const data=times(c),inputs=body.querySelectorAll('input');
  days.forEach((j,i)=>{
   if(i!==c.j&&!all)return;
   data[i]??={};
   day.sections.forEach((s,k)=>{
    const t=time(inputs[k].value);
    if(i===c.j||t&&j.sections.some(x=>x.m===s.m))data[i][s.m]=t;
   });
  });
  try{localStorage.setItem(key(c),JSON.stringify(data))}catch{body.querySelector('[role=status]').textContent='Enregistrement impossible sur cet appareil.';return}
  d.close();refresh();
 });
}
function portions(days,unit){
 const seen=[];
 for(const day of days)for(const meal of day.sections)for(const item of meal.items||[]){
   if(!item.a||unit(item.a)||!number(item.q)||!item.macros||/complément|gélule|comprimé|capsule|supplément/i.test(item.a+' '+meal.label))continue;
   seen.push({n:item.a,portion:fmt(number(item.q))+' g',macros:item.macros});
 }
 return seen;
}
function choices(budget,need,plan,recipes,days,unit){
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const excluded=s=>/supplement|complement alimentaire|gelule|comprime|capsule|medicament/.test(norm(s));
 const food=[],extras=[],known=new Set();
 function extra(name,q,m){
  const key=norm(name);
  if(!/^(pommes?|bananes?|kiwis?|kakis?|clementines?|wasa|galettes? de riz complet)\b/.test(key)||/de terre|jus|compote|seche|chips|sirop|cuite|puree/.test(key))return;
  const g=number(String(q).replace(/\s*g$/i,''));
  if(!g||g>300||unit(name)||!(m[0]>0)||m[0]>200||m[1]==null||known.has(key))return;
  known.add(key);extras.push({n:name,portion:fmt(g)+' g',macros:m});
  if(/^banane/.test(key)&&g>=90)extras.push({n:name,portion:fmt(g/2)+' g',macros:m.map(v=>v==null?null:v/2)});
 }
 for(const day of plan?.jours||[])for(const meal of day.repas||[]){
  if(!meal.items?.length||excluded(meal.label)||excluded(meal.titre)||meal.items.some(i=>!i.n||excluded(i.n)||unit(i.n)))continue;
  const ing=meal.items.map(i=>({al:i.n,q:i.q,note:i.note}));
  const parts=meal.items.map(i=>vals(i.macros||i));
  meal.items.forEach((i,k)=>extra(i.n,i.q,parts[k]));
  let macros=vals(meal.macros||meal);
  if(!(macros[0]>0)||macros[1]==null)macros=macros.map((_,k)=>parts.every(m=>m[k]!=null)?parts.reduce((s,m)=>s+m[k],0):null);
  const title=String(meal.titre||'').trim()||ing.slice(0,3).map(i=>i.al).join(' + ');
  food.push({n:title,ing,macros,source:'Mon plan · '+(day.nom||'')+' · '+(meal.label||''),priority:0});
 }
 for(const f of portions(days,unit)){
  extra(f.n,f.portion,vals(f.macros));
  food.push({...f,priority:2,source:'Déjà renseigné · '+f.portion});
 }
 // FDA Raw Fruits Poster, poids comestibles. Glucides hors fibres.
 for(const [name,q,m] of [['Banane',126,[110,1,27,0,3]],['Pomme',180,[130,1,29,0,5].map(x=>x*180/242)],['Kiwi',74,[45,1,8,.5,2]]]){
  if(extras.some(x=>norm(x.n).split(' ')[0]===norm(name)))continue;
  extra(name,q,m);
 }
 for(const f of recipes)food.push({...f,priority:1,source:'Mes recettes · 1 portion'});
 for(const x of extras)food.push({...x,priority:2,source:'Portion estimée · '+x.portion});
 const best=new Map();
 for(const x of food){
  const m=vals(x.macros||x),id=norm(x.titreCatalogue||x.n);
  if(!id||excluded(id)||x.ing?.some(i=>excluded(i.al))||!(m[0]>0)||m[1]==null||m[1]<0||m[0]>budget+150)continue;
  let add=null,gap=Math.abs(budget-m[0]);
  if(x.priority<2&&m[0]<budget)for(const e of extras){
   if(id.includes(norm(e.n))||x.ing?.some(i=>norm(i.al)===norm(e.n)))continue;
   const distance=Math.abs(budget-m[0]-e.macros[0]);
   if(distance<gap){gap=distance;add=e}
  }
  if(gap>150)continue;
  const macros=add?m.map((v,k)=>v==null||add.macros[k]==null?null:v+add.macros[k]):m;
  const old=best.get(id);
  if(!old||x.priority<old.priority||x.priority===old.priority&&gap<old.gap)
   best.set(id,{...x,macros,add,gap,id,protein:Math.min(need,macros[1])});
 }
 return [...best.values()].sort((a,b)=>a.priority-b.priority||a.gap-b.gap||b.protein-a.protein);
}
async function ideas(c,j,days,esc,valid,api,busy,unit){
 const d=panel('Que puis-je encore manger ?',valid),body=d.querySelector('main');
 const t=vals(j.totaux),o=vals(j.objectifs);
 if(busy||!o[0]||t[0]==null||t[0]>=o[0]){
  body.textContent=busy?'Attends la fin de l’enregistrement des repas.':!o[0]||t[0]==null?'Total ou objectif calorique indisponible.':'Cible calorique atteinte. Aucune suggestion supplémentaire.';return;
 }
 const budget=o[0]-t[0],need=Math.max(0,(o[1]||0)-(t[1]||0));
 body.innerHTML=balance(t,o)+'<button type="button" class="s" hidden style="min-height:44px"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle"><path d="M2 5h3c6 0 8 14 14 14h3m-4-4 4 4-4 4M2 19h3q2 0 5-4m4-6q3-4 5-4h3m-4-4 4 4-4 4"/></svg> Autres idées</button><div role="status">Recherche dans ton plan…</div>';
 const out=body.querySelector('[role=status]'),button=body.querySelector('button.s');
 let plan=window.NK_PLAN_CACHE?.lire(c.scope,86400000),recipes=[],pool=[],page=[],seen=new Set(),shuffled=false,loading=true;
 try{recipes=JSON.parse(localStorage.getItem('nk_rcp_v3:'+c.scope)||'null')?.fiches||[]}catch{}
 function show(random){
  if(!d.open||!valid())return;
  let available=pool.filter(x=>!seen.has(x.id));
  if(!available.length){seen=new Set(page.map(x=>x.id));available=pool.filter(x=>!seen.has(x.id))}
  page=[];
  while(available.length&&page.length<3){
   const count=random?Math.min(6,available.filter(x=>x.priority===available[0].priority).length):1;
   const [f]=available.splice(Math.floor(Math.random()*count),1);
   page.push(f);seen.add(f.id);
  }
  button.hidden=pool.length<=page.length;
  out.innerHTML=page.length?page.map(f=>{
   const diff=Math.round(f.macros[0]-budget);
   return '<article class="card"><div class="lib">'+esc(f.source)+'</div><strong>'+esc(f.titreCatalogue||f.n)+'</strong>'+
    (f.add?'<div>+ '+esc(f.add.n)+' · '+esc(f.add.portion)+'</div>':'')+NK_NUTRITION.aliment(esc,f)+
    '<div class="lib">'+(diff?(diff>0?'+':'')+diff+' kcal par rapport à la cible':'Cible atteinte')+'</div>'+
    (f.ing?.length?'<details><summary>Ingrédients</summary>'+f.ing.map(i=>'<p>'+esc(i.al||'')+' · '+esc(String(i.q??''))+' '+esc(number(i.q)!=null?unit(i.al)||'g':'')+(i.note?' · '+esc(String(i.note)):'')+'</p>').join('')+'</details>':'')+'</article>';
  }).join('')+'<p class="lib">Portions estimées · Aucun ajout automatique.</p>':loading?'Recherche de portions adaptées…':'Aucune proposition à ±150 kcal de la cible.';
 }
 button.onclick=()=>{shuffled=true;show(true)};
 function update(){
  if(!d.open||!valid())return;
  pool=choices(budget,need,plan,window.NK_PLATS?.liste(Array.isArray(recipes)?recipes:[])||[],days,unit);
  if(!shuffled){seen.clear();page=[];show(false)}
  else button.hidden=pool.length<=page.length;
 }
 if(plan)update();
 const catalog=api({a:'recettes_liste'},18000).catch(()=>null);
 if(!plan)try{
  const fresh=await api({a:'plan'},18000);
  if(!d.open||!valid())return;
  if(Array.isArray(fresh?.jours)){plan=fresh;window.NK_PLAN_CACHE?.sauver(c.scope,plan)}
 }catch{}
 update();
 const result=await catalog;
 if(Array.isArray(result?.fiches))recipes=result.fiches;
 loading=false;update();
}
function bind(v,c,j,days,total,esc,valid,refresh,api,busy,unit,validated){
 const t=vals(total),o=vals(j.objectifs);
 v.querySelectorAll('.rj-dashboard .nt-macro b').forEach((el,i)=>{
  if(t[i]==null||!o[i])return;
  const value=el.textContent;
  el.className='rj-ring';
  el.innerHTML=arc(t[i]/o[i],'var(--nt-line,var(--nt-accent))');
  el.append(document.createTextNode(value));
  if(value.length>5||el.scrollWidth>el.clientWidth+1)el.classList.add('rj-wide');
 });
 const eq=document.createElement('button');
 eq.type='button';eq.className='s';eq.style.cssText='width:100%;margin-bottom:10px;min-height:44px';
 const info=weekInfo(c,days);
 const active=currentPlan(info,days,validated);
 if(active&&active.saved.date!==info.date&&!busy){
  readBase(api,c).then(base=>{
   if(!base||!valid()||!eq.isConnected||info.date!==NK_INDICATEURS_V3.dateParis())return;
   if(localStorage.getItem(info.key)!==JSON.stringify(active.saved))return;
   if(base>active.saved.base)localStorage.removeItem(info.key);
   else localStorage.setItem(info.key,JSON.stringify({...active.saved,date:info.date}));
   refresh();
  }).catch(()=>{});
 }
 eq.textContent=active&&active.saved.date!==info.date?'Vérifier l’ajustement':active?'Équilibre · Ajustement actif':'Équilibre de la semaine';
 if(info&&!active)try{
  const start=new Date(Date.parse(info.date)-info.today*86400000).toISOString().slice(0,10);
  const a=JSON.parse(localStorage.getItem('nk_event:'+c.scope+':'+start));
  if(a?.day>info.today)eq.textContent='Équilibre · Prévision à confirmer';
 }catch{}
 eq.disabled=!!busy;
 eq.onclick=()=>openWeek(c,days,validated,api,()=>valid()&&eq.isConnected,refresh,esc);
 v.querySelector('.rj-tools').after(eq);
 v.querySelector('#rj-time').onclick=()=>hours(c,days,esc,valid,refresh);
 v.querySelector('#rj-food').onclick=()=>ideas(c,j,days,esc,valid,api,busy,unit);
}
// Un seul ajustement par compte et semaine. Ne jamais modifier les données du classeur.
const names=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function weekInfo(c,days){
 const date=window.NK_INDICATEURS_V3?.dateParis();
 if(!date||!c.scope||days.length!==7||days.some((x,i)=>!String(x.nom).toLowerCase().startsWith(names[i])))return;
 const now=new Date(date+'T12:00Z'),today=now.getUTCDay();
 if(!Number.isInteger(today))return;
 now.setUTCDate(now.getUTCDate()-today);
 const start=now.toISOString().slice(0,10);
 return {today,date,key:'nk_eq1:'+c.scope+':'+c.sem+':'+start,goals:days.map(x=>vals(x.objectifs))};
}
function fatLimit(target,excess){
 return Math.max(0,Math.min(Math.floor(excess),Math.floor(target*.15)));
}
function distribute(goals,base,first,end,amount,fat=0){
 const delta=goals.map(()=>0),lip=delta.slice(),caps=delta.slice();
 let left=Math.floor(amount);
 if(!Number.isSafeInteger(left)||left<=0||!Number.isFinite(base)||base<=0)return null;
 for(let i=first;i<end;i++){
  const [k,p,g,l]=goals[i];
  if(!(k>0&&p>0&&g>=0&&g!=null&&l>0))continue;
  const maxFat=i===first?fatLimit(l,fat):0;
  caps[i]=Math.max(0,Math.floor(Math.min(k*.15,k-Math.ceil(base),4*g+9*maxFat)));
 }
 while(left>0){
  const count=caps.filter(x=>x>0).length;
  if(!count)break;
  const share=Math.ceil(left/count);
  for(let i=first;i<end&&left;i++){
   const take=Math.min(share,left,caps[i]);
   delta[i]-=take;left-=take;caps[i]-=take;
  }
 }
 if(left===Math.floor(amount))return null;
 if(fat>0)lip[first]=Math.min(fatLimit(goals[first][3],fat),Math.floor(-delta[first]/9));
 return {delta,lip,left};
}
function targets(goal,change,fat){
 const [k,p,g,l,f]=goal;
 return [k+change,p,Math.max(0,g+(change+9*fat)/4),l-fat,f];
}
async function readBase(api,c){
 const raw=await api({a:'tracking',indicateursV3:1},45000);
 const week=x=>Number(/^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(x??'').trim())?.[1]);
 const ext=raw?.indicateursV3,sem=week(c.sem);
 if(!raw?.ok)throw Error('tracking');
 if(!sem||week(raw.sem??raw.semaine)!==sem||[raw.semaine,ext?.semaine].some(v=>v!=null&&week(v)!==sem))
  throw Object.assign(Error('week'),{code:'WEEK'});
 const date=NK_INDICATEURS_V3.dateParis();
 const dates=window.NK_REGULARITE?.dates?.(raw,date);
 if(dates&&!dates.includes(date))throw Object.assign(Error('week'),{code:'WEEK'});
 if(ext?.version!==1||ext.projection!=='MESURES_JOUR_V1'||week(ext.semaine)!==sem)return null;
 // La base est hebdomadaire, les pas et la thermogenèse dépendent de la date.
 const text=String(ext.baseJour??'').trim();
 if(!/^(?:\d+|\d{1,3}\s\d{3})(?:[.,]\d+)?\s*(?:kcal)?$/i.test(text))return null;
 const value=Number(text.replace(/\s|kcal/gi,'').replace(',','.'));
 return Number.isFinite(value)&&value>0?value:null;
}
function currentPlan(info,days,validated){
 if(!info)return;
 try{
  const a=JSON.parse(localStorage.getItem(info.key));
  if(!a||a.signature!==JSON.stringify(info.goals))return;
  if(a.source>=0&&(!validated?.[a.source]||a.actual!==JSON.stringify(vals(days[a.source].totaux))))return;
  const plan=distribute(info.goals,a.base,a.first,a.end,a.amount,a.fat);
  if(!plan)return;
  if(a.source===-1)plan.delta[a.end]=a.amount-plan.left;
  return {...plan,saved:a};
 }catch{}
}
function adjusted(c,days,validated){
 const j=days[c.j],info=weekInfo(c,days),plan=currentPlan(info,days,validated);
 return plan?.saved.date===info?.date&&plan?.delta[c.j]?{...j,objectifs:targets(info.goals[c.j],plan.delta[c.j],plan.lip[c.j])}:j;
}
async function openWeek(c,days,validated,api,valid,refresh,esc){
 const info=weekInfo(c,days),d=panel('Équilibre de la semaine',valid),main=d.querySelector('main');
 const msg=s=>main.textContent=s;
 if(!info)return msg('Dates indisponibles');
 const {today,date,key,goals}=info;
 const active=currentPlan(info,days,validated);
 const rows=(plan,future=false)=>plan.delta.map((n,i)=>{
  if(!n)return '';
  const [k,p,g,l]=targets(goals[i],n,plan.lip[i]);
  return '<div class="card"><strong>'+esc(future?label(i+7):days[i].nom)+'</strong><br>'+fmt(goals[i][0])+' → '+fmt(k)+' kcal · '+fmt(p)+'P · '+fmt(g)+'G · '+fmt(l)+'L</div>';
 }).join('');
 const save=a=>{
  if(!valid()||date!==NK_INDICATEURS_V3.dateParis()||window.NK_REPAS_PENDING?.())return msg('Actualise les repas');
  try{if(a){localStorage.setItem(key,JSON.stringify(a));if(a.source===-1)localStorage.removeItem(draftKey(0))}else localStorage.removeItem(key)}
  catch{return msg('Enregistrement impossible')}
  d.close();refresh();
 };
 if(active&&active.saved.date===date){
  main.innerHTML=rows(active)+'<button class="s">Annuler l’ajustement</button>';
  main.querySelector('button').onclick=()=>save(null);return;
 }
 const prev=today-1,y=vals(days[prev]?.totaux),goal=goals[prev],excess=Math.floor(y[0]-goal?.[0]);
 const eligible=prev>=0&&validated?.[prev]&&goal[0]>0&&excess>=goal[0]*.05;
 const plus=n=>new Date(Date.parse(date)+(n-today)*86400000).toISOString().slice(0,10);
 const draftKey=n=>'nk_event:'+c.scope+':'+plus(n-n%7);
 function draft(n){
  try{
   const a=JSON.parse(localStorage.getItem(draftKey(n)));
   if(a&&Number.isInteger(a.day)&&Number.isSafeInteger(a.amount)&&a.amount>0&&a.day>0&&a.day<=6)return a;
  }catch{}
 }
 const label=n=>names[n%7]+' '+plus(n).slice(5).split('-').reverse().join('/');
 const options=[];
 for(let n=today+1;n<=13;n++)if(n!==7)options.push('<option value="'+n+'">'+label(n)+(n>6?' · semaine prochaine':'')+'</option>');
 main.innerHTML='<div style="display:grid;gap:10px"><button class="s" id="eq-event">Je prévois un événement</button><button class="s" id="eq-prev" '+(!eligible?'disabled':'')+'>Ajuster après un dépassement'+(eligible?' · +'+fmt(excess)+' kcal':'')+'</button><section></section><div id="eq-preview" aria-live="polite"></div></div>';
 const form=main.querySelector('section'),out=main.querySelector('#eq-preview');
 let base=null,checking=false,error='',mode='event';
 function preview(){
  const event=mode==='event',n=event?+form.querySelector('select').value:7;
  const future=event&&n>=7,end=future?n-7:n,first=future?0:today;
  const amount=event?Number(form.querySelector('input').value):excess;
  out.replaceChildren();
  if(!Number.isSafeInteger(amount)||amount<=0)return;
  if(future){
   out.innerHTML='<p>Prévision · '+label(n)+' · +'+fmt(amount)+' kcal</p><p>À confirmer dès dimanche avec les objectifs de la nouvelle semaine.</p><button class="s" id="eq-store">Enregistrer la prévision</button><div id="eq-est"></div>';
   out.querySelector('button').onclick=()=>{
    if(!valid()||date!==NK_INDICATEURS_V3.dateParis())return;
    try{localStorage.setItem(draftKey(n),JSON.stringify({day:end,amount}));out.querySelector('button').textContent='Prévision enregistrée'}
    catch{msg('Enregistrement impossible')}
   };
  }
  const box=future?out.querySelector('#eq-est'):out;
  if(!base){
   box.textContent=checking?'Vérification du métabolisme…':error;
   if(!checking){const retry=document.createElement('button');retry.className='s';retry.textContent='Réessayer';retry.onclick=load;box.append(retry)}
   return;
  }
  if(event&&(!goals[end][0]||goals[end].slice(0,4).some(v=>v==null||v<0))){box.textContent='Objectifs du jour incomplets';return}
  const fat=!event&&goal[3]>0?Math.max(0,y[3]-goal[3]):0;
  const plan=distribute(goals,base,first,end,amount,fat);
  if(!plan){box.textContent='Aucune réduction disponible';return}
  if(event)plan.delta[end]=amount-plan.left;
  box.innerHTML=(future?'<p>Simulation avec les objectifs actuels</p>':'')+rows(plan,future)+(plan.left?'<p>'+fmt(plan.left)+' kcal non réparties</p>':'')+(future?'':'<button class="p">Appliquer</button>');
  if(!future)box.querySelector('button').onclick=()=>save({base,date,first,end,amount,fat,source:event?-1:prev,actual:event?null:JSON.stringify(y),signature:JSON.stringify(goals)});
 }
 async function load(){
  checking=true;preview();
  try{base=await readBase(api,c);error='Métabolisme de base absent du suivi. '}
  catch(e){error=e.code==='WEEK'?'Semaine du suivi différente de celle des repas. ':'Lecture du suivi impossible. '}
  if(!valid()||!d.open)return;
  checking=false;
  if(base&&active){
   if(base>active.saved.base){save(null);return}
   save({...active.saved,date});return;
  }
  preview();
 }
 function eventForm(){
  mode='event';
  form.innerHTML='<label>Jour<select style="max-width:72%">'+options.join('')+'</select></label><label>Supplément (kcal)<input type="number" placeholder="500" inputmode="numeric" min="1" step="1" style="width:7em"></label>';
  const sel=form.querySelector('select'),input=form.querySelector('input'),a=draft(0),b=draft(7);
  if(a?.day>today)sel.value=String(a.day);
  else if(b)sel.value=String(7+b.day);
  sel.onchange=()=>{const v=draft(+sel.value);if(v?.day===+sel.value%7)input.value=v.amount;preview()};
  input.oninput=preview;sel.onchange();
 }
 main.querySelector('#eq-event').onclick=eventForm;
 main.querySelector('#eq-prev').onclick=()=>{mode='prev';form.replaceChildren();preview()};
 eventForm();load();
}

window.NK_REPAS_BILAN={adjusted,day,heading,dashboard,bind};
})();
