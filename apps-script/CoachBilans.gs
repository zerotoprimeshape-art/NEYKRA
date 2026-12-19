/*
 * doPost route coach_bilans après contrôle du rôle et de la session coach.
 * Le bilan client appelle coachRetourBilanClient_ avec son classeur authentifié.
 */
const COACH_BILAN_QUESTIONS_ = [26,29,30,33,34,35,36,37,38,39,42];

function coachBilanVersion_(date) {
  return date instanceof Date ? date.toISOString() : String(date || 'valide');
}
function coachBilanCle_(id,semaine) {
  return 'COACH_BILAN_'+id+'_'+semaine;
}
function coachBilanVrai_(v) {
  return v===true || /^(?:TRUE|VRAI)$/i.test(String(v));
}
function coachBilanSemaine_(v) {
  return Number.isInteger(v) && v>=1 && v<=26;
}
function coachRetourBilanClient_(id,semaineActive) {
  if (!coachBilanSemaine_(semaineActive)) return null;
  const props=PropertiesService.getScriptProperties();
  const semaine=Number(props.getProperty('COACH_BILAN_RETOUR_'+id));
  if (!coachBilanSemaine_(semaine)||semaine>semaineActive) return null;
  const suivi=JSON.parse(props.getProperty(coachBilanCle_(id,semaine))||'null');
  if (suivi?.statut!=='termine' || !suivi.valideLe || !suivi.retour) return null;
  const feuille=SpreadsheetApp.openById(id).getSheetByName('HISTORIQUE BILANS');
  if (!feuille) return null;
  const [valide,date]=feuille.getRange(semaine+4,24,1,2).getValues()[0];
  if (!coachBilanVrai_(valide) || coachBilanVersion_(date)!==suivi.version) return null;
  return {semaine,texte:suivi.retour,date:suivi.valideLe};
}

function coachBilansPost_(e,suite) {
  let req;
  try { req=JSON.parse(e.postData.contents); } catch (_) { return suite(e); }
  if (req?.a!=='coach_bilans') return suite(e);
  const json=r=>ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
  try {
    if (typeof req.ref!=='string' || !req.ref || !['lire','detail','enregistrer','valider'].includes(req.op)) {
      return json({ok:false,err:'REQUETE'});
    }
    const acces=JSON.parse(suite({
      ...e,postData:{...e.postData,contents:JSON.stringify({a:'coach_admin_acces',op:'lire',k:req.k,sessionCoach:req.sessionCoach,ref:req.ref})}
    }).getContent());
    if (!acces.ok) return json({ok:false,err:acces.err||'ACCES'});
    const lien=/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]+)(?:\/|$)/.exec(acces.classeur||'');
    if (!lien) return json({ok:false,err:'CLIENT'});
    const classeur=SpreadsheetApp.openById(lien[1]);
    const feuille=classeur.getSheetByName('HISTORIQUE BILANS');
    const saisie=classeur.getSheetByName('BILAN');
    if (!feuille) return json({ok:false,err:'BILANS_ABSENTS'});
    const id=classeur.getId();
    const props=PropertiesService.getScriptProperties();
    const traites=JSON.parse(props.getProperty('COACH_BILANS_TRAITES_'+id)||'{}');
    const base='https://docs.google.com/spreadsheets/d/'+id+'/edit#gid='+feuille.getSheetId();
    function meta(semaine,[valide,date]) {
      if (!coachBilanVrai_(valide)) return null;
      const version=coachBilanVersion_(date);
      return {semaine,version,envoyeLe:date?version:'',url:base+'&range=L'+(semaine+4)+':Y'+(semaine+4)};
    }
    function lire(bilan) {
      const sauvegarde=JSON.parse(props.getProperty(coachBilanCle_(id,bilan.semaine))||'null');
      const suivi=sauvegarde?.version===bilan.version?sauvegarde:null;
      const statut=suivi?.statut || (traites[bilan.semaine]===bilan.version?'termine':'a-faire');
      return {...bilan,revision:sauvegarde?.revision||'',statut,note:suivi?.note||'',retour:suivi?.retour||'',valideLe:suivi?.valideLe||''};
    }
    if (req.op==='lire') {
      const bilans=feuille.getRange('X5:Y30').getValues().map((ligne,i)=>meta(i+1,ligne)).filter(Boolean);
      const active=Number(saisie?.getRange('F4').getValue());
      const attendus=coachBilanSemaine_(active)&&!bilans.some(b=>b.semaine===active)?[active]:[];
      return json({ok:true,bilans:bilans.map(lire),attendus,classeur:base,suiviBilans:2});
    }
    if (!coachBilanSemaine_(req.semaine) || typeof req.version!=='string') return json({ok:false,err:'REQUETE'});
    if (req.op==='detail') {
      const ligne=feuille.getRange(req.semaine+4,12,1,14).getValues()[0];
      const bilan=meta(req.semaine,ligne.slice(12));
      if (!bilan||bilan.version!==req.version) return json({ok:false,err:'CONFLIT'});
      const questions=saisie?saisie.getRange(26,2,17,1).getDisplayValues():[];
      const reponses=COACH_BILAN_QUESTIONS_.map((n,i)=>({
        question:questions[n-26]?.[0]||'Question '+(i+1),
        valeur:ligne[i]==null?'':String(ligne[i])
      }));
      return json({ok:true,bilan:{...lire(bilan),reponses}});
    }
    const publier=req.op==='valider';
    const texteRetour=typeof req.retour==='string'?req.retour.trim():undefined;
    if (typeof req.revision!=='string'||typeof req.note!=='string'||req.note.length>1500||
        (req.retour!==undefined && (texteRetour===undefined || req.retour.length>1500))||
        (publier?!texteRetour:!['a-faire','en-cours','termine'].includes(req.statut))) {
      return json({ok:false,err:'REQUETE'});
    }
    const lock=LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const bilan=meta(req.semaine,feuille.getRange(req.semaine+4,24,1,2).getValues()[0]);
      if (!bilan||bilan.version!==req.version) return json({ok:false,err:'CONFLIT'});
      const precedent=lire(bilan);
      if (precedent.revision!==req.revision) return json({ok:false,err:'CONFLIT'});
      if (precedent.valideLe) return json({ok:false,err:'DEJA_VALIDE'});
      const suivi={
        note:req.note,retour:texteRetour ?? precedent.retour,
        statut:publier?'termine':req.statut,version:req.version,
        revision:Utilities.getUuid(),valideLe:publier?new Date().toISOString():''
      };
      const contenu=JSON.stringify(suivi);
      if (Utilities.newBlob(contenu).getBytes().length>8500) return json({ok:false,err:'TEXTE_LONG'});
      const ecritures={[coachBilanCle_(id,bilan.semaine)]:contenu};
      if (publier) {
        ecritures['COACH_BILAN_RETOUR_'+id]=String(bilan.semaine);
      }
      props.setProperties(ecritures);
      return json({ok:true,bilan:{...bilan,...suivi}});
    } finally { lock.releaseLock(); }
  } catch (_) {
    return json({ok:false,err:'BILANS_INDISPONIBLES'});
  }
}
