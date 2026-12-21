/* Sandbox only. No credentials, real requests, or access to client storage. */
(() => {
  const params = new URLSearchParams(location.search);
  const config = window.QA = {mode:params.get('state')||'active', variant:params.get('variant')||'a', calls:[], nav:[], ready:false, unexpected:[]};
  const fixed = new Date((config.mode==='normal'?'2026-12-21':'2026-12-19')+'T12:00:00+01:00').getTime(), RealDate=Date;
  window.Date=class extends RealDate {constructor(...a){super(...(a.length?a:[fixed]));}static now(){return fixed;}};
  const mem=new Map(),sessionMem=new Map();
  const storageOf=m=>({getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size;}});
  Object.defineProperty(window,'sessionStorage',{configurable:true,value:storageOf(sessionMem)});
  Object.defineProperty(window,'indexedDB',{configurable:true,value:{open(){throw Error('IndexedDB interdit en recette fictive');}}});
  Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>mem.has(String(k))?mem.get(String(k)):null,setItem:(k,v)=>mem.set(String(k),String(v)),removeItem:k=>mem.delete(String(k)),clear:()=>mem.clear(),key:i=>[...mem.keys()][i]??null,get length(){return mem.size;}}});
  config.storage=()=>Object.fromEntries(mem);
  localStorage.setItem('nk_token',JSON.stringify('FIXTURE-LOT07-NON-UTILISABLE'));
  localStorage.setItem('nk_son','0');
  localStorage.setItem('nk_splash_v2','1');
  if(config.mode!=='guide')localStorage.setItem('nk_tuto','1');
  window.NEKRA_API='/qa-fixture/never-real';
  window.NK_ACCESS_READY=()=>!['empty','login'].includes(config.mode);
  // Replace every JS fetch. Static resources still come from the local sandbox.
  window.fetch=async (url, opts={})=>{
    if(url===window.NEKRA_API){
      const o=JSON.parse(opts.body||'{}');
      config.calls.push(o.a);
      if(o.a==='succes') {
        if(config.mode==='error')throw Error('fixture network unavailable');
        return new Response(JSON.stringify({ok:true,pseudo:'Athlète fictif',score:420,succes:[],besoinPseudo:false}),{headers:{'Content-Type':'application/json'}});
      }
    }
    config.unexpected.push(String(url)); throw Error('Sandbox: requête non autorisée');
  };
  config.theme=variant=>{
    config.variant=variant;
    if(variant==='classic') {document.documentElement.dataset.nkTheme='classic';delete document.documentElement.dataset.nkAccueilVariant;}
    else {document.documentElement.dataset.nkTheme='premium';document.documentElement.dataset.nkAccueilVariant=variant;}
  };
  config.theme(config.variant);
  if(params.get('red')==='1')document.documentElement.classList.add('nk-nuit-actif');
})();
