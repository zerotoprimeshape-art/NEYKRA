/* Lot 25 — réconciliation des écritures absolues, sans supposer qu'une réponse perdue signifie un échec. */
(function(root){
'use strict';
const has=(x,k)=>Object.prototype.hasOwnProperty.call(x||{},k);
function normal(v){return v==null||v===''?'':typeof v==='number'&&Number.isFinite(v)?v:v;}
function equal(a,b){a=normal(a);b=normal(b);return a===b||(typeof a==='number'&&typeof b==='number'&&Math.abs(a-b)<1e-8);}
function decision(remote,wanted,bases){
 if(equal(remote,wanted))return 'done';
 return Array.isArray(bases)&&bases.some(b=>equal(remote,b))?'write':'conflict';
}
function cellule(d,p,x){
 if(!d||d.semaine!==p.sem)return null;
 const s=d.donnees?.[p.s];if(!s||s.cloturePartielle||s.semaine!==p.sem)return null;
 const e=s.exos?.find(e=>e.e===x.e);if(!e||!['reps','kg','rem'].includes(x.c))return null;
 if(x.nom!=null&&e.nom!==x.nom)return null;
 if(x.c==='rem')return {value:e.remarque??''};
 const sr=e.series?.[x.n];if(!sr||x.serie!=null&&sr.n!==x.serie)return null;
 return {value:sr[x.c]??''};
}
function training(d,p){
 if(!d||d.semaine!==p.sem)return {state:'closed',items:[]};
 if(!d.donnees?.[p.s]||d.donnees[p.s].cloturePartielle)return {state:'conflict',items:[]};
 if(!Array.isArray(p.cells)||!p.cells.length)return {state:'conflict',items:[]};
 const items=[];
 for(const x of p.cells){const c=cellule(d,p,x);if(!c)return {state:'conflict',items:[]};
 const state=decision(c.value,x.v,has(x,'avant')?[x.avant]:[]);
 // L'absence de référence (ancienne file) ne permet jamais d'écraser une valeur distante.
 if(state==='conflict')return {state,items:[],remote:c.value,local:x.v};
 if(state==='write')items.push({e:x.e,n:x.n,c:x.c,v:x.v});}
 return {state:items.length?'write':'done',items};
}
function tracking(d,p){
 if(!d||d.sem!==p.sem)return {state:'closed'};
 const i=d.champs?.findIndex(x=>x.c===p.c);
 if(i==null||i<0||!Array.isArray(d.v?.[p.j])||d.pause)return {state:'conflict'};
 const ch=d.champs[i];if(p.type!=null&&p.type!==ch.y)return {state:'conflict'};
 const value=d.v[p.j][i];
 return {state:decision(value,p.brute,p.bases||[]),remote:value,local:p.brute};
}
function archive(storage,key,p){try{const old=JSON.parse(storage.getItem(key)||'[]');if(!Array.isArray(old))return false;storage.setItem(key,JSON.stringify(old.concat(p)));return true;}catch(_){return false;}}
function durable(storage,key,value,empty){try{const raw=empty?null:JSON.stringify(value);
 if(storage.getItem(key)!==raw){
   if(empty)storage.removeItem(key);else storage.setItem(key,raw);
 }
 return storage.getItem(key)===raw;}catch(_){return false;}}
function retryable(e){return !e?.err||['RESEAU','STOCKAGE','TIMEOUT','OCCUPE'].includes(e.err);}
function locked(scope,fn){const nav=typeof navigator==='undefined'?null:navigator;return nav?.locks?.request?nav.locks.request('neykra-sync:'+scope,fn):Promise.resolve().then(fn);}
function collect(storage,scope,week){
 if(!scope)return [];
 const out=[],prefixes=[['Logbook','nk_pending:'+scope],['Tracking','nk_trk:envois:'+scope+':'],['Repas','nk_repas:envois:'+scope+':']];
 try{
  for(let i=0;i<storage.length;i++){
   const k=storage.key(i);if(!k)continue;
   const hit=prefixes.find(([type,p])=>type==='Logbook'?(k===p||k.startsWith(p+':')):k.startsWith(p));
   if(!hit)continue;
   let data;try{data=JSON.parse(storage.getItem(k)||'null');}catch(_){continue;}
   const entries=Array.isArray(data)?data:Object.values(data||{});
   for(const p of entries){if(!p||typeof p!=='object')continue;
    const sem=Number(String(p.sem||'').match(/\d+/)?.[0]||0);
    const archive=k.endsWith(':conflits')||k.includes(':cloture:')||(sem&&week&&sem!==week);
    if(archive||p.bloque)out.push({type:hit[0],semaine:sem||null,etat:archive?'archivé / ancienne semaine':'conflit',saisie:p});
   }
  }
 }catch(_){}
 return out;
}
const api={collect,normal,equal,decision,cellule,training,tracking,archive,durable,retryable,locked};
root.NK_SYNC=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
