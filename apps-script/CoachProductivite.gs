/*
 * Intégration dans le projet de l’API NEYKRA.
 * Renommer le doPost actuel en doPostNeykraExistant_, puis ajouter :
 *
 * function doPost(e) {
 *   return coachProductivitePost_(e, doPostNeykraExistant_);
 * }
 *
 * La nouvelle route passe par coach_admin_acces (lire) pour authentifier le
 * coach et résoudre la référence. Le navigateur ne fournit jamais d’ID de classeur.
 */
function coachProductivitePost_(e, suite) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (_) { return suite(e); }
  if (!req || req.a !== 'coach_productivite') return suite(e);
  const json = r => ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
  try {
    if (typeof req.ref !== 'string' || !req.ref || !['lire','bilan_fait'].includes(req.op)) {
      return json({ok:false,err:'REQUETE'});
    }
    const acces = JSON.parse(suite({
      ...e, postData:{...e.postData,contents:JSON.stringify({a:'coach_admin_acces',op:'lire',k:req.k,ref:req.ref})}
    }).getContent());
    if (!acces.ok) return json({ok:false,err:acces.err||'ACCES'});
    const lien = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:\/|$)/.exec(acces.classeur||'');
    if (!lien) return json({ok:false,err:'CLIENT'});
    const classeur = SpreadsheetApp.openById(lien[1]);
    return json(req.op === 'lire' ? coachProductiviteLire_(classeur) : coachProductiviteFait_(classeur,req));
  } catch (e) {
    return json({ok:false,err:'SUIVI_INDISPONIBLE'});
  }
}

function coachProductiviteBilans_(feuille) {
  const values = feuille.getRange('X5:Y30').getValues();
  return values.flatMap(([valide,date],index) => {
    if (valide !== true && !/^(?:TRUE|VRAI)$/i.test(String(valide))) return [];
    const version = date instanceof Date ? date.toISOString() : String(date||'valide');
    return [{semaine:index+1,version}];
  });
}
function coachProductiviteCle_(classeur) {
  return 'COACH_BILANS_TRAITES_'+classeur.getId();
}
function coachProductiviteLire_(classeur) {
  const historique=classeur.getSheetByName('HISTORIQUE BILANS');
  const roadmap=classeur.getSheetByName('ROADMAP');
  const props=PropertiesService.getScriptProperties();
  const traites=JSON.parse(props.getProperty(coachProductiviteCle_(classeur))||'{}');
  const base='https://docs.google.com/spreadsheets/d/'+classeur.getId()+'/edit';
  const bilans=historique?coachProductiviteBilans_(historique)
    .filter(b=>traites[b.semaine]!==b.version)
    .map(b=>({...b,url:base+'#gid='+historique.getSheetId()+'&range=L'+(b.semaine+4)+':Y'+(b.semaine+4)})):null;
  const jalons=roadmap?roadmap.getRange('B10:C89').getDisplayValues().flatMap(([statut,semaine])=>{
    const normalized=statut.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toUpperCase();
    const num=Number(semaine.trim().replace(/^S/i,''));
    return ['EN COURS','TERMINE'].includes(normalized)&&[8,16,24].includes(num)?[num]:[];
  }):null;
  return {ok:true,bilans,jalons};
}
function coachProductiviteFait_(classeur,req) {
  if (!Number.isInteger(req.semaine)||req.semaine<1||req.semaine>26||typeof req.version!=='string') {
    return {ok:false,err:'REQUETE'};
  }
  const lock=LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const historique=classeur.getSheetByName('HISTORIQUE BILANS');
    if (!historique) return {ok:false,err:'BILAN_INDISPONIBLE'};
    const bilan=coachProductiviteBilans_(historique).find(b=>b.semaine===req.semaine);
    if (!bilan||bilan.version!==req.version) return {ok:false,err:'CONFLIT'};
    const props=PropertiesService.getScriptProperties(), cle=coachProductiviteCle_(classeur);
    const traites=JSON.parse(props.getProperty(cle)||'{}');
    traites[bilan.semaine]=bilan.version;
    props.setProperty(cle,JSON.stringify(traites));
    return {ok:true};
  } finally { lock.releaseLock(); }
}
