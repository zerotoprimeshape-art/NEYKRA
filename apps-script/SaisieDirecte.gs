/* Saisie en un seul appel (Tracking et Repas).
   L'application envoie ce qu'elle croit être en place ; le serveur vérifie sous la file du client, puis écrit.
   Une valeur changée ailleurs n'est jamais écrasée : réponse CONFLIT, et l'application relit comme avant. */
function sdEgal_(a, b) {
  a = a == null ? '' : a; b = b == null ? '' : b;
  return a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-8);
}
function tracking17Direct_(id, req) {
  var j = Number(req.j);
  if (!Number.isInteger(j) || j < 0 || j > 6 || !Array.isArray(req.bases) || !req.bases.length || req.bases.length > 20) return { ok: false, err: 'REQUETE' };
  var lock = verrouClient_(id);
  lock.waitLock(20000);
  try {
    var d = trackingLire_(id);
    if (!d.ok) return d;
    if (d.pause) return { ok: false, err: 'PAUSE', semaine: '' };
    if (d.sem !== String(req.sem)) return { ok: false, err: 'SEMAINE', semaine: d.sem };
    var i = d.champs.map(function (x) { return x.c; }).indexOf(String(req.c));
    if (i < 0 || !d.v[j] || validSuiviLire_(id, 'tracking', d.sem)[j]) return { ok: false, err: 'CONFLIT' };
    var actuel = d.v[j][i];
    if (!sdEgal_(actuel, req.brute) && !req.bases.some(function (b) { return sdEgal_(actuel, b); })) return { ok: false, err: 'CONFLIT' };
    var rep = tracking17Ecrire_(id, Object.assign({}, req, { direct: false }));
    if (rep.ok) rep.direct = 1;
    return rep;
  } finally { lock.releaseLock(); }
}
/* valeurs = [remarque, aliment, quantité] actuellement dans la ligne. */
function repasLigneAttendue_(id, sem, j, valeurs, avant, aliment, qte, note) {
  if (repasValidations_(id, sem)[j]) return false;
  var a = String(valeurs[1] == null ? '' : valeurs[1]);
  function identique(x, q, n) { return a === x && (x === '' || (sdEgal_(num_(valeurs[2]), q) && String(valeurs[0] == null ? '' : valeurs[0]) === n)); }
  if (identique(aliment, qte, note)) return true;
  return avant ? identique(String(avant.a), Number(avant.q), String(avant.note || '')) : a === '';
}
