/* File commune d’Aujourd’hui et de Suivi, à partir des sources coach existantes. */
(function (root) {
  'use strict';
  const categories = [
    ['bilans', 'Bilans'], ['corr', 'Vidéos'], ['messages', 'Rappels'],
    ['paiements', 'À encaisser'], ['photos', 'Photos et mesures'], ['alertes', 'Alertes']
  ];
  const sources = [
    ['clients','Clients'], ['bilans','Bilans'], ['videos','Vidéos'],
    ['gestion','Rappels et règlements'], ['taches','Tâches et reports'], ['photos','Photos et mensurations'], ['soutien','Demandes de contact'], ['training','Alertes training']
  ];
  const calendrier = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit'});
  const formatDate = new Intl.DateTimeFormat('fr-FR', {timeZone:'Europe/Paris', day:'numeric', month:'short', year:'numeric'});
  const euros = new Intl.NumberFormat('fr-FR', {style:'currency', currency:'EUR'});
  const normaliser = valeur => String(valeur || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  const jour = valeur => /^\d{4}-\d{2}-\d{2}$/.test(valeur) ? valeur : (instant(valeur) ? calendrier.format(new Date(valeur)) : '');
  function instant(valeur) {
    return typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}(?:(?:T| ).*)?$/.test(valeur) && !Number.isNaN(Date.parse(valeur)) ? Date.parse(valeur) || 1 : 0;
  }
  const dateCourte = date => instant(date) ? formatDate.format(new Date(date)) : '—';
  const cle = (source, id) => JSON.stringify([source, id]);
  const identifiantBilan = (ref, semaine) => JSON.stringify([ref, semaine]);

  function ligneBilan(client, bilan) {
    return {
      ref:client.ref, nom:client.nom, semaine:bilan.semaine, id:identifiantBilan(client.ref,bilan.semaine),
      action:'Bilan · S'+bilan.semaine, reception:bilan.envoyeLe||bilan.version, statut:bilan.statut==='en-cours'?'Brouillon':'Reçu'
    };
  }

  function priorite(ligne, date) {
    if (!ligne.echeance) return [3,0,ligne.reception?'Sans échéance · reçu le '+dateCourte(ligne.reception):'Sans échéance · réception inconnue'];
    if (ligne.echeance < date) return [0,instant(ligne.echeance),'En retard · dû le '+dateCourte(ligne.echeance)];
    if (ligne.echeance === date) return [1,instant(ligne.echeance),'À traiter aujourd’hui'];
    return [2,instant(ligne.echeance),'À venir · dû le '+dateCourte(ligne.echeance)];
  }

  function donnees(etat, gestion, date = calendrier.format(new Date())) {
    const clients = etat.cl?.clients || [];
    const noms = new Map();
    clients.forEach(c => {
      const nom = normaliser(c.nom).trim();
      noms.set(nom,noms.has(nom)?null:c.ref);
    });
    const donneesSources = {
      clients:etat.cl?.clients, bilans:etat.bilansAccueil?.lignes, videos:etat.liste,
      gestion:gestion,taches:gestion&&gestion.rappelsLocauxOK!==false,soutien:etat.soutien, training:etat.at10, photos:etat.photosAccueil?.lignes
    };
    const erreurs = {
      clients:etat.clErreur, bilans:etat.bilansAccueil?.partiel || (etat.clErreur && !etat.cl?.clients), videos:etat.listeErreur,
      gestion:etat.gestionErreur,taches:gestion?.rappelsLocauxOK===false,soutien:etat.soutienErreur, training:etat.at10Erreur, photos:etat.photosAccueil?.partiel
    };
    const fichiers = sources.map(([id,label]) => ({id,label,etat:erreurs[id]?(donneesSources[id]?'Partiel ou non actualisé':'Indisponible'):donneesSources[id]?'Disponible':'Chargement'}));
    const videosTraitees = new Set((etat.liste || []).filter(x=>x.corr).map(x=>x.id));
    const groupes = {
      bilans:donneesSources.bilans,
      corr:donneesSources.videos?.filter(x => !videosTraitees.has(x.id) && !etat.correctionsConfirmees?.has(x.id)).map(x => ({
        nom:x.client, ref:x.ref, semaine:root.NK_COACH_CORRECTIONS?.contexte(x).semaine ?? x.semaine ?? x.sem, action:x.nom || 'Correction vidéo', reception:x.date,
        statut:'À corriger', id:x.id, contexte:'Ouvrir la vidéo dans Corrections.'
      })),
      messages:gestion?.rappelsActions,
      paiements:gestion?.paiementsActions,
      photos:donneesSources.photos,
      alertes:donneesSources.soutien || donneesSources.training ? [
        ...(etat.soutien || []).map(x => ({source:'soutien',nom:x.nom,ref:x.ref,reception:x.date,
          action:x.type?'Signalement privé':'Demande de contact',statut:'À lire',id:x.id})),
        ...(etat.at10 || []).filter(g=>root.NK_COACH_ALERTES?.trainingAction(g) ?? true)
          .map(x => ({source:'training',nom:x.nom,ref:x.ref,semaine:x.semaine,reception:new Date(x.maj || 0).toISOString(),
            action:'Stagnation à vérifier · S'+x.semaine,statut:'À vérifier',id:x.id}))
      ] : undefined
    };
    const uniques = new Map();
    categories.forEach(([type]) => (groupes[type] || []).forEach(l => {
      if (!l.id) return;
      const source = l.source || type, id = cle(source,l.id);
      if (uniques.has(id)) return;
      const echeance = jour(l.echeance), reception = instant(l.reception)?l.reception:'';
      uniques.set(id,{...l,type,source,cle:id,echeance,reception,ref:l.ref || noms.get(normaliser(l.nom).trim()) || null});
    }));
    const analyse = ligne => priorite(ligne,date);
    const lignes = Array.from(uniques.values()).sort((a,b) => {
      const [pa,da]=analyse(a), [pb,db]=analyse(b);
      return pa-pb || (pa===3 ? instant(b.reception)-instant(a.reception) : da-db)
        || String(a.nom).localeCompare(String(b.nom),'fr') || a.cle.localeCompare(b.cle);
    }).map(l => ({...l,priorite:analyse(l)[2]}));
    const etatsGroupes = {bilans:['bilans'],corr:['videos'],messages:['gestion','taches'],paiements:['gestion'],photos:['photos'],alertes:['soutien','training']};
    const tuiles = categories.map(([type,label]) => {
      const groupe = lignes.filter(l=>l.type===type);
      const incomplet = fichiers.some(s=>etatsGroupes[type].includes(s.id)&&s.etat!=='Disponible');
      return {type,label,valeur:!groupes[type]?'—':(type==='paiements'?euros.format(groupe.reduce((s,x)=>s+(Number(x.montant)||0),0)):groupe.length)+(incomplet?'+':'')};
    });
    return {clients,lignes,tuiles,fichiers,erreur:Object.values(erreurs).some(Boolean)};
  }

  function lier(zone, model, etat, esc, ouvrir, reessayer) {
    const selection = zone.querySelector('[data-action-detail]');
    const liste = zone.querySelector('tbody');
    const champ = zone.querySelector('input[type=search]');
    const resultats = zone.querySelector('[data-clients]');
    const tuiles = zone.querySelector('[data-tuiles]');
    const filtres = [zone.querySelector('[data-tout]')];
    champ.value = etat.recherche || '';
    tuiles.innerHTML = model.tuiles.map(({type,label,valeur}) =>
      '<button type="button" data-filtre="'+type+'" aria-pressed="false"><strong>'+esc(valeur)+'</strong><span>'+esc(label)+'</span></button>').join('');
    filtres.push(...tuiles.querySelectorAll('button'));
    zone.querySelector('[data-sources]').innerHTML = model.fichiers.map(s=>
      '<li>'+esc(s.label)+' <strong>'+esc(s.etat)+'</strong></li>').join('');
    zone.querySelector('[data-etat-jour]').textContent = model.erreur ? 'Certaines données sont indisponibles.'
      : model.fichiers.some(s=>s.etat==='Chargement') ? 'Chargement des sources…' : etat.messageFile || '';

    function afficher() {
      const q = normaliser(champ.value.trim());
      const visibles = model.lignes.filter(l => (!etat.filtre || etat.filtre === l.type) && normaliser(l.nom).includes(q));
      const ligne = visibles.find(l => l.cle === etat.selection) || visibles[0];
      etat.selection = ligne?.cle;
      zone.querySelector('[data-total]').textContent = '('+visibles.length+')';
      filtres.forEach(b => b.setAttribute('aria-pressed',String((b.dataset.filtre || '') === (etat.filtre || ''))));
      liste.innerHTML = visibles.map((l,i) => '<tr'+(l===ligne?' class="nk-action-active"':'')+'><td><button type="button" data-ligne="'+i+'" aria-pressed="'+(l===ligne)+'" aria-label="'+esc(l.nom+' · '+l.action)+'">'+esc(l.nom)+'</button></td><td>'+esc(l.action)+'</td><td>'+esc(l.priorite)+'</td><td><span class="nk-action-statut">'+esc(l.statut)+'</span></td></tr>').join('')
        || '<tr><td colspan="4">'+(model.fichiers.some(s=>s.etat==='Chargement') && !model.lignes.length ? 'En attente des sources de suivi.' : 'Aucune action dans cette vue.')+'</td></tr>';
      selection.innerHTML = ligne ? '<h2>Aperçu</h2><strong>'+esc(ligne.nom)+'</strong><p>'+esc(ligne.action)+' · '+esc(ligne.statut)+'</p>'+
        '<p class="lib">'+esc(ligne.priorite)+'</p>'+(ligne.contexte ? '<p class="lib">'+esc(ligne.contexte)+'</p>' : '')+
        '<button type="button" class="p" data-ouvrir>Ouvrir '+esc(ligne.source==='taches'?(ligne.achat?'l’achat':'la tâche'):{bilans:'le bilan',corr:'la vidéo',messages:'le rappel',paiements:'le règlement',photos:'le comparateur',alertes:'l’alerte'}[ligne.type])+'</button>'+
        (ligne.ref&&model.clients.some(c=>c.ref===ligne.ref)?'<button type="button" class="s" data-ouvrir-dossier>Fiche client</button>':'')
        : '<h2>Aperçu</h2><p class="lib">Sélectionne une action dans la liste.</p>';
      if (ligne) selection.querySelector('[data-ouvrir]').onclick = () => {
        const index = visibles.indexOf(ligne);
        ouvrir(ligne,visibles.slice(index+1).concat(visibles.slice(0,index)).map(l=>l.cle));
      };
      const dossier=selection.querySelector('[data-ouvrir-dossier]');
      if (dossier) dossier.onclick = () => ouvrir({type:'clients',ref:ligne.ref,semaine:ligne.semaine,depuisFile:true});
      liste.querySelectorAll('[data-ligne]').forEach(b => {
        b.closest('tr').onclick = () => {
          etat.selection = visibles[Number(b.dataset.ligne)].cle;
          afficher();
          liste.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
        };
      });
      const clients = q ? model.clients.filter(c => root.NK_COACH_DOSSIER?.correspond(c,q) ?? normaliser(c.nom).includes(q)).slice(0,8) : [];
      resultats.hidden = !q;
      resultats.innerHTML = clients.length ? clients.map((c,i) => '<button class="s" type="button" data-client="'+i+'">'+esc(c.nom)+'</button>').join('')
        : (q ? '<span role="status">'+(model.clients.length ? 'Aucun client trouvé.' : 'Liste des clients vide ou indisponible.')+'</span>' : '');
      resultats.querySelectorAll('button').forEach(b => b.onclick = () => ouvrir({type:'clients',ref:clients[Number(b.dataset.client)].ref}));
    }
    champ.oninput = () => { etat.recherche = champ.value; afficher(); };
    filtres.forEach(b => b.onclick = () => {
      etat.filtre = b.dataset.filtre === etat.filtre ? '' : b.dataset.filtre || '';
      afficher();
    });
    zone.querySelector('[data-reessayer]').onclick = reessayer;
    afficher();
  }
  root.NK_COACH_AUJOURDHUI = {donnees,lier,ligneBilan,cle};
})(typeof window === 'undefined' ? globalThis : window);

