/* Logbook : règles de progression et montée en gamme.
   Les paramètres individuels sont fournis par l'API authentifiée du carnet.
   Aucun catalogue privé n'est embarqué dans le site public. */
(function(){
  'use strict';
  function number(v){if(v==null||String(v).trim()==='')return null;var n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:null;}
  function range(v){var m=String(v??'').replace(/[–—−]/g,'-').trim().match(/^(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)$/);if(!m)return null;var a=number(m[1]),b=number(m[2]);return a>0&&b>=a?[a,b]:null;}
  function rule(ex){
    var r=ex?.progression;if(!r||typeof r!=='object')return null;
    var pct=number(r.pct),step=number(r.step),threshold=number(r.threshold);
    return {pct:pct>=1&&pct<=15?pct:null,step:step>0?step:null,family:typeof r.family==='string'&&r.family.trim()?r.family.trim():null,threshold:threshold>0?threshold:null};
  }
  function round(x,step){return Math.round(x/step)*step;}
  function fixed(x){return Math.round(x*100)/100;}
  function advice(ex,reps,kg,target){
    var q=number(reps),k=number(kg),r=range(target),c=rule(ex);
    if(q==null||q<0||!Number.isInteger(q)||!r||k==null||k<=0)return null;
    var dir=q<r[0]?'down':q>=r[1]?'up':'reps', next=null;
    if(c&&c.pct>0&&c.step>0){
      next=dir==='down'?Math.max(0,Math.min(k-c.step,round(k*.95,c.step))):dir==='up'?Math.max(k+c.step,round(k*(1+c.pct/100),c.step)):k;
      // Pour les charges non alignées, ne pas annoncer un palier matériel inventé.
      if(next<=0||Math.abs(k/c.step-Math.round(k/c.step))>1e-7)next=null;
    }
    return {dir:dir,kg:next==null?null:fixed(next),pct:dir==='down'?5:c?.pct??null,step:c?.step??null};
  }
  function candidate(ex){
    var c=rule(ex);if(!c||!c.family||!(c.threshold>0)||!(c.step>0))return null;
    var series=(ex.series||[]).slice(0,6);if(!series.some(s=>range(s.cible)))return null;
    var k=Math.max(0,...series.map(s=>number(s.kg)||0));if(k<c.threshold)return null;
    var sets=[[.5,'6'],[.7,'3–5'],[.9,'1–2']].map(([p,reps])=>({kg:fixed(round(k*p,c.step)),reps:reps,pct:p*100}));
    if(sets.some(s=>s.kg<=0||s.kg>=k)||sets.some((s,i)=>i>0&&s.kg<=sets[i-1].kg))return null;
    return {family:c.family,kg:k,sets:sets};
  }
  function warmup(exos,index){
    var c=candidate(exos[index]);if(!c)return null;
    // Le même groupe ne dispense de montée en gamme que si un exercice admissible
    // précédent a effectivement été renseigné. Un exercice sauté n'échauffe personne.
    var previous=exos.slice(0,index).find(ex=>{var p=candidate(ex);return p&&p.family===c.family&&(ex.series||[]).some(s=>number(s.reps)>0&&number(s.kg)>0);});
    return {...c,previous:previous?.nom||null};
  }
  window.NK_TRAINING_PROGRESSION={range,rule,advice,warmup};
})();

