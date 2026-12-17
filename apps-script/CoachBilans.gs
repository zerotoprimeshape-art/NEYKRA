/*
 * Dans le projet Apps Script de l’API NEYKRA, appeler ce routeur depuis doPost,
 * avant les routes existantes, en lui passant ces routes comme fonction suite.
 *
 * function doPost(e) { return coachBilansPost_(e, doPostNeykraExistant_); }
 */
function coachBilansPost_(e, suite) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (_) { return suite(e); }
  if (req?.a !== 'coach_bilans') return suite(e);
  const json = r => ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
  try {
    if (typeof req.ref !== 'string' || !req.ref || !['lire','enregistrer'].includes(req.op)) {
      return json({ok:false,err:'REQUETE'});
    }
    const acces = JSON.parse(suite({
      ...e, postData:{...e.postData,contents:JSON.stringify({a:'coach_admin_acces',op:'lire',k:req.k,ref:req.ref})}
    }).getContent());
    if (!acces.ok) return json({ok:false,err:acces.err||'ACCES'});
    const lien = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:\/|$)/.exec(acces.classeur||'');
    if (!lien) return json({ok:false,err:'CLIENT'});
    const classeur = SpreadsheetApp.openById(lien[1]);
    const feuille = classeur.getSheetByName('HISTORIQUE BILANS');
    if (!feuille) return json({ok:false,err:'BILANS_ABSENTS'});
    const props = PropertiesService.getScriptProperties();
    const prefixe = 'COACH_BILAN_'+classeur.getId()+'_';
    const traites = JSON.parse(props.getProperty('COACH_BILANS_TRAITES_'+classeur.getId())||'{}');
    const base = acces.classeur.split('#')[0]+'#gid='+feuille.getSheetId();
    function bilans() {
      return feuille.getRange('X5:Y30').getValues().flatMap(([valide,date],index) => {
        if (valide !== true && !/^(?:TRUE|VRAI)$/i.test(String(valide))) return [];
        const semaine = index+1;
        const version = date instanceof Date ? date.toISOString() : String(date||'valide');
        return [{semaine,version,url:base+'&range=L'+(index+5)+':Y'+(index+5)}];
      });
    }
    function lire(bilan) {
      const sauvegarde = JSON.parse(props.getProperty(prefixe+bilan.semaine)||'null');
      return {...bilan,revision:sauvegarde?.revision||'',
        statut:sauvegarde?.version===bilan.version ? sauvegarde.statut : traites[bilan.semaine]===bilan.version ? 'termine' : 'a-faire',
        note:sauvegarde?.note||''};
    }
    if (req.op === 'lire') return json({ok:true,bilans:bilans().map(lire),classeur:base});
    if (!Number.isInteger(req.semaine) || typeof req.version !== 'string' || typeof req.revision !== 'string' ||
        typeof req.note !== 'string' || req.note.length>1500 || !['a-faire','en-cours','termine'].includes(req.statut)) {
      return json({ok:false,err:'REQUETE'});
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const bilan = bilans().find(b=>b.semaine===req.semaine);
      if (!bilan || bilan.version!==req.version || lire(bilan).revision!==req.revision) {
        return json({ok:false,err:'CONFLIT'});
      }
      const suivi = {note:req.note,statut:req.statut,version:req.version,revision:Utilities.getUuid()};
      props.setProperty(prefixe+bilan.semaine,JSON.stringify(suivi));
      return json({ok:true,bilan:{...bilan,...suivi}});
    } finally { lock.releaseLock(); }
  } catch (_) {
    return json({ok:false,err:'BILANS_INDISPONIBLES'});
  }
}
