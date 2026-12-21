/* NEYKRA Premium V3 — opt-in, read only. Attach exclusively after the existing
 * authenticated client ID resolution, never from a request-body ID. */
function nkPremiumV3Tracking_(id) {
  const native=tracking17Lire_(id);
  if(native?.ok!==true||typeof native.sem!=='string'||!/^S\d{1,2}$/.test(native.sem)||!trkLigne0_(native.sem))return native;
  try {
    const sem=native.sem, r0=trkLigne0_(sem), start=r0+4, end=r0+10,
      T=q_(nomFeuille_(id,'TRACKING 7J')), R=q_(noms_(id).ROADMAP), C=q_('CALCU ');
    const capture=()=>{
      const v=lire_(id,[R+'B10:C89',T+'P'+start+':AS'+end,T+'BO'+start+':BQ'+end,C+'F31:F33',C+'F52'],false);
      return {semaine:semaineDe_(v[0]),rows:v[1],activity:v[2],programme:v[3],cardio:v[4],
        validations:validSuiviLire_(id,'tracking',sem),confirmations:trk17Confirmees_(id,sem)};
    };
    return nkPremiumV3Compose_(native,capture(),capture());
  }catch(_){return native;}
}
// No I/O. Both captures are from the same authorized workbook and range; native
// values, current week, validation and confirmation must agree. No raw hidden
// nutrition data, identifiers, or new fields exposed to an ordinary Tracking read.
function nkPremiumV3Compose_(native,a,b) {
  'use strict';
  const n=Number(String(native?.sem).replace(/^S/,'')), sem='S'+n;
  const col=c=>[...c].reduce((x,y)=>x*26+y.charCodeAt(0)-64,0);
  const number=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
  const blank=x=>x==null||x===''||(typeof x==='string'&&!x.trim());
  const equal=(x,y)=>(blank(x)&&blank(y))||x===y;
  const same=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const get=(r,c)=>r?.[col(c)-col('P')]??'';
  const columns=['P','Q','R','S','U','V','W','X','Y','Z','AA','AB','AC','AE','AI','AJ','AK','AL','AM','AR','AS'];
  if(native?.ok!==true||native.sem!==sem||!Number.isInteger(n)||n<1||n>26||
      a?.semaine!==sem||b?.semaine!==sem||!same(a,b)||!Array.isArray(a.rows)||a.rows.length>7||
      !Array.isArray(a.activity)||a.activity.length>7||!Array.isArray(native.champs)||
      !Array.isArray(native.v)||native.v.length!==7||!Array.isArray(native.validations)||native.validations.length!==7||
      !same(a.validations,native.validations)||!Array.isArray(native.pasActivites)||native.pasActivites.length!==7)return native;
  const indexes=new Map();
  for(let i=0;i<native.champs.length;i++){const c=native.champs[i]?.c;if(typeof c!=='string'||indexes.has(c))return native;indexes.set(c,i);}
  const pairs=[['tapis','Q','R','S'],['escaliers','U','V','W'],['velo','X','Y','Z'],['autres','AA','AB','AC']];
  const jours=[];
  for(let i=0;i<7;i++){
    const raw=a.rows[i]||[], hidden=a.activity[i]||[], v=native.v[i];
    if(!Array.isArray(v)||v.length!==native.champs.length)return native;
    for(const c of columns){if(indexes.has(c)&&!equal(v[indexes.get(c)],get(raw,c)))return native;}
    for(const [j,c] of ['BO','BP','BQ'].entries()){if(indexes.has(c)&&!equal(v[indexes.get(c)],hidden[j]))return native;}
    const p=get(raw,'P'), sig=[p];let activity=0, issue=null;
    for(const [id,type,duration,kcal] of pairs){
      const t=get(raw,type),d=get(raw,duration),k=get(raw,kcal);
      if(blank(t)&&blank(d)){if(!blank(k)&&(!number(k)||k!==0))issue='activite_incoherente';continue;}
      if(typeof t!=='string'||blank(t)||!number(d)||d<=0||(type==='Q'&&/^marche\s+[àa]\s+plat/i.test(t.trim()))){issue='activite_incomplete';continue;}
      if(!number(k)||k<=0){issue='kcal_activite_non_confirmes';continue;}
      sig.push([id,t,d]);activity+=k;
    }
    const proof=number(p)&&p>0&&sig.length>1&&!issue&&typeof a.confirmations?.[i]==='string'&&a.confirmations[i]===JSON.stringify(sig);
    const conf=native.pasActivites[i];
    if(proof&&!(conf?.requis===true&&conf?.confirme===true&&conf.signature===JSON.stringify(sig)))return native;
    const steps=hidden[0];
    if(!number(p)||!Number.isInteger(p))issue='pas_absents_ou_invalides';
    else if(!number(steps)||(p>0&&steps===0)||(p===0&&steps!==0))issue='kcal_pas_non_confirmes';
    else if([get(raw,'AE'),hidden[1]].some(x=>!number(x)||Math.abs(x-activity)>.01)||!number(hidden[2])||Math.abs(hidden[2]-steps-activity)>.01)issue='activite_incoherente';
    else if(p>0&&activity>0&&!proof)issue='chevauchement_non_resolu';
    const valid=native.validations[i]===true;
    jours.push({index:i,mesures:valid&&number(steps)?{BO:steps}:{},pasHorsActivitesConfirmes:valid&&proof,
      activiteJournalisee:{valeur:valid&&!issue?steps+activity:null,raison:valid?issue:'jour_non_valide'}});
  }
  // Existing CALCU F32 is the coach's current programme estimate. This is
  // explicitly NOT a historical weekly snapshot or an observed daily average.
  const f31=a.programme?.[0]?.[0],f32=a.programme?.[1]?.[0],f33=a.programme?.[2]?.[0],f52=a.cardio?.[0]?.[0];
  const programmeActuel=[f31,f32,f33,f52].every(number)&&f31>0&&f32>0&&Math.abs(f32-Math.round(f31+f52+f33))<=.01?
    {modele:'CALCU_F32_PROGRAMME_ACTUEL_V1',semaine:n,f31,f52,f33,f32}:null;
  return Object.assign({},native,{indicateursV3:{version:1,semaine:n,projection:'MESURES_JOUR_V1',plan:null,jours,programmeActuel}});
}
