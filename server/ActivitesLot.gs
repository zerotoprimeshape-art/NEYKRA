// Adaptateur privé Apps Script. id vient exclusivement du routeur authentifié.
// Au début de tracking17Ecrire_(id, req), avant req.direct, insérer
// if (req.c === 'SPORTS_LOT') return nkSportsLot_(id, req);
function nkSportsLot_(id, req) {
  const refus = err => ({ok:false, err:err});
  const j=req.j, items=req.items;
  if (!Number.isInteger(j)||j<0||j>6||!Array.isArray(items)||!items.length||items.length>4) return refus('REQUETE');
  const lock=verrouClient_(id);
  lock.waitLock(20000);
  try {
    const d=tracking17Lire_(id);
    if(!d.ok||d.pause||!d.sem||String(req.sem)!==String(d.sem)) return refus('SEMAINE');
    if(!Array.isArray(d.validations)||d.validations[j]||!d.jours[j]||!d.v[j]) return refus('CONFLIT');
    const today=Utilities.formatDate(new Date(),'Europe/Paris','dd/MM/yyyy');
    const day=d.jours[j], date=String(day.date||'').trim();
    const weekDay=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'][new Date(today.split('/').reverse().join('-')+'T12:00:00Z').getUTCDay()];
    if(req.date!==today||(date?date!==today&&date!==today.slice(0,5):!String(day.nom).toLowerCase().startsWith(weekDay)))return refus('JOUR');
    const base=trkLigne0_(d.sem);
    if(!base)return refus('STRUCTURE');
    const row=base+4+j, sheet=q_(nomFeuille_(id,'TRACKING 7J'));
    const pairs=[['Q','R'],['U','V'],['X','Y'],['AA','AB']];
    const field=c=>d.champs.find(x=>x.c===c);
    const data=[], used=new Set();
    let minutes=0;
    for(const x of items){
      if(!x||typeof x.nom!=='string'||!Number.isFinite(x.min)||x.min<=0||x.min>1440)return refus('VALEUR');
      const pair=pairs.find(([c])=>field(c)&&Array.isArray(field(c).o)&&field(c).o.includes(x.nom));
      if(!pair||used.has(pair[0]))return refus('CONFLIT');
      const [a,b]=pair, type=field(a), duration=field(b);
      if(!duration||duration.l||type.l||type.y!=='list'||duration.y!=='num'||(a==='Q'&&trk17APlat_(x.nom)))return refus('PROTEGE');
      if(trkValeur_(type,x.nom)!==x.nom||trkValeur_(duration,x.min)!==x.min)return refus('VALEUR');
      used.add(a);minutes+=Math.round(x.min*100);
      data.push({range:sheet+a+row+':'+b+row,values:[[x.nom,x.min]]});
    }
    for(const [a,b] of pairs){
      const i=d.champs.findIndex(ch=>ch.c===b);
      if(!used.has(a)&&i>=0)minutes+=Math.round((Number(d.v[j][i])||0)*100);
    }
    if(minutes>144000)return refus('VALEUR');
    const api=SHEETS_.Spreadsheets.Values;
    const before=api.batchGet(id,{ranges:data.map(x=>x.range),valueRenderOption:'FORMULA'}).valueRanges;
    if(!before||before.length!==data.length)return refus('STRUCTURE');
    const old=before.map(x=>(x.values&&x.values[0])||[]);
    const done=old.every((r,i)=>data[i].values[0].every((v,k)=>v===r[k]));
    if(!done){
      if(old.some(row=>row.some(v=>v!=null&&v!=='')))return refus('CONFLIT');
      api.batchUpdate({valueInputOption:'RAW',data:data},id);
    }
    return {ok:true,lot:1};
  } finally {lock.releaseLock();}
}
