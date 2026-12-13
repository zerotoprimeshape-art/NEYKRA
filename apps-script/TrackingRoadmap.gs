/**
 * Routes après authentification dans doPost.
 * tracking -> tracking17Lire_(id)
 * tracking_ecrire -> tracking17Ecrire_(id,req)
 * tracking_pas_confirmer -> tracking17Confirmer_(id,req)
 * roadmap -> roadmap17_(id)
 */
const TRK17_ACTIVITES = [
  { id:'tapis', nom:1, duree:2, kcal:3 },
  { id:'escaliers', nom:5, duree:6, kcal:7 },
  { id:'velo', nom:8, duree:9, kcal:10 },
  { id:'autres', nom:11, duree:12, kcal:13 }
];

function trk17Nombre_(x) { return typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : null; }

function trk17APlat_(nom) {
  return /^marche a plat\b/.test(String(nom || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase());
}

function trk17Activites_(row) {
  return TRK17_ACTIVITES.flatMap(a => row[a.nom] && trk17Nombre_(row[a.duree]) > 0 &&
    !(a.id === 'tapis' && trk17APlat_(row[a.nom])) ?
    [{ id:a.id, nom:row[a.nom], duree:row[a.duree], kcal:trk17Nombre_(row[a.kcal]) }] : []);
}

function trk17Signature_(row) {
  if (!(trk17Nombre_(row[0]) > 0)) return '';
  const activites = trk17Activites_(row);
  return activites.length ? JSON.stringify([row[0], ...activites.map(a => [a.id,a.nom,a.duree])]) : '';
}

function trk17Cle_(id, sem) { return 'TRK17_' + id + '_' + sem; }

function trk17Confirmees_(id, sem) {
  return JSON.parse(PropertiesService.getScriptProperties().getProperty(trk17Cle_(id,sem)) || '{}');
}

function trk17Lignes_(id, sem) {
  const r = trkLigne0_(sem);
  if (!r) return [];
  const t = q_(nomFeuille_(id,'TRACKING 7J'));
  return lire_(id,[t+'P'+(r+4)+':AC'+(r+10)],false)[0];
}

function trk17EtatJour_(row,confirmation) {
  const signature = trk17Signature_(row || []);
  return { requis:!!signature, confirme:!!signature && signature === confirmation, signature };
}

function tracking17Lire_(id) {
  const rep = trackingLire_(id);
  if (!rep.ok || !trkLigne0_(rep.sem)) return rep;
  const jours = trk17Lignes_(id,rep.sem), confirmations = trk17Confirmees_(id,rep.sem);
  rep.pasActivites = Array.from({length:7},(_,j) => trk17EtatJour_(jours[j],confirmations[j]));
  return rep;
}

function tracking17Ecrire_(id, req) {
  if (req.c === 'Q' && trk17APlat_(req.v)) return {ok:false,err:'MARCHE_PLATE'};
  const rep = trackingEcrire_(id,req);
  if (rep.ok && ['P','Q','R','U','V','X','Y','AA','AB'].includes(req.c)) {
    const j = Number(req.j);
    rep.jour.pasActivites = trk17EtatJour_(trk17Lignes_(id,req.sem)[j],trk17Confirmees_(id,req.sem)[j]);
  }
  return rep;
}

function tracking17Confirmer_(id, req) {
  if (!Number.isInteger(req.j) || req.j < 0 || req.j > 6 || typeof req.confirme !== 'boolean') return {ok:false,err:'REQUETE'};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sem = semaineDe_(lire_(id,[q_(noms_(id).ROADMAP)+'B10:C89'],true)[0]);
    if (!sem || sem !== req.sem) return {ok:false,err:sem ? 'SEMAINE' : 'PAUSE'};
    const row = trk17Lignes_(id,sem)[req.j] || [], sig = trk17Signature_(row);
    if (!sig || sig !== req.signature) return {ok:false,err:'ACTIVITE_MODIFIEE'};
    const c = trk17Confirmees_(id,sem);
    if (req.confirme) c[req.j] = sig; else delete c[req.j];
    PropertiesService.getScriptProperties().setProperty(trk17Cle_(id,sem),JSON.stringify(c));
    return {ok:true,jour:req.j,confirme:req.confirme};
  } finally { lock.releaseLock(); }
}

/* CALCU!F50 et Tracking!BO utilisent poids × 0,75/1000 × 0,5 par pas.
   Le même poids de référence sert aux pas constatés et aux deux objectifs. */
function rm17Energie_(jours, confirmees, poids, pasObj, pasPlan, cibleActiviteExplicite) {
  const facteur = poids > 0 ? poids * 0.75 / 1000 * 0.5 : null;
  let pas = 0, kcalPas = 0, activites = 0, reserve = 0, aVerifier = 0, incomplet = false, plat = false;
  let nombreJoursPas = 0;
  const detail = Object.fromEntries(TRK17_ACTIVITES.map(a => [a.id, { brut:0, inclus:0 }]));
  Array.from({length:7},(_,j) => jours[j] || []).forEach((row,j) => {
    const p = trk17Nombre_(row[0]);
    if (p != null) { pas += p; nombreJoursPas++; }
    if (facteur != null && p != null) kcalPas += Math.round(p * facteur);
    if (trk17APlat_(row[1]) && row[2] > 0) plat = true;
    const sig = trk17Signature_(row);
    const verifier = !!sig && confirmees[j] !== sig;
    if (verifier) aVerifier++;
    trk17Activites_(row).forEach(a => {
      if (a.kcal == null) { incomplet = true; return; }
      activites += a.kcal;
      detail[a.id].brut += a.kcal;
      if (verifier) reserve += a.kcal;
      else detail[a.id].inclus += a.kcal;
    });
  });
  const pasEnergie = facteur == null || !nombreJoursPas ? null : kcalPas;
  const pasCible = trk17Nombre_(pasObj);
  const cible = facteur == null || pasCible == null ? null : Math.round(pasCible * facteur);
  const cibleAct = cibleActiviteExplicite != null ? cibleActiviteExplicite :
    (facteur != null && pasCible != null && pasPlan != null ? Math.max(0,pasCible - pasPlan * 7) * facteur : null);
  const inclus = activites - reserve;
  return { pas:[nombreJoursPas ? pas : null,pasCible], act:[activites,cibleAct],
    energie:[pasEnergie == null && !inclus ? null : (pasEnergie || 0) + inclus,cible], kcalPas:pasEnergie,
    pasIncomplets:pas > 0 && facteur == null, actIncompl:incomplet, detail, reserve, aVerifier, plat, refPoids:poids };
}

function roadmap17_(id) {
  const rep = roadmap_(id);
  const sems = rep.semaines.filter(w => w.mesures && trkLigne0_(w.s));
  if (!sems.length) return rep;
  const t = q_(nomFeuille_(id,'TRACKING 7J')), c = q_('CALCU ');
  const ranges = [c+'C50',c+'F8',c+'K50:K51',c+'F52'];
  sems.forEach(w => {
    const r = trkLigne0_(w.s);
    ranges.push(t+'P'+(r+4)+':AC'+(r+10),t+'I'+(r+12));
  });
  const v = lire_(id,ranges,false);
  const poidsRef = trk17Nombre_(cell_(v[0],0,0)), pasPlan = trk17Nombre_(cell_(v[1],0,0));
  const programmeActivite = [0,1].some(j => cell_(v[2],j,0) !== '' && cell_(v[2],j,0) != null);
  const actJour = programmeActivite ? trk17Nombre_(cell_(v[3],0,0)) : null;
  sems.forEach((w,i) => {
    const actif = /^en cours/.test(norm_(w.st));
    const poidsSemaine = trk17Nombre_(cell_(v[5+2*i],0,0));
    const poids = poidsSemaine > 0 ? poidsSemaine : actif && poidsRef > 0 ? poidsRef : null;
    const energie = rm17Energie_(v[4+2*i],trk17Confirmees_(id,w.s),poids,w.mesures.pas[1],actif && !programmeActivite ? pasPlan : null,
      actif && actJour != null ? actJour * 7 : null);
    Object.assign(w.mesures,energie);
  });
  return rep;
}
