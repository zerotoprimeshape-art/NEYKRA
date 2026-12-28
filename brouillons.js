/* Lot 26 : brouillons explicites par compte et semaine ; aucune écriture réseau depuis la restauration. */
(function(root){
'use strict';
const kinds=['logbook','tracking','repas','recette','mesures'];
const blank=()=>({version:1,drafts:{},nav:null});
function create(store,now=()=>Date.now()){
 let scope='',week=0;
 const key=()=>scope&&week?'nk_brouillons26:'+scope+':'+week:'';
 function context(s,w){scope=typeof s==='string'?s:'';week=Number(String(w||'').match(/\d+/)?.[0]||0);}
 function load(){try{const k=key(),v=k?JSON.parse(store.getItem(k)||'null'):null;return v?.version===1&&v.drafts&&typeof v.drafts==='object'&&!Array.isArray(v.drafts)?v:blank();}catch(_){return blank();}}
 function put(v){try{const k=key();if(!k)return false;const raw=JSON.stringify(v);if(raw.length>160000)return false;if(store.getItem(k)!==raw){
   store.setItem(k,raw);
   if(store.getItem(k)!==raw)return false;
   root.NK_PRIVATE?.state?.signal?.();
  }
  return true;}catch(_){return false;}}
 const ident=(kind,id)=>kind+':'+String(id);
 function save(kind,id,data,where){
  if(!kinds.includes(kind)||typeof id!=='string'||id.length>500||!data||typeof data!=='object')return false;
  const s=load(),k=ident(kind,id);
  if(!s.drafts[k]&&Object.keys(s.drafts).length>=80)return false;
  delete s.drafts[k];s.drafts[k]={kind,id,data,where:where||{},date:now()};return put(s);
 }
 function get(kind,id){return load().drafts[ident(kind,id)]||null;}
 function remove(kind,id){const s=load();if(!s.drafts[ident(kind,id)])return true;delete s.drafts[ident(kind,id)];return put(s);}
 function list(){return Object.values(load().drafts).reverse().filter(d=>d&&kinds.includes(d.kind)).sort((a,b)=>b.date-a.date);}
 function remember(where){if(!where?.tab||where.tab==='aujourdhui')return false;const s=load();s.nav={...where,date:now()};return put(s);}
 function nav(){return load().nav;}
 return {context,get,save,remove,list,remember,nav,key};
}
const same=(a,b)=>String(a??'')===String(b??'');
function decision(base,d){return !d?'none':same(base,d.value)?'applied':same(base,d.base)?'restore':'conflict';}
const core={create,decision};if(typeof module!=='undefined'&&module.exports)module.exports=core;
if(typeof window==='undefined')return;
let engine;try{engine=create(localStorage);}catch(_){return;}
function warning(){const t=document.querySelector('#toast');if(t){t.textContent='Brouillon non sauvegardé : stockage local indisponible.';t.hidden=false;clearTimeout(warning.t);warning.t=setTimeout(()=>t.hidden=true,4500);}}
function save(...args){const ok=engine.save(...args);if(!ok)warning();return ok;}
function field(el,kind,id,where){
 if(!el||el.disabled||!engine.key()||el.dataset.nkDraftBound)return;
 el.dataset.nkDraftBound='1';
 let base=el.value;const d=engine.get(kind,id),state=decision(base,d?.data);
 const signal=document.createElement('span');signal.className='lib';signal.style.cssText='display:block;grid-column:1/-1;margin-top:3px';
 let pending=d;
 function clearNote(){signal.remove();}
 function restore(){
  if(!pending)return;
  el.value=pending.data.value;
  el.closest('details')?.setAttribute('open','');
  signal.replaceChildren(document.createTextNode('Brouillon local restauré · non envoyé '));
  const b=document.createElement('button');b.type='button';b.className='s';b.style.cssText='min-height:36px;margin-left:4px';b.textContent='Enregistrer';b.onclick=()=>el.dispatchEvent(new Event('change',{bubbles:true}));signal.append(b);
  const x=document.createElement('button');x.type='button';x.className='s';x.style.cssText='min-height:36px;margin-left:4px';x.textContent='Ignorer';x.onclick=()=>{el.value=base;engine.remove(kind,id);pending=null;clearNote();};signal.append(x);
 }
 if(state==='restore'){el.after(signal);restore();}
 else if(state==='conflict'){
  el.after(signal);signal.append(document.createTextNode('La valeur a changé entre-temps. Ton brouillon est gardé. '));
  const b=document.createElement('button');b.type='button';b.className='s';b.textContent='Reprendre mon brouillon';b.onclick=()=>{if(confirm('Reprendre cette saisie locale à partir de la nouvelle valeur affichée ? Aucun envoi automatique.')){restore();save(kind,id,{base,value:el.value},where);}};signal.append(b);
  const x=document.createElement('button');x.type='button';x.className='s';x.textContent='Ignorer';x.onclick=()=>{engine.remove(kind,id);pending=null;clearNote();};signal.append(x);
 }else if(state==='applied'){engine.remove(kind,id);}
 el.addEventListener('input',()=>{
  if(same(el.value,base)){engine.remove(kind,id);pending=null;clearNote();return;}
  pending={data:{base,value:el.value}};save(kind,id,pending.data,where);
 });
 // Le gestionnaire métier décide si l'écriture a été journalisée ; le brouillon n'est pas auto-envoyé.
 el.addEventListener('change',()=>{setTimeout(()=>{if(!engine.get(kind,id))clearNote();},0);});
}
root.NK_DRAFT={...engine,save,field,decision};
})(typeof window!=='undefined'?window:globalThis);
