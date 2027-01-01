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
function suggest(j,recipes){
 const total=vals(j.totaux),goal=vals(j.objectifs);
 if(!goal[0]||total[0]===null)return [];
 const budget=goal[0]-total[0],need=goal[1]&&total[1]!=null?Math.max(0,goal[1]-total[1]):0;
 const options=[],seen=new Set();
 for(const x of recipes){
  const [k,p]=vals(x.macros||x);
  if(!x.n||!(k>0)||p==null||p<0||k>budget||seen.has(x.n))continue;
  seen.add(x.n);
  const score=(need?Math.min(p/need,1)*2:0)+k/budget;
  options.push({x,score});
 }
 return options.sort((a,b)=>b.score-a.score).slice(0,3).map(a=>a.x);
}
async function ideas(c,j,days,esc,valid,api,busy,unit){
 const d=panel('Que puis-je encore manger ?',valid),body=d.querySelector('main');
 const t=vals(j.totaux),o=vals(j.objectifs);
 if(busy||!o[0]||t[0]==null||t[0]>=o[0]){
  body.textContent=busy?'Attends la fin de l’enregistrement des repas.':!o[0]||t[0]==null?'Total ou objectif calorique indisponible.':'Cible calorique atteinte. Aucune suggestion supplémentaire.';return;
 }
 body.innerHTML=balance(t,o)+'<p class="lib">Selon les repas renseignés, copies comprises.</p><div role="status">Recherche de portions adaptées…</div>';
 const out=body.querySelector('[role=status]');
 let recipes=[],online=false;
 try{recipes=JSON.parse(localStorage.getItem('nk_rcp_v3:'+c.scope)||'null')?.fiches||[]}catch{}
 const render=()=>{
  if(!d.open||!valid())return;
  const list=window.NK_PLATS?.liste(Array.isArray(recipes)?recipes:[])||[];
  const picks=suggest(j,list.concat(portions(days,unit)));
  out.innerHTML=(picks.length?picks.map(f=>'<article class="card"><strong>'+esc(f.titreCatalogue||f.n)+'</strong><div class="lib">'+(f.portion?esc(String(f.portion))+' · Déjà renseigné':'1 portion')+'</div>'+NK_NUTRITION.aliment(esc,f)+
   (f.ing?.length?'<details><summary>Ingrédients</summary>'+f.ing.map(i=>'<p>'+esc(i.al||'')+' · '+esc(String(i.q??''))+' '+esc(unit(i.al)||'g')+'</p>').join('')+'</details>':'')+'</article>').join(''):'<p>Aucune portion disponible ne correspond pour le moment.</p>')+
   '<p class="lib">'+(online?'':'Catalogue local · ')+'Vérifie les ingrédients dans Mes recettes. Aucun ajout automatique.</p>';
 };
 render();
 try{
  const result=await api({a:'recettes_liste'},18000);
  if(Array.isArray(result?.fiches)){recipes=result.fiches;online=true;render()}
 }catch{/* les dernières fiches locales restent consultables */}
}
function bind(v,c,j,days,total,esc,valid,refresh,api,busy,unit){
 const t=vals(total),o=vals(j.objectifs);
 v.querySelectorAll('.rj-dashboard .nt-macro b').forEach((el,i)=>{
  if(t[i]==null||!o[i])return;
  const value=el.textContent;
  el.className='rj-ring';
  el.innerHTML=arc(t[i]/o[i],'var(--nt-line,var(--nt-accent))');
  el.append(document.createTextNode(value));
  if(value.length>5||el.scrollWidth>el.clientWidth+1)el.classList.add('rj-wide');
 });
 v.querySelector('#rj-time').onclick=()=>hours(c,days,esc,valid,refresh);
 v.querySelector('#rj-food').onclick=()=>ideas(c,j,days,esc,valid,api,busy,unit);
}
window.NK_REPAS_BILAN={day,heading,dashboard,bind};
})();
