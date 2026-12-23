/* L'onglet CIQUAL reçoit les aliments ajoutés : une formule FILTER le recopie dans la table secrète.
   Écrire directement sous cette formule la casserait. Fibres en colonne AA (S = sucres). */
function enregistrerAlimentCIQUAL_(id, nom, valeurs) {
  var classeur = SpreadsheetApp.openById(id);
  var miroir = classeur.getSheetByName('CIQUAL SECRETE NON COPIABLE');
  var source = classeur.getSheetByName('CIQUAL');
  SpreadsheetApp.flush();
  var formules = miroir.getRange(1, 8, Math.max(1, miroir.getLastRow()), 1).getFormulas();
  var depart = 0, plages = [];
  for (var i = 0; source && i < formules.length; i++) {
    var f = String(formules[i][0]).replace(/\$/g, '');
    if (!/^=FILTER\(/i.test(f) || f.indexOf('CIQUAL!H') < 0) continue;
    var motif = /CIQUAL!H(\d+):H(\d+)/g, m;
    while ((m = motif.exec(f))) plages.push([Number(m[1]), Number(m[2])]);
    depart = i + 1;
    break;
  }
  var feuille = miroir, nomFeuille = "'CIQUAL SECRETE NON COPIABLE'!", ligne = 0;
  if (depart) {
    if (!plages.length) return false;
    feuille = source;
    nomFeuille = "'CIQUAL'!";
    var libres = [];
    plages.forEach(function (p) {
      var lignes = source.getRange(p[0], 8, p[1] - p[0] + 1, 21).getValues();
      var vide = function (r) { return r.every(function (c) { return c === ''; }); };
      var dernier = -1;
      lignes.forEach(function (r, k) { if (!vide(r)) dernier = k; });
      if (dernier + 1 < lignes.length) libres.push(p[0] + dernier + 1);
    });
    if (!libres.length) return false;
    ligne = libres[0];
  } else {
    ligne = Math.max(5, miroir.getLastRow() + 1);
    if (ligne > miroir.getMaxRows()) miroir.insertRowsAfter(miroir.getMaxRows(), ligne - miroir.getMaxRows());
    SpreadsheetApp.flush();
  }
  SHEETS_.Spreadsheets.Values.update({ values: [[nom, valeurs[0], valeurs[1], valeurs[2], valeurs[3]]] }, id, nomFeuille + 'H' + ligne + ':L' + ligne, { valueInputOption: 'RAW' });
  if (valeurs[4] !== '') SHEETS_.Spreadsheets.Values.update({ values: [[valeurs[4]]] }, id, nomFeuille + 'AA' + ligne, { valueInputOption: 'RAW' });
  SpreadsheetApp.flush();
  CacheService.getScriptCache().remove('ALn' + id);
  return true;
}

