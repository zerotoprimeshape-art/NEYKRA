/* Candidate Apps Script V8, read-only extension. No production service/config.
 * Call AFTER existing authentication/authorization and a consistent tracking
 * read. `source` is constructed internally, never from a request body. */
function nkIndicateursV3Extension_(native, contexte, source) {
  'use strict';
  const week = n => Number.isInteger(n) && n >= 1 && n <= 104;
  const num = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  const keys = ['BO','BJ','BK','BL','BM','BW','BX'];
  const fields = [['tapis','Q','R'],['escaliers','U','V'],['velo','X','Y'],['autres','AA','AB']];
  const empty = n => n === null || n === '' || (typeof n === 'string' && !n.trim());
  const sem = contexte?.semaine;
  // Refuse to decorate on mismatches; caller keeps the original response.
  if (contexte?.autorise !== true || typeof contexte.scope !== 'string' || !contexte.scope ||
      typeof contexte.revision !== 'string' || !contexte.revision || !week(sem) ||
      native?.ok !== true || (native.sem ?? native.semaine) !== sem ||
      (native.sem != null && native.sem !== sem) || (native.semaine != null && native.semaine !== sem) ||
      !Array.isArray(native.champs) || !Array.isArray(native.v) || native.v.length !== 7 ||
      !Array.isArray(native.validations) || native.validations.length !== 7 ||
      source?.scope !== contexte.scope || source?.semaine !== sem || source?.revision !== contexte.revision ||
      !Array.isArray(source.jours) || source.jours.length !== 7) return native;
  const cols = new Map();
  for (let i=0;i<native.champs.length;i++) {
    const c = native.champs[i]?.c;
    if (typeof c !== 'string' || cols.has(c)) return native;
    cols.set(c,i);
  }
  if (native.v.some(r=>!Array.isArray(r)||r.length!==native.champs.length)) return native;
  // `source.jours` and native rows MUST come from the same authorized read,
  // indexed by the same day. An adapter must verify the row and revision.
  if(source.jours.some((d,i)=>d?.index!==i || d?.revision!==contexte.revision)) return native;
  const jours = source.jours.map((row,i)=>{
    const out = {index:i,mesures:{},pasHorsActivitesConfirmes:false};
    if (native.validations[i] !== true || row.validationTracking !== true) return out;
    for (const k of keys) {
      if (!Object.prototype.hasOwnProperty.call(row.valeurs||{},k)) continue;
      const val=row.valeurs[k];
      // BW is emitted only if adapter verified the distinct nutrition signal.
      if (k==='BW') {
        if (row.semantiqueBW !== 'VALIDATION_NUTRITION_V1' || typeof val!=='boolean') continue;
      } else if (!num(val)) continue;
      if (cols.has(k) && native.v[i][cols.get(k)] !== val) continue;
      out.mesures[k]=val;
    }
    const get=k=>cols.has(k)?native.v[i][cols.get(k)]:undefined;
    const p=get('P'), confirmation=native.pasActivites?.[i];
    if (num(p)&&p>0&&Number.isInteger(p)&&confirmation?.requis===true&&confirmation?.confirme===true&&typeof confirmation.signature==='string') {
      const sig=[p];let valide=true;
      for(const [id,type,duree] of fields){
        const a=get(type),b=get(duree);
        if(empty(a)&&empty(b))continue;
        if(typeof a!=='string'||empty(a)||!num(b)||b<=0){valide=false;break;}
        sig.push([id,a,b]);
      }
      out.pasHorsActivitesConfirmes=valide&&sig.length>1&&JSON.stringify(sig)===confirmation.signature;
    }
    return out;
  });
  // A plan must be an immutable week-specific record from the trusted adapter,
  // not today's CALCU or a client-supplied attestation. Accounting components
  // must be identified and disjoint; this is still a planned estimate.
  const s=source.planSnapshot;
  let plan=null;
  if(s?.type==='WEEKLY_IMMUTABLE_V1'&&s.scope===contexte.scope&&s.semaine===sem&&s.semaineCapture===sem&&
     typeof s.id==='string'&&s.id&&s.comptabilite==='PARTITION_VERIFIEE_V1'&&Array.isArray(s.composants)){
    const expected=['baseNeat','musculation','sport','cardio'];
    const labels=s.composants.map(c=>c?.type), ids=s.composants.flatMap(c=>Array.isArray(c?.sources)?c.sources:[]);
    if(s.composants.length===4&&expected.every(k=>labels.filter(v=>v===k).length===1)&&
       s.composants.every(c=>num(c.kcalJour)&&Array.isArray(c.sources)&&c.sources.length>0&&c.sources.every(x=>typeof x==='string'&&x))&&
       new Set(ids).size===ids.length){
      const values=Object.fromEntries(s.composants.map(c=>[c.type,c.kcalJour]));
      const f31=values.baseNeat+values.musculation+values.sport,f52=values.cardio;
      if(values.baseNeat>0&&num(s.f31)&&num(s.f52)&&Math.abs(s.f31-f31)<=.01&&Math.abs(s.f52-f52)<=.01)
        plan={modele:'CALCU_F31_F52_BX_V1',snapshotSemaine:true,composantsSansRecouvrement:true,f31,f52};
    }
  }
  return Object.assign({},native,{indicateursV3:{version:1,semaine:sem,projection:'MESURES_JOUR_V1',plan,jours}});
}
