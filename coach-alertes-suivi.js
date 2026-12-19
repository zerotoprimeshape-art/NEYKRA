(function (root) {
  'use strict';
  const libelles = {
    maladie_debut:'Épisode de maladie', maladie_fin:'Rétablissement',
    recuperation:'Récupération basse', soutien:'Demande de contact'
  };
  const libelle = s => libelles[s.type] || libelles.soutien;
  const orienter = s => ({
    maladie_debut:'Prendre des nouvelles et convenir de la suite.',
    maladie_fin:'Confirmer les modalités de reprise avec le client.',
    recuperation:'Faire le point sur la récupération avec le client.'
  })[s.type] || 'Répondre à la demande du client.';
  function trainingAction(g) {
    return g.items?.some(x=>x.type==='stagnation');
  }
  function dossier(ref, prives, groupes, records) {
    return {prives:(prives||[]).filter(s=>s.ref===ref),
      stagnations:(groupes||[]).filter(g=>g.ref===ref&&trainingAction(g))
        .map(g=>({...g,items:g.items.filter(x=>x.type==='stagnation')})),
      records:(records||[]).filter(g=>g.ref===ref)};
  }
  root.NK_COACH_ALERTES={libelle,orienter,trainingAction,dossier};
})(typeof window==='object'?window:globalThis);
