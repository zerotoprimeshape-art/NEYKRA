/* Référentiel NET et formules du modèle maître NEYKRA, audités le 21/12/2026.
   Aucune donnée personnelle ; lecture seule, sans réseau ni stockage. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NK_TRACKING_ESTIMATION=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const catalog={"tapis":[["Marche inclinée 3.5 km/h 3% (3.5)",2.5],["Marche inclinée 3.5 km/h 6% (4.3)",3.3],["Marche inclinée 3.5 km/h 9% (5.2)",4.2],["Marche inclinée 3.5 km/h 12% (6.2)",5.2],["Marche inclinée 4.0 km/h 3% (3.9)",2.9],["Marche inclinée 4.0 km/h 6% (4.9)",3.9000000000000004],["Marche inclinée 4.0 km/h 9% (5.9)",4.9],["Marche inclinée 4.0 km/h 12% (6.9)",5.9],["Marche inclinée 4.5 km/h 3% (4.4)",3.4000000000000004],["Marche inclinée 4.5 km/h 6% (5.5)",4.5],["Marche inclinée 4.5 km/h 9% (6.7)",5.7],["Marche inclinée 4.5 km/h 12% (7.9)",6.9],["Marche inclinée 5.0 km/h 3% (4.9)",3.9000000000000004],["Marche inclinée 5.0 km/h 6% (6.1)",5.1],["Marche inclinée 5.0 km/h 9% (7.3)",6.3],["Marche inclinée 5.0 km/h 12% (8.6)",7.6],["Marche inclinée 5.5 km/h 3% (5.5)",4.5],["Marche inclinée 5.5 km/h 6% (6.8)",5.8],["Marche inclinée 5.5 km/h 9% (8.2)",7.199999999999999],["Marche inclinée 5.5 km/h 12% (9.5)",8.5],["Marche inclinée 6.0 km/h 3% (6.1)",5.1],["Marche inclinée 6.0 km/h 6% (7.5)",6.5],["Marche inclinée 6.0 km/h 9% (9.0)",8],["Marche inclinée 6.0 km/h 12% (10.5)",9.5]],"velo":[["Vélo d’appartement 10-15 km/h • Résistance légère (3.0)",2],["Vélo d’appartement 10-15 km/h • Résistance modérée (4.0)",3],["Vélo d’appartement 10-15 km/h • Résistance soutenue (5.0)",4],["Vélo d’appartement 15-20 km/h • Résistance légère (4.0)",3],["Vélo d’appartement 15-20 km/h • Résistance modérée (5.5)",4.5],["Vélo d’appartement 15-20 km/h • Résistance soutenue (7.0)",6],["Vélo d’appartement 20-25 km/h • Résistance légère (5.0)",4],["Vélo d’appartement 20-25 km/h • Résistance modérée (6.5)",5.5],["Vélo d’appartement 20-25 km/h • Résistance soutenue (8.0)",7],["Vélo d’appartement 25-30 km/h • Résistance légère (6.0)",5],["Vélo d’appartement 25-30 km/h • Résistance modérée (7.5)",6.5],["Vélo d’appartement 25-30 km/h • Résistance soutenue (9.0)",8]],"escaliers":[["Escaliers léger (5.0)",4],["Escaliers modéré (7.0)",6],["Escaliers soutenu (9.0)",8]],"autres":[["Pilates (3.0)",2],["Yoga (2.5)",1.5],["Stretching / Mobilité (2.3)",1.2999999999999998],["Aquagym (4.0)",3],["Natation loisir (6.0)",5],["Natation soutenue (8.0)",7],["Danse loisir (5.0)",4],["Danse fitness / Zumba (6.0)",5],["Pole dance (6.0)",5],["Vélo elliptique léger (4.5)",3.5],["Vélo elliptique modéré (5.5)",4.5],["Vélo elliptique soutenu (7.0)",6],["Rameur léger (4.5)",3.5],["Rameur modéré (6.5)",5.5],["Rameur soutenu (8.5)",7.5],["Corde à sauter légère (8.8)",7.800000000000001],["Corde à sauter modérée (10.5)",9.5],["Corde à sauter intense (12.0)",11],["Tennis loisir (6.0)",5],["Tennis match (8.0)",7],["Padel détente (3.5)",2.5],["Padel loisir (4.5)",3.5],["Padel compétition (6.5)",5.5],["Badminton loisir (4.5)",3.5],["Badminton match (7.0)",6],["Squash (12.0)",11],["Football loisir (7.0)",6],["Football match (10.0)",9],["Basketball loisir (6.5)",5.5],["Basketball match (8.0)",7],["Volleyball loisir (4.0)",3],["Volleyball match (6.0)",5],["Rugby entraînement (8.0)",7],["Boxe loisir (7.0)",6],["Boxe anglaise intensive (10.0)",9],["Kick-boxing (9.5)",8.5],["Jiu-jitsu / Grappling (8.5)",7.5],["Judo (10.0)",9],["MMA (10.0)",9],["Équitation loisir (5.5)",4.5],["Ski alpin (6.5)",5.5],["Ski de fond (9.0)",8],["Snowboard (5.5)",4.5],["VTT loisir (5.5)",4.5],["VTT soutenu (8.5)",7.5],["Course 6 km/h (6.0)",5],["Course 8 km/h (8.3)",7.300000000000001],["Course 10 km/h (10.0)",9],["Course 12 km/h (11.8)",10.8],["Course 14 km/h (13.5)",12.5],["Course 16 km/h (15.0)",14],["Tennis de table / ping-pong (4.0)",3],["Tennis en double (4.5)",3.5],["Beach-volley (8.0)",7],["Handball en équipe (8.0)",7],["Futsal (7.8)",6.8],["Baseball / Softball (5.0)",4],["Hockey sur gazon (7.8)",6.8],["Hockey sur glace (8.0)",7],["Ultimate frisbee (8.0)",7],["Escrime (6.0)",5],["Arts martiaux – pratique débutante (5.3)",4.3],["Kendo – intensité modérée (6.5)",5.5],["Tai-chi / Qi gong (3.3)",2.3],["Surf loisir (3.0)",2],["Surf – rame sur la planche (6.8)",5.8],["Surf compétition (5.0)",4],["Paddle / Stand-up paddle (6.5)",5.5],["Voile / Planche à voile (3.0)",2],["Ski nautique / Wakeboard (6.0)",5],["Snorkeling / Randonnée palmée (5.0)",4],["Plongée sous-marine loisir (6.8)",5.8],["Rafting / Kayak en eau vive (5.0)",4],["Water-polo (10.0)",9],["Roller (7.0)",6],["Longboard – allure tranquille (6.8)",5.8],["Golf (4.5)",3.5],["Bowling (3.0)",2],["Billard (2.5)",1.5],["Pétanque (3.3)",2.3],["Trampoline loisir (6.3)",5.3],["Frisbee loisir (3.0)",2]]};
const fields=[['tapis','Q','R','S'],['escaliers','U','V','W'],['velo','X','Y','Z'],['autres','AA','AB','AC']];
const maps=Object.fromEntries(Object.entries(catalog).map(([id,rows])=>[id,new Map(rows)]));
const blank=x=>x==null||x===''; 
const num=x=>typeof x==='number'&&Number.isFinite(x)?x:typeof x==='string'&&/^\d+(?:[.,]\d+)?$/.test(x.trim())?Number(x.replace(',','.')):null;
const positive=x=>{const n=num(x);return Number.isFinite(n)&&n>0?n:null;};
const steps=x=>{const n=num(x);return Number.isSafeInteger(n)&&n>=0?n:null;};
const average=xs=>{const ns=xs.filter(x=>typeof x==='number'&&Number.isFinite(x));return ns.length?ns.reduce((s,n)=>s+n,0)/ns.length:null;};
const rounded=x=>Number.isSafeInteger(Math.round(x))?Math.round(x):null;
const stepKcal=(p,w,rep)=>steps(p)!=null&&positive(w)!=null?
 rounded(p*(positive(rep?.parPas)??w*.000375)):null;
function estimate(d,j,rep,overlay={}){
 if(!d||!Array.isArray(d.champs)||!Array.isArray(d.v?.[j]))return null;
 const ix=new Map(d.champs.map((c,i)=>[c.c,i])),get=(col,day=j)=>day===j&&Object.prototype.hasOwnProperty.call(overlay,col)?overlay[col]:d.v[day]?.[ix.get(col)];
 // I17 is the average of actual numeric cells. CALCU C50 is not part of the public
 // tracking read contract: when absent, do not invent a profile weight.
 const weights=d.v.slice(0,7).map((_,day)=>{const x=get('I',day);return typeof x==='number'?x:day===j&&Object.prototype.hasOwnProperty.call(overlay,'I')?num(x):null;});
 const w=average(weights), weight=positive(w);
 const p=steps(get('P')), pas=stepKcal(p,weight,rep), target=positive(rep?.pasCible)!=null&&weight!=null?
 rounded(rep.pasCible*(positive(rep.parPas)??weight*.000375)):null;
 const rows={},signature=[p];let activity=0, incomplete=false, any=false;
 for(const [id,tcol,mcol,kcol] of fields){
   // A hidden group may still contain server-side data; never assert a complete total.
   if(!ix.has(tcol)||!ix.has(mcol)){incomplete=true;rows[kcol]=null;continue;}
   const t=get(tcol),m=get(mcol);
   if(blank(t)&&blank(m)){rows[kcol]=null;continue;}
   const duration=positive(m),met=maps[id].get(t);
   if(typeof met!=='number'||duration==null||weight==null){incomplete=true;rows[kcol]=null;continue;}
   const k=Math.round(met*3.5*weight/200*duration);
   if(!Number.isSafeInteger(k)||k<0){incomplete=true;rows[kcol]=null;continue;}
   rows[kcol]=k; activity+=k;any=true;signature.push([id,t,duration]);
 }
 const proof=d.pasActivites?.[j],sig=JSON.stringify(signature);
 const overlap=p>0&&any&&!(proof?.requis===true&&proof?.confirme===true&&proof.signature===sig);
 const complete=pas!=null&&!incomplete&&!overlap;
 const total=complete?pas+activity:null;
 // Safe separate subtotal; never add possibly overlapping steps and activity.
 const partial=pas!=null&&any?Math.max(pas,activity):pas!=null?pas:any?activity:null;
 return {rows,weight,pas,activity:any?activity:null,target,total,partial,complete,overlap,incomplete,signature:sig};
}
// A partial subtotal is a lower bound, not a confirmed complete total.
function montant(est){const x=est?.total??est?.partial;return typeof x==='number'&&Number.isFinite(x)&&x>=0?x:null;}
function repereAtteint(est){const n=montant(est);return typeof est?.target==='number'&&Number.isFinite(est.target)&&est.target>0&&n!=null&&n>=est.target;}
function franchissement(avant,apres){
 if(!avant||!apres||!(apres.weight>0)||avant.weight!==apres.weight||!repereAtteint(apres))return false;
 if(avant.target!=null&&avant.target!==apres.target)return false;
 return (montant(avant)??0)<apres.target;
}
return Object.freeze({estimate,stepKcal,montant,repereAtteint,franchissement,fields:Object.freeze(fields.map(Object.freeze)),catalog:Object.freeze(Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,Object.freeze(v.map(Object.freeze))])))});
});
