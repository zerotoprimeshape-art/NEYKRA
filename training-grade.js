'use strict';
const NEYKRA=(()=>{
const niveaux=['Bronze','Argent','Or','Platine','Diamant']
const seuils=Array.from({length:30},(_,i)=>(i+1)*(i+4)*12.5)
const jour=86400000
function mois(t,n){
 const d=new Date(t),j=d.getUTCDate()
 d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n)
 d.setUTCDate(Math.min(j,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))
 return +d
}
function grade(points,ok){
 let i=seuils.filter(s=>points>=s).length-1
 if(!ok)i=Math.min(28,i)
 return {index:i,nom:i<0?'Sans rang':niveaux[Math.floor(i/6)]+' '+(i%6===5?'★':i%6+1),suivant:seuils[i+1]??null}
}
// Historique d'un seul profil. Dates en millisecondes UTC. Créneaux adaptés par le coach avant calcul.
function calculer(catalogue,{debut,maintenant,plan,seances=[],actions=[]}){
 if(!Number.isFinite(debut)||!Number.isFinite(maintenant)||maintenant<debut)throw Error('Dates invalides')
 const id=x=>typeof x==='string'&&x.trim().length>0
 const slots=new Map(), journal=[], semaines=new Map(), acquis=new Set(), compte={}, groupes={}
 for(const p of plan){
  if(!id(p.id)||!Number.isFinite(p.date)||slots.has(p.id))throw Error('Créneau invalide ou dupliqué')
  if(!p.exempte&&p.date>=debut)slots.set(p.id,p)
 }
 const sem=t=>Math.floor((t-debut)/(7*jour))
 for(const p of slots.values()){
  const w=sem(p.date)
  if(!semaines.has(w))semaines.set(w,{prevues:0,faites:0,brut:0,progres:false})
  semaines.get(w).prevues++
 }
 const items=new Map()
 for(const s of seances)if(s.confirmee&&slots.has(s.id)&&s.date>=debut&&s.date<=maintenant&&sem(s.date)===sem(slots.get(s.id).date))items.set(s.id,s)
 const events=actions.filter(e=>e.confirmee&&e.date>=debut&&e.date<=maintenant).sort((a,b)=>a.date-b.date)
 let pos=0,uniques=0,brut=0
 const premierBilan=mois(debut,12),second=mois(debut,6),reussies=[],film=new Set(),corr=new Map(),reg=new Map()
 function plus(k){compte[k]=(compte[k]||0)+1}
 function distinct(k,x){if(!id(x))return;const g=groupes[k]??=new Set();g.add(x);compte[k]=g.size}
 function action(e){
  if(e.type==='video'&&e.envoyeeAuCoach&&id(e.id)&&!film.has(e.id)){
   film.add(e.id);distinct('video',e.id)
   if(id(e.exercice)&&corr.get(e.exercice)<e.date)compte.suivi=1
  }
  if(e.type==='vue'&&id(e.id)&&e.fractionVue>=.8&&e.fractionVue<=1){
   distinct('vue',e.id);if(id(e.exercice)&&!corr.has(e.exercice))corr.set(e.exercice,e.date)
  }
  if(e.type==='registre'&&id(e.exercice)&&String(e.valeur??'').trim()){
    distinct('registre',e.exercice);if(!reg.has(e.exercice))reg.set(e.exercice,e.seance)
  }
  if(e.type==='reutilisation'&&reg.has(e.exercice)&&id(e.seance)&&id(reg.get(e.exercice))&&reg.get(e.exercice)!==e.seance)compte.reprise=1
  if(e.type==='note'&&id(e.texte)&&slots.has(e.seance))distinct('note',e.seance)
  if(['haut','bas'].includes(e.type)&&e.contenuAffiche===true)compte[e.type]=1
  if(e.type==='tech'&&e.valideeParCoach===true)compte.tech=1
 }
 function attribue(s,v){
  const gagne=catalogue.filter(x=>(x.semestre===1||s.date>=second)&&!acquis.has(x.id)&&v[x.k]>=x.n)
  let score=0,bonus=0
  for(const x of gagne)if(x.portee==='parcours'){acquis.add(x.id);bonus+=x.pts}else score+=x.pts
  uniques+=bonus;brut+=score
  journal.push({id:s.id,succes:gagne.map(x=>x.id),score,bonus})
  return score
 }
 for(const s of [...items.values()].sort((a,b)=>a.date-b.date||a.id.localeCompare(b.id))){
  const series=(s.series||[]).filter(x=>Number.isSafeInteger(x.reps)&&x.reps>0)
  if(!series.some(x=>x.reps>=4)||!['complete','partielle'].includes(s.etat))continue
  while(pos<events.length&&events[pos].date<=s.date)action(events[pos++])
  const full=s.etat==='complete',w=sem(s.date),week=semaines.get(w)
  const v={fin:+full,part:+!full,reps:series.reduce((t,x)=>t+x.reps,0),kg:series.reduce((t,x)=>t+(!x.assiste&&Number.isFinite(x.kg)&&x.kg>0?x.reps*x.kg:0),0)}
  for(const k of ['record','charge','repetitions','volume'])v[k]=Number.isFinite(s[k])?s[k]:0
  const prog=full&&(v.record>0||v.charge>0||v.repetitions>0)
  if(full){
   compte.debut=1;plus('sessions');week.faites++
   if(s.date>=second)compte.retour=1
   if(week.faites===week.prevues)plus('plan')
   if(prog&&!week.progres){week.progres=true;plus('progres')}
   if(v.charge>0&&v.repetitions>0&&s.exercicesDistincts===true)compte.double=1
   reussies.push({creneau:slots.get(s.id).date,date:s.date,w,prog,ech:s.echauffement===true})
  }
  if(s.echauffement===true)plus('ech')
  const gain=attribue(s,{...compte,...v})
  week.brut+=Math.min(25,gain)
 }
 let xp=uniques
 for(const x of semaines.values())xp+=(200*x.faites+x.brut)/x.prevues+(x.progres?25:0)
 xp=Math.round(xp)
 const bilans=[]
 // Premier bilan à l'anniversaire puis nouvelle possibilité à chaque fin de mois.
 for(let n=12;n<=1200&&mois(debut,n)<=maintenant;n++){
  const t=mois(debut,n-12),m=mois(debut,n-6),f=mois(debut,n)
  const periodes=[[t,m],[m,f]].map(([a,b])=>{
   const prevues=[...slots.values()].filter(x=>x.date>=a&&x.date<b).length
   const faits=reussies.filter(x=>x.creneau>=a&&x.creneau<b&&x.date<f)
   const ech=faits.filter(x=>x.ech).length,progression=new Set(faits.filter(x=>x.prog).map(x=>x.w)).size
   return {prevues,faites:faits.length,ech,progression,ok:prevues>0&&faits.length>=.9*prevues&&ech>=.9*faits.length&&progression>=9}
  })
  bilans.push({f,periodes,ok:periodes.every(x=>x.ok)})
 }
 if(bilans.some(b=>b.periodes.every(x=>x.progression>=9))){
  const avant=uniques;attribue({id:'bilan-annuel',date:maintenant},{equilibre:1});xp+=uniques-avant
 }
 return {xp,brut,uniques,journal,bilans,grade:grade(xp,maintenant>=premierBilan&&bilans.some(b=>b.ok))}
}
function unifier(resultat,pointsSucces=0){
 const base=Math.max(0,Number(pointsSucces)||0),xp=base+Math.max(0,Number(resultat.xp)||0)
 const annuel=resultat.annuel===true||resultat.bilans?.some(b=>b.ok)===true
 return {...resultat,xp,annuel,grade:grade(xp,annuel)}
}
return {grade,calculer,mois,seuils,niveaux,unifier}
})()
if(typeof module!=='undefined')module.exports=NEYKRA
