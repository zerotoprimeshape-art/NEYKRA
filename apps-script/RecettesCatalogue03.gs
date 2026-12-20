/* Recettes 03 — synchronisation de métadonnées uniquement. Aucun accès à un classeur client tiers. */
var RCP_META03_KEY = 'RCP_META03_MASTER_V1';
var RCP_META03_ALIASES = {62:'snack pomme canelle proteine',140:'crepe gauffre proteinee',255:'toast avocat saumon fromage frais',331:'mousse chocolat hipro pomme',350:'barre proteine pomme creme dessert vanille',921:'fromage blanc wasa chia cacao pomme'};
function rcp03Type_(t,n) { return t==='pd'||(t==='dv'&&rcpNomNet_(n||'').indexOf('pain aux graines')>=0)?'pd':'dj'; }
function rcp03Texte_(s) { return typeof s==='string' && s.trim().length>0 && s.indexOf('Fais fondre 20 g de beurre dans une poêle anti-adhésive')<0; }
function rcp03Temps_(v) { return (typeof v==='number'||typeof v==='string'&&v.trim()!=='') && Number.isFinite(Number(String(v).replace(',','.'))) && Number(String(v).replace(',','.'))>=0; }
function rcp03Master_() {
  var cache=CacheService.getScriptCache(), cached=cache.get(RCP_META03_KEY);
  if(cached)try{return JSON.parse(cached);}catch(_){}
  try {
    var idx=rcpIndex_(RCP_TEMPLATE_ID), types=rcpListes_(RCP_TEMPLATE_ID), blocks=rcpBlocs_(RCP_TEMPLATE_ID,idx.map(function(x){return x.c;})), out={};
    idx.forEach(function(x,i){if(x.c>=RCP_SLOTS[0])return;var b=blocks[i];out[x.c]={n:x.n,t:rcp03Type_(types.pd.indexOf(x.n)>=0?'pd':'dj',x.n),prep:b.prep,tp:b.tp,tc:b.tc,tpSet:b.tpSet,tcSet:b.tcSet,signature:b.signature};});
    try{cache.put(RCP_META03_KEY,JSON.stringify(out),300);}catch(_){}
    return out;
  }catch(e){return {};}
}
function rcp03Match_(o,b,meta) {
  if(!meta||o.pe||o.c>=RCP_SLOTS[0])return null;
  var n=rcpNomNet_(o.n), canon=rcpNomNet_(meta.n), ancien=rcpNomNet_(RCP_META03_ALIASES[o.c]||'');
  if(n!==canon&&(!ancien||n!==ancien))return null;
  return meta;
}
function rcp03Applique_(o,b,meta,avecEtapes,ancien) {
  var m=rcp03Match_(o,b,meta), local=rcp03Texte_(b.prep), compatible=m&&b.signature&&b.signature===m.signature;
  if(o.c===807&&b.prep.indexOf('four tiédi à 140°C puis éteint')>=0)local=false;
  o.t=rcp03Type_(o.t,o.n);
  if(m){o.t=m.t;o.titreCatalogue=m.n;}
  // Une préparation locale valide est une adaptation : elle est toujours prioritaire.
  // Si les ingrédients ont changé, ne pas introduire la préparation maître, qui pourrait être incohérente.
  var texte=local?b.prep:compatible&&rcp03Texte_(m.prep)?m.prep:'';
  var tpSet=!!b.tpSet,tcSet=!!b.tcSet;
  if(!local&&compatible&&rcp03Texte_(m.prep)){
    if(!tpSet||(!b.tp&&!b.tc)){o.tp=m.tp;tpSet=!!m.tpSet;}
    if(!tcSet||(!b.tp&&!b.tc)){o.tc=m.tc;tcSet=!!m.tcSet;}
  }
  if(!tpSet&&ancien&&ancien.tp)o.tp=ancien.tp;
  if(!tcSet&&ancien&&ancien.tc)o.tc=ancien.tc;
  o.tt=(o.tp>0?o.tp:0)+(o.tc>0?o.tc:0);
  if(avecEtapes){
    o.prep=String(texte||'').slice(0,3000);
    o.et=texte||m&&!compatible?[]:ancien&&Array.isArray(ancien.e)?ancien.e:[];
    if(m&&!local&&!compatible)o.prepAConfirmer=true;
  }
  return o;
}
