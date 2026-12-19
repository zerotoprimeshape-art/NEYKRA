/* Lecture seule. Route appelée après le contrôle du rôle et de la session coach. */
function coachSemNumero_(valeur) {
  const match = /^S?(\d{1,2})$/i.exec(String(valeur ?? '').trim());
  const n = match ? Number(match[1]) : 0;
  return n >= 1 && n <= 26 ? n : null;
}

function coachSemNombre_(valeur) {
  if (typeof valeur === 'number') return Number.isFinite(valeur) ? valeur : null;
  if (typeof valeur !== 'string' || !/^-?\d+(?:[.,]\d+)?$/.test(valeur.trim())) return null;
  return Number(valeur.replace(',', '.'));
}

function coachSemDate_(valeur) {
  if (typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= 36526 && valeur < 73051) {
    return new Date(Date.UTC(1899, 11, 30) + valeur * 86400000).toISOString().slice(0, 10);
  }
  const texte = String(valeur ?? '').trim();
  const fr = /^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/.exec(texte);
  const iso = fr ? fr[3] + '-' + fr[2].padStart(2, '0') + '-' + fr[1].padStart(2, '0') : texte;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const d = new Date(iso);
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === iso ? iso : null;
}

function coachSemMetric_(n, unite, url, jours, echelle) {
  return { n, unite, url, jours, echelle };
}

function coachSemLecture_(client, req) {
  if (client.coach !== true) return { ok:false, err:'ACCES' };
  const catalogue = req.semaines === undefined;
  if (typeof req.ref !== 'string' || !req.ref || (!catalogue &&
      (!Array.isArray(req.semaines) || req.semaines.length < 1 || req.semaines.length > 2 ||
       req.semaines.some(n => !Number.isInteger(n) || !coachSemNumero_(n)) ||
       new Set(req.semaines).size !== req.semaines.length))) return { ok:false, err:'REQUETE' };
  const cible = profilIdDe_(req.ref);
  if (!cible) return { ok:false, err:'CLIENT' };
  const id = cible.id;
  try {
    const roadmap = roadmap_(id);
    const choix = (roadmap.semaines || []).flatMap(w => {
      const n = coachSemNumero_(w.s), etat = norm_(w.st);
      if (!n || !/^(?:termine|en cours)/.test(etat)) return [];
      return [{ n, etat:etat.startsWith('en cours') ? 'active' : 'archive' }];
    }).sort((a, b) => b.n - a.n);
    if (catalogue) return { ok:true, choix };
    const selection = req.semaines.map(n => choix.find(w => w.n === n));
    if (selection.some(w => !w)) return { ok:false, err:'SEMAINE' };

    const doc = SpreadsheetApp.openById(id);
    const aujourd = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd');
    const base = 'https://docs.google.com/spreadsheets/d/' + id + '/edit#gid=';
    const lien = (feuille, plage) => base + feuille.getSheetId() + '&range=' + plage;
    const tentative = (fn, remplacement = null) => { try { return fn(); } catch (_) { return remplacement; } };
    const suivi = tentative(() => doc.getSheetByName(nomFeuille_(id, 'TRACKING 7J')));
    const noms = tentative(() => noms_(id), {});
    const bilan = doc.getSheetByName('HISTORIQUE BILANS');
    const formulaire = doc.getSheetByName('BILAN');
    const repas = doc.getSheetByName('SUIVI SAISIE REPAS');
    const basePerf = noms['BASE PERFORMANCES'] && doc.getSheetByName(noms['BASE PERFORMANCES']);
    const training = noms.TRAINING && doc.getSheetByName(noms.TRAINING);
    const archives = basePerf && selection.some(w => w.etat === 'archive')
      ? tentative(() => lire_(id, [q_(basePerf.getName()) + 'A2:Q3000'], false)[0]) : null;
    const actif = training && selection.some(w => w.etat === 'active') ? tentative(() => tout_(id)) : null;
    const questions = bilan && formulaire ? tentative(() => formulaire.getRange('B26:B42').getDisplayValues()) : null;

    function tracking(n) {
      if (!suivi) return {};
      const r = trkLigne0_('S' + n), debut = r + 4, fin = r + 10;
      const valeurs = lire_(id, [q_(suivi.getName()) + 'G' + debut + ':' + colA1_(TRK_C1) + fin], false)[0];
      const dates = Array.from({ length:7 }, (_, j) => coachSemDate_(valeurs[j]?.[0]));
      const dimanche = Date.parse(dates[0]);
      const datesValides = dates.every((d, j) => d && Date.parse(d) === dimanche + j * 86400000) &&
        new Date(dimanche).getUTCDay() === 0;
      const jours = Array.from({ length:7 }, (_, j) => j).filter(j => !datesValides || dates[j] <= aujourd);
      const ligne = (col, j) => valeurs[j]?.[lettreCol_(col) - 7];
      const source = (c, d = c) => lien(suivi, c + debut + ':' + d + fin);
      function moyenne(col, unite, admissible, echelle) {
        const mesures = jours.map(j => ({ j, n:coachSemNombre_(ligne(col, j)) }))
          .filter(v => v.n !== null && admissible(v.n));
        return mesures.length ? coachSemMetric_(mesures.reduce((s, v) => s + v.n, 0) / mesures.length,
          unite, source(col), mesures.map(v => v.j), echelle) : null;
      }
      let poids = moyenne('I', 'kg', n => n > 0);
      if (!poids) {
        const archive = r + 12;
        const valeur = coachSemNombre_(tentative(() => suivi.getRange('I' + archive).getValue()));
        if (valeur > 0) poids = { ...coachSemMetric_(valeur, 'kg', lien(suivi, 'I' + archive)), couvertureInconnue:true };
      }
      // En cas de modèle ancien, préserver le poids et les dates même si les champs facultatifs ont changé.
      const champs = tentative(() => trkChamps_(id, r, false).champs);
      const saisissables = champs?.filter(c => !c.l && !c.s && /^[A-Z]{1,2}$/.test(c.c));
      const renseigne = (v, c) => c.c === 'I' ? coachSemNombre_(v) > 0 :
        typeof v === 'number' ? Number.isFinite(v) : v === true ||
        (typeof v === 'string' && !/^(?:[—–\s-]*|repos|jour de repos|rest day)$/i.test(v.trim()));
      const tracking = saisissables?.length ? coachSemMetric_(jours.filter(j =>
        saisissables.some(c => renseigne(ligne(c.c, j), c))).length, 'j', source('G', colA1_(TRK_C1))) : null;
      const bio = (saisissables || []).filter(c => /ressenti|biofeedback|recuperation|sommeil/i.test(norm_(c.g)))
        .filter(c => c.y === 'num' || c.y === 'list' && c.n && c.o?.length)
        .map(c => {
          const notes = c.y === 'list' ? c.o.map(coachSemNombre_).sort((a, b) => a - b) : null;
          const unite = c.u || (notes ? 'pts' : '');
          return { cle:c.c, nom:c.t, unite,
            mesure:moyenne(c.c, unite, n => !notes || notes.includes(n), notes?.join(',') || '') };
        });
      return { debut:datesValides ? dates[0] : null, fin:datesValides ? dates[6] : null,
        partielle:datesValides ? dates[6] >= aujourd : null, poids, tracking, bio };
    }

    function seances(w) {
      if (w.etat === 'active') {
        if (!actif?.ok || coachSemNumero_(actif.semaine) !== w.n) return null;
        return coachSemMetric_(actif.seances.filter(s => actif.donnees[s.i]?.exos.some(ex =>
          ex.series.some(serie => coachSemNombre_(serie.reps) > 0))).length, 'séance(s)', lien(training, 'P:AP'));
      }
      if (!archives) return null;
      const lignes = archives.flatMap((r, i) => coachSemNumero_(r[0]) === w.n && r[3] ? [{ r, i:i + 2 }] : []);
      if (!lignes.length) return null;
      const saisies = new Set(lignes.filter(({ r }) => Array.from({ length:6 }, (_, j) => r[5 + 2 * j])
        .some(v => coachSemNombre_(v) > 0)).map(({ r }) => Number(r[1])).filter(n => Number.isInteger(n) && n > 0));
      return coachSemMetric_(saisies.size, 'séance(s)',
        lien(basePerf, 'A' + lignes[0].i + ':Q' + lignes[lignes.length - 1].i));
    }

    function joursRepas(n, fin) {
      if (!repas || n + 1 > repas.getLastRow()) return null;
      const v = repas.getRange(n + 1, 2, 1, 7).getValues()[0];
      if (!v.some(x => typeof x === 'boolean')) return null;
      const total = v.filter((x, j) => x === true &&
        (!fin || new Date(Date.parse(fin) - (6 - j) * 86400000).toISOString().slice(0, 10) <= aujourd)).length;
      return coachSemMetric_(total, 'j', lien(repas, 'B' + (n + 1) + ':H' + (n + 1)));
    }

    function reponses(n) {
      if (!bilan) return null;
      const r = n + 4, v = bilan.getRange(r, 12, 1, 14).getValues()[0];
      const url = lien(bilan, 'L' + r + ':Y' + r);
      if (!coachBilanVrai_(v[12])) return { recu:false, url };
      return { recu:true, url, reponses:COACH_BILAN_QUESTIONS_.flatMap((q, i) => {
        const texte = String(v[i] ?? '').trim();
        if (!texte) return [];
        const col = String.fromCharCode(76 + i);
        return [{ question:questions?.[q - 26]?.[0] || 'Question ' + (i + 1),
          texte, url:lien(bilan, col + r) }];
      }) };
    }

    return { ok:true, semaines:selection.map(w => {
      const t = tentative(() => tracking(w.n), {});
      return { ...w, ...t, repas:tentative(() => joursRepas(w.n, t.fin)), seances:tentative(() => seances(w)),
        bilan:tentative(() => reponses(w.n)) };
    }) };
  } catch (_) {
    return { ok:false, err:'SEMAINES_INDISPONIBLES' };
  }
}
