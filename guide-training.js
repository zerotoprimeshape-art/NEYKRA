/* Guide Training : atelier isolé, sans compte, données réelles ni appels au serveur. */
(function(){
'use strict';
if(window.NK_GUIDE_TRAINING)return;
const scriptUrl=document.currentScript.src;
const asset=name=>new URL(name,scriptUrl).href;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const steps=[
['Logbook','Ta semaine d’entraînement','Le compteur indique les séances restantes jusqu’au samedi. Choisis une séance ; la couleur et le statut indiquent son avancement.','home'],
['Logbook','La loupe : tous les exercices','Touche la loupe pour voir les exercices, les séries et les objectifs. Tu peux ouvrir directement celui de ton choix.','search'],
['Préparation','Échauffement haut ou bas','Ouvre le contenu d’échauffement si disponible, puis coche la zone réellement échauffée.','warm'],
['Préparation','Anticipe ton prochain exercice','Les deux miniatures montrent l’exercice actuel et celui à suivre. Prépare tes accessoires et repère la machine suivante.','thumbs'],
['Préparation','Machine occupée ?','Touche Suivant pour passer à un autre exercice sans perdre tes performances.','nextEx'],
['Préparation','Reviens à ton exercice','Touche Précédent lorsque la machine est libre. Les exercices peuvent aussi être ouverts depuis la loupe.','prevEx'],
['Préparation','Vidéo d’exécution','Ouvre l’aperçu YouTube si ton coach a ajouté une vidéo. Le lecteur est intégré ; le lien permet de l’ouvrir dans YouTube.','video'],
['Préparation','Mes réglages personnels','Note le siège, les poignées, la hauteur de poulie ou un autre repère. Ils restent associés à l’exercice.','settings'],
['Préparation','Consignes d’exécution','Ouvre la fiche technique de ton coach : placement, trajectoire et points d’attention.','instructions'],
['Préparation','Montée en gamme','Lorsqu’elle est prévue, la montée en gamme calcule des séries préparatoires à partir de ta charge de travail et du matériel.','warmup'],
['Préparation','Calculateur de chargement','Sur les machines à disques et les barres compatibles, le calculateur indique la charge à placer de chaque côté.','plates'],
['Séries','Série, objectif, RIR et repos','Ouvre une série. RIR = répétitions encore possibles à la fin de la série. Suis les objectifs de ton coach.','series'],
['Séries','Répétitions réalisées','Saisis tes répétitions réelles. Exemple : 15. Ne modifie pas une performance pour obtenir un succès.','reps'],
['Séries','Charge réalisée','Saisis la charge en kg. Exemple : 27,5 kg. Tu peux modifier une valeur avant ou après validation.','kg'],
['Séries','Historique de la semaine précédente','Lorsque les performances sont comparables, le carnet affiche S−1 sous la série et les écarts en répétitions et en charge.','history'],
['Séries','Prépare ta progression','La phrase indique la prochaine action : augmenter les répétitions à charge égale, augmenter la charge, ou réduire la charge si l’objectif bas n’est pas atteint.','advice'],
['Séries','La charge suivante est proposée','La semaine suivante, si le champ est vide et S−1 est disponible sans ambiguïté, la charge calculée est préremplie. Tu peux la modifier ; elle n’est enregistrée qu’à la saisie ou validation. Une charge déjà prévue reste prioritaire.','prefill'],
['Séries','Valide ta série','Le compteur de séries augmente. Le chrono démarre automatiquement selon le repos prescrit par ton coach.','validate'],
['Repos','Le chrono de repos','Le décompte se lance, par exemple à 2 min. Il ne te force pas à changer d’exercice. Tu peux le fermer ou relancer un repos manuellement.','timer'],
['Repos','Ajoute 15 secondes','Le bouton +15 s ajoute du temps au repos en cours sans effacer le temps déjà écoulé.','plus'],
['Repos','Choisis ton repos','Modifie directement la durée : choisis un palier ou saisis un temps personnalisé.','duration'],
['Séries','Corrige une série si nécessaire','Relancer le repos ne change pas la série affichée. Annuler cette série efface les répétitions, conserve la charge et permet de refaire la série.','undo'],
['Coaching','Écris à ton coach','Dans Remarques pour ton coach, saisis une gêne, une difficulté, un ressenti ou une question. Le carnet transmet la remarque à la synchronisation.','note'],
['Coaching','Envoie une vidéo de ta série','Depuis la série concernée, sélectionne ta vidéo. Vérifie l’exercice, les répétitions et la charge avant l’envoi. Rien n’est envoyé dans cette démonstration.','send'],
['Fin de séance','Dernière série, dernier exercice','Après la dernière série du dernier exercice, aucun repos automatique ne démarre. Tu peux terminer la séance ou revenir à un exercice oublié.','last'],
['Fin de séance','Termine ta séance','Le compteur atteint 100 %. Si des séries manquent, tu peux reprendre la séance ou la clôturer partiellement.','finish'],
['Fin de séance','Tes accomplissements','Jusqu’à quatre insignes sont animés ; le détail contient tous les accomplissements et leurs points. Touche un visuel pour découvrir sa quête, agrandis-le et glisse pour passer à l’insigne suivant.','reward'],
['Fin de séance','Ton score et ton grade','Les points Training alimentent le score commun NEYKRA et la progression du rang. Tu peux passer les animations, y compris les grades, et rejouer ta fin de séance plus tard.','score'],
['Logbook','Une séance terminée','De retour au Logbook, la séance est verte, marquée Terminée, et le nombre de séances restantes diminue. Une séance partielle ou en cours a un statut distinct.','completed'],
['Corrections','Retrouve les vidéos envoyées','Dans Corrections, tes vidéos en attente et les réponses du coach sont regroupées. Tu reçois généralement ta correction sous 24–48 h selon les jours, dans la semaine pour préparer la suivante.','corrections'],
['Corrections','Règle ton téléphone','Filme de préférence en Full HD 1080p à 30 images/seconde : une vidéo trop lourde ou incompatible peut gêner la lecture. Choisis la marque de ton téléphone pour obtenir les réglages et raccourcir la vidéo.','phone'],
['Corrections','Consulte et applique les conseils','La correction reste consultable 7 jours après sa disponibilité ; conserve une copie si nécessaire. Regarde au moins 80 % des corrections : les envois, consultations et corrections appliquées peuvent débloquer des accomplissements lors d’une prochaine séance.','watch'],
['Corrections','Tu es prêt','Retrouve le guide quand tu veux avec le bouton ?. Tu peux aussi revoir tes vidéos corrigées et leurs conseils depuis le Logbook de l’exercice lorsqu’ils sont disponibles.','done']
];
function ouvrir(startKey,express=false){
 if(document.getElementById('nk-guide-training'))return;
 const d=document.createElement('dialog');d.id='nk-guide-training';d.setAttribute('aria-labelledby','nkg-title');
 d.innerHTML='<div class="nkg-shell"><div class="nkg-top"><img src="'+asset('neykra-blanc.png')+'" alt="NEYKRA"><button type="button" class="s nkg-close">Passer le guide</button></div><div class="nkg-copy"><div class="nkg-meta"><span class="nkg-chapter"></span><span class="nkg-count"></span></div><progress class="nkg-progress" max="'+steps.length+'" value="1"></progress><h2 id="nkg-title"></h2><p class="nkg-instruction" aria-live="polite"></p></div><div class="nkg-scroll"><div class="nkg-scene"></div></div><div class="nkg-foot"><p>Exemple fictif · rien n’est transmis au coach</p><div><button class="s nkg-back" type="button">Précédent</button><button class="p nkg-next" type="button">Me montrer</button></div></div></div>';
 const q=s=>d.querySelector(s),scene=q('.nkg-scene'),next=q('.nkg-next'),origin=document.activeElement;
 let auto=express&&window.NK_TRAINING_EXPRESS&&window.NK_TRAINING_EXPRESS_TIMING;
 let audio=null,expressInterval=null,autoChap=-1,autoScene=-1,autoAction=false,autoTyped=0,autoFallback=false,autoTime=0,autoT=0,autoPaused=false,autoDone=false;
 let i=Math.max(0,steps.findIndex(s=>s[3]===startKey)),reps='15',kg='27,5',timers=[],running=false,opened=false,restEnd=0,restTotal=120,iv=null,stopAudio=null,manualNote='';
 const sound=(n)=>{try{window.NK_SON?.jouer(n)}catch(_){}};
 const after=(fn,ms)=>timers.push(setTimeout(()=>{if(d.open)fn()},ms));
 function clear(){timers.forEach(clearTimeout);timers=[];clearInterval(iv);iv=null;stopAudio?.();stopAudio=null;running=false;}
 function stopExpress(){clearInterval(expressInterval);expressInterval=null;if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null;}}
 function close(){stopExpress();clear();d.close();}
 d.addEventListener('close',()=>{stopExpress();clear();d.remove();origin?.isConnected&&origin.focus({preventScroll:true});window.dispatchEvent(new Event('nk-guide-training-close'))});
 q('.nkg-close').onclick=close;
 function jump(n){clear();i=Math.max(0,Math.min(steps.length-1,n));render();}
 function advance(){if(i===steps.length-1){close();return;}jump(i+1);}
 q('.nkg-back').onclick=()=>jump(i-1);
 const wrap=h=>'<div class="nkg-target">'+h+'</div>';
 const btn=(label,a,c='s')=>'<button type="button" class="'+c+' nkg-wide" data-demo="'+a+'"'+(label==='Série terminée'?' data-ok="demo"':'')+'>'+label+'</button>';
 const idle=label=>'<button type="button" class="s nkg-wide" disabled>'+label+'</button>';
 const nav=(a,b)=>'<div class="nav">'+a+b+'</div>';
 const names=['PULL OVER [POULIE]','TIRAGE VERTICAL [POULIE]'];
 const photo=(j,cls='')=>'<div role="img" aria-label="Miniature de démonstration : '+names[j]+'" class="nkg-photo nkg-photo-'+j+' '+cls+'"></div>';
 const thumbs=(j)=>'<div class="nkg-thumbs"><div><b>Exercice actuel · '+(j+1)+'</b>'+photo(j)+'<strong>'+names[j]+'</strong></div><div><b>À suivre · '+(j===0?'2':'—')+'</b>'+(j===0?photo(1)+'<strong>'+names[1]+'</strong>':'<div class="nkg-end-photo">Dernier exercice</div>')+'</div></div>';
 const tabs=correction=>'<div class="nkg-subtabs"><span class="'+(!correction?'selected':'')+'">Logbook</span><span class="'+(correction?'selected':'')+'">Corrections</span></div>';
 const home=(done=false,search=false)=>tabs(false)+'<button type="button" class="s nkg-wide" disabled>▶ Consulter le tutoriel · 1 min 30</button><div class="card log29-resume"><b>'+(done?'1':'2')+' / 2 séances restantes</b><span>fin samedi</span></div><div class="nkg-list"><div class="log29-choix-ligne">'+(search?'<button class="log28-choice" data-state="afaire" disabled><b>1 · HAUT DU CORPS</b><small>2 exercices · 0/2 séries</small><span class="log28-state">À faire</span></button>':wrap('<button class="log28-choice" data-demo="go" data-state="'+(done?'faite':'afaire')+'"><b>1 · HAUT DU CORPS</b><small>2 exercices · '+(done?'2/2':'0/2')+' séries</small><span class="log28-state">'+(done?'✓ Terminée':'À faire')+'</span></button>'))+(search?wrap(btn('🔍','open')):'<button class="s" disabled>🔍</button>')+'</div><div class="log29-choix-ligne"><button class="log28-choice" data-state="afaire" disabled><b>2 · BAS DU CORPS</b><small>3 exercices · À faire</small></button><button class="s" disabled>🔍</button></div></div>';
 const shell=(n=0,j=0)=>'<div class="nkg-sub">← Logbook</div><div class="nkg-session"><span>1 · HAUT DU CORPS</span><span>🔍</span></div><div class="nkg-trainingbar"><div>Avancement de la séance <b>'+n+' / 2 séries</b></div><progress max="2" value="'+n+'"></progress></div>';
 const serie=(key='',done=false)=>'<div class="card nkg-series"><b>Série 1'+(done?' ✓ · '+esc(reps)+' × '+esc(kg)+' kg':'')+'</b><div class="serie"><div class="n">1</div>'+['reps','kg'].map((k,j)=>'<label class="f '+(key===k?'nkg-target':'')+'"><span>'+['Reps','Poids (kg)'][j]+'</span><input aria-label="'+['Répétitions','Poids (kg)'][j]+'" type="text" inputmode="'+(j?'decimal':'numeric')+'" data-value="'+k+'" value="'+esc(key===k?'':j?(key==='reps'?'':kg):reps)+'" '+(key===k?'':'readonly')+'></label>').join('')+'<div class="info">Objectif <b>10–15</b> · <b>0 RIR</b> · repos 2 min</div></div>'+(['history','advice','validate','undo'].includes(key)?'<p class="lib">S1 : <b>12 × 27,5 kg</b> · '+(Number(reps)-12>0?'+':'')+(Number(reps)-12)+' reps · '+(Number(kg.replace(',','.'))-27.5).toLocaleString('fr-FR')+' kg</p>':'')+(['advice','validate','undo'].includes(key)?'<p class="nkg-advice">'+esc(advice())+'</p>':'')+(key==='validate'?wrap(btn('Série terminée','go','p')):done?btn('Relancer le repos','rest','p'):idle('Série terminée'))+'</div>';
 function advice(){const res=window.NK_TRAINING_PROGRESSION?.advice({nom:'PULL OVER [POULIE]',progression:{pct:5,step:2.5}},reps,kg,'10-15');return !res?'Prochaine fois : objectif à confirmer':(res.dir==='up'?'↑ Prochaine fois : augmenter la charge':res.dir==='down'?'↓ Prochaine fois : réduire la charge':'→ Prochaine fois : progresser en répétitions')+(res.kg!=null?' · '+res.kg.toLocaleString('fr-FR')+' kg':' · palier à confirmer');}
 function video(){return '<div class="nkg-video"><div class="nkg-player">'+photo(0)+'<button type="button" class="nkg-play" data-demo="preview" aria-label="Lire l’aperçu fictif">▶</button></div><div class="lib">Aperçu YouTube · démonstration fictive</div>'+btn('Ouvrir la vidéo dans YouTube','preview')+'<p class="lib nkg-video-msg" hidden>Dans le vrai carnet, ce lecteur et ce lien ouvrent la vidéo d’exécution de ton coach.</p></div>'}
 function badge(id){const x=window.NK_TRAINING_DATA?.cat.find(v=>v.id===id);return x?'<button type="button" class="nkg-badge" data-demo="badge:'+id+'"><i class="nk4-med" aria-hidden="true" style="background-position:'+((x.tile%9)*100/8)+'% '+(Math.floor(x.tile/9)*100/11)+'%"></i><span>'+esc(x.titre)+'</span></button>':'';}
 function timer(){return '<div class="nkg-clock"><div><small>Repos · cible <b class="nkg-rest-total"></b></small><strong class="nkg-rest-time">2:00</strong></div><div class="nkg-rest-buttons">'+btn('+15 s','plus')+btn('Modifier','options')+btn('Fermer','stop')+'</div></div><div class="nkg-options" hidden><div class="nkg-durations">'+[30,60,90,120,150,180,240,300].map(s=>btn(s>=60?(s/60).toLocaleString('fr-FR')+' min':s+' s','duration:'+s)).join('')+'</div><label>Durée personnalisée (mm:ss)<input type="text" inputmode="numeric" id="nkg-custom" placeholder="2:30"></label>'+btn('Appliquer','custom','p')+'</div>'}
 function format(s){return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
 function tick(){const t=scene.querySelector('.nkg-rest-time'),total=scene.querySelector('.nkg-rest-total');if(!t)return;t.textContent=format(Math.max(0,Math.ceil((restEnd-Date.now())/1000)));total.textContent=format(restTotal)}
 function setRest(sec,keep=false){const elapsed=keep?Math.max(0,Date.now()-(restEnd-restTotal*1000)):0;restTotal=sec;restEnd=Date.now()+Math.max(0,sec*1000-elapsed);clearInterval(iv);stopAudio?.();try{stopAudio=window.NK_SON?.estActif()?window.NK_SON.repos(restEnd):null}catch(_){};tick();iv=setInterval(tick,250);}
 function openPanel(){const p=scene.querySelector('[data-panel]');if(p)p.hidden=false;opened=true;next.textContent='Continuer';}
 function render(){
  const s=steps[i],k=s[3];opened=false;q('.nkg-chapter').textContent=s[0]+' · Guide Training';q('.nkg-count').textContent=(i+1)+' / '+steps.length;q('.nkg-progress').value=i+1;q('#nkg-title').textContent=s[1];q('.nkg-instruction').textContent=s[2];q('.nkg-back').disabled=i===0;next.disabled=false;next.textContent=k==='done'?'Fermer le guide':'Me montrer';
  let h='';
  switch(k){
   case 'home':h=home();break;
   case 'search':h=home(false,true)+'<div class="card" data-panel hidden><b>1 · HAUT DU CORPS</b>'+names.map((n,j)=>'<button class="s nkg-search-item" data-demo="go">'+photo(j)+'<span>'+(j+1)+'. '+n+'<small>1 × 10–15</small></span></button>').join('')+'</div>';break;
   case 'warm':h=shell()+'<div class="log-echauffements">'+wrap('<div class="nkg-zone">'+btn('Échauffement haut','warmvideo')+'<label><input aria-label="Valider échauffement haut" type="checkbox" data-demo="warm"></label></div>')+'<div class="nkg-zone">'+btn('Échauffement bas','warmvideo')+'<label><input aria-label="Valider échauffement bas" type="checkbox" data-demo="warm"></label></div></div><div class="card" data-panel hidden>Contenu d’échauffement prévu par ton coach (aperçu fictif).</div>';break;
   case 'thumbs':h=shell()+wrap(thumbs(0))+nav(idle('← Précédent'),idle('Suivant →'));break;
   case 'nextEx':h=shell()+thumbs(0)+nav(idle('← Précédent'),wrap(btn('Suivant →','go','p')));break;
   case 'prevEx':h=shell()+thumbs(1)+nav(wrap(btn('← Précédent','go')),idle('Suivant →'));break;
   case 'video':h=shell()+thumbs(0)+wrap(btn('▶ Vidéo d’exécution','open','p'))+'<div data-panel hidden>'+video()+'</div>';break;
   case 'settings':h=shell()+wrap(btn('Mes réglages personnels ▾','open'))+'<div class="card" data-panel hidden><label class="f"><span>Hauteur de poulie</span><input data-value="setting" aria-label="Hauteur de poulie" value="" placeholder="Ex. 3"></label>'+btn('Enregistrer','setting','p')+'</div>';break;
   case 'instructions':h=shell()+wrap(btn('Consignes d’exécution ›','open'))+'<div class="card" data-panel hidden><b>Consignes d’exécution · Exemple</b><p>Adopte le placement donné par ton coach, garde le mouvement contrôlé et respecte l’amplitude prévue.</p>'+btn('Fermer les consignes','go')+'</div>';break;
   case 'warmup':h=wrap(btn('🔥 Montée en gamme ▾','open'))+'<div class="card" data-panel hidden><p>Exemple · charge de travail 100 kg</p><p>1 · 6 reps · 50 kg</p><p>2 · 3–5 reps · 70 kg</p><p>3 · 1–2 reps · 90 kg</p><p class="lib">Les paliers réels dépendent de l’exercice, de la charge et du matériel.</p></div>';break;
   case 'plates':h=wrap(btn('⚖️ Calculateur de chargement ▾','open'))+'<div class="card" data-panel hidden><label>Charge totale (kg)<input data-value="plates" inputmode="decimal" value="60"></label><label>Type de chargement<select data-demo="plate-type"><option value="barre">Barre libre · 20 kg</option><option value="machine">Machine / Smith · 2 côtés</option></select></label><p class="nkg-plate-result">20 kg à gauche · 20 kg à droite (+ barre de 20 kg)</p></div>';break;
   case 'series':h=shell()+wrap(btn('Série 1 ▾','open'))+'<div data-panel hidden>'+serie()+'</div>';break;
   case 'reps':case 'kg':case 'history':case 'advice':case 'validate':h=shell()+serie(k);break;
   case 'prefill':h='<div class="card"><b>Semaine suivante · Série 1</b><p class="lib">Exemple après 15 × 27,5 kg, objectif 10–15</p>'+wrap('<label class="f"><span>Poids (kg)</span><input aria-label="Charge préremplie" data-value="prefill" inputmode="decimal" value="30"></label>')+'<p class="lib">Charge proposée depuis S−1 · modifiable avant validation.</p>'+btn('Modifier la charge','edit')+'</div>';break;
   case 'timer':case 'plus':case 'duration':h=shell(1)+'<div class="nkg-check">✓ Série 1 terminée</div>'+wrap(timer());break;
   case 'undo':h=shell(1)+serie('undo',true)+wrap(btn('Annuler cette série','open'))+'<div class="card" data-panel hidden><p>Annuler cette série ? La charge restera renseignée.</p>'+nav(btn('Conserver','go'),btn('Annuler la série','undo','p'))+'</div>';break;
   case 'note':h=shell(1)+wrap(btn('Remarques pour ton coach ▾','open'))+'<div class="card" data-panel hidden><textarea data-value="note" aria-label="Remarques pour ton coach" placeholder="Ex. ressenti, question…">'+esc(manualNote)+'</textarea>'+btn('Enregistrer la remarque','save-note','p')+'</div>';break;
   case 'send':h=shell(1)+serie('undo',true)+wrap(btn('Envoyer une vidéo à mon coach','open'))+'<div class="card" data-panel hidden><b>Vidéo de la série · exemple</b><p>'+esc(reps)+' répétitions · '+esc(kg)+' kg</p>'+btn('Choisir une vidéo (simulation)','file')+'<p class="lib" id="nkg-file">Aucun fichier sélectionné</p>'+btn('Simuler l’envoi','send','p')+'</div>';break;
   case 'last':h=shell(1,1)+thumbs(1)+wrap(btn('Série terminée','last','p'))+'<div data-panel hidden><div class="nkg-check">✓ Exercice terminé · aucun chrono lancé</div><div class="nkg-trainingbar"><div>Avancement <b>2 / 2 séries</b></div><progress value="2" max="2"></progress></div></div>';break;
   case 'finish':h=shell(2)+wrap(btn('Terminer ma séance','go','p'))+'<div class="lib">Si la séance est incomplète : Continuer ma séance / Clôturer cette séance.</div>';break;
   case 'reward':h='<div class="nkg-complete">✓ Séance terminée</div><div class="nkg-medals">'+badge('fin1')+badge('debut1')+badge('ech1')+'</div><div class="nkg-detail" aria-live="polite">3 accomplissements · +9 pts</div>'+wrap(btn('Voir le détail des accomplissements','detail'));break;
   case 'score':h='<div class="nkg-complete">✓ Séance terminée</div><div class="card nkg-score"><div>Points Training · score NEYKRA <b>+9 pts</b></div><progress max="50" value="9"></progress><p class="lib">9 / 50 pts vers Bronze 1 · exemple fictif</p></div>'+btn('Rejouer la fin de séance','replay')+btn('Passer l’animation','go');break;
   case 'completed':h=home(true);break;
   case 'corrections':h=tabs(true)+'<div class="card"><b>🎥 Mes vidéos envoyées</b><p>PULL OVER [POULIE] · Série 1</p><p class="lib">En attente de la correction de ton coach</p></div><div class="card"><b>TIRAGE VERTICAL [POULIE]</b><p class="lib">Correction disponible</p>'+wrap(btn('Consulter la correction','go','p'))+'</div>';break;
   case 'phone':h=tabs(true)+wrap(btn('⚠️ Consignes vidéo · 1080p','open'))+'<div class="card" data-panel hidden>'+(window.NK_VIDEO_GUIDE?.html()||'<p>Filme en 1080p à 30 i/s.</p>')+'<p class="lib">Rogne la vidéo pour ne garder que l’exécution. Garde seulement ta série, idéalement autour d’une minute (3 minutes maximum).</p></div>';break;
   case 'watch':h=tabs(true)+'<div class="card"><b>Correction de ton coach</b><div class="nkg-player">'+photo(1)+'<button class="nkg-play" data-demo="watch" aria-label="Simuler la consultation">▶</button></div><progress class="nkg-watched" max="100" value="0" style="width:100%"></progress><div class="lib">Exemple fictif · disponible 7 jours</div>'+btn('Enregistrer une copie','copy')+'<p class="lib" data-panel hidden>✓ Correction consultée · exemple. Applique les consignes lors de ta prochaine séance.</p></div>';break;
   default:h='<div class="nkg-complete">✓ Guide terminé</div>'+tabs(true)+'<div class="card"><b>Tu connais maintenant le Training.</b><p class="lib">Reviens à l’aide ? si nécessaire. Tes exercices, tes réglages et tes résultats sont propres à ton programme.</p></div>';
  }
  scene.innerHTML=h;q('.nkg-scroll').scrollTop=0;
  if(window.NK_VIDEO_GUIDE&&k==='phone')window.NK_VIDEO_GUIDE.brancher(scene,esc);
  if(!auto&&['timer','plus','duration'].includes(k)){setRest(k==='duration'?135:120);if(k==='timer')next.textContent='Continuer';}
  if(k==='score'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const p=scene.querySelector('.nkg-score progress');p.value=0;after(()=>p.value=9,250);}
  scene.querySelectorAll('[data-value]').forEach(el=>{el.addEventListener('input',()=>{if(['reps','kg','prefill'].includes(el.dataset.value))el.value=el.value.replace(/[^\d.,]/g,'').slice(0,7);if(['reps','kg'].includes(el.dataset.value))next.textContent=el.value?'Valider et continuer':'Me montrer';if(el.dataset.value==='plates')plate();});el.addEventListener('keydown',e=>{if(e.key==='Enter'&&['reps','kg'].includes(el.dataset.value)){e.preventDefault();manual();}});});
  scene.querySelectorAll('[data-demo]').forEach(el=>el.addEventListener(el.type==='checkbox'||el.tagName==='SELECT'?'change':'click',()=>act(el.dataset.demo,el)));
 }
 function plate(){const n=Number(scene.querySelector('[data-value=plates]').value.replace(',','.')),bar=scene.querySelector('[data-demo=plate-type]').value==='barre'?20:0;scene.querySelector('.nkg-plate-result').textContent=n>=bar?((n-bar)/2).toLocaleString('fr-FR')+' kg à gauche · '+((n-bar)/2).toLocaleString('fr-FR')+' kg à droite'+(bar?' (+ barre de 20 kg)':''):'Charge incompatible';}
 function act(a,el){
  if(running)return;
  if(a==='go'){advance();return}
  if(a==='open'){openPanel();return}
  if(a==='warmvideo'){scene.querySelector('[data-panel]').hidden=false;return}
  if(a==='warm'){if(el.checked){running=true;after(advance,350)}return}
  if(a==='preview'){scene.querySelector('.nkg-video-msg').hidden=false;return}
  if(a==='setting'){advance();return}
  if(a==='plate-type'){plate();return}
  if(a==='edit'){scene.querySelector('[data-value=prefill]').focus();next.textContent='Continuer';return}
  if(a==='plus'){setRest(restTotal+15,true);next.textContent='Continuer';opened=true;return}
  if(a==='options'){scene.querySelector('.nkg-options').hidden=false;opened=true;next.textContent='Continuer';return}
  if(a.startsWith('duration:')){setRest(+a.split(':')[1],true);next.textContent='Continuer';return}
  if(a==='custom'){const x=scene.querySelector('#nkg-custom').value.trim().match(/^(\d+):([0-5]\d)$/);if(x&&(+x[1]||+x[2])){setRest(+x[1]*60+ +x[2],true);next.textContent='Continuer';}return;}
  if(a==='stop'){clearInterval(iv);stopAudio?.();scene.querySelector('.nkg-clock').hidden=true;next.textContent='Continuer';return}
  if(a==='rest'){scene.querySelector('.nkg-series').insertAdjacentHTML('beforeend','<p class="lib">Repos relancé manuellement · exemple.</p>');return}
  if(a==='undo'){scene.querySelector('[data-panel]').innerHTML='<p class="nkg-check">Série annulée · charge conservée</p>';next.textContent='Continuer';return}
  if(a==='save-note'){manualNote=scene.querySelector('[data-value=note]').value;scene.querySelector('[data-panel]').insertAdjacentHTML('beforeend','<p class="nkg-check">✓ Remarque enregistrée (simulation)</p>');next.textContent='Continuer';return}
  if(a==='file'){scene.querySelector('#nkg-file').textContent='Vidéo-exemple.mp4 · sélection fictive';return}
  if(a==='send'){scene.querySelector('#nkg-file').textContent='✓ Envoi simulé · rien n’a été transmis';next.textContent='Continuer';return}
  if(a==='last'){scene.querySelector('.nkg-trainingbar b').textContent='2 / 2 séries';scene.querySelector('.nkg-trainingbar progress').value=2;openPanel();return}
  if(a==='detail'){scene.querySelector('.nkg-detail').textContent='Touche un insigne pour afficher son objectif et ses points.';next.textContent='Continuer';return}
  if(a.startsWith('badge:')){const x=window.NK_TRAINING_DATA.cat.find(v=>v.id===a.slice(6));scene.querySelector('.nkg-detail').textContent=x.titre+' · +'+x.pts+' pts — '+x.condition;return}
  if(a==='replay'){jump(steps.findIndex(s=>s[3]==='reward'));return}
  if(a==='watch'){scene.querySelector('.nkg-watched').value=100;openPanel();sound('valide');return}
  if(a==='copy'){scene.querySelector('[data-panel]').hidden=false;scene.querySelector('[data-panel]').textContent='Dans la vraie correction, Enregistrer permet de conserver la vidéo sur ton appareil.';next.textContent='Continuer';return}
 }
 function manual(){const k=steps[i][3],el=scene.querySelector('[data-value="'+k+'"]');if(!el)return;const v=el.value.trim();if(!v||!Number.isFinite(Number(v.replace(',','.')))||Number(v.replace(',','.'))<0||(k==='reps'&&(!/^\d+$/.test(v)||Number(v)>200))){el.setAttribute('aria-invalid','true');return;}if(k==='reps')reps=v;else kg=v;el.blur();advance();}
 function type(el,value,fn){running=true;next.disabled=true;el.value='';const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?1:80;value.split('').forEach((c,j)=>after(()=>{el.value+=c;sound(c===' '?'frappeEsp':'frappe')},delay*(j+1)));after(()=>{running=false;next.disabled=false;fn()},delay*value.length+250);}
 next.onclick=()=>{
  if(running)return;const k=steps[i][3];
  if(['reps','kg'].includes(k)){const el=scene.querySelector('[data-value="'+k+'"]');if(el.value.trim())manual();else type(el,k==='reps'?'15':'27,5',manual);return;}
  if(k==='warm'){const el=scene.querySelector('input[data-demo=warm]');el.checked=true;sound('caseOn');act('warm',el);return}
  if(k==='plus'&&!opened){act('plus');return}
  if(k==='duration'&&!opened){act('options');return}
  if(k==='duration'&&opened&&next.textContent==='Continuer'&&!scene.querySelector('.nkg-options').hidden&&restTotal===135){setRest(150,true);return}
  if(k==='duration'){advance();return}
  if(k==='last'&&!opened){sound('impact');act('last');return}
  if(k==='watch'&&!opened){act('watch');return}
  if(k==='note'&&opened&&!scene.querySelector('[data-value=note]').value.trim()){type(scene.querySelector('[data-value=note]'),'Le mouvement est plus stable.',()=>act('save-note'));return}
  if(k==='settings'&&opened&&!scene.querySelector('[data-value=setting]').value.trim()){type(scene.querySelector('[data-value=setting]'),'3',()=>{next.textContent='Continuer'});return}
  if(k==='send'&&opened&&scene.querySelector('#nkg-file').textContent==='Aucun fichier sélectionné'){act('file');return}
  if(k==='send'&&opened&&!scene.querySelector('#nkg-file').textContent.includes('simulé')){act('send');return}
  if(k==='phone'&&opened){const sel=scene.querySelector('[data-video-phone]');if(sel&&!sel.value){sel.value='apple';sel.dispatchEvent(new Event('change',{bubbles:true}));return;}}
  if(k==='reward'&&next.textContent!=='Continuer'){act('detail');return}
  if(k==='undo'&&opened&&scene.querySelector('[data-panel] button[data-demo=undo]')){act('undo');return}
  if(k==='prefill'&&!opened){opened=true;const el=scene.querySelector('[data-value=prefill]');type(el,'27,5',()=>{next.textContent='Continuer'});return}
  if(['search','video','settings','instructions','warmup','plates','series','note','send','phone','undo'].includes(k)&&!opened){openPanel();return}
  if(k==='validate')sound('impact');
  advance();
 };
 function expressMode(){
  const chapters=window.NK_TRAINING_EXPRESS, timing=window.NK_TRAINING_EXPRESS_TIMING;
  const foot=q('.nkg-foot'), skip=q('.nkg-close');
  foot.innerHTML='<p class="nkg-audio-status">Narration ×1,40 · démonstration automatique</p><div class="nkg-express-controls"><div class="nk-guide-playrow"><button class="s nkg-e-minus" aria-label="Reculer de 10 secondes" type="button" hidden>−10 s</button><button class="p nkg-e-play" type="button">Pause</button><button class="s nkg-e-plus" aria-label="Avancer de 10 secondes" type="button" hidden>+10 s</button></div></div>';
  foot.querySelector('.nkg-express-controls').appendChild(skip);
  const play=q('.nkg-e-play'), seekRow=q('.nk-guide-playrow'), minus=q('.nkg-e-minus'), plus=q('.nkg-e-plus');
  let seeking=false;
  function showPause(){seekRow.classList.toggle('nk-guide-paused',autoPaused&&!finished);minus.hidden=plus.hidden=!autoPaused||finished;}
  // render() conserve ses références aux commandes du parcours détaillé.
  foot.appendChild(next);next.hidden=true;const back=document.createElement('button');back.className='nkg-back';back.hidden=true;foot.appendChild(back);
  d.classList.add('nkg-express');
  let fallbackAt=0,baseOffset=0,finished=false;
  audio=new Audio(asset('guide-training-express-v2.mp3'));audio.preload='auto';
  const soundOn=()=>!seeking&&!audio?.muted&&window.NK_SON?.estActif();
  if(window.NK_SON&&!window.NK_SON.estActif()){audio.muted=true;}
  function now(){return autoFallback?fallbackAt+(autoPaused?0:(performance.now()-baseOffset)/1000):audio.currentTime;}
  function show(c,j){
   const entry=chapters[c].scenes[j],n=steps.findIndex(s=>s[3]===entry[0]);if(n<0)return;
   jump(n);autoChap=c;autoScene=j;autoAction=false;autoTyped=0;
   // Les commandes de démonstration ne modifient jamais de données, même si le client les touche.
   scene.querySelectorAll('button,input,textarea,select,a').forEach(e=>{e.tabIndex=-1;});
   q('.nkg-chapter').textContent='Training · '+chapters[c].titre;
   q('.nkg-count').textContent=(c+1)+' / '+chapters.length;
   q('.nkg-progress').max=timing[timing.length-1].end;q('.nkg-progress').value=now();
   q('#nkg-title').textContent=steps[n][1];
   q('.nkg-instruction').textContent=entry[1]||chapters[c].scenes[j-1]?.[1]||'';
   if(entry[0]==='timer'){scene.querySelector('.nkg-rest-total').textContent='2:00';scene.querySelector('.nkg-rest-time').textContent='2:00';scene.insertAdjacentHTML('beforeend','<div class="nkg-express-timer-bubble" aria-label="Chronomètre à droite">⏱</div>');}
   const target=scene.querySelector('.nkg-target');if(target)target.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  function showPanel(){const p=scene.querySelector('[data-panel]');if(p){p.hidden=false;p.scrollIntoView({block:'nearest',behavior:'smooth'});}}
  function fill(selector,value,ratio){const el=scene.querySelector(selector);if(!el)return;const n=Math.min(value.length,Math.floor(Math.max(0,ratio)*value.length));if(n>autoTyped){el.value=value.slice(0,n);if(soundOn())sound('frappe');autoTyped=n;}}
  function demo(entry,ratio){
   const a=entry[2];if(!a)return;
   if(!autoAction&&ratio>=.18){
    autoAction=true;if(soundOn())sound(a==='validate'?'impact':a==='warm'?'caseOn':'clic');
    if(['open','setting','note','send','phone','watch'].includes(a))showPanel();
    if(a==='warm'){const e=scene.querySelector('input[data-demo=warm]');if(e)e.checked=true;}
    if(a==='validate'){const b=scene.querySelector('.nkg-trainingbar b'),p=scene.querySelector('.nkg-trainingbar progress');if(b)b.textContent='1 / 2 séries';if(p)p.value=1;scene.insertAdjacentHTML('beforeend','<div class="nkg-check">✓ Série 1 terminée</div>');}
    if(a==='detail'){const e=scene.querySelector('.nkg-detail');if(e)e.textContent='Tous les insignes et leurs points sont disponibles dans le détail.';}
    if(a==='send'){const e=scene.querySelector('#nkg-file');if(e)e.textContent='✓ Vidéo sélectionnée · exemple fictif';}
   }
   if(a==='reps')fill('[data-value=reps]','15',(ratio-.18)*2);
   if(a==='kg')fill('[data-value=kg]','27,5',(ratio-.18)*2);
   if(a==='setting')fill('[data-value=setting]','3',(ratio-.2)*2);
   if(a==='note')fill('[data-value=note]','Mouvement plus stable.',(ratio-.25)*2);
   if(a==='watch'){const e=scene.querySelector('.nkg-watched');if(e)e.value=Math.min(100,ratio*110);}
  }
  function complete(){if(finished)return;finished=true;autoDone=true;audio.pause();clearInterval(expressInterval);jump(steps.findIndex(s=>s[3]==='done'));q('.nkg-chapter').textContent='Training · Guide express';q('.nkg-count').textContent='8 / 8';q('.nkg-progress').max=1;q('.nkg-progress').value=1;q('.nkg-instruction').textContent='Tu peux revoir ce tutoriel à tout moment.';play.textContent='Terminer';showPause();}
  function tickExpress(force=false){
   if(finished||(!force&&autoPaused)||(!autoFallback&&initial&&!Number.isFinite(audio.duration)))return;const t=now();
   if(t>=timing[timing.length-1].end+.05||audio.ended){complete();return;}
   let c=timing.findIndex(x=>t<x.end);if(c<0)c=timing.length-1;
   let time=timing[c],local=Math.max(0,t-time.start),j=0;for(let k=1;k<time.cues.length;k++)if(time.cues[k]<=local)j=k;
   if(c!==autoChap||j!==autoScene)show(c,j);
   const from=time.cues[j],to=time.cues[j+1]??(time.end-time.start);demo(chapters[c].scenes[j],Math.max(0,Math.min(1,(local-from)/Math.max(.1,to-from))));
   q('.nkg-progress').value=t;
   if(chapters[c].scenes[j][0]==='timer'){const el=scene.querySelector('.nkg-rest-time');if(el)el.textContent=format(120-Math.min(119,Math.floor(local)));}
  }
  function fallback(){if(!audio||!d.open||autoFallback||finished)return;autoFallback=true;fallbackAt=audio.currentTime||timing[initial].start;baseOffset=performance.now();audio.pause();q('.nkg-audio-status').textContent='Voix indisponible · démonstration automatique avec texte';}
  play.onclick=()=>{if(finished){close();return;}if(autoPaused){autoPaused=false;play.textContent='Pause';if(autoFallback)baseOffset=performance.now();else audio.play().catch(fallback);}else{if(autoFallback)fallbackAt=now();autoPaused=true;audio.pause();play.textContent='Reprendre';}showPause();};
  function seek(delta){
    if(!autoPaused||finished||(!autoFallback&&!Number.isFinite(audio.duration)))return;
    const end=Math.min(timing[timing.length-1].end,autoFallback?Infinity:audio.duration);
    const target=Math.max(0,Math.min(Math.max(0,end-.05),now()+delta));
    if(autoFallback){fallbackAt=target;baseOffset=performance.now();}else audio.currentTime=target;
    // Force le rendu même en pause avec réinitialisation de la scène en cours.
    seeking=true;autoChap=-1;autoScene=-1;try{tickExpress(true);}finally{seeking=false;}
  }
  minus.onclick=()=>seek(-10);plus.onclick=()=>seek(10);
  audio.addEventListener('ended',complete);audio.addEventListener('error',fallback);
  const initial=startKey==='corrections'?7:startKey==='finish'?6:0;
  if(initial)audio.addEventListener('loadedmetadata',()=>{audio.currentTime=timing[initial].start;},{once:true});
  show(initial,0);expressInterval=setInterval(tickExpress,80);audio.play().catch(fallback);
 }
 document.body.appendChild(d);d.showModal();render();if(auto)expressMode();
}
window.NK_GUIDE_TRAINING={ouvrir,ouvrirExpress:(startKey)=>ouvrir(startKey,true),steps:steps.map(s=>s[3])};
})();
