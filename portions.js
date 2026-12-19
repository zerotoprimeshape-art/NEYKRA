/* Portions personnelles : apprentissage local par compte, à partir des saisies confirmées. */
(function(root){
  'use strict';
  const PREFIX='nk_portions_v1:', MAX=1200, AGE=180*86400000, WINDOW=10;
  function qte(v){const s=String(v??'').trim().replace(',','.');if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s))return null;const n=Number(s);return Number.isFinite(n)&&n>0&&n<=5000?n:null;}
  function identite(sem,jour,m,n,j){const date=jour?.date;return JSON.stringify([String(sem),typeof date==='string'?date:String(j),Number(m),Number(n)]);}
  function valide(x,now){return x&&typeof x.id==='string'&&typeof x.nom==='string'&&x.nom.length>0&&x.nom.length<=300&&qte(x.q)!==null&&Number.isFinite(x.t)&&x.t>=now-AGE&&x.t<=now;}
  function nettoie(l,now){if(!Array.isArray(l))return [];const uniques=new Map();l.filter(x=>valide(x,now)).sort((a,b)=>a.t-b.t).forEach(x=>uniques.set(x.id,{id:x.id,nom:x.nom,q:qte(x.q),t:x.t}));return [...uniques.values()].sort((a,b)=>a.t-b.t).slice(-MAX);}
  function suggestion(l,nom,now=Date.now()){
    const last=nettoie(l,now).filter(x=>x.nom===nom).slice(-WINDOW);
    if(last.length<WINDOW)return null;
    const counts=new Map();last.forEach(x=>counts.set(x.q,(counts.get(x.q)||0)+1));
    const top=[...counts].sort((a,b)=>b[1]-a[1])[0];
    return top[1]>=6?top[0]:null;
  }
  function store(storage,scope,clock=Date.now){
    const key=typeof scope==='string'&&scope.length>=32?PREFIX+scope:null;
    function read(){if(!key)return [];try{return nettoie(JSON.parse(storage.getItem(key)||'[]'),clock());}catch(_){return [];}}
    function write(l){if(!key)return false;try{storage.setItem(key,JSON.stringify(nettoie(l,clock())));return true;}catch(_){return false;}}
    function record(id,nom,q,onlyExisting=false){
      const n=qte(q);if(!key||typeof id!=='string'||typeof nom!=='string'||!nom||n===null)return false;
      const l=read(),old=l.find(x=>x.id===id);if(onlyExisting&&!old)return false;
      return write(l.filter(x=>x.id!==id).concat({id,nom,q:n,t:old?.t??clock()}));
    }
    function remove(id){const l=read();if(!l.some(x=>x.id===id))return false;return write(l.filter(x=>x.id!==id));}
    return {proposer:nom=>suggestion(read(),nom,clock()),enregistrer:(id,nom,q)=>record(id,nom,q),corriger:(id,nom,q)=>record(id,nom,q,true),retirer:remove,observation:id=>read().find(x=>x.id===id)||null,restaurer:x=>{if(!valide(x,clock()))return false;return write(read().filter(y=>y.id!==x.id).concat(x));},effacer(){if(!key)return false;try{storage.removeItem(key);return true;}catch(_){return false;}}};
  }
  // Une suggestion ne provoque jamais une insertion automatique.
  function selection(value,suggested,proposal){
    const v=suggested?'':String(value??'');
    if(v.trim())return {value:v,suggested:false,auto:true};
    const q=qte(proposal);return {value:q===null?'':String(q),suggested:q!==null,auto:false};
  }
  const api={qte,identite,suggestion,store,selection};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NK_PORTIONS=api;
})(typeof window!=='undefined'?window:globalThis);
