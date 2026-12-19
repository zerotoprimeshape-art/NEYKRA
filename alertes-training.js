/* Lot 10 : calcul partagé par le serveur Apps Script et la sandbox.
   Aucune donnée fournie par le client n'est utilisée pour calculer les alertes. */
var NK_ALERTES_TRAINING = (function() {
  'use strict';
  function vide(v){return v==null||String(v).trim()===''||String(v).trim()==='—';}
  function num(v){return !vide(v)&&/^\d+(?:[.,]\d+)?$/.test(String(v).trim())?Number(String(v).replace(',','.')):NaN;}
  function sem(v){var m=/^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(v==null?'':v).trim());return m&&+m[1]>0?+m[1]:0;}
  function nom(v){return String(v==null?'':v).trim().normalize('NFC').toLowerCase();}
  function mesure(s){var r=num(s&&s.reps),k=num(s&&s.kg);return Number.isInteger(r)&&r>=5&&r<=15&&k>0&&k<=1000?{reps:r,kg:k,score:k*(1+r/30)}:null;}
  function meilleur(series){return (series||[]).map(mesure).filter(Boolean).reduce(function(b,m){return !b||m.score>b.score?m:b;},null);}
  function historique(l){if(!Array.isArray(l.v)||l.v.slice(12).some(function(v){return !vide(v);}))return null;var s=[];for(var i=0;i<Math.min(12,l.v.length);i+=2)s.push({reps:l.v[i],kg:l.v[i+1]});while(s.length&&vide(s[s.length-1].reps)&&vide(s[s.length-1].kg))s.pop();return s;}
  function fini(d){var a=(d.exos||[]).flatMap(function(e){return e.series||[];});return a.length>0&&a.every(function(s){return Number.isInteger(num(s.reps))&&num(s.reps)>=0&&num(s.reps)<=200;});}
  function hausse(a,b){return a-b>Math.max(1,Math.abs(a),Math.abs(b))*1e-10;}
  function comparable(a,b){return a.length>0&&a.length===b.length&&a.every(function(x,i){return mesure(x)&&mesure(b[i]);});}
  function vol(a){return a.reduce(function(n,x){return n+num(x.reps)*num(x.kg);},0);}
  function prog(a,b){return hausse(meilleur(a).score,meilleur(b).score)||hausse(vol(a),vol(b))||a.some(function(x,i){return num(x.kg)>num(b[i].kg)&&num(x.reps)>=num(b[i].reps)||num(x.kg)===num(b[i].kg)&&num(x.reps)>num(b[i].reps);});}
  function emplacement(l) {
    var s=Number(l.s),e=Number(l.e),semaine=sem(l.sem);
    return semaine&&Number.isInteger(s)&&s>=1&&s<=7&&Number.isInteger(e)&&e>=1&&e<=8?
      {semaine:semaine,s:s-1,e:e-1}:null;
  }
  function calcul(t,h){
    var w=sem(t&&t.semaine), out={};
    if(!w||!t.donnees||!Array.isArray(h&&h.lignes))return null;
    var all=Object.values(t.donnees), noms=all.flatMap(function(d){return (d.exos||[]).map(function(e){return nom(e.nom);});});
    Object.keys(t.donnees).forEach(function(idx){
      var d=t.donnees[idx],items=[];out[idx]=items;
      if(sem(d.semaine)!==w||!fini(d)&&d.cloturePartielle!==true)return;
      (d.exos||[]).forEach(function(ex,i){
        var key=nom(ex.nom),s=ex.series||[];
        if(!key||key.length>160||noms.filter(function(n){return n===key;}).length!==1||/assist[ée]|d[ée]lest|élastique/i.test(key))return;
        if(!s.length||s.length>6)return;
        var hist=h.lignes.filter(function(l){return nom(l.nom)===key&&sem(l.sem)>0&&sem(l.sem)<w;});
        if(hist.some(function(l){return historique(l)===null;})||new Set(hist.map(function(l){return sem(l.sem);})).size!==hist.length)return;
        var best=meilleur(s), source=null, old=null;
        hist.forEach(function(l){var m=meilleur(historique(l));if(m&&(!old||m.score>old.score)){old=m;source=l;}});
        var e=Number.isInteger(ex.e)?ex.e:i,courante={semaine:w,s:Number(idx),e:e};
        if(best&&old&&hausse(best.score,old.score)){
          items.push({type:'record',exo:String(ex.nom).slice(0,160),avant:{reps:old.reps,kg:old.kg},actuel:{reps:best.reps,kg:best.kg},courante:courante,references:[emplacement(source)].filter(Boolean)});return;
        }
        // Trois semaines consécutives, même nombre de séries réellement travaillées, 5–15 reps.
        // Une absence, un exercice ambigu, un changement de position historique, une séance partielle
        // ou une seule progression (volume, Epley, charge/reps par série) interrompt le signal.
        if(!fini(d)||w<3)return;
        var l1=hist.find(function(l){return sem(l.sem)===w-1;}),l2=hist.find(function(l){return sem(l.sem)===w-2;});
        var p1=l1&&emplacement(l1),p2=l2&&emplacement(l2);
        if(!p1||!p2||p1.s!==courante.s||p2.s!==courante.s||p1.e!==e||p2.e!==e)return;
        var a=historique(l2), b=historique(l1);
        if(!comparable(b,a)||!comparable(s,b)||prog(b,a)||prog(s,b)||prog(s,a))return;
        items.push({type:'stagnation',exo:String(ex.nom).slice(0,160),depuis:w-2,avant:{reps:meilleur(a).reps,kg:meilleur(a).kg},actuel:{reps:best.reps,kg:best.kg},courante:courante,references:[p2,p1]});
      });
    });
    return out;
  }
  // Correction ou réouverture : remplace les alertes de la séance, ne les accumule jamais.
  // Une stagnation continue reste la même alerte, même si sa semaine de début glisse.
  function signatureItem(x){return JSON.stringify(x.type==='stagnation'?[x.type,nom(x.exo)]:[x.type,nom(x.exo),x.actuel]);}
  function reconcilier(precedent,items,semaine,now){
    var anciens=precedent&&precedent.items||[],prev=Array.isArray(anciens)?anciens:[];
    var prochaine=items.map(function(x){var old=prev.find(function(y){return signatureItem(y)===signatureItem(x);});return Object.assign({},x,{lu:!!(old&&old.lu)});});
    return {semaine:semaine,maj:now,items:prochaine};
  }
  function groupes(rows,records){
    var m={};rows.forEach(function(r){
      if(!r||!Array.isArray(r.items))return;
      var k=r.ref+':'+r.semaine, nonlus=r.items.filter(function(x){return records?x.type==='record':!x.lu;});
      if(!nonlus.length)return;
      var g=m[k]||(m[k]={id:k,ref:r.ref,nom:r.nom,semaine:r.semaine,items:[],maj:0,versionParts:[]});
      g.maj=Math.max(g.maj,r.maj);g.versionParts.push([r.s,nonlus.map(function(x){return [signatureItem(x),x.courante,x.references,x.avant,x.actuel];})]);
      nonlus.forEach(function(x){g.items.push({type:x.type,exo:x.exo,seance:r.titre,depuis:x.depuis,avant:x.avant,actuel:x.actuel,courante:x.courante||{semaine:r.semaine,s:Number(r.s)},references:x.references||[]});});
    });
    return Object.values(m).map(function(g){g.versionParts.sort(function(a,b){return Number(a[0])-Number(b[0]);});g.version=JSON.stringify(g.versionParts);delete g.versionParts;return g;}).sort(function(a,b){return b.maj-a.maj||a.id.localeCompare(b.id);});
  }
  return {calcul:calcul,sem:sem,reconcilier:reconcilier,groupes:groupes,signatureItem:signatureItem};
})();
