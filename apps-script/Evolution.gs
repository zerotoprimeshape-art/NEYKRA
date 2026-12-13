/**
 * Évolution TRAINING. Dans le routeur doPost, l'action evolution appelle evolution14_(id).
 * Les données archivées suivent la position fixe du classeur, y compris les exercices déplacés.
 */
function evolution14_(id) {
  const noms = noms_(id);
  const training = q_(noms.TRAINING);
  const plages = [q_(noms.ROADMAP) + 'B10:C89', q_(noms['BASE PERFORMANCES']) + 'A2:R1457'];
  COACH_DEBUTS.forEach((ligne, i) => {
    plages.push(plageTitreSeance_(training, i), training + 'P' + ligne + ':AL' + (ligne + 47));
  });
  const valeurs = lire_(id, plages, false);
  const semaine = semaineDe_(valeurs[0]);
  const seances = COACH_DEBUTS.map((_, i) => ({
    titre: titreSeance_(valeurs[2 + 2 * i], i),
    lignes: valeurs[3 + 2 * i]
  }));
  return evolution14Donnees_(semaine, seances, valeurs[1]);
}

function evolution14Donnees_(semaine, seances, archives) {
  const cur = Number(String(semaine || '').replace(/^S/, ''));
  function nom(r) { return String(r[3] || r[4] || '').trim(); }
  function nombre(x) { return typeof x === 'number' && Number.isFinite(x) ? x : null; }
  function somme(r, k) { return r.reduce((total, reps, i) => total + (reps ?? 0) * (k[i] ?? 0), 0); }
  return {
    ok: true, semaine, cur, exact: true,
    seances: seances.map(({ titre, lignes }, i) => {
      const exos = [];
      const tot = Array.from({ length: 26 }, (_, j) => [j + 1, null]);
      for (let e = 0; e < 8; e++) {
        const premier = lignes[e * 6] || [];
        const exercice = nom(premier);
        const sem = [];
        let best = null, meilleurScore = -Infinity;
        for (let w = 1; w <= 26; w++) {
          const archive = archives[(w - 1) * 56 + i * 8 + e] || [];
          const actif = w === cur, r = [], k = [], remarques = [];
          for (let n = 0; n < 6; n++) {
            const ligne = lignes[e * 6 + n] || [];
            r.push(nombre(actif ? ligne[20] : archive[5 + 2 * n]));
            k.push(nombre(actif ? ligne[21] : archive[6 + 2 * n]));
            if (actif && ligne[22] != null && String(ligne[22]) !== '') remarques.push(String(ligne[22]));
            if (r[n] == null || k[n] == null) continue;
            const score = r[n] >= 5 && r[n] <= 15 && k[n] > 0 ? k[n] * (1 + r[n] / 30) : 0;
            if (score > meilleurScore || (score === meilleurScore && k[n] > best.k)) {
              best = { w, r: r[n], k: k[n], n: n + 1 };
              meilleurScore = score;
            }
          }
          const donnees = r.some(n => n != null) || k.some(n => n != null);
          const t = actif ? somme(r, k) : nombre(archive[17]);
          const m = actif ? remarques.join('\n') : String(archive[4] ?? '');
          const nm = !actif && archive[3] && String(archive[3]).trim() !== exercice ? String(archive[3]) : '';
          sem.push({ w, r, k, t: donnees || t || m ? t : null, m, nm });
          if (t != null && (donnees || t)) tot[w - 1][1] = (tot[w - 1][1] ?? 0) + t;
        }
        if (exercice || sem.some(o => o.m || o.nm || o.t || o.r.some(n => n != null) || o.k.some(n => n != null))) {
          exos.push({ e, nom: exercice || 'Exercice ' + (e + 1), sem, best });
        }
      }
      return { i, titre, exos, tot };
    }).filter(seance => seance.exos.length)
  };
}
