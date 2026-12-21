/* Fixtures publiques exclusivement fictives : deux modules réels + autres gabarits représentatifs. */
(() => {
  const qa=window.QA;
  const jours=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'].map((nom,i)=>({nom,date:(20+i)+'/12'}));
  const champs=[{c:'I',t:'Poids',g:'MESURES',y:'num',u:'kg'},{c:'P',t:'Pas',g:'ACTIVITÉ QUOTIDIENNE',y:'num'},{c:'AK',t:'Coucher',g:'RÉCUPÉRATION',y:'time'},{c:'AL',t:'Réveil',g:'RÉCUPÉRATION',y:'time'},{c:'NOTE',t:'Note rapide',g:'OBSERVATION LIBRE',y:'text'}];
  const tr={ok:true,sem:1,jours,validations:jours.map(()=>false),champs,v:jours.map(()=>[null,null,'','','']),a:jours.map(()=>['','','','','']),kc:jours.map(()=>[300,0])};
  const rm={ok:true,semaines:Array.from({length:26},(_,i)=>({s:i+1,st:i===0?'EN COURS':'À VENIR',ch:[['Phase','MAINTENANCE']],mesures:i===0?{pas:[5000,10000],energie:[120,160]}:undefined})),cartes:[],strat:[],poids:[]};
  const clone=x=>JSON.parse(JSON.stringify(x));
  const api=async q=>{
    qa.calls.push(q.a);
    if(q.a==='tracking')return clone(tr);
    if(q.a==='roadmap')return clone(rm);
    if(q.a==='tracking_ecrire'){let i=champs.findIndex(c=>c.c===q.c);if(i>=0&&tr.v[q.j])tr.v[q.j][i]=q.v;return {ok:true};}
    if(q.a==='tracking_valider'){tr.validations[q.j]=!!q.v;return {ok:true};}
    qa.unexpected.push(q.a);throw Error('Route fictive refusée');
  };
  window.NK_CIBLER_SAISIE=()=>{};
  window.NK_SYNC={durable:(storage,key,value,remove)=>{if(remove)storage.removeItem(key);else storage.setItem(key,JSON.stringify(value));return true;},archive:()=>true,locked:async(_,f)=>f(),tracking:(remote,p)=>({state:JSON.stringify(remote.v[p.j][champs.findIndex(c=>c.c===p.c)])===JSON.stringify(p.brute)?'done':'write'})};
  const card=(title,body,attrs='')=>'<section class="card" '+attrs+'><h2>'+title+'</h2>'+body+'</section>';
  const inp=(id,label)=>'<label for="'+id+'">'+label+'</label><input id="'+id+'" type="text" autocomplete="off" value="">';
  const days='<div class="rp-jours nk-nutrition-days" aria-label="Jours">'+jours.map((j,i)=>'<button type="button" class="s" aria-pressed="'+(i===1)+'">'+j.nom.slice(0,3)+'</button>').join('')+'</div>';
  const layouts={
    logbook:'<h1>Training</h1><div class="seances"><button class="log28-choice" data-state="afaire">Séance 1 · Haut du corps<small>5 exercices · À faire</small></button><button class="log28-choice" data-state="afaire">Séance 2 · Bas du corps<small>6 exercices · À faire</small></button></div>'+card('Série fictive',inp('qa-field','Charge (kg)')+inp('qa-reps','Répétitions')),
    seance:'<div class="log29-titre-detail"><h1>Séance fictive</h1></div>'+card('Exercice',inp('qa-field','Note de série')),
    repas:'<div class="rp-outils"><button class="s" type="button">Mes recettes</button><button class="s" type="button">Liste de courses</button></div>'+days+'<h1>Lundi</h1>'+card('Petit-déjeuner',inp('qa-field','Aliment')+inp('qa-qty','Quantité (g)'),'data-rp-card="1"')+card('Déjeuner','<p class="lib">Repas à renseigner</p>'),
    plan:'<h1>Plan alimentaire</h1>'+days+card('Petit-déjeuner','<p class="lib">Plan fictif</p>'),
    photos:'<h1>Photos</h1>'+card('Ajouter mes photos','<p class="lib">Aucune photo réelle dans cette démonstration.</p><button class="s" type="button">Choisir une pose</button>','id="ph-depot"'),
    bilan:'<h1>Bilan hebdomadaire · S1</h1><form id="bilan-form">'+card('Ton bilan','<label for="qa-field">Ce que tu retiens de cette semaine</label><textarea id="qa-field" rows="4"></textarea>')+'<button type="button" class="s">Enregistrer (fictif)</button></form>',
    medias:'<h1>Corrections</h1><div class="card md-corrections"><h2>Vidéos de démonstration</h2><p class="lib">Aucune vidéo</p></div>',
    evolution:'<h1>Évolution</h1><div class="ev-box card"><h2>Historique fictif</h2><p class="lib">Aucune donnée réelle</p></div>',
    messages:'<h1>Rappels</h1><div class="msg-rappels">'+card('Rappel fictif','<p class="lib">Compléter le bilan</p>')+'</div>',
    communaute:'<div class="commun-tete"><h1>Communauté</h1><p class="lib">Aucune personne réelle</p></div>'+card('Profil fictif','<p>Bienvenue</p>'),
    physio:'<h1>Physio</h1><details class="card ph-g" open><summary>Suivi fictif</summary>'+inp('qa-field','Observation')+'</details>',
    protocole:'<h1>Protocole</h1><details class="card pr-w" open><summary>Semaine fictive</summary><p class="lib">Aucune information réelle</p></details>',
    sante:'<h1>Santé</h1>'+card('Bilan fictif','<p class="lib">Aucun document</p>')+'<p class="ph-note">Données de démonstration</p>',
    outils:'<h1>Outils</h1><div class="card ou-ct"><label for="qa-field">Valeur fictive</label><input id="qa-field" type="text"></div>'
  };
  qa.renderOther=(id,v,esc)=>{
    if(id==='tracking'){window.rendreTracking(v,api,esc,{j:1,donnees:clone(tr)},'FIXTURE-LOT08',1);return;}
    if(id==='roadmap'){window.rendreRoadmap(v,api,esc,'FIXTURE-LOT08');return;}
    v.innerHTML=layouts[id]||'<h1>Chargement</h1><div class="vide">Aucun suivi disponible</div>';
  };
})();
