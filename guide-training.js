/* Guide Training : démonstration isolée, sans API, stockage, compte ou récompenses réelles. */
(function(){
  'use strict';
  if(window.NK_GUIDE_TRAINING)return;
  var active=null;
  var steps=[
    ['Choisis ta séance','Touche la séance prévue dans ton Logbook. La loupe permet de retrouver directement un exercice.','seance'],
    ['Valide ton échauffement','Après avoir réalisé ton échauffement, coche la case à droite de la zone concernée.','warm'],
    ['Retrouve tes repères','Ouvre Mes réglages personnels pour noter les repères de la machine. Consulte aussi les consignes et la vidéo si disponible.','settings'],
    ['Ouvre ta série','Touche Série 1. Objectif, RIR et repos sont les repères de ton coach. La montée en gamme apparaît pour les exercices éligibles.','series'],
    ['Renseigne les répétitions','Saisis le nombre réellement effectué. Pour l’essai, entre 10 ou utilise la démonstration.','reps'],
    ['Renseigne la charge','Saisis la charge réellement utilisée en kg. Ici, essaie 27,5 kg.','kg'],
    ['Valide la série','Touche Série terminée : le carnet est renseigné, et le chrono se lance si un repos est prévu entre deux séries.','validate'],
    ['Communique avec ton coach','Tu peux envoyer une vidéo depuis la série. Les remarques sont disponibles en bas de l’exercice. Ici, aucune vidéo n’est envoyée.','note'],
    ['Termine ta séance','Après tes exercices, termine ta séance. Si elle est incomplète, tu peux la reprendre ou la clôturer partiellement.','finish'],
    ['Découvre tes accomplissements','Les insignes débloqués rapportent des points de grade Training. Touche un insigne pour voir sa quête et ses points.','reward'],
    ['Observe ta progression','Ton score de grade évolue avec les séances. Les animations peuvent être passées ou rejouées dans Mes récompenses.','done']
  ];
  function ouvrir(){
    if(active)return;
    var d=document.createElement('dialog'); d.id='nk-guide-training';d.setAttribute('aria-labelledby','nkg-title');
    d.innerHTML='<div class="nkg-shell"><div class="nkg-top"><img src="'+new URL('neykra-blanc.png',scriptUrl).href+'" alt="NEYKRA"><button type="button" class="s nkg-close">Quitter</button></div><div class="nkg-copy"><div class="nkg-meta"><span>Guide Training · Démonstration</span><span class="nkg-count"></span></div><progress class="nkg-progress" max="'+steps.length+'" value="1"></progress><h2 id="nkg-title"></h2><p class="nkg-instruction" aria-live="polite"></p></div><div class="nkg-scroll"><div class="nkg-scene"></div></div><div class="nkg-foot"><p>Exemple fictif · aucune donnée enregistrée</p><div><button class="s nkg-back" type="button">Précédent</button><button class="p nkg-next" type="button">Me montrer</button></div></div></div>';
    var q=s=>d.querySelector(s), scene=q('.nkg-scene'), i=0, busy=false, timers=[], reps='10',kg='27,5';
    var origin=document.activeElement;
    active=d;document.body.appendChild(d);d.showModal();
    function later(fn,ms){timers.push(setTimeout(()=>{if(active===d)fn()},ms))}
    function clear(){timers.forEach(clearTimeout);timers=[];busy=false}
    function close(){clear();if(d.open)d.close();}
    d.addEventListener('close',()=>{clear();d.remove();active=null;if(origin?.isConnected)origin.focus({preventScroll:true});window.dispatchEvent(new Event('nk-guide-training-close'))});
    q('.nkg-close').onclick=close;
    function previous(){if(i>0){clear();i--;render();}}
    function advance(){clear();if(i===steps.length-1){close();return;}i++;render();}
    q('.nkg-back').onclick=previous;
    function focusBlock(html){return '<div class="nkg-target">'+html+'</div>'}
    function bt(label,act,cl='s'){return '<button type="button" class="'+cl+' nkg-wide" data-demo="'+act+'">'+label+'</button>'}
    function shell(){return '<div class="nkg-session"><span>1 · HAUT DU CORPS</span><span aria-hidden="true">⌕</span></div><div class="nkg-trainingbar"><div>Avancement de la séance <b>'+(i>=7?'1 / 1':'0 / 1')+' série</b></div><progress max="1" value="'+(i>=7?1:0)+'"></progress></div>'}
    function num(v){return String(v).replace(/[^0-9.,]/g,'').slice(0,7)}
    function series(){
      return '<div class="card nkg-series"><b>Série 1'+(i>=7?' ✓ · '+reps+' × '+kg+' kg':'')+'</b><div class="serie"><div class="n">1</div>'+['reps','kg'].map((k,j)=>'<label class="f '+(steps[i][2]===k?'nkg-target':'')+'"><span>'+['Reps','Poids (kg)'][j]+'</span><input aria-label="'+['Répétitions','Poids (kg)'][j]+'" type="text" inputmode="'+(j?'decimal':'numeric')+'" data-value="'+k+'" value="'+(j?(i>5?kg:''):(i>4?reps:''))+'" '+(steps[i][2]===k?'':'readonly')+'></label>').join('')+'<div class="info">Objectif <b>8–12</b> · <b>RIR 2</b> · repos 2:30</div></div>'+(i===6?focusBlock(bt('Série terminée','go','p')):bt(i>=7?'Relancer le repos':'Série terminée','idle','p'))+'</div>';
    }
    function render(){
      var s=steps[i],key=s[2];q('#nkg-title').textContent=s[0];q('.nkg-instruction').textContent=s[1];q('.nkg-count').textContent=(i+1)+' / '+steps.length;q('.nkg-progress').value=i+1;q('.nkg-back').disabled=i===0;q('.nkg-next').textContent=key==='done'?'Fermer le guide':key==='reward'?'Continuer':'Me montrer';q('.nkg-next').disabled=false;
      var h='';
      if(key==='seance')h='<div class="nkg-sub">Logbook</div><div class="seances">'+focusBlock(bt('1 · HAUT DU CORPS','go'))+'<button disabled>2 · BAS DU CORPS</button></div>';
      else if(key==='warm')h=shell()+'<div class="log-echauffements">'+focusBlock('<div class="nkg-zone"><button class="s" type="button" data-demo="warmvideo">Échauffement haut</button><label><input aria-label="Valider échauffement haut" type="checkbox" data-demo="warm"></label></div>')+'<div class="nkg-zone"><button class="s" disabled>Échauffement bas</button><label><input aria-label="Valider échauffement bas" type="checkbox" disabled></label></div></div>';
      else if(key==='settings')h=shell()+'<h3>TIRAGE VERTICAL [POULIE]</h3>'+bt('▶ Vidéo d’exécution','idle')+focusBlock('<div class="card nkg-settings"><button type="button" class="s nkg-wide" data-demo="settings">Mes réglages personnels ▾</button><div class="nkg-setting-body" hidden><label class="f"><span>Hauteur du siège</span><input aria-label="Hauteur du siège" value="3" readonly></label></div></div>')+bt('Consignes d’exécution ›','idle');
      else if(key==='series')h=shell()+'<h3>TIRAGE VERTICAL [POULIE]</h3>'+focusBlock(bt('Série 1 ▾','go'))+bt('Remarques pour ton coach','idle');
      else if(['reps','kg','validate'].includes(key))h=shell()+series();
      else if(key==='note')h=shell()+'<div class="card nkg-series"><b>Série 1 ✓ · '+reps+' × '+kg+' kg</b>'+focusBlock(bt('Envoyer une vidéo à mon coach','note'))+'</div>'+bt('Remarques pour ton coach','note')+'<div class="nkg-rest">⏱ Chrono de repos · 2:30 <small>Exemple</small></div>';
      else if(key==='finish')h=shell()+'<div class="nkg-check">✓ Exercice terminé</div>'+focusBlock(bt('Terminer ma séance','go','p'));
      else if(key==='reward')h='<div class="nkg-complete">✓ Séance terminée</div><div class="nkg-medals">'+badge('fin1')+badge('debut1')+badge('ech1')+'</div><div class="nkg-detail" aria-live="polite">3 accomplissements · +9 pts</div>'+focusBlock(bt('Voir le détail des accomplissements','detail'));
      else h='<div class="nkg-complete">✓ Séance terminée</div><div class="card nkg-score"><div>Score de grade Training <b>+9 pts</b></div><progress max="50" value="9"></progress><p class="lib">9 / 50 pts vers Bronze 1 · exemple fictif</p></div>'+bt('Rejouer la fin de séance','replay')+'<div class="nkg-check">Guide terminé</div>';
      scene.innerHTML=h;q('.nkg-scroll').scrollTop=0;
      scene.querySelectorAll('[data-value]').forEach(el=>{el.addEventListener('input',()=>{el.value=num(el.value);q('.nkg-next').textContent=el.value?'Valider et continuer':'Me montrer'});el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();manual()}});});
      scene.querySelectorAll('[data-demo]').forEach(el=>{if(el.dataset.demo==='idle'){el.disabled=true;return;}el.addEventListener(el.type==='checkbox'?'change':'click',()=>act(el.dataset.demo,el));});
      if(key==='done'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var p=scene.querySelector('.nkg-score progress');p.value=0;later(()=>p.value=9,200);}
    }
    function badge(id){var x=window.NK_TRAINING_DATA?.cat.find(v=>v.id===id);if(!x)return '';return '<button type="button" class="nkg-badge" data-demo="'+id+'"><i class="nk4-med" aria-hidden="true" style="background-position:'+((x.tile%9)*100/8)+'% '+(Math.floor(x.tile/9)*100/11)+'%"></i><span>'+x.titre+'</span></button>'}
    function act(a,el){
      if(busy)return;
      if(a==='go'){advance();return}
      if(a==='warmvideo'){q('.nkg-instruction').textContent='Ce bouton ouvre la vidéo d’échauffement si elle est disponible. La case à droite valide sa réalisation.';return;}
      if(a==='warm'){if(el.checked){busy=true;later(advance,420)}return;}
      if(a==='settings'){var b=scene.querySelector('.nkg-setting-body');b.hidden=false;q('.nkg-next').textContent='Continuer';return;}
      if(a==='note'){q('.nkg-instruction').textContent='Dans la vraie séance, sélectionne ta vidéo ou renseigne une remarque. Rien n’est envoyé pendant ce guide.';q('.nkg-next').textContent='Continuer';return;}
      if(a==='detail'){scene.querySelector('.nkg-detail').textContent='Touche un insigne : son objectif et ses points s’affichent ici.';return;}
      if(a==='replay'){i=9;render();return;}
      var x=window.NK_TRAINING_DATA?.cat.find(v=>v.id===a);if(x)scene.querySelector('.nkg-detail').textContent=x.titre+' · +'+x.pts+' pts — '+x.condition;
    }
    function manual(){
      var k=steps[i][2];if(k!=='reps'&&k!=='kg')return;
      var el=scene.querySelector('[data-value="'+k+'"]'),v=el.value.trim();
      if(!v||!Number.isFinite(Number(v.replace(',','.')))||Number(v.replace(',','.'))<0||(k==='reps'&&(!/^\d+$/.test(v)||Number(v)<1))){el.setAttribute('aria-invalid','true');return;}
      if(k==='reps')reps=v;else kg=v;el.blur();advance();
    }
    q('.nkg-next').onclick=function(){
      if(busy)return;
      var k=steps[i][2];if(k==='reps'||k==='kg'){
        var el=scene.querySelector('[data-value="'+k+'"]');if(el.value.trim()){manual();return;}
        busy=true;q('.nkg-next').disabled=true;var v=k==='reps'?'10':'27,5';var delay=matchMedia('(prefers-reduced-motion: reduce)').matches?1:150;
        v.split('').forEach((c,j)=>later(()=>{el.value+=c},delay*(j+1)));
        later(()=>{busy=false;manual()},delay*v.length+400);return;
      }
      if(k==='warm'){var ck=scene.querySelector('input[data-demo=warm]');ck.checked=true;act('warm',ck);return;}
      if(k==='settings'&&scene.querySelector('.nkg-setting-body').hidden){act('settings');return;}
      if(k==='note'&&q('.nkg-next').textContent!=='Continuer'){act('note');return;}
      advance();
    };
    render();
  }
  var scriptUrl=document.currentScript.src;
  window.NK_GUIDE_TRAINING={ouvrir:ouvrir};
})();
