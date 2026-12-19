/* Lot 7 : calcul pur, sans points ni modification des données du carnet.
   Source : ÉVOLUTION TRAINING B15, B25… : Epley, séries 5–15, charge > 0. */
(function(root){
  'use strict';
  function nombre(v){if(v==null||!/^\d+(?:[.,]\d+)?$/.test(String(v).trim()))return null;var n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:null;}
  function reps(v){var n=nombre(v);return Number.isInteger(n)&&n<=200?n:null;}
  function semaine(v){var m=/^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(v??'').trim());return m&&+m[1]>0?+m[1]:null;}
  function nom(v){return String(v??'').trim().normalize('NFC').toLowerCase();}
  function mesure(r,k){r=reps(r);k=nombre(k);return r!==null&&k!==null&&r>=5&&r<=15&&k>0?{reps:r,kg:k,score:k*(1+r/30)}:null;}
  function superieur(a,b){return a-b>Math.max(1,Math.abs(a),Math.abs(b))*1e-10;}
  function meilleur(series){var best=null;for(var s of series){var m=mesure(s.reps,s.kg);if(m&&(!best||superieur(m.score,best.score)||!superieur(best.score,m.score)&&m.kg>best.kg))best=m;}return best;}
  function seriesHistorique(l){var out=[];for(var i=0;i<Math.min(l.v.length,12);i+=2)out.push({reps:l.v[i],kg:l.v[i+1]});return out;}
  function vide(v){return v==null||String(v).trim()===''||String(v).trim()==='—';}
  function serieRenseignee(s){return reps(s?.reps)!==null;}
  function allSeries(d){return (d?.exos||[]).flatMap(e=>e.series||[]);}
  function comparable(a,b){return a.length>0&&a.length===b.length&&a.every((s,i)=>reps(s.reps)>0&&nombre(s.kg)>0&&reps(b[i].reps)>0&&nombre(b[i].kg)>0);}
  function volume(s){return s.reduce((t,x)=>t+reps(x.reps)*nombre(x.kg),0);}
  function detecter(d,idx,h,donnees){
    var w=semaine(d?.semaine), all=allSeries(d), exos=d?.exos||[];
    if(!w||vide(idx)||!Number.isInteger(+idx)||+idx<0||!all.length||!all.some(s=>reps(s.reps)>0))return [];
    var complete=all.every(serieRenseignee), partielle=!complete&&d.cloturePartielle===true;
    if(!complete&&!partielle)return [];
    var prefix='s'+w+'|seance:'+idx+'|', result=[];
    function add(type,titre,details,ex){result.push({id:prefix+type+(ex?'|'+encodeURIComponent(nom(ex)):''),type,titre,details,...(ex?{exercice:ex}:{})});}
    add(complete?'seance_complete':'seance_partielle',complete?'Séance terminée':'Séance clôturée', {series:all.filter(serieRenseignee).length,total:all.length});
    if(!Array.isArray(h?.lignes)||w===1)return result;
    var tous=Object.values(donnees||{}).filter(x=>semaine(x?.semaine)===w);
    if(!tous.length)tous=[d];
    var names=tous.flatMap(x=>(x.exos||[]).map(e=>nom(e.nom)));
    var ancienVolume=0, nouveauVolume=0, volumeOK=complete&&exos.length>0;
    for(var ex of exos){
      var key=nom(ex.nom), series=ex.series||[];
      // Pas de rapprochement approximatif, ni de force estimée pour l'assistance.
      if(!key||names.filter(x=>x===key).length!==1||/assist[ée]|d[ée]lest|élastique/i.test(key)){volumeOK=false;continue;}
      var hist=h.lignes.filter(l=>nom(l?.nom)===key&&semaine(l.sem)!==null&&semaine(l.sem)<w&&Array.isArray(l.v));
      if(hist.some(l=>l.v.length>12&&!l.v.slice(12).every(vide))){volumeOK=false;continue;}
      if(new Set(hist.map(l=>semaine(l.sem))).size!==hist.length){volumeOK=false;continue;}
      var courant=meilleur(series), avant=meilleur(hist.flatMap(seriesHistorique)), pr=courant&&avant&&superieur(courant.score,avant.score);
      if(pr)add('record','Record personnel',{avant,actuel:courant},ex.nom);
      var p=hist.find(l=>semaine(l.sem)===w-1), prev=p?seriesHistorique(p):[];
      // Une série absente à la fin n'est pas une série supplémentaire.
      while(prev.length&&vide(prev[prev.length-1].reps)&&vide(prev[prev.length-1].kg))prev.pop();
      if(!comparable(series,prev)){volumeOK=false;continue;}
      ancienVolume+=volume(prev);nouveauVolume+=volume(series);
      if(pr)continue;
      var plusCharge=series.findIndex((s,i)=>superieur(nombre(s.kg),nombre(prev[i].kg))&&reps(s.reps)>=reps(prev[i].reps));
      var plusReps=series.findIndex((s,i)=>nombre(s.kg)===nombre(prev[i].kg)&&reps(s.reps)>reps(prev[i].reps));
      var i=plusCharge>=0?plusCharge:plusReps;
      if(i>=0)add(plusCharge>=0?'charge':'repetitions',plusCharge>=0?'Charge améliorée':'Répétitions améliorées',{serie:i+1,avant:{reps:reps(prev[i].reps),kg:nombre(prev[i].kg)},actuel:{reps:reps(series[i].reps),kg:nombre(series[i].kg)}},ex.nom);
    }
    if(volumeOK&&ancienVolume>0&&superieur(nouveauVolume,ancienVolume))add('volume','Volume comparable amélioré',{avant:ancienVolume,actuel:nouveauVolume,pct:(nouveauVolume/ancienVolume-1)*100});
    return result;
  }
  // Registre local par compte ; ID stable par exercice/type/semaine/séance.
  // Aucun point accordé. L'appel indique uniquement les événements encore jamais émis sur cet appareil.
  function nouveaux(storage,compte,items){
    if(!compte||!Array.isArray(items))return [];
    var key='nk_accomplissements_v1:'+compte, old;
    try{old=JSON.parse(storage.getItem(key)||'[]');if(!Array.isArray(old))return [];var vus=new Set(old), n=[];for(var x of items){if(!x?.id||vus.has(x.id))continue;vus.add(x.id);n.push(x);}storage.setItem(key,JSON.stringify([...vus]));return n;}catch(_){return [];}
  }
  root.NK_ACCOMPLISSEMENTS={mesure,meilleur,detecter,nouveaux};
})(typeof window==='undefined'?globalThis:window);
