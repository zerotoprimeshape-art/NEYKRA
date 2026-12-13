(function () {
  'use strict';

  const dateParis = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
  const argent = new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'});
  const moyens = ['Espèces','GoCardless','Stripe','Carte cadeau Carrefour','Carte cadeau TotalEnergies','Virement','Autre'];
  const euros = centimes => argent.format(centimes/100);
  const aujourd = () => dateParis.format(new Date());
  const dateFr = s => /^\d{4}-\d{2}-\d{2}$/.test(s||'') ? s.split('-').reverse().join('/') : 'Date inconnue';
  const dateValide = date => /^\d{4}-\d{2}-\d{2}$/.test(date||'') &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
  const iso = d => d.toISOString().slice(0,10);
  const vide = () => ({version:1,versements:[],restitutions:[],modesAvance:{}});
  const journal = etat => etat.finance || vide();
  const ecrire = etat => etat.finance || (etat.finance=vide());
  const somme = (lignes,champ='montant') => lignes.reduce((total,x)=>total+(Number(x[champ])||0),0);
  const presentiel = etat => etat.presentiel || {seances:[],avances:[]};
  const capacite = a => a.tarif>0?Math.floor(a.montant/a.tarif):0;
  const utilises = (e,a) => e.seances.filter(s=>s.paiement==='credit'&&s.avance===a.id).length;

  function montant(texte) {
    const m=/^(\d{1,6})(?:[,.](\d{1,2}))?$/.exec(String(texte).trim());
    if(!m)throw Error('Indique un montant valide en euros.');
    return Number(m[1])*100+Number((m[2]||'').padEnd(2,'0'));
  }

  function semaine(jour) {
    const d=new Date(jour+'T12:00:00Z');
    d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);
    const debut=iso(d);
    d.setUTCDate(d.getUTCDate()+6);
    return {debut,fin:iso(d)};
  }

  function datesEcheances(d,horizon) {
    if(d.mode==='unique')return [d.debut];
    const dates=[], [annee,mois,jour]=d.debut.split('-').map(Number);
    const limite=d.renouvelable?1200:d.duree;
    for(let i=1;i<=limite;i++){
      const dernier=new Date(Date.UTC(annee,mois+i,0)).getUTCDate();
      const date=iso(new Date(Date.UTC(annee,mois+i-1,Math.min(jour,dernier))));
      dates.push(date);
      if(d.renouvelable&&date>horizon)break;
    }
    return dates;
  }

  function cle(type,id,date) { return JSON.stringify([type,id,date||'']); }
  function nomDossier(d) { return d.prenom+(d.nom?' '+d.nom:''); }
  function cibleDossier(d,date) {
    return {id:d.id,ref:d.ref||'',client:d.ref||'dossier:'+d.id,nom:nomDossier(d),date,portee:'echeance',
      type:d.offre==='p1'||d.offre==='training'||d.offre==='repas'?'individuel':'forfait'};
  }
  function cibleSeance(s) {
    return {id:s.id,ref:s.ref,client:s.ref,date:s.date,portee:'seance',type:'individuel',session:true};
  }
  function cibleAvance(a) {
    return {id:a.id,ref:a.ref,client:a.ref,date:a.date,portee:'avance',type:'avance'};
  }
  const historique = (cible,recette) => ({...cible,cle:cle(cible.portee,cible.id,cible.portee==='echeance'?cible.date:''),...recette,ancien:true});

  function paiementsDossier(etat,d,date) {
    const cible=cibleDossier(d,date), precedent=d.paye?.[date];
    const k=cle('echeance',d.id,date), lignes=journal(etat).versements.filter(p=>p.cle===k&&!p.annule);
    if(precedent)lignes.unshift(historique(cible,{recu:precedent.date||date,moyen:precedent.moyen||'',montant:precedent.montant??d.montant}));
    const recu=somme(lignes);
    const total=precedent?(precedent.montant??d.montant):(lignes[0]?.du??d.montant);
    return {...cible,cle:k,total,recu,reste:Math.max(0,total-recu),lignes};
  }

  function datesDossier(etat,d,horizon) {
    return [...new Set(datesEcheances(d,horizon).concat(Object.keys(d.paye||{}),
      journal(etat).versements.filter(p=>p.portee==='echeance'&&p.id===d.id).map(p=>p.date)))].sort();
  }

  function paiementsSeance(etat,s) {
    const cible=cibleSeance(s), k=cle('seance',s.id);
    const lignes=journal(etat).versements.filter(p=>p.cle===k&&!p.annule);
    if(s.paiement==='direct')lignes.unshift(historique(cible,{recu:s.encaisse||s.date,moyen:'',montant:s.prix}));
    const recu=somme(lignes);
    const couvert=s.paiement==='credit'||s.paiement==='forfait';
    return {...cible,cle:k,total:s.prix,recu,reste:couvert?0:Math.max(0,s.prix-recu),lignes,couvert};
  }

  function creditDisponible(e,s,affectations) {
    return e.avances.filter(a=>a.ref===s.ref&&a.tarif===s.prix&&a.date<=aujourd()&&
      utilises(e,a)+(affectations?.get(a.id)||0)<capacite(a)).sort((a,b)=>a.date.localeCompare(b.date))[0];
  }

  function totalAvance(etat,a) {
    return historique(cibleAvance(a),{recu:a.date,moyen:journal(etat).modesAvance?.[a.id]||a.moyen||'',montant:a.montant});
  }

  function ajouterAvance(etat,ligne,moyen) {
    const suivi=etat.presentiel||(etat.presentiel={seances:[],avances:[]});
    const avances=suivi.avances;
    if(avances.some(a=>a.id===ligne.id))return;
    if(moyen){
      if(!moyens.includes(moyen))throw Error('Choisis un mode de règlement.');
      const j=ecrire(etat);
      if(!j.modesAvance)j.modesAvance={};
      j.modesAvance[ligne.id]=moyen;
    }
    avances.push(ligne);
  }

  function encaissements(etat) {
    const suivi=presentiel(etat), anciens=[];
    etat.dossiers.forEach(d=>Object.keys(d.paye||{}).forEach(date=>{
      const p=d.paye[date];
      anciens.push(historique(cibleDossier(d,date),{recu:p.date||date,moyen:p.moyen||'',montant:p.montant??d.montant}));
    }));
    suivi.seances.filter(s=>s.paiement==='direct').forEach(s=>anciens.push(historique(cibleSeance(s),{
      recu:s.encaisse||s.date,moyen:'',montant:s.prix
    })));
    return anciens.concat(suivi.avances.map(a=>totalAvance(etat,a)),journal(etat).versements);
  }

  function paiementsDus(etat,fin,histo) {
    const dossiers=etat.dossiers.flatMap(d=>datesDossier(etat,d,fin)
      .filter(date=>date<=fin).map(date=>paiementsDossier(etat,d,date)));
    const seances=presentiel(etat).seances.filter(s=>s.date<=fin&&(!histo||s.realisee))
      .map(s=>({...paiementsSeance(etat,s),realisee:s.realisee,heure:s.heure}));
    return dossiers.concat(seances).filter(p=>p.reste>0).sort((a,b)=>a.date.localeCompare(b.date));
  }

  function couverture(s,avance,statut) {
    return {...cibleSeance(s),type:s.paiement==='forfait'?'forfait':'credit',statut,
      recu:s.date,montant:0,source:avance?.date};
  }

  function donnees(etat,jour) {
    const suivi=presentiel(etat), {debut,fin}=semaine(jour), dansSemaine=d=>d>=debut&&d<=fin;
    const versements=encaissements(etat);
    const suivis=new Map();
    const couvertes=suivi.seances.filter(s=>s.paiement==='credit'||s.paiement==='forfait').map(s=>
      couverture(s,suivi.avances.find(a=>a.id===s.avance),s.paiement==='forfait'?'forfait':'credit'));
    const prevues=suivi.seances.filter(s=>!s.realisee&&!s.paiement&&s.auto&&s.date>=jour&&s.date<=fin&&
      !paiementsSeance(etat,s).recu).sort((a,b)=>(a.date+a.heure).localeCompare(b.date+b.heure));
    const allocations=new Map();
    prevues.forEach(s=>{
      const a=creditDisponible(suivi,s,allocations);
      if(!a)return;
      allocations.set(a.id,(allocations.get(a.id)||0)+1);
      suivis.set(s.id,couverture(s,a,'couverture_prevue'));
    });
    const du=paiementsDus(etat,fin,false).filter(p=>!(p.session&&suivis.has(p.id)));
    const dateDepassee=p=>p.date<jour&&(!p.session||p.realisee);
    const recus=versements.filter(p=>!p.annule&&dansSemaine(p.recu)).sort((a,b)=>b.recu.localeCompare(a.recu));
    const journalComplet=versements.map(p=>({...p,statut:p.annule?'annule':p.soldeAvant&&p.montant<p.soldeAvant?'partiel':'encaisse',jourHistorique:p.annule||p.recu}))
      .concat(couvertes,journal(etat).restitutions);
    return {debut,fin,attendus:du.filter(p=>!dateDepassee(p)&&dansSemaine(p.date)),retards:du.filter(dateDepassee),recus,
      credits:couvertes.filter(p=>p.statut==='credit'&&dansSemaine(p.date)).concat([...suivis.values()]),
      historique:journalComplet.sort((a,b)=>String(b.jourHistorique||b.recu||'').localeCompare(String(a.jourHistorique||a.recu||'')))};
  }

  function verser(etat,cible,versement) {
    const {transaction,montant:m,recu,moyen}=versement;
    if(journal(etat).versements.some(p=>p.transaction===transaction))return;
    if(!Number.isSafeInteger(m)||m<=0||!dateValide(recu)||recu>aujourd()||!moyens.includes(moyen)) {
      throw Error('Vérifie le montant, la date et le mode de règlement.');
    }
    let actuel;
    if(cible.portee==='echeance'){
      const d=etat.dossiers.find(d=>d.id===cible.id);
      if(d&&datesDossier(etat,d,cible.date).includes(cible.date))actuel=paiementsDossier(etat,d,cible.date);
    }else if(cible.portee==='seance'){
      const s=presentiel(etat).seances.find(s=>s.id===cible.id);
      if(s)actuel=paiementsSeance(etat,s);
    }
    if(!actuel||m>actuel.reste)throw Error('Le montant dépasse le reste à payer ou la ligne a changé.');
    const {lignes,total,reste,recu:precedent,couvert,...identite}=actuel;
    ecrire(etat).versements.push({...identite,transaction,recu,moyen,montant:m,du:total,soldeAvant:reste});
  }

  function annuler(etat,p) {
    const actif=encaissements(etat).find(x=>p.transaction?x.transaction===p.transaction&&!x.annule:x.ancien&&x.cle===p.cle);
    if(!actif)throw Error('Ce versement a déjà été annulé ou modifié.');
    const annule=aujourd();
    if(actif.transaction){
      actif.annule=annule;
      return;
    }
    if(p.portee==='avance'){
      const suivi=presentiel(etat), a=suivi.avances.find(x=>x.id===p.id);
      if(!a||utilises(suivi,a))throw Error('Restitue les crédits utilisés avant d’annuler cette avance.');
      suivi.avances=suivi.avances.filter(x=>x.id!==p.id);
      if(journal(etat).modesAvance)delete journal(etat).modesAvance[a.id];
    }else if(p.portee==='seance'){
      const s=presentiel(etat).seances.find(x=>x.id===p.id);
      s.paiement=''; delete s.encaisse;
    }else{
      const d=etat.dossiers.find(x=>x.id===p.id);
      delete d.paye[p.date];
    }
    ecrire(etat).versements.push({...actif,ancien:false,transaction:crypto.randomUUID(),annule});
  }

  function restituer(etat,s) {
    const a=presentiel(etat).avances.find(x=>x.id===s.avance);
    if(s.paiement==='credit'){
      ecrire(etat).restitutions.push({...couverture(s,a,'restitue'),recu:aujourd(),transaction:crypto.randomUUID()});
    }
    s.paiement=''; delete s.avance;
  }

  const types={individuel:'Paiement individuel',forfait:'Forfait',avance:'Avance',credit:'Crédit de séance'};
  const statuts={encaisse:'Encaissé',partiel:'Partiel',annule:'Annulé',credit:'Crédit utilisé',
    couverture_prevue:'Crédit disponible',forfait:'Réglé via forfait',restitue:'Crédit restitué'};

  function selection(options,esc) {
    return options.map(([v,t])=>'<option value="'+esc(v)+'">'+esc(t)+'</option>').join('');
  }

  function lignesVersements(calc,esc) {
    return calc.lignes.map((p,i)=>'<div class="nk-fin-versement"><span>'+euros(p.montant)+' · '+dateFr(p.recu)+
      (p.moyen?' · '+esc(p.moyen):'')+'</span><button class="s" type="button" data-fin-annuler="'+i+'">Annuler le pointage</button></div>').join('')+
      (calc.reste>0?'<button class="s" type="button" data-fin-verser>Pointer un règlement</button>':'');
  }

  function demanderVersement(calc,esc,sauver) {
    const d=document.createElement('dialog'), transaction=crypto.randomUUID();
    d.className='ad-dialogue';
    d.setAttribute('aria-label','Pointer un règlement');
    d.innerHTML='<form class="ad-form"><header><h2>Pointer un règlement</h2><button class="s" type="button" data-fermer>Fermer</button></header>'+
      '<p>Reste à payer '+euros(calc.reste)+'</p><label>Montant reçu (€)<input name="montant" inputmode="decimal" required value="'+(calc.reste/100).toFixed(2).replace('.',',')+'"></label>'+
      '<label>Reçu le<input name="recu" type="date" max="'+aujourd()+'" value="'+aujourd()+'" required></label>'+
      '<label>Mode de règlement<select name="moyen" required>'+selection([['','Choisir'],...moyens.map(m=>[m,m])],esc)+'</select></label>'+
      '<p class="lib" role="status"></p><button class="p" type="submit">Enregistrer le règlement</button></form>';
    const f=d.querySelector('form'), msg=d.querySelector('[role=status]'), fermer=d.querySelector('[data-fermer]'), submit=f.querySelector('[type=submit]');
    fermer.onclick=()=>d.close();
    d.addEventListener('close',()=>d.remove(),{once:true});
    d.addEventListener('cancel',e=>{if(submit.disabled)e.preventDefault();});
    f.onsubmit=async e=>{
      e.preventDefault();
      let m;
      try{
        m=montant(f.elements.montant.value);
        if(m<=0||m>calc.reste)throw Error('Saisis un montant positif qui ne dépasse pas le reste à payer.');
      }catch(e2){msg.textContent=e2.message;return;}
      submit.disabled=true;fermer.disabled=true;msg.textContent='Enregistrement…';
      const recu=f.elements.recu.value,moyen=f.elements.moyen.value;
      try{
        await sauver(s=>verser(s,calc,{transaction,montant:m,recu,moyen}));
        d.close();
      }catch(e2){msg.textContent=e2.message;submit.disabled=false;fermer.disabled=false;}
    };
    document.body.append(d);
    d.showModal();
  }

  function lierVersements(zone,calc,esc,sauver,echec) {
    const bouton=zone.querySelector('[data-fin-verser]');
    if(bouton)bouton.onclick=()=>demanderVersement(calc,esc,sauver);
    zone.querySelectorAll('[data-fin-annuler]').forEach(b=>b.onclick=async()=>{
      if(!window.confirm('Annuler ce pointage ? Le versement restera dans l’historique des annulations.'))return;
      b.disabled=true;
      try{await sauver(s=>annuler(s,calc.lignes[Number(b.dataset.finAnnuler)]));}
      catch(e){echec(e.message);b.disabled=false;}
    });
  }

  function tableau(zone,etat,clients,filtres,esc,ouvrir) {
    if(!etat){zone.textContent='Chargement du suivi financier…';return;}
    const vue=donnees(etat,aujourd()), lignes=[];
    const nom=p=>clients.find(c=>c.ref===p.ref)?.nom||p.nom||'Client';
    const action=(p,detail)=>'<button class="s nk-coach-ligne" type="button" data-fin-lien="'+(lignes.push(p)-1)+'">'+
      '<strong>'+esc(nom(p))+'</strong><span class="lib">'+esc(detail)+'</span></button>';
    function groupe(titre,items,detail,total) {
      return '<section class="card nk-coach-file"><h3>'+titre+(total!=null?' · '+euros(total):'')+'</h3>'+
        (items.length?items.map(p=>action(p,detail(p))).join(''):'<p class="lib">Aucun élément.</p>')+'</section>';
    }
    const detailDu=p=>dateFr(p.date)+' · '+types[p.type]+' · '+euros(p.reste)+' à recevoir'+
      (p.recu?' · '+euros(p.recu)+' déjà reçu':'')+
      (p.session&&!p.realisee&&p.date<aujourd()?' · Séance à confirmer':'');
    const groupes=groupe('Attendus',vue.attendus,detailDu,somme(vue.attendus,'reste'))+
      groupe('En retard',vue.retards,detailDu,somme(vue.retards,'reste'))+
      groupe('Encaissés cette semaine',vue.recus,p=>dateFr(p.recu)+' · '+types[p.type]+' · '+euros(p.montant),somme(vue.recus))+
      groupe('Séances couvertes par des crédits',vue.credits,p=>dateFr(p.date)+' · '+statuts[p.statut]+
        (p.source?' · Avance du '+dateFr(p.source):''));
    const annuaire=new Map(clients.map(c=>[c.ref,c.nom]));
    vue.historique.forEach(p=>{if(p.client&&!annuaire.has(p.client))annuaire.set(p.client,nom(p));});
    const champ=(cle,titre,options)=>'<label>'+titre+'<select name="'+cle+'">'+selection(options,esc)+'</select></label>';
    zone.innerHTML='<h2>À encaisser cette semaine</h2><p class="lib">Du '+dateFr(vue.debut)+' au '+dateFr(vue.fin)+'</p>'+
      '<div class="nk-fin-groupes">'+groupes+'</div><details class="card nk-fin-historique"'+(filtres.ouvert?' open':'')+
      '><summary>Historique des paiements et crédits</summary><form class="ad-form nk-fin-filtres">'+
      champ('client','Client',[['','Tous'],...annuaire])+'<label>Du<input type="date" name="debut"></label><label>Au<input type="date" name="fin"></label>'+
      champ('type','Type de règlement',[['','Tous'],...Object.entries(types)])+
      champ('moyen','Mode de paiement',[['','Tous'],...moyens.map(m=>[m,m]),['inconnu','Non renseigné']])+
      champ('statut','Statut',[['','Tous'],...Object.entries(statuts).filter(([k])=>k!=='couverture_prevue')])+
      '</form><div data-fin-resultats></div></details>';
    const d=zone.querySelector('details'), form=d.querySelector('form'), result=d.querySelector('[data-fin-resultats]');
    const champs=['client','debut','fin','type','moyen','statut'];
    const nSemaine=lignes.length;
    d.ontoggle=()=>{filtres.ouvert=d.open;};
    function lier() {
      zone.querySelectorAll('[data-fin-lien]').forEach(b=>b.onclick=()=>ouvrir(lignes[Number(b.dataset.finLien)]));
    }
    function filtrer() {
      const f=filtres;
      lignes.length=nSemaine;
      if(f.debut&&f.fin&&f.debut>f.fin){
        result.innerHTML='<p class="lib" role="status">La date de début doit précéder la date de fin.</p>';
        return;
      }
      const liste=vue.historique.filter(p=>(!f.client||f.client===p.client)&&(!f.statut||f.statut===p.statut)&&
        (!f.type||f.type===p.type)&&(!f.moyen||(f.moyen==='inconnu'?p.montant>0&&!p.moyen:p.moyen===f.moyen))&&
        (!f.debut||(p.jourHistorique||p.recu)>=f.debut)&&(!f.fin||(p.jourHistorique||p.recu)<=f.fin));
      const total=somme(liste.filter(p=>!p.annule));
      result.innerHTML='<p class="lib" role="status">'+liste.length+' mouvement(s) · '+euros(total)+' encaissés</p>'+
        liste.map(p=>action(p,[dateFr(p.recu),types[p.type],statuts[p.statut],p.moyen,
          p.montant>0?euros(p.montant):'',p.annule?'Annulé le '+dateFr(p.annule):'',p.source?'Avance du '+dateFr(p.source):''].filter(Boolean).join(' · '))).join('');
      lier();
    }
    champs.forEach(k=>{form.elements[k].value=filtres[k]||'';});
    form.oninput=()=>{champs.forEach(k=>{filtres[k]=form.elements[k].value;});filtrer();};
    form.onsubmit=e=>e.preventDefault();
    filtrer();
  }

  window.NK_FINANCE_COACH={aujourd,dateFr,euros,montant,moyens,capacite,utilises,presentiel,journal,vide,
    paiementsDossier,datesDossier,paiementsSeance,paiementsDus,totalAvance,ajouterAvance,creditDisponible,encaissements,donnees,
    verser,annuler,restituer,lignesVersements,lierVersements,tableau};
})();
