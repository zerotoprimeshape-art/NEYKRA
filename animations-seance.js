/* Lot 8 — présentation des accomplissements confirmés par le Logbook.
   Aucun calcul de performance, aucun point, aucun appel réseau. */
(function(root){
  'use strict';
  var MAX=3;
  var META={
    record:{titre:'Record personnel',symbole:'✦',style:'or',priorite:0},
    charge:{titre:'Charge améliorée',symbole:'↑',style:'bleu',priorite:2},
    repetitions:{titre:'Répétitions améliorées',symbole:'+',style:'violet',priorite:3},
    volume:{titre:'Volume comparable amélioré',symbole:'▥',style:'turquoise',priorite:1},
    seance_complete:{titre:'Séance terminée',symbole:'✓',style:'vert',priorite:4},
    seance_partielle:{titre:'Séance clôturée',symbole:'✓',style:'ardoise',priorite:5}
  };
  function num(v){return typeof v==='number'&&Number.isFinite(v);}
  function fr(v){return v.toLocaleString('fr-FR',{maximumFractionDigits:2});}
  function perf(d){return d&&num(d.reps)&&num(d.kg)&&d.reps>0&&d.kg>0?fr(d.reps)+' × '+fr(d.kg)+' kg':null;}
  function preparer(items){
    var vus=new Set(), res=[];
    if(!Array.isArray(items))return {tout:[],vedettes:[]};
    for(var x of items){
      if(!x||!Object.prototype.hasOwnProperty.call(META,x.type)||typeof x.id!=='string'||!x.id||vus.has(x.id))continue;
      var m=META[x.type], d=x.details||{}, valeur='', contexte='', comparaison='';
      if(x.type==='record'||x.type==='charge'||x.type==='repetitions'){
        var av=perf(d.avant), ac=perf(d.actuel);
        if(!av||!ac||typeof x.exercice!=='string'||!x.exercice.trim())continue;
        contexte=x.exercice; comparaison=av+' → '+ac;
        if(x.type==='charge'&&d.actuel.kg>d.avant.kg)valeur='+'+fr(d.actuel.kg-d.avant.kg)+' kg';
        else if(x.type==='repetitions'&&d.actuel.reps>d.avant.reps)valeur='+'+fr(d.actuel.reps-d.avant.reps)+' rép.';
        else if(x.type==='record'&&num(d.avant.score)&&num(d.actuel.score)&&d.avant.score>0&&d.actuel.score>d.avant.score)valeur=ac;
        else continue;
      }else if(x.type==='volume'){
        if(!num(d.pct)||d.pct<=0||!num(d.avant)||!num(d.actuel)||d.avant<=0||d.actuel<=d.avant)continue;
        valeur='+'+fr(d.pct)+' %';comparaison=fr(d.avant)+' → '+fr(d.actuel)+' kg';contexte='Mêmes exercices et séries comparables';
      }else{
        if(!Number.isInteger(d.series)||!Number.isInteger(d.total)||d.total<=0||d.series<=0||d.series>d.total||(x.type==='seance_complete'&&d.series!==d.total)||(x.type==='seance_partielle'&&d.series===d.total))continue;
        valeur=d.series+' / '+d.total;contexte='Séries renseignées';
      }
      vus.add(x.id);res.push({id:x.id,type:x.type,...m,valeur,contexte,comparaison});
    }
    res.sort((a,b)=>a.priorite-b.priorite);
    return {tout:res,vedettes:res.slice(0,MAX)};
  }
  // Récompenses éphémères : faits de la séance, jamais de points ni de record inventé.
  function seance(story, items){
    var a=preparer(items).tout, fin=a.find(x=>x.type.startsWith('seance'));
    if(!story||!Array.isArray(story.exos)||!story.exos.length)return a.slice(0,3);
    var exos=story.exos.filter(e=>Array.isArray(e.series)&&e.series.length), series=exos.flatMap(e=>e.series).filter(s=>num(s.reps)&&s.reps>=0);
    if(!series.length)return a.slice(0,3);
    var cards=[fin||{type:story.partielle?'seance_partielle':'seance_complete',titre:'Séries renseignées',symbole:'✓',style:'vert',valeur:fr(series.length),contexte:'Carnet de séance'}];
    var perf=a.find(x=>!x.type.startsWith('seance'));
    cards.push({type:'exercices',titre:'Travail accompli',symbole:'▥',style:'bleu',valeur:fr(exos.length),contexte:'Exercices renseignés'});
    cards.push(perf||{type:'effort',titre:'Effort cumulé',symbole:'✦',style:'turquoise',valeur:fr(series.reduce((n,x)=>n+x.reps,0)),contexte:'Répétitions renseignées'});
    return cards;
  }
  // Un seul moteur de cérémonie. Les cartes de partage restent disponibles dans recap.js.
  function monter(w,doc){
    function ouvrir(detail){
      if(detail?.storyValide&&!detail.storyValide())return;
      return w.NK4?.finish(doc.hidden?{...detail,storyValide:()=>false}:detail);
    }
    w.addEventListener('nk-accomplissements',e=>ouvrir(e.detail));
    return {ouvrir,fermer:()=>doc.querySelector('dialog.nk4#nk-acc-scene[open]')?.close()};
  }
  root.NK_ANIM_SEANCE={preparer,seance,monter};
  if(root.document)monter(root,root.document);
})(typeof window==='undefined'?globalThis:window);
