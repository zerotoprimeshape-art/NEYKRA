/* Lot 8 — présentation des accomplissements confirmés par le Logbook.
   Aucun calcul de performance, aucun point, aucun appel réseau. */
(function(root){
  'use strict';
  var META={
    record:{titre:'Record personnel',symbole:'✦',style:'or',priorite:0},
    charge:{titre:'Charge améliorée',symbole:'↑',style:'bleu',priorite:2},
    repetitions:{titre:'Répétitions améliorées',symbole:'+',style:'violet',priorite:3},
    volume:{titre:'Volume comparable amélioré',symbole:'▥',style:'turquoise',priorite:1},
    seance_complete:{titre:'Séance terminée',symbole:'✓',style:'vert',priorite:4},
    seance_partielle:{titre:'Séance clôturée',symbole:'✓',style:'ardoise',priorite:5}
  };
  var PREF=(window.NK_PRIVATE?.key('nk_acc_reduire_v1')||'nk_acc_reduire_v1'), SEUIL=2200, MAX=3;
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
  function monter(w,doc){
    var actif=null,deja=new Set(),media=w.matchMedia?.('(prefers-reduced-motion: reduce)');
    function reduit(){try{return !!media?.matches||w.localStorage.getItem(PREF)==='1';}catch(_){return !!media?.matches;}}
    function node(tag,classe,txt){var e=doc.createElement(tag);if(classe)e.className=classe;if(txt!==undefined)e.textContent=txt;return e;}
    function btn(classe,txt,fn){var b=node('button',classe,txt);b.type='button';b.addEventListener('click',fn);return b;}
    function stop(s){clearTimeout(s.timer);s.timer=0;if(s.stopSon){s.stopSon();s.stopSon=null;}}
    function fermer(s){if(actif!==s)return;stop(s);actif=null;try{s.dialog.close();}catch(_){}s.dialog.remove();if(!doc.hidden&&s.focus?.isConnected)s.focus.focus({preventScroll:true});}
    function sonActif(){return w.NK_SON?.estActif?.()===true;}
    function final(s){
      if(actif!==s)return;stop(s);s.fin=true;s.dialog.dataset.phase='recap';
      s.cards.forEach(c=>c.dataset.etat='place');s.suite.hidden=false;s.suite.focus({preventScroll:true});s.skip.hidden=true;
    }
    function etape(s,i){
      if(actif!==s)return;stop(s);if(i>=s.cards.length||reduit()){final(s);return;}
      s.dialog.dataset.phase='revelation';s.cards.forEach((c,j)=>c.dataset.etat=j<i?'place':j===i?'arrive':'attente');
      if(!doc.hidden&&sonActif())try{s.stopSon=w.NK_SON?.accomplissement?.(s.data[i].type)||null;}catch(_){}
      s.timer=setTimeout(()=>etape(s,i+1),1800);
    }
    function ouvrir(detail,lecture=false){
      if(doc.hidden||!doc.body||actif||detail?.storyValide&&!detail.storyValide())return;
      var compte='';try{compte=w.localStorage.getItem('nk_token')||'';}catch(_){}
      var cle=x=>compte+'|'+x.id;
      var nouveaux=preparer(Array.isArray(detail?.items)?detail.items.filter(x=>x&&!deja.has(cle(x))):[]).tout;
      if(!lecture&&!nouveaux.length)return;
      if(!lecture&&w.NK4?.finish(detail))return;
      var data=seance(detail?.story,detail?.total||detail?.items);if(!data.length)return;
      var dialog=node('dialog','nk-acc-dialog nk-acc-ceremonie');if(typeof dialog.showModal!=='function')return;
      dialog.id='nk-acc-scene';dialog.setAttribute('aria-labelledby','nk-acc-titre');
      var s={dialog,data,cards:[],focus:doc.activeElement,timer:0,fin:false,stopSon:null};actif=s;
      var main=node('div','nk-acc-interieur'), img=node('img','nk-acc-logo');img.src=w.visuelsPhotos?.logoSource||'images/logo-neykra.png';img.alt='NEYKRA';
      var h=node('h2','nk-acc-titre',detail?.story?.partielle?'SÉANCE CLÔTURÉE !':'SÉANCE TERMINÉE !');h.id='nk-acc-titre';main.append(img,h,node('p','nk-acc-bravo','BRAVO !'));
      var rail=node('div','nk-acc-scenes');rail.setAttribute('aria-live','polite');
      data.forEach((a,i)=>{var c=node('article','nk-session-medal');c.dataset.theme=a.style;c.dataset.etat='attente';c.dataset.pos=String(i);
        var emblem=node('div','nk-session-emblem',a.symbole);emblem.setAttribute('aria-hidden','true');
        c.append(emblem,node('b','nk-session-label',a.titre),node('strong','nk-session-value',a.valeur),node('small','nk-session-context',a.contexte));rail.append(c);s.cards.push(c);});
      main.append(rail);s.skip=btn('nk-acc-passer','Passer',()=>final(s));s.suite=btn('nk-acc-principal nk-acc-suite','Poursuivre',()=>fermer(s));s.suite.hidden=true;main.append(s.skip,s.suite);
      dialog.append(main);dialog.addEventListener('cancel',e=>{e.preventDefault();if(s.fin)fermer(s);else final(s);});dialog.addEventListener('close',()=>fermer(s));doc.body.append(dialog);
      try{dialog.showModal();}catch(_){fermer(s);return;}
      for(var a of nouveaux)deja.add(cle(a));if(reduit())final(s);else{s.skip.focus({preventScroll:true});etape(s,0);}
    }
    // Lecture locale uniquement, sans attribution de succès ni écriture de séance.
    w.NK_ANIM_SEANCE.recapLocal=story=>{
      if(!actif&&!doc.querySelector('#nk-acc-scene[open]'))ouvrir({story},true);
      return !!actif;
    };
    w.addEventListener('nk-accomplissements',e=>ouvrir(e.detail));
    w.addEventListener('pagehide',()=>{if(actif)fermer(actif);});
    doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&actif)fermer(actif);});
    media?.addEventListener?.('change',()=>{if(actif&&!actif.fin&&reduit())final(actif);});
    w.addEventListener('nk-son-change',()=>{if(actif&&!sonActif()&&actif.stopSon){actif.stopSon();actif.stopSon=null;}});
    return {ouvrir,fermer:()=>{if(actif)fermer(actif);}};
  }
  root.NK_ANIM_SEANCE={preparer,seance,monter};
  if(root.document)monter(root,root.document);
})(typeof window==='undefined'?globalThis:window);
