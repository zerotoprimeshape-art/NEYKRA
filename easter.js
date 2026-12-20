/* NEYKRA — la signification des six lettres, à découvrir dans le logo. */
(function(){
  'use strict';
  var logo=document.querySelector('#top .logo-client');
  if(!logo)return;
  var piliers=[
    {lettre:'N',mot:'Nutrition',choix:['Nutrition','Natural','Navigation'],sens:'Un plan alimentaire adapté à tes goûts, ton budget et ton quotidien, ajusté selon tes résultats et ton ressenti.'},
    {lettre:'E',mot:'Exercise',choix:['Energy','Exercise','Endurance'],sens:'Un entraînement adapté à ton niveau, ton matériel et tes contraintes. Chaque exercice a une raison d’être ; ta technique et tes performances guident la progression.'},
    {lettre:'Y',mot:'You',choix:['Yield','Youth','You'],sens:'Tout part de toi : ta vie, tes objectifs, ton travail et tes contraintes. Le programme s’adapte à toi, pas l’inverse.'},
    {lettre:'K',mot:'Knowledge',choix:['Knowledge','Key','Kinetics'],sens:'Comprendre le pourquoi de chaque choix, grâce à des recommandations fondées sur la science. Tu construis ton autonomie.'},
    {lettre:'R',mot:'Recovery',choix:['Results','Recovery','Routine'],sens:'Le sommeil, le stress et la fatigue comptent autant que l’entraînement pour construire une progression durable.'},
    {lettre:'A',mot:'Analysis',choix:['Ambition','Adaptation','Analysis'],sens:'Poids, mensurations, photos, performances et ressentis aident à ajuster ton plan. On ne devine pas, on mesure.'}
  ];
  var clics=0, premier=0, dernier=0;
  function son(n){try{window.NK_SON?.jouer(n,true);}catch(e){}}
  function bouton(parent,lib,fn,classe){
    var b=document.createElement('button');b.type='button';b.textContent=lib;b.setAttribute('data-qi','');
    if(classe)b.className=classe;
    b.addEventListener('click',fn);parent.append(b);return b;
  }
  function melanger(xs){
    var a=xs.slice();
    for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}
    return a;
  }
  function ouvrir(){
    if(document.querySelector('#nk-easter,#nk-tuto,#nk-splash,#nk-gf.on,.sc-ov,.sc-scene,dialog[open]'))return;
    if(window.NK_ACCESS_READY?.()===false)return;
    var d=document.createElement('dialog');d.id='nk-easter';d.setAttribute('aria-labelledby','nk-easter-title');
    d.innerHTML='<header><img src="images/logo-neykra.png" alt="NEYKRA"><button type="button" class="nk-easter-x" data-qi aria-label="Fermer">×</button></header><main></main>';
    var main=d.querySelector('main'),index=0,score=0,verrou=false;
    function fermer(){if(d.open)d.close();}
    d.querySelector('.nk-easter-x').onclick=fermer;
    d.addEventListener('close',function(){d.remove();});
    function accueil(){
      main.innerHTML='<div class="nk-easter-sym" aria-hidden="true">✦</div><h2 id="nk-easter-title">Félicitations !</h2><p>Tu viens de trouver l’Easter egg NEYKRA.</p><p>Six lettres, six piliers. À toi de retrouver leur signification.</p>';
      bouton(main,'Commencer le quiz',question,'nk-easter-principal');
    }
    function question(){
      if(index===piliers.length){resultat();return;}
      var p=piliers[index];verrou=false;
      main.innerHTML='<div class="nk-easter-info"><span>Question '+(index+1)+' / '+piliers.length+'</span><span>'+score+' bonne'+(score>1?'s':'')+' réponse'+(score>1?'s':'')+'</span></div><progress max="'+piliers.length+'" value="'+index+'" aria-label="Progression du quiz"></progress><div class="nk-easter-lettre" aria-hidden="true">'+p.lettre+'</div><h2 id="nk-easter-title">Que représente le '+p.lettre+' ?</h2><div class="nk-easter-choix"></div><div class="nk-easter-retour" aria-live="polite"></div>';
      var choix=main.querySelector('.nk-easter-choix'),retour=main.querySelector('.nk-easter-retour'),reponses=[];
      melanger(p.choix).forEach(function(m){
        var b=bouton(choix,m,function(){
          if(verrou)return;verrou=true;
          var juste=m===p.mot;if(juste)score++;
          son(juste?'valide':'err');
          reponses.forEach(function(r){
            r.b.disabled=true;
            if(r.m===p.mot)r.b.classList.add('correct');
            else if(r.b===b)r.b.classList.add('incorrect');
          });
          retour.className='nk-easter-retour '+(juste?'juste':'faux');
          var titre=document.createElement('strong');titre.textContent=(juste?'Bonne réponse !':'Pas tout à fait.')+' · '+p.lettre+' — '+p.mot;
          var texte=document.createElement('p');texte.textContent=p.sens;
          retour.append(titre,texte);
          main.querySelector('progress').value=index+1;
          var suivant=bouton(retour,index===piliers.length-1?'Voir mon résultat':'Lettre suivante',function(){index++;question();},'nk-easter-principal');
          suivant.focus({preventScroll:true});
        });
        reponses.push({b:b,m:m});
      });
      main.querySelector('h2').setAttribute('tabindex','-1');
      main.querySelector('h2').focus({preventScroll:true});
    }
    function resultat(){
      main.innerHTML='<div class="nk-easter-sym" aria-hidden="true">✦</div><h2 id="nk-easter-title">Les six piliers révélés</h2><p class="nk-easter-note">'+score+' / '+piliers.length+'</p><p>Tu connais maintenant le sens de NEYKRA.</p><ul class="nk-easter-rappel"></ul>';
      var ul=main.querySelector('ul');
      piliers.forEach(function(p){var li=document.createElement('li');li.textContent=p.lettre+' — '+p.mot;ul.append(li);});
      bouton(main,'Rejouer',function(){index=0;score=0;question();});
      bouton(main,'Revenir à mon suivi',fermer,'nk-easter-principal');
      main.querySelector('h2').setAttribute('tabindex','-1');main.querySelector('h2').focus({preventScroll:true});
    }
    accueil();document.body.append(d);
    try{d.showModal();son('photoOk');}catch(e){d.remove();}
  }
  function toucher(){
    var maintenant=Date.now();
    if(!clics||maintenant-dernier>850||maintenant-premier>1900){clics=0;premier=maintenant;}
    dernier=maintenant;
    if(++clics===3){clics=0;ouvrir();}
  }
  logo.setAttribute('role','button');logo.setAttribute('tabindex','0');logo.setAttribute('aria-label','Logo NEYKRA');
  logo.setAttribute('data-qi','');
  logo.addEventListener('click',function(e){if(e.detail!==0)logo.blur();toucher();});
  logo.addEventListener('keydown',function(e){
    if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();toucher();}
  });
})();
