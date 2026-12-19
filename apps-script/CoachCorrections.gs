/* Horodatage posé une seule fois lors de la publication d’une correction. */
function coachCorrectionPublication_(fichier) {
  const brut = fichier.appProperties?.publieLe;
  const publication = typeof brut === 'string' && /^\d{13}$/.test(brut) ? Number(brut) : NaN;
  return Number.isFinite(publication) ? publication : Date.parse(fichier.createdTime);
}

function coachCorrectionPublier_(fichier) {
  if (fichier.appProperties?.publieLe) return;
  driveApi_('patch', 'files/' + fichier.id, { appProperties:{ publieLe:String(Date.now()) } }, 'fields=id');
}

function coachCorrectionMeta_(nom) {
  const m = /^S(?:emaine\s*)?(\d{1,2})\s+·\s+/i.exec(String(nom || ''));
  const semaine = m ? Number(m[1]) : null;
  return semaine > 0 ? semaine : null;
}
