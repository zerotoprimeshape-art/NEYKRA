/* NEYKRA Premium V3 — contrat de lecture v1. Aucun stockage, aucune écriture. */
(function(root,factory){
  'use strict';
  const moduleV3=factory();
  if(typeof module==='object'&&module.exports)module.exports=moduleV3;
  else root.NK_INDICATEURS_V3=moduleV3;
})(typeof window==='object'?window:globalThis,function(){
  'use strict';
  const VERSION=1, NB=7, ABSENT=Symbol('colonne absente');
  const PAIRS=[['Q','R','S'],['U','V','W'],['X','Y','Z'],['AA','AB','AC']];
  function num(v){
    if(typeof v==='number')return Number.isFinite(v)?v:null;
    if(typeof v!=='string'||!/^\d+(?:[.,]\d+)?$/.test(v.trim()))return null;
    const n=Number(v.trim().replace(',','.'));return Number.isFinite(n)?n:null;
  }
  function nonneg(v){const n=num(v);return n!==null&&n>=0?n:null;}
  function week(v){
    if(typeof v==='string'&&/^S\d+$/i.test(v.trim()))v=v.trim().slice(1);
    const n=num(v);return Number.isInteger(n)&&n>=1&&n<=104?n:null;
  }
  function blank(v){return v===null||v===''||(typeof v==='string'&&!v.trim());}
  function time(v){
    if(typeof v==='number'&&v>=0&&v<1)return v*1440;
    const m=typeof v==='string'&&/^([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(v.trim());
    return m?Number(m[1])*60+Number(m[2])+Number(m[3]||0)/60:null;
  }
  function duration(v){const n=time(v);return n!==null&&n>0&&n<=1080?n:null;}
  function close(a,b,t=.01){return Math.abs(a-b)<=t;}
  function sleep(get){
    const aj=get('AJ'), ai=get('AI'), ak=get('AK'), al=get('AL');
    let minutes=duration(aj);
    if(!blank(aj)&&aj!==ABSENT&&minutes===null)return null;
    if(ak!==ABSENT&&!blank(ak)||al!==ABSENT&&!blank(al)){
      const x=time(ak),y=time(al);
      if(x===null||y===null)return null;
      const n=(y-x+1440)%1440;
      if(n<=0||n>1080||minutes!==null&&!close(n,minutes,1))return null;
      minutes=n;
    }
    if(minutes===null)return null;
    const computed=minutes/6;
    if(ai!==ABSENT&&!blank(ai)){
      const n=nonneg(ai);
      // Sheets HOUR/MINUTE ignores seconds, allow up to one minute.
      if(n===null||!close(n,computed,1/6+.00001))return null;
      return n>0?n:null;
    }
    return computed;
  }
  function recovery(get){
    const [e,s,t]=['AM','AR','AS'].map(k=>num(get(k)));
    if(![e,s,t].every(n=>Number.isInteger(n)&&n>=1&&n<=5))return null;
    // Exact integer arithmetic, equivalent to (0.45*e + 0.35*s + 0.20*(6-t))*20.
    return 9*e+7*s+4*(6-t);
  }
  function result(value,reason){return {value,reason};}
  function confirmationServeur(get,entry){
    if(entry?.requis!==true||entry?.confirme!==true||typeof entry.signature!=='string')return false;
    const steps=get('P');
    if(typeof steps!=='number'||!Number.isFinite(steps)||steps<=0)return false;
    const ids=['tapis','escaliers','velo','autres'], sig=[steps];
    for(let i=0;i<PAIRS.length;i++){
      const [type,minutes]=PAIRS[i], name=get(type), n=get(minutes);
      if(blank(name)&&blank(n))continue;
      if(typeof name!=='string'||blank(name)||typeof n!=='number'||!Number.isFinite(n)||n<=0)return false;
      sig.push([ids[i],name,n]);
    }
    return sig.length>1&&JSON.stringify(sig)===entry.signature;
  }
  function activity(get,proof){
    const stepCount=nonneg(get('P'));
    if(stepCount===null||!Number.isInteger(stepCount))return result(null,'pas_absents_ou_invalides');
    let steps=nonneg(get('BO'));
    // BO is formula default zero without steps/weight. Positive steps + zero kcal
    // are not proof of a real zero (weight might be absent). Do not reconstruct
    // using I(day): the master uses I(weekly average), fallback CALCU C50.
    if(stepCount===0&&steps===null&&(get('BO')===ABSENT||blank(get('BO'))))steps=0;
    if(steps===null||stepCount>0&&steps===0||stepCount===0&&steps!==0)return result(null,'kcal_pas_non_confirmes');
    let sum=0;
    for(const [type,minutes,kcal] of PAIRS){
      const a=get(type),b=get(minutes),c=get(kcal);
      if(a===ABSENT||b===ABSENT)return result(null,'champs_activite_absents');
      if(blank(a)&&blank(b)){
        if(c!==ABSENT&&!blank(c)&&nonneg(c)!==0)return result(null,'activite_incoherente');
        continue;
      }
      if(typeof a!=='string'||blank(a)||nonneg(b)===null||nonneg(b)<=0||
         (type==='Q'&&/^marche\s+[àa]\s+plat/i.test(a.trim())))return result(null,'activite_incomplete');
      const n=nonneg(c);
      if(n===null||n<=0)return result(null,'kcal_activite_non_confirmes');
      sum+=n;
    }
    for(const k of ['AE','BP']){
      const raw=get(k);
      if(raw!==ABSENT&&!blank(raw)&&(nonneg(raw)===null||!close(nonneg(raw),sum)))return result(null,'activite_incoherente');
    }
    const total=get('BQ');
    if(total!==ABSENT&&!blank(total)&&(nonneg(total)===null||!close(nonneg(total),steps+sum)))return result(null,'activite_incoherente');
    if(steps>0&&sum>0&&proof!==true)return result(null,'chevauchement_non_resolu');
    return result(steps+sum,null);
  }
  function expenditure(get,plan){
    if(!plan)return result(null,'base_programme_semaine_absente');
    // BW is a separate checkbox in master, not the tracking validation.
    if(get('BW')!==true)return result(null,'nutrition_non_validee');
    const [intake,p,c,f,tef]=['BJ','BK','BL','BM','BX'].map(k=>nonneg(get(k)));
    if(intake===null||intake<=0||[p,c,f,tef].some(n=>n===null))return result(null,'nutrition_incomplete');
    const expected=p+c*.28+f*.18;
    if(!close(tef,expected,.51))return result(null,'thermogenese_incoherente');
    // F31 already includes basal, NEAT, planned resistance and other sport.
    // F52 adds planned cardio. BX replaces the target TEF F33.
    // Never use BQ / intake / BY / CC as a component of expenditure.
    return result(plan.f31+plan.f52+tef,null);
  }
  function aggregate(values,unite,source,score,reason){
    const data=values.filter(x=>x.value!==null),n=data.length;
    const raw=n?data.reduce((s,x)=>s+x.value,0)/n:null;
    const exclusions={};
    for(const x of values)if(x.value===null){const r=x.reason||'donnee_absente_ou_invalide';exclusions[r]=(exclusions[r]||0)+1;}
    return {valeur:raw===null?null:Math.round(score?Math.min(100,raw):raw),brut:raw,
      jours:n,total:NB,unite,source,etat:n===0?'indisponible':n<NB?'partiel':'complet',exclusions,
      raison:n===0?(reason||Object.keys(exclusions).join(',')||'aucun_jour_valide'):null};
  }
  function calculer(d,expectedWeek){
    const sem=week(expectedWeek);
    const actual=week(d?.sem??d?.semaine);
    const validResponse=sem!==null&&actual===sem&&d?.ok===true&&
      (d.sem==null||week(d.sem)===sem)&&(d.semaine==null||week(d.semaine)===sem)&&
      Array.isArray(d.champs)&&Array.isArray(d.v)&&d.v.length<=NB&&
      Array.isArray(d.validations)&&d.validations.length<=NB;
    const reason=validResponse?null:'contrat_ou_semaine_invalide';
    const cols=new Map();
    if(validResponse)d.champs.forEach((c,i)=>{
      if(typeof c?.c==='string')cols.set(c.c,cols.has(c.c)?-1:i);
    });
    // Extension serveur optionnelle, jamais alimentée par des préférences ou des
    // données d'un autre compte. L'appelant doit fournir la réponse authentifiée.
    const extra=d?.indicateursV3;
    const ext=validResponse&&extra?.version===VERSION&&week(extra.semaine)===sem?extra:null;
    const p=ext?.plan;
    const f31=nonneg(p?.f31),f52=nonneg(p?.f52);
    const plan=p?.modele==='CALCU_F31_F52_BX_V1'&&p?.snapshotSemaine===true&&p?.composantsSansRecouvrement===true&&
      f31!==null&&f31>0&&f52!==null?{f31,f52}:null;
    const ss=[],rr=[],aa=[],dd=[];
    for(let i=0;i<NB;i++){
      if(!validResponse||d.validations[i]!==true||!Array.isArray(d.v[i])){
        [ss,rr,aa,dd].forEach(a=>a.push(result(null,reason||'jour_non_valide')));continue;
      }
      const projected=ext?.projection==='MESURES_JOUR_V1'&&Array.isArray(ext.jours)&&ext.jours.length===NB&&ext.jours[i]?.index===i?ext.jours[i].mesures:null;
      const allowed=['BO','BJ','BK','BL','BM','BW','BX'];
      const get=k=>{const idx=cols.get(k);
        // In the projected contract, the server must attest the semantics of BW;
        // the native checkbox alone is not proof of nutrition validation.
        if(k==='BW'&&ext?.projection==='MESURES_JOUR_V1'){
          return projected&&typeof projected.BW==='boolean'&&(idx===undefined||idx>=0&&d.v[i][idx]===projected.BW)?projected.BW:ABSENT;
        }
        if(idx!==undefined)return idx<0||idx>=d.v[i].length?ABSENT:d.v[i][idx];
        if(projected&&allowed.includes(k)&&Object.prototype.hasOwnProperty.call(projected,k)){
          const x=projected[k];return k==='BW'?(typeof x==='boolean'?x:ABSENT):(typeof x==='number'&&Number.isFinite(x)&&x>=0?x:ABSENT);
        }
        return ABSENT;
      };
      ss.push(result(sleep(get),null));rr.push(result(recovery(get),null));
      const proof=ext?.projection==='MESURES_JOUR_V1'?(projected?ext.jours[i].pasHorsActivitesConfirmes:false):ext?.jours?.[i]?.pasHorsActivitesConfirmes;
      // The authenticated extension can return an already checked, strictly
      // validated activity estimate without exposing hidden activity inputs.
      const serverActivity=ext?.projection==='MESURES_JOUR_V1'&&ext.jours?.length===NB&&ext.jours[i]?.index===i?ext.jours[i].activiteJournalisee:null;
      const activityReasons=['pas_absents_ou_invalides','kcal_pas_non_confirmes','activite_incoherente','activite_incomplete','kcal_activite_non_confirmes','chevauchement_non_resolu','jour_non_valide'];
      if(serverActivity&&typeof serverActivity==='object'){
        const v=serverActivity.valeur;
        aa.push(v===null?result(null,activityReasons.includes(serverActivity.raison)?serverActivity.raison:'donnee_absente_ou_invalide'):
          typeof v==='number'&&Number.isFinite(v)&&v>=0&&serverActivity.raison===null?result(v,null):result(null,'activite_incoherente'));
      }else aa.push(activity(get,typeof proof==='boolean'?proof:confirmationServeur(get,d.pasActivites?.[i])));
      dd.push(expenditure(get,plan));
    }
    let depense=aggregate(dd,'kcal/j','estimation_programme_et_thermogenese_observee',false,reason);
    const current=ext?.programmeActuel;
    if(!plan&&current?.modele==='CALCU_F32_PROGRAMME_ACTUEL_V1'&&current.semaine===sem&&
      [current.f31,current.f52,current.f33,current.f32].every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0)&&
      current.f31>0&&current.f32>0&&Math.abs(current.f32-Math.round(current.f31+current.f52+current.f33))<=.01){
      depense={valeur:Math.round(current.f32),brut:current.f32,jours:0,total:0,unite:'kcal/j',source:'estimation_programme_actuel_calcu',etat:'estime_actuel',exclusions:{},raison:null,detail:{baseProgramme:current.f31,cardioPlanifie:current.f52,thermogenese:current.f33}};
    }
    if(plan&&depense.brut!==null)depense.detail={baseProgramme:plan.f31,cardioPlanifie:plan.f52,thermogenese:depense.brut-plan.f31-plan.f52};
    return {version:VERSION,semaine:sem,contratValide:validResponse,indicateurs:{
      sommeil:aggregate(ss,'/100','duree_sommeil_tracking',true,reason),
      recuperation:aggregate(rr,'/100','biofeedback_45_35_20',true,reason),
      activite:aggregate(aa,'kcal/j','pas_et_activite_journalisee_sans_recouvrement',false,reason),
      depense
    }};
  }
  // An instance belongs to one UI lifecycle; invalidate on account/week change,
  // logout and tracking edits. No persistent cache. Caller checks identity too.
  function createReader(){
    let generation=0,pending=null;
    function invalidate(){generation++;pending=null;}
    async function read({api,scope,semaine,isCurrent}={}){
      const sem=week(semaine);
      if(typeof api!=='function'||typeof scope!=='string'||!scope||sem===null||typeof isCurrent!=='function'||isCurrent()!==true)return null;
      if(!pending||pending.scope!==scope||pending.sem!==sem||pending.api!==api){
        invalidate();
        const entry={scope,sem,api,gen:generation};
        entry.promise=Promise.resolve().then(()=>api({a:'tracking',indicateursV3:1}));
        pending=entry;
      }
      const entry=pending;
      try{
        const data=await entry.promise;
        return entry.gen===generation&&isCurrent()===true?calculer(data,sem):null;
      }catch(_){return null;}
      finally{if(pending===entry)pending=null;}
    }
    return Object.freeze({read,invalidate});
  }
  return Object.freeze({VERSION,calculer,createReader});
});
