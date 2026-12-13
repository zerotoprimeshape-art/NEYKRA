/**
 * Routes doPost après authentification.
 * repas_recents -> repasRecents_(id,req)
 * repas_recent_apercu -> repasRecentApercu_(id,req)
 * repas_copier -> repasCopier_(id,req)
 * recette_favoris -> recetteFavoris_(id,req)
 */
function repasRecentItems_(section) {
  return (section.items || []).filter(it => it.a && Number(it.q) > 0)
    .map(it => ({ a: String(it.a), q: Number(it.q), qa: String(it.qa || ''), note: String(it.note || '') }));
}

function repasRecents_(id, req) {
  const etat = repas_(id), semaine = Number(String(etat.semaine || '').replace(/^S/, ''));
  if (!semaine || etat.semaine !== req.sem) return { ok:false, err:'SEMAINE' };
  const actuels = [];
  etat.jours.forEach((j, i) => j.sections.forEach(s => {
    const items = repasRecentItems_(s);
    if (s.m > 0 && items.length) actuels.push({ sem:semaine, j:i, m:s.m, jour:j.nom, label:s.label, recette:s.recette || '', items });
  }));
  const debut = Math.max(2, semaine - 3);
  const archives = semaine > 1 ? lire_(id, [ARCHIVE_REPAS + 'L' + debut + ':R' + semaine], false)[0] : [];
  const historiques = [];
  archives.forEach((jours, i) => jours.forEach((json, j) => {
    const sections = etat.jours[j] && etat.jours[j].sections;
    if (!sections || !json) return;
    let lignes;
    try { lignes = new Map(JSON.parse(json).map(([adr, valeur]) => [adr, valeur])); }
    catch (e) { return; }
    sections.forEach(s => {
      if (s.m < 1) return;
      const col = REPAS_JOURS[j], items = [];
      for (let n = 0; n < REPAS_NB; n++) {
        const r = REPAS_DEBUTS[s.m] + n;
        const a = lignes.get(colA1_(col + 1) + r), q = Number(lignes.get(colA1_(col + 5) + r));
        if (typeof a === 'string' && a && q > 0) items.push({ a, q, note:String(lignes.get(colA1_(col) + r) || '') });
      }
      if (items.length) historiques.push({ sem:debut + i - 1, j, m:s.m, jour:['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'][j],
        label:s.label, recette:String(lignes.get(colA1_(col) + REPAS_TITRES[s.m]) || ''), items });
    });
  }));
  return { ok:true, repas:actuels.concat(historiques).sort((a,b) => b.sem-a.sem || b.j-a.j || b.m-a.m) };
}

function repasCopieQuantite_(x) {
  return typeof x === 'number' && Number.isFinite(x) && x > 0 && x <= 5000 && Math.round(x * 10) > 0 ? Math.round(x * 10) / 10 : null;
}

function repasRecentApercu_(id, req) {
  if (!Array.isArray(req.aliments) || !req.aliments.length || req.aliments.length > REPAS_NB ||
      req.aliments.some(n => typeof n !== 'string' || n.length > 300)) return { ok:false, err:'REQUETE' };
  const base = listeAliments_(id);
  const noms = [...new Set(req.aliments)];
  const adresses = noms.map(n => base.indexOf(n) + 5);
  if (adresses.some(r => r < 5)) return { ok:false, err:'ALIMENT' };
  const lignes = lire_(id, adresses.map(r => CIQUAL_FEUILLE + 'H' + r + ':AA' + r), false);
  const valeurs = Object.create(null);
  noms.forEach((n, i) => {
    const row = lignes[i][0] || [];
    if (row[0] !== n) return;
    const div = /1 ?= ?1 ?[A-Za-zÀ-ÿ]/.test(n) ? 1 : 100;
    valeurs[n] = [4,1,2,3,19].map(j => typeof row[j] === 'number' && Number.isFinite(row[j]) ? row[j] / div : null);
  });
  return { ok:true, valeurs };
}

function repasCopier_(id, req) {
  const { j, m, sem, items, cible } = req;
  if (!Number.isInteger(j) || j < 0 || j >= REPAS_JOURS.length || !Number.isInteger(m) || m < 1 || m > 5 ||
      !Array.isArray(items) || !items.length || items.length > REPAS_NB ||
      typeof cible !== 'string' || cible.length > 15000) return { ok:false, err:'REQUETE' };
  if (items.some(it => !it || typeof it.a !== 'string' || it.a.length > 300 || repasCopieQuantite_(it.q) === null)) {
    return { ok:false, err:'QUANTITE' };
  }
  const autorises = new Set(listeAliments_(id));
  if (items.some(it => !autorises.has(it.a))) return { ok:false, err:'ALIMENT' };
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const roadmap = q_(noms_(id).ROADMAP) + 'B10:C89';
    const semaine = () => semaineDe_(lire_(id, [roadmap], true)[0]);
    const courante = semaine();
    if (!courante || courante !== sem) return { ok:false, err:courante ? 'SEMAINE' : 'PAUSE' };
    const f = q_(nomFeuille_(id, 'REPAS 7J')), c = REPAS_JOURS[j], d = REPAS_DEBUTS[m];
    const plages = [c, c + 1, c + 5].map(k => f + colA1_(k) + d + ':' + colA1_(k) + (d + REPAS_NB - 1));
    plages.push(f + colA1_(c) + REPAS_TITRES[m]);
    const cellules = Sheets.Spreadsheets.Values.batchGet(id,{ranges:plages,valueRenderOption:'FORMULA'}).valueRanges;
    const ancien = cellules.map((b,k) => Array.from({length:k === 3 ? 1 : REPAS_NB},(_,n) => (b.values && b.values[n] && b.values[n][0]) ?? ''));
    if (ancien.some(bloc => bloc.some(x => typeof x === 'string' && x[0] === '='))) return { ok:false, err:'PROTEGE' };
    const signature = (a) => JSON.stringify([String(a[3][0] || ''), a[1].flatMap((n,i) => n ? [[i,String(n),String(a[2][i] ?? ''),String(a[0][i] || '')]] : [])]);
    const lignes = Array.from({length:REPAS_NB},(_,n) => items[n] || null);
    const nouveau = [lignes.map(it => it ? String(it.note || '').slice(0,80) : ''), lignes.map(it => it ? it.a : ''),
      lignes.map(it => it ? repasCopieQuantite_(it.q) : ''), ['']];
    if (JSON.stringify(ancien) === JSON.stringify(nouveau)) return { ok:true, jour:repasJours_(id,[j])[0] };
    if (signature(ancien) !== cible) return { ok:false, err:'REPAS_MODIFIE' };
    const ecrire = valeurs => Sheets.Spreadsheets.Values.batchUpdate({
      valueInputOption:'RAW', data:plages.map((range,k) => ({ range, values:valeurs[k].map(x => [x]) }))
    },id);
    ecrire(nouveau);
    if (semaine() !== sem) { ecrire(ancien); return { ok:false, err:'SEMAINE' }; }
    return { ok:true, jour:repasJours_(id,[j])[0] };
  } finally { lock.releaseLock(); }
}

function recetteFavoris_(id, req) {
  const props = PropertiesService.getScriptProperties(), cle = 'RCF_' + id;
  const lire = () => JSON.parse(props.getProperty(cle) || 'null');
  if (req.operation === 'lire') return { ok:true, noms:lire() };
  const nom = req.nom;
  if (typeof nom !== 'string' || !nom.trim() || nom.length > 200 ||
      ['ajouter','retirer','renommer'].indexOf(req.operation) < 0) return { ok:false, err:'REQUETE' };
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let noms = lire();
    if (!noms) noms = Array.isArray(req.local) ? [...new Set(req.local.filter(n => typeof n === 'string' && n.trim() && n.length <= 200))].slice(0,57) : [];
    if (req.operation === 'ajouter' && !noms.includes(nom)) noms.push(nom);
    if (req.operation === 'retirer') noms = noms.filter(n => n !== nom);
    if (req.operation === 'renommer' && noms.includes(nom) && typeof req.nouveau === 'string' && req.nouveau.trim() && req.nouveau.length <= 200) {
      noms = [...new Set(noms.map(n => n === nom ? req.nouveau : n))];
    }
    const json = JSON.stringify(noms);
    if (Utilities.newBlob(json).getBytes().length > 8000) return { ok:false, err:'FAVORIS_LIMITE' };
    props.setProperty(cle,json);
    return { ok:true, noms };
  } finally { lock.releaseLock(); }
}
