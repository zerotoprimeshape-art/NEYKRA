/* Lot 16 : contrôles déterministes et restauration journalisée. */
(function(root){
'use strict';
function qte(q){
 if(typeof q==='number')return Number.isFinite(q)&&q>0&&q<=5000?q:null;
 const m=String(q??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|ml|cl|dl|l|gelules?|capsules?|comprimes?|unites?|cachets?|sachets?)?$/i);
 if(!m)return null;const u=(m[2]||'').toLowerCase(),f={kg:1000,cl:10,dl:100,l:1000}[u]||1;
 return qte(Math.round(Number(m[1].replace(',','.'))*f*1e6)/1e6);
}
function row(x){const n=Number(x?.n),q=qte(x?.q),a=x?.a,note=String(x?.note||'');return Number.isInteger(n)&&n>=0&&n<=9&&typeof a==='string'&&a.length&&q!==null&&note.length<=80?{n,a,q,note}:null;}
function snap(s){if(!s||!Array.isArray(s.items))return null;const rows=s.items.map(row);if(rows.some(x=>!x)||new Set(rows.map(x=>x.n)).size!==rows.length)return null;return {recette:String(s.recette||''),items:rows.sort((a,b)=>a.n-b.n)};}
const equal=(a,b)=>!!a&&!!b&&JSON.stringify(a)===JSON.stringify(b);
function section(d,j,m){return snap(d?.jours?.[j]?.sections?.[m]);}
function expectedRow(s,n,aliment,q,note){if(!s)return null;const items=s.items.filter(x=>x.n!==n);if(aliment){const r=row({n,a:aliment,q,note});if(!r)return null;items.push(r);}return snap({recette:s.recette,items});}
function target(s,n,aliment,q,note){if(!s)return false;const x=s.items.find(x=>x.n===n);return aliment?equal(x,row({n,a:aliment,q,note})):!x;}
function sameOther(a,b,n){return !!a&&!!b&&equal(a.items.filter(x=>x.n!==n),b.items.filter(x=>x.n!==n));}
function slot(s,p,libre){
 if(!s)return {kind:'conflict'};
 const e=p.edit,wanted=row({n:p.n??libre,a:e.aliment,q:e.q,note:e.note});
 if(!wanted)return {kind:'full'};
 const old=s.items.find(x=>x.n===wanted.n);
 if(p.n!=null&&old)return {kind:equal(old,wanted)?'done':'conflict',n:wanted.n};
 if(old)return {kind:'conflict'};
 if(p.copie&&p.premier&&(s.items.length||s.recette))return {kind:'conflict'};
 return {kind:'write',n:wanted.n};
}
function copyState(d,j,blocs){
 if(!d?.jours?.[j]||d.validations?.[j])return null;
 const pending=[],done=[];
 for(const b of blocs){
  const cur=section(d,j,b.m),want=snap({items:b.items.map((x,n)=>({n,a:x.aliment,q:x.q,note:x.note||''}))});
  if(!cur||!want||!want.items.length)return null;
  if(equal(cur,want))done.push(b);
  else if(!cur.items.length&&!cur.recette)pending.push(b);
  else return null;
 }
 return {pending,done};
}
function undo(sem,j,m,before,after,kind,now=Date.now()){
 if(!before||!after||equal(before,after))return null;
 return {sem,j,m,before,checkpoint:after,kind,until:now+90000,started:false,pending:null};
}
function next(u){
 const cur=u.checkpoint,b=u.before;
 if(equal(cur,b))return null;
 if(cur.recette!==b.recette){
  if(b.recette)return {a:'repas_recette',recette:b.recette,expect:null};
  return {a:'repas_vider',expect:{recette:'',items:[]}};
 }
 // Restaurer d'abord les anciennes lignes ; effacer ensuite les lignes excédentaires.
 for(const x of b.items){if(!equal(cur.items.find(y=>y.n===x.n),x))return {a:'repas_ecrire',n:x.n,aliment:x.a,q:x.q,note:x.note,expect:expectedRow(cur,x.n,x.a,x.q,x.note)};}
 const extra=cur.items.find(x=>!b.items.some(y=>y.n===x.n));
 return extra?{a:'repas_ecrire',n:extra.n,aliment:'',q:'',note:'',expect:expectedRow(cur,extra.n,'','','')}:null;
}
function reconcile(u,current){
 if(equal(current,u.before))return 'done';
 if(u.pending?.expect&&equal(current,u.pending.expect)){u.checkpoint=current;u.pending=null;return 'continue';}
 if(equal(current,u.checkpoint))return 'continue';
 return 'conflict';
}
async function restore(u,{read,send,save,update,active}){
 let d=await read();if(!active()||d.semaine!==u.sem||d.validations?.[u.j])throw {err:'ANNULATION_CONFLIT'};
 let current=section(d,u.j,u.m),status=reconcile(u,current);if(status==='conflict')throw {err:'ANNULATION_CONFLIT'};
 if(status==='done'){update(d.jours[u.j]);return;}
 if(!save(u))throw {err:'ANNULATION_STOCKAGE'};
 for(let i=0;i<24;i++){
  if(!active())throw {err:'ANNULATION_CONFLIT'};
  let step=next(u);if(!step)return;
  // Journal durable avant toute mutation. Une réponse perdue se réconcilie à la prochaine lecture.
  u.pending=step;if(!save(u))throw {err:'ANNULATION_STOCKAGE'};
  const {expect,...action}=step;
  const r=await send({...action,sem:u.sem,j:u.j,m:u.m});
  if(!active())throw {err:'ANNULATION_CONFLIT'};
  const got=snap(r?.jour?.sections?.[u.m]);
  if(!got||(expect?!equal(got,expect):got.recette!==u.before.recette))throw {err:'ANNULATION_CONFLIT'};
  u.checkpoint=got;u.pending=null;update(r.jour);
  if(!save(u))throw {err:'ANNULATION_STOCKAGE'};
  if(equal(got,u.before))return;
  // Relecture entre deux mutations pour détecter les modifications concurrentes.
  d=await read();if(!active()||d.semaine!==u.sem||d.validations?.[u.j]||!equal(section(d,u.j,u.m),u.checkpoint))throw {err:'ANNULATION_CONFLIT'};
 }
 throw {err:'ANNULATION_CONFLIT'};
}
const api={qte,row,snap,equal,section,expectedRow,target,sameOther,slot,copyState,undo,next,reconcile,restore};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NK_REPAS_SAFE=api;
})(typeof window!=='undefined'?window:globalThis);
