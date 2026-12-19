/* Métadonnées de suivi uniquement. Les fichiers restent servis par coach_photo_donnee. */
function coachPhotosSuivi_(client, req) {
  if (client.coach !== true) return { ok:false, err:'ACCES' };
  if (typeof req.ref !== 'string' || !req.ref) return { ok:false, err:'REQUETE' };
  const dossier = profilIdDe_(req.ref);
  if (!dossier) return { ok:false, err:'CLIENT' };
  const id = dossier.id;
  try {
    const suivi = roadmap_(id);
    const jalons = (suivi.semaines || []).flatMap(w => {
      const semaine = coachSemNumero_(w.s), etat = norm_(w.st);
      if (!BILAN_PHYSIQUE_JALONS[semaine]) return [];
      const ouverte = /^(en cours|termine)/.test(etat);
      if (!ouverte && !w.ch?.some(([nom, phase]) => nom === 'Phase' && phase)) return [];
      return [{ semaine, ouverte }];
    }).sort((a, b) => a.semaine - b.semaine);
    if (!jalons.length) return { ok:true, jalons, partiel:false };

    const aujourd = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
    const tentative = fn => { try { return fn(); } catch (_) { return null; } };
    const dates = tentative(() => {
      const t = q_(nomFeuille_(id, 'TRACKING 7J'));
      return lire_(id, jalons.map(({ semaine }) => t + 'G' + (trkLigne0_('S' + semaine) + 10)), false);
    });
    let partiel = false;
    jalons.forEach((j, i) => {
      let date = coachSemDate_(dates?.[i]?.[0]?.[0]);
      if (date && new Date(date).getUTCDay() !== 6) date = null;
      j.date = date;
      j.due = Boolean(date && date <= aujourd && j.ouverte);
      if (!date) partiel = true;
    });
    if (!jalons.some(j => j.due)) return { ok:true, jalons, partiel };

    const photos = tentative(() => photoListe_(dossier).photos);
    const mesuresActives = PropertiesService.getScriptProperties()
      .getProperty('BILAN_PHYSIQUE_DESACTIVE') !== '1';
    const mesures = mesuresActives ? tentative(() => {
      const ranges = ['P10', ...jalons.map(j => {
        const c = BILAN_PHYSIQUE_JALONS[j.semaine];
        return c + '14:' + c + '20';
      })].map(plage => BILAN_APP + plage);
      return lire_(id, ranges, false);
    }) : null;
    const profil = mesures && BILAN_PHYSIQUE_PROFILS[String(mesures[0]?.[0]?.[0] || '').trim()];
    if (!photos || (mesuresActives && !Array.isArray(profil))) partiel = true;

    jalons.forEach((j, i) => {
      if (!j.due) return;
      if (photos) {
        const poses = new Set(photos.filter(p => p.id && p.date === j.date).map(p => p.pose));
        j.posesManquantes = PHOTO_SHEET.poses.filter(p => !poses.has(p));
      }
      if (!mesuresActives) j.mesuresInactives = true;
      if (Array.isArray(profil)) {
        j.mesuresManquantes = profil.filter((_, n) => !(coachSemNombre_(mesures[i + 1]?.[n]?.[0]) > 0));
      }
    });
    return { ok:true, jalons, partiel };
  } catch (_) {
    return { ok:false, err:'PHOTOS_SUIVI_INDISPONIBLE' };
  }
}
