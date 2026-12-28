// Périmètre figé avant tout chargement de préférences, y compris via un lien personnel.
(function(w){
'use strict';
const current=()=>{try{return JSON.parse(localStorage.getItem('nk_token'))||''}catch{return ''}};
const account=/[?#&]k=([A-Za-z0-9]{32,128})(?:[&#]|$)/.exec(location.search+location.hash)?.[1]||current();
const key=k=>k+':'+(account||'visitor');
let switched=false;
function check(){
 if(!account||current()===account||switched)return;
 switched=true;
 document.documentElement.replaceChildren();
 const p=document.createElement('p');
 p.textContent='Compte changé dans un autre onglet. Rouvre ton lien personnel pour continuer.';
 document.documentElement.append(p);
}
w.addEventListener('storage',e=>{if(!e.key||e.key==='nk_token')check()});
w.addEventListener('pageshow',check);
const same=t=>!!t&&!switched&&t===account&&current()===t;
w.NK_PRIVATE={key,same};
})(window);

// Sauvegarde par compte. Aucun jeton, fichier, plan calculé ou ordre d’écriture dans l’enveloppe.
(function(w){
'use strict';
const eq=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const keys=(...all)=>[...new Set(all.flatMap(x=>Object.keys(x||{})))];
const sameFields=(a,b)=>keys(a,b).every(k=>eq(a[k],b[k]));
function combine(base,left,right,id,depth=0){
 if(eq(left,right)||eq(base,right))return left;
 if(eq(base,left))return right;
 if(depth>10)throw Error('conflict');
 if(object(left)&&object(right)&&(object(base)||base===undefined)){
   const out=Object.create(null);
   for(const k of keys(base,left,right)){
     if(['__proto__','constructor','prototype'].includes(k))throw Error('invalid');
     const v=combine(base?.[k],left[k],right[k],id,depth+1);
     if(v!==undefined)out[k]=v;
   }
   return out;
 }
 if(Array.isArray(left)&&Array.isArray(right)&&(!base||Array.isArray(base))){
   const all=[...left,...right,...(base||[])];
   if(all.every(x=>typeof x==='string')&&!id.startsWith('drafts')&&id!=='align'){
     const a=new Set(left),b=new Set(right),c=new Set(base);
     return [...new Set([...right,...left])].filter(x=>!c.has(x)||a.has(x)&&b.has(x));
   }
   if(all.every(x=>object(x)&&typeof x.id==='string')||id==='align'&&all.every(Array.isArray)){
     const index=rows=>Object.fromEntries((rows||[]).map(x=>[Array.isArray(x)?x[0]:x.id,x]));
     return Object.values(combine(index(base),index(left),index(right),id,depth+1));
   }
 }
 throw Error('conflict');
}
const enc=new TextEncoder(),dec=new TextDecoder();
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
function ascii(b){let s='';for(let i=0;i<b.length;i+=16000)s+=String.fromCharCode(...b.subarray(i,i+16000));return btoa(s)}
async function seal(data,secret){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,enc.encode(JSON.stringify(data)));
 const buf=new Uint8Array(12+cipher.byteLength);buf.set(iv);buf.set(new Uint8Array(cipher),12);
 return ascii(buf);
}
async function open(data,secret){
 if(!data)return {};
 const b=bytes(data),v=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},secret,b.slice(12))));
 if(!object(v)||v.v!==1||!object(v.items))throw Error('invalid');
 return v.items;
}
const names={
 fav:'Recettes favorites',courses:'Liste de courses',portions:'Portions habituelles',regular:'Régularité',
 months:'Bilan mensuel',training:'Calendrier de training',title:'Titre des photos',align:'Comparaison des photos',
 sports:'Préférences sportives',tools:'Calculateurs',docs:'Fiches favorites',recent:'Fiches récentes',drafts:'Brouillons',position:'Séance'
};
async function start(token,api,ready,notify,week){
 if(!w.NK_PRIVATE.same(token)||!ready())return;
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(token))),b=>b.toString(16).padStart(2,'0')).join('');
 const reg='nk_regularite_v1:'+hash,ph='nk_bilan18:'+hash,ms='nk_construction_v1:'+hash;
 const storage=localStorage,scope=k=>k+':'+token;
 const active=()=>w.NK_PRIVATE.same(token)&&ready();
 if(!active())return;
 const cfg='nk_cloud2:'+hash;
 const map={fav:scope('nk_rcp_fav_v3'),courses:scope('nk_courses_v2'),portions:scope('nk_portions_v1'),
   regular:reg,months:reg+':mensuel23',training:reg+':training28',title:'nk_ph_titre'+ph,align:'nk_ph_align_v1:'+ph,
   sports:scope('nk_sports_v1'),tools:scope('nk_outils'),docs:scope('nk_phy_fav'),recent:scope('nk_phy_recent')};
 const prefs='theme_v3 progression_v3 son lex_taille zoom_consigne plan_zoom repas_zoom confort_nuit acc_reduire_v1 corr_vit phy_zoom sante_zoom'.split(' ');
 for(const n of [...prefs,...'kn_vus kn_jour kn_rep kn_try kn_lus kn_seed dc_vus msg_vus plan_mode rcp_cat_v3 succes_ouverts_v3 rang_v2'.split(' ')])map[n]=scope('nk_'+n);
 const raw=new Set(prefs.concat(['rang_v2','rcp_cat_v3']));
 const get=k=>storage.getItem(k);
 const json=k=>JSON.parse(get(k)||'null');
 // Un choix local antérieur reste prioritaire. Ne jamais fabriquer une signature.
 const allowed=()=>w.NK_RGPD?.suiviAutorise?.(token)===true;
 const consent=()=>allowed()&&get(cfg+':choice')!=='no'?'yes':'no';
 let base=json(cfg)||{},busy=false,conflicts={},dirty=true,restored=false,stopped=false,problem='',next=0,tries=0,last=0;
 const memo={};
 function fields(){
   const wk=Number(String(week()).match(/\d+/)?.[0]);
   for(const id of Object.keys(map))if(id.startsWith('drafts')&&id!=='drafts'+wk)delete map[id];
   for(const id of Object.keys(base))if(id.startsWith('drafts')&&id!=='drafts'+wk)delete base[id];
   if(wk>0&&wk<=104)map['drafts'+wk]=scope('nk_brouillons26')+':'+wk;
   for(let i=0;i<storage.length;i++){
     const k=storage.key(i),prefix='nk_flux_v1:'+ms+':';
     if(k?.startsWith(prefix)&&/^[\p{L}0-9 _-]{0,40}$/u.test(k.slice(prefix.length)))map['flux_'+k.slice(prefix.length)]=k;
   }
 }
 function scan(){
   fields();
   const out={};
   for(const [id,k] of Object.entries(map)){
     const s=get(k);if(s===null)continue;
     if(memo[id]?.s===s){out[id]=memo[id].v;continue}
     let v=raw.has(id)?s:JSON.parse(s);
     if(id==='courses'){const {jours,manual,coches,retires}=v;
       if(!base.courses&&!manual.length&&!coches.length&&!retires.length&&jours?.length===v.plan?.length)continue;
       v={jours,manual,coches,retires}}
     if(id.startsWith('drafts')){
       const drafts=Object.fromEntries(Object.entries(v.drafts||{}).filter(([,d])=>['logbook','tracking','repas','recette','mesures'].includes(d?.kind)));
       v={version:1,drafts,nav:null};
     }
     if(JSON.stringify(v).includes(token)||/data:(image|video)\//i.test(s))throw Error('private');
     out[id]=v;memo[id]={s,v};
   }
   return out;
 }
 function apply(id,value){
   if(!active()||!Object.hasOwn(map,id))throw Error('session');
   const k=map[id];
   if(value===undefined){storage.removeItem(k);return}
   if(id.startsWith('drafts'))value={...value,nav:json(k)?.nav||null};
   if(id==='courses'){const old=json(k);value={...value,v:1,plan:old?.plan||null,date:old?.date||0}}
   const s=raw.has(id)?String(value):JSON.stringify(value);
   storage.setItem(k,s);
   if(id==='theme_v3'||id==='progression_v3')w.dispatchEvent(new StorageEvent('storage',{key:k,newValue:s}));
 }
 function status(){
   if(stopped||!active())return 'À vérifier';
   if(consent()==='no')return 'Local';
   if(Object.keys(conflicts).length)return 'À vérifier';
   if(problem)return problem;
   if(!busy&&!dirty)try{dirty=!sameFields(scan(),base)}catch(e){return 'À vérifier'}
   if(busy||dirty)return 'En attente';
   return '';
 }
 function changed(){notify()}
 function fail(e){
   dirty=true;tries++;problem=e?.message==='private'?'À vérifier':'À réessayer';
   next=Date.now()+(e?.err==='SYNC_CONFLICT'?500:Math.min(180000,2000*2**Math.min(7,tries)));
 }
 async function run(force=false){
   if(!active()||stopped||busy||consent()!=='yes'||navigator.onLine===false||(!force&&(Date.now()<next||Object.keys(conflicts).length)))return;
   busy=true;changed();
   try{
     const r=await api({a:'prive_v1',op:'read'},35000);
     if(!active()||stopped||consent()!=='yes')return;
     if(!r?.ok||!r.key||!r.rev)throw Error('read');
     const secret=await crypto.subtle.importKey('raw',bytes(r.key),'AES-GCM',false,['encrypt','decrypt']);
     const server=await open(r.data,secret);
     if(!active()||stopped||consent()!=='yes')return;
     
     for(const id of Object.keys(server))if(/^flux_[\p{L}0-9 _-]{0,40}$/u.test(id))map[id]='nk_flux_v1:'+ms+':'+id.slice(5);
     let updated=false;const local=scan(),merged={...server},rejected={},record={...base};
     for(const id of Object.keys(map)){
       const l=local[id],b=base[id],s=server[id];
       try{
         const v=(l===undefined&&s!==undefined)?s:combine(b,l,s,id);
         if(!eq(v,l)){apply(id,v);restored=true;updated=true}
         if(v===undefined)delete merged[id];else merged[id]=v;
       }catch(e){if(e.message!=='conflict')throw e;rejected[id]={l,s,rev:r.rev}}
     }
     conflicts=rejected;
     if(!sameFields(merged,server)){
       const data=await seal({v:1,items:merged},secret);
       if(!active()||stopped||consent()!=='yes')return;
       if(data.length>1800000)throw Error('limit');
       const saved=await api({a:'prive_v1',op:'save',rev:r.rev,data},45000);
       if(!saved?.ok)throw saved||Error('write');
       if(!active()||stopped||consent()!=='yes')return;
     }
     for(const id of Object.keys(map))if(!rejected[id])record[id]=merged[id];
     storage.setItem(cfg,JSON.stringify(record));base=JSON.parse(JSON.stringify(record));
     dirty=!sameFields(scan(),base);last=Date.now();problem='';tries=0;next=last+2200;
     if(updated)w.dispatchEvent(new Event('nk-prive-restaure'));
   }catch(e){fail(e)}finally{
     busy=false;changed();
     if(dirty&&!Object.keys(conflicts).length)signal();
   }
 }
 function tick(){
   if(stopped||!active()||busy||consent()==='no'||document.hidden)return;
   try{
     const diff=!sameFields(scan(),base);
     if(diff!==dirty||diff&&Date.now()<next){dirty=diff;changed()}
     if(dirty&&Date.now()<next)signal();
     else if(dirty||Date.now()-last>300000)void run();
   }catch(e){fail(e);changed()}
 }
 function resolve(id,useServer){
   if(!active()||busy||consent()!=='yes')return;
   const pair=conflicts[id];if(!pair||!eq(scan()[id],pair.l))return run(true);
   if(useServer){apply(id,pair.s);restored=true;w.dispatchEvent(new Event('nk-prive-restaure'))}
   base[id]=pair.s;storage.setItem(cfg,JSON.stringify(base));delete conflicts[id];dirty=true;
   return run(true);
 }
 function detail(line,close){
   const button=(label,fn)=>{const b=line('button',label);b.className='s';b.style.cssText='display:block;width:100%;margin:8px 0;min-height:44px';b.onclick=()=>{fn();close()}};
   line('h3','Sauvegarde privée');
   if(!allowed()){
     line('p','La sauvegarde attend la validation du suivi sur le compte client.');
   }else if(consent()==='no'){
     line('p','Sauvegarde en pause sur cet appareil.');
     button('Reprendre la sauvegarde',()=>{storage.removeItem(cfg+':choice');next=0;dirty=true;changed();run(true)});
   }else{
     line('p',status()||'Sauvegarde automatique chiffrée à jour. Les envois de photos et les saisies non validées restent à vérifier avant de changer de téléphone.');
     if(restored)line('p','Données récupérées. Rouvre les rubriques concernées pour actualiser leur affichage.');
     for(const id of Object.keys(conflicts)){
       line('h4',names[id]||(id.startsWith('drafts')?'Brouillons':id.startsWith('kn_')?'Connaissances':id));
       line('p','Deux versions différentes. Quelle version conserver pour cette rubrique ?');
       button('Cet appareil',()=>resolve(id,false));button('Mon compte',()=>resolve(id,true));
     }
     button('Synchroniser maintenant',()=>run(true));
     button('Mettre en pause sur cet appareil',()=>{storage.setItem(cfg+':choice','no');changed()});
   }
 }
 let wake;
 function signal(){
   if(stopped||!active()||consent()!=='yes'||document.hidden)return;
   clearTimeout(wake);
   wake=setTimeout(tick,Math.max(650,next-Date.now()+10));
 }
 const events=['input','change','click','storage'];
 for(const ev of events)w.addEventListener(ev,signal,true);
 const stop=()=>{
   stopped=true;clearTimeout(wake);clearInterval(timer);
   for(const ev of events)w.removeEventListener(ev,signal,true);
   w.NK_PRIVATE.state=null;
 };
 // Filet de sécurité pour les mutations silencieuses, sans scruter chaque frappe.
 const timer=setInterval(tick,60000);
 w.addEventListener('nk-acces-revoque',stop,{once:true});
 w.addEventListener('online',()=>run(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(consent()==='yes'&&!busy&&active()&&!stopped)try{if(!sameFields(scan(),base))run()}catch(e){fail(e)}}else if(Date.now()-last>30000)run();else signal()});
 let permitted=allowed();
 function checkAccess(){
   const ok=allowed();
   if(permitted===ok||stopped)return;
   permitted=ok;next=0;dirty=true;changed();
   if(ok)void run(true);
 }
 const state={signal,saving:()=>busy,status,detail,run,resolve,stop,tick,checkAccess,msPending:()=>{const m=json(ms+':cloud1');return !!(w.NK_RGPD?.mindsetAutorise?.()&&m?.dirty)}};
 w.NK_PRIVATE.state=state;
 if(consent()==='yes')await run();else{last=Date.now();changed()}return state;
}
w.NK_PRIVATE.start=start;
})(window);
