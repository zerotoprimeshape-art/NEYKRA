/* Aperçu en lecture seule des files existantes du portail coach. */
(function (root) {
  'use strict';
  const categories = [
    ['bilans', 'Bilans'], ['corr', 'Vidéos'], ['messages', 'Rappels'],
    ['paiements', 'À encaisser'], ['alertes', 'Alertes']
  ];
  const formatDate = new Intl.DateTimeFormat('fr-FR', {day:'numeric', month:'short'});
  const euros = new Intl.NumberFormat('fr-FR', {style:'currency', currency:'EUR', maximumFractionDigits:2});
  const normaliser = valeur => String(valeur || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr');
  const dateCourte = date => {
    const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(date) ? date+'T12:00:00' : date);
    return Number.isNaN(d.getTime()) ? '—' : formatDate.format(d);
  };

  function donnees(etat, gestion) {
    const clients = etat.cl?.clients || [];
    const groupes = {
      bilans: etat.bilansAccueil?.lignes,
      corr: etat.liste?.filter(x => !x.corr).map(x => ({
        nom:x.client, action:x.nom || 'Correction vidéo', date:x.date, statut:'À corriger', id:x.id,
        contexte:'Ouvrir la vidéo dans Corrections.'
      })),
      messages: gestion?.rappelsActions,
      paiements: gestion?.paiementsActions,
      alertes: (etat.soutien || etat.at10) ? [
        ...(etat.soutien || []).map(x => ({nom:x.nom, date:x.date, action:'Demande de contact', statut:'À lire', id:x.id})),
        ...(etat.at10 || []).map(x => ({nom:x.nom, action:'Alertes training · S'+x.semaine, statut:'À vérifier', id:x.id}))
      ] : undefined
    };
    const lignes = categories.flatMap(([type]) => (groupes[type] || []).map((ligne,index) => ({
      ...ligne, type, cle:JSON.stringify([type,ligne.ref,ligne.id,ligne.semaine,index])
    })));
    return {
      clients, lignes, groupes,
      incomplet:Object.values(groupes).some(x => !x) || !!etat.bilansAccueil?.partiel || !etat.soutien || !etat.at10,
      erreur:!!(etat.clErreur || etat.listeErreur || etat.bilansAccueil?.partiel || etat.soutienErreur || etat.at10Erreur)
    };
  }

  function lier(zone, model, etat, esc, ouvrir, reessayer) {
    const selection = zone.querySelector('[data-action-detail]');
    const liste = zone.querySelector('tbody');
    const champ = zone.querySelector('input[type=search]');
    const resultats = zone.querySelector('[data-clients]');
    const tuiles = zone.querySelector('[data-tuiles]');
    const filtres = [zone.querySelector('[data-tout]')];
    champ.value = etat.recherche || '';
    tuiles.innerHTML = categories.map(([type, label]) => {
      const groupe = model.groupes[type];
      const valeur = !groupe ? '—' : type === 'paiements'
        ? euros.format(groupe.reduce((s,x) => s+(Number(x.montant)||0),0))
        : groupe.length + ((type === 'bilans' && etat.bilansAccueil?.partiel) || (type === 'alertes' && (!etat.soutien || !etat.at10)) ? '+' : '');
      return '<button type="button" data-filtre="'+type+'" aria-pressed="false"><strong>'+esc(valeur)+'</strong><span>'+esc(label)+'</span></button>';
    }).join('');
    filtres.push(...tuiles.querySelectorAll('button'));

    function afficher() {
      const q = normaliser(champ.value.trim());
      const visibles = model.lignes.filter(l => (!etat.filtre || etat.filtre === l.type) && normaliser(l.nom).includes(q));
      const ligne = visibles.find(l => l.cle === etat.selection) || visibles[0];
      etat.selection = ligne?.cle;
      zone.querySelector('[data-total]').textContent = '('+visibles.length+')';
      filtres.forEach(b => b.setAttribute('aria-pressed',String((b.dataset.filtre || '') === (etat.filtre || ''))));
      liste.innerHTML = visibles.map((l,i) => '<tr'+(l===ligne?' class="nk-action-active"':'')+'><td><button type="button" data-ligne="'+i+'" aria-pressed="'+(l===ligne)+'" aria-label="'+esc(l.nom+' · '+l.action)+'">'+esc(l.nom)+'</button></td><td>'+esc(l.action)+'</td><td>'+esc(dateCourte(l.date))+'</td><td><span class="nk-action-statut">'+esc(l.statut)+'</span></td></tr>').join('')
        || '<tr><td colspan="4">'+(model.incomplet && !model.lignes.length ? 'En attente des sources de suivi.' : 'Aucune action dans cette vue.')+'</td></tr>';
      selection.innerHTML = ligne ? '<h2>Aperçu</h2><strong>'+esc(ligne.nom)+'</strong><p>'+esc(ligne.action)+' · '+esc(ligne.statut)+'</p>'+
        (ligne.contexte ? '<p class="lib">'+esc(ligne.contexte)+'</p>' : '')+
        '<button type="button" class="p" data-ouvrir>Ouvrir '+esc({bilans:'le bilan',corr:'la vidéo',messages:'les formulaires',paiements:'les paiements',alertes:'les alertes'}[ligne.type])+'</button>'
        : '<h2>Aperçu</h2><p class="lib">Sélectionne une action dans la liste.</p>';
      if (ligne) selection.querySelector('button').onclick = () => ouvrir(ligne);
      liste.querySelectorAll('[data-ligne]').forEach(b => {
        b.closest('tr').onclick = () => {
          etat.selection = visibles[Number(b.dataset.ligne)].cle;
          afficher();
          liste.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
        };
      });
      const clients = q ? model.clients.filter(c => normaliser(c.nom).includes(q)).slice(0,8) : [];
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
  root.NK_COACH_AUJOURDHUI = {donnees, lier};
})(typeof window === 'undefined' ? globalThis : window);
