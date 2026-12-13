/*
 * Si le projet de l’API construit un état filtré, appeler cette fonction
 * dans coach_gestion_ecrire, après les validations et sous le même verrou
 * que la vérification de révision, avant d’enregistrer l’état normalisé :
 *
 *   coachFinanceCompleterEtat_(req.etat, etatNormalise, etatCourant);
 *
 * Le lecteur renvoie le même état enregistré. Un serveur qui stocke déjà
 * l’objet complet conserve le journal sans changement de stockage.
 */
function coachFinanceCompleterEtat_(entrant, normalise, courant) {
  const finance = entrant.finance || (courant && courant.finance);
  if (finance) {
    if (finance.version !== 1 || !Array.isArray(finance.versements) || !Array.isArray(finance.restitutions)) {
      throw new Error('FINANCE');
    }
    const ids = new Set();
    function verifier(ligne, dateOperation) {
      if (!ligne || typeof ligne.transaction !== 'string' || !ligne.transaction || ids.has(ligne.transaction) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(dateOperation || '') ||
          !Number.isSafeInteger(ligne.montant) || ligne.montant < 0) throw new Error('FINANCE');
      ids.add(ligne.transaction);
    }
    finance.versements.forEach(ligne => {
      verifier(ligne, ligne && ligne.recu);
      if (!['echeance','seance','avance'].includes(ligne.portee) || typeof ligne.cle !== 'string' ||
          !ligne.montant || (ligne.annule && !/^\d{4}-\d{2}-\d{2}$/.test(ligne.annule))) throw new Error('FINANCE');
    });
    finance.restitutions.forEach(ligne => {
      verifier(ligne, ligne && ligne.recu);
      if (ligne.portee !== 'seance' || ligne.statut !== 'restitue' || ligne.montant !== 0) throw new Error('FINANCE');
    });
    if (finance.modesAvance && (typeof finance.modesAvance !== 'object' || Array.isArray(finance.modesAvance) ||
        Object.values(finance.modesAvance).some(mode => typeof mode !== 'string'))) throw new Error('FINANCE');
    normalise.finance = finance;
  }
  return normalise;
}
