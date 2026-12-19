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
  var PREF='nk_acc_reduire_v1', SEUIL=2200, MAX=3;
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
  function monter(w,doc){
    var actif=null, deja=new Set(), media=w.matchMedia?.('(prefers-reduced-motion: reduce)');
    function prefere(){try{return w.localStorage.getItem(PREF)==='1';}catch(_){return false;}}
    function reduit(){return !!media?.matches||prefere();}
    function choix(v){try{w.localStorage.setItem(PREF,v?'1':'0');}catch(_){}}
    function node(tag,classe,txt){var e=doc.createElement(tag);if(classe)e.className=classe;if(txt!==undefined)e.textContent=txt;return e;}
    function btn(classe,txt,fn){var b=node('button',classe,txt);b.type='button';b.addEventListener('click',fn);return b;}
    function stop(s){clearTimeout(s.timer);s.timer=0;if(s.stopSon){s.stopSon();s.stopSon=null;}}
    function fermer(s){
      if(actif!==s)return;stop(s);actif=null;
      try{s.dialog.close();}catch(_){}s.dialog.remove();
      if(!doc.hidden){if(s.focus?.isConnected)s.focus.focus({preventScroll:true});else doc.getElementById('log-accomplissements')?.scrollIntoView?.({block:'nearest'});}
    }
    function sonActif(){return w.NK_SON?.estActif?.()===true;}
    function controles(s,bas){
      var b=btn('nk-acc-son',sonActif()?'Son : activé':'Son : désactivé',function(){
        w.NK_SON?.regler?.(!sonActif());if(!sonActif()&&s.stopSon){s.stopSon();s.stopSon=null;}
        b.textContent=sonActif()?'Son : activé':'Son : désactivé';b.setAttribute('aria-pressed',String(sonActif()));
      });b.setAttribute('aria-pressed',String(sonActif()));bas.append(b);
      return b;
    }
    function entete(s,texte){
      var top=node('div','nk-acc-top'), img=node('img','nk-acc-logo');img.src='images/logo-neykra.png';img.alt='NEYKRA';
      top.append(img,node('span','nk-acc-etape',texte));return top;
    }
    function recap(s){
      if(actif!==s)return;stop(s);s.fin=true;s.dialog.dataset.phase='recap';s.dialog.dataset.theme='ardoise';
      var main=node('div','nk-acc-interieur'); main.append(entete(s,''));
      var h=node('h2','nk-acc-titre','Tes accomplissements');h.id='nk-acc-titre';main.append(h);
      var liste=node('ul','nk-acc-liste');for(var a of s.data.tout){
        var li=node('li','nk-acc-item');li.dataset.theme=a.style;
        var ico=node('span','nk-acc-ico',a.symbole);ico.setAttribute('aria-hidden','true');
        var bloc=node('div','nk-acc-detail');bloc.append(node('b','',a.titre),node('span','nk-acc-contexte',a.contexte));
        if(a.comparaison)bloc.append(node('small','',a.comparaison));
        li.append(ico,bloc,node('strong','nk-acc-valeur-mini',a.valeur));liste.append(li);
      }main.append(liste);
      var bas=node('div','nk-acc-bas'), label=node('label','nk-acc-pref'), input=node('input');input.type='checkbox';input.checked=prefere();input.addEventListener('change',()=>choix(input.checked));label.append(input,node('span','','Réduire les animations de fin de séance'));
      var confirmer=btn('nk-acc-principal','Continuer',()=>fermer(s));bas.append(label);
      if(s.story&&w.recapSeance?.ouvrir){var partage=btn('nk-acc-principal','Choisir mon visuel',()=>{fermer(s);w.recapSeance.ouvrir(s.story,s.storyValide);});bas.append(partage);confirmer.className='nk-acc-son';}
      bas.append(confirmer);controles(s,bas);main.append(bas);
      s.dialog.replaceChildren(main);confirmer.focus({preventScroll:true});
    }
    function etape(s,i){
      if(actif!==s)return;stop(s);if(i>=s.data.vedettes.length||reduit()){recap(s);return;}
      s.i=i;s.fin=false;var a=s.data.vedettes[i];s.dialog.dataset.phase='revelation';s.dialog.dataset.theme=a.style;
      var main=node('div','nk-acc-interieur'), top=entete(s,(i+1)+' / '+s.data.vedettes.length);
      var skip=btn('nk-acc-passer','Passer',()=>recap(s));top.append(skip);main.append(top);
      var scene=node('div','nk-acc-revelation');scene.setAttribute('aria-live','polite');
      var med=node('div','nk-acc-medaille');med.setAttribute('aria-hidden','true');med.append(node('span','nk-acc-orbite'),node('span','nk-acc-signe',a.symbole));
      var h=node('h2','nk-acc-titre',a.titre);h.id='nk-acc-titre';
      scene.append(med,h,node('strong','nk-acc-chiffre',a.valeur),node('p','nk-acc-contexte',a.contexte));
      if(a.comparaison)scene.append(node('p','nk-acc-comparaison',a.comparaison));
      main.append(scene);
      var bas=node('div','nk-acc-bas'), rail=node('div','nk-acc-rail');
      rail.setAttribute('aria-hidden','true');for(var k=0;k<s.data.vedettes.length;k++){var seg=node('span',k<i?'fait':k===i?'courant':'');rail.append(seg);}
      bas.append(rail,btn('nk-acc-principal','Suivant',()=>etape(s,i+1)));controles(s,bas);main.append(bas);
      s.dialog.replaceChildren(main);skip.focus({preventScroll:true});
      if(!doc.hidden&&sonActif())try{s.stopSon=w.NK_SON?.accomplissement?.(a.type)||null;}catch(_){}
      s.timer=setTimeout(()=>etape(s,i+1),SEUIL);
    }
    function ouvrir(detail){
      if(doc.hidden||!doc.body||actif)return;
      var compte='';try{compte=w.localStorage.getItem('nk_token')||'';}catch(_){}
      var cle=x=>compte+'|'+x.id;
      var data=preparer(Array.isArray(detail?.items)?detail.items.filter(x=>x&&!deja.has(cle(x))):[]);
      if(!data.tout.length)return;
      var nouveaux=data.tout, complet=preparer(detail?.total).tout;
      if(complet.length)data.tout=complet;
      var dialog=node('dialog','nk-acc-dialog');if(typeof dialog.showModal!=='function')return;
      dialog.id='nk-acc-scene';dialog.setAttribute('aria-labelledby','nk-acc-titre');
      var s={dialog,data,story:detail?.story,storyValide:detail?.storyValide,focus:doc.activeElement,timer:0,fin:false,stopSon:null};actif=s;
      dialog.addEventListener('cancel',e=>{e.preventDefault();if(s.fin)fermer(s);else recap(s);});
      dialog.addEventListener('close',()=>fermer(s));
      doc.body.append(dialog);
      try{dialog.showModal();}catch(_){fermer(s);return;}
      for(var a of nouveaux)deja.add(cle(a));
      if(reduit())recap(s);else etape(s,0);
    }
    w.addEventListener('nk-accomplissements',e=>ouvrir(e.detail));
    w.addEventListener('pagehide',()=>{if(actif)fermer(actif);});
    doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&actif)fermer(actif);});
    media?.addEventListener?.('change',()=>{if(actif&&!actif.fin&&reduit())recap(actif);});
    w.addEventListener('nk-son-change',()=>{if(actif&&!sonActif()&&actif.stopSon){actif.stopSon();actif.stopSon=null;}});
    return {ouvrir,fermer:()=>{if(actif)fermer(actif);}};
  }
  root.NK_ANIM_SEANCE={preparer,monter};
  if(root.document)monter(root,root.document);
})(typeof window==='undefined'?globalThis:window);
