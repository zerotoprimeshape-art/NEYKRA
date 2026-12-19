/* Coach-only local encryption; raw 256-bit key supplied only after server auth. */
(function(){
'use strict';
const FLAG='nk_coach_vault_required_v1', PREFIX='nk-vault-v1:';
const names=new Set(['nk_coach_gestion_v1','nk_coach_rappels_v1','nk_coach_diagnostics_scribe','nk_securite_reprise','nk_coach_sel']);
const scoped=k=>names.has(k)||k.startsWith('nk_rep_');
const enc=new TextEncoder(),dec=new TextDecoder();
let key=null,values=new Map(),pending=Promise.resolve(),failure=null,epoch=0;
function required(){try{return localStorage.getItem(FLAG)==='1'}catch(e){return true}}
function binTo64(a){let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)}
function from64(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0))}
async function seal(value, context, k=key){
 if(!k)throw Error('Coffre verrouillé');
 const blob=value instanceof Blob, iv=crypto.getRandomValues(new Uint8Array(12));
 const payload=blob?await value.arrayBuffer():enc.encode(JSON.stringify(value));
 const kind=blob?'blob':'json',type=blob?value.type:'';
 const aad=enc.encode(JSON.stringify(['NEYKRA-VAULT-1',context,kind,type]));
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},k,payload);
 return {vault:1,iv,ciphertext,kind,type};
}
async function unseal(record,context,k=key){
 if(!k)throw Error('Coffre verrouillé');
 if(!record||record.vault!==1||!['blob','json'].includes(record.kind))throw Error('Enregistrement non chiffré');
 const aad=enc.encode(JSON.stringify(['NEYKRA-VAULT-1',context,record.kind,record.type]));
 const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:record.iv,additionalData:aad},k,record.ciphertext);
 return record.kind==='blob'?new Blob([raw],{type:record.type}):JSON.parse(dec.decode(raw));
}
const serialize=r=>PREFIX+JSON.stringify({...r,iv:binTo64(r.iv),ciphertext:binTo64(new Uint8Array(r.ciphertext))});
function deserialize(raw){const r=JSON.parse(raw.slice(PREFIX.length));return {...r,iv:from64(r.iv),ciphertext:from64(r.ciphertext).buffer}}
async function unlock(raw){
 if(!/^[a-f0-9]{64}$/.test(raw||''))throw Error('Clé du coffre absente');
 const seq=++epoch;
 const k=await crypto.subtle.importKey('raw',Uint8Array.from(raw.match(/../g),x=>parseInt(x,16)),{name:'AES-GCM'},false,['encrypt','decrypt']);
 const next=new Map(), keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(x=>x&&scoped(x));
 // Persist marker first; a partial migration is retried only after MFA/PIN.
 localStorage.setItem(FLAG,'1');
 for(const name of keys){
  const old=localStorage.getItem(name);if(old===null)continue;
  const value=old.startsWith(PREFIX)?await unseal(deserialize(old),'local:'+name,k):old;
  if(typeof value!=='string')throw Error('Coffre local invalide');
  if(!old.startsWith(PREFIX)){
   const record=await seal(value,'local:'+name,k), out=serialize(record);
   if(await unseal(record,'local:'+name,k)!==value)throw Error('Vérification migration');
   if(localStorage.getItem(name)!==old)throw Error('Stockage modifié dans un autre onglet');
   localStorage.setItem(name,out);
  }
  next.set(name,value);
 }
 if(seq!==epoch)throw Error('Connexion interrompue');
 key=k;values=next;failure=null;pending=Promise.resolve();
}
function lock(){++epoch;key=null;values.clear();}
const local={
 getItem(name){if(!scoped(name)||!required())return localStorage.getItem(name);return key?(values.get(name)??null):null;},
 setItem(name,value){
  if(!scoped(name)||!required()){localStorage.setItem(name,value);return Promise.resolve()}
  if(!key)throw Error('Coffre verrouillé');value=String(value);values.set(name,value);
  const k=key;
  const write=pending.then(async()=>{const r=await seal(value,'local:'+name,k);localStorage.setItem(name,serialize(r))});
  pending=write.catch(e=>{failure=e;});return write;
 },
 removeItem(name){
  if(!scoped(name)||!required()){localStorage.removeItem(name);return Promise.resolve()}
  if(!key)throw Error('Coffre verrouillé');values.delete(name);
  const write=pending.then(()=>localStorage.removeItem(name));pending=write.catch(e=>{failure=e;});return write;
 }
};
async function flush(){await pending;if(failure)throw failure}
window.NK_COACH_VAULT={required,unlock,lock,seal,unseal,local,flush,ready:()=>!!key,encrypted:r=>r?.vault===1};
})();
