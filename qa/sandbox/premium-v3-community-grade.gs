/* Miroir mécanique du moteur V4 et du catalogue, sans données de membres. */
var NK_F_GRADE=(()=>{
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
 return {index:i,nom:i<0?'Sans rang':niveaux[Math.floor(i/6)]+' '+(i%6===5?'★':i%6+1),suivant:(seuils[i+1]===undefined?null:seuils[i+1])}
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
 function distinct(k,x){if(!id(x))return;const g=groupes[k]||(groupes[k]=new Set());g.add(x);compte[k]=g.size}
 function action(e){
  if(e.type==='video'&&e.envoyeeAuCoach&&id(e.id)&&!film.has(e.id)){
   film.add(e.id);distinct('video',e.id)
   if(id(e.exercice)&&corr.get(e.exercice)<e.date)compte.suivi=1
  }
  if(e.type==='vue'&&id(e.id)&&e.fractionVue>=.8&&e.fractionVue<=1){
   distinct('vue',e.id);if(id(e.exercice)&&!corr.has(e.exercice))corr.set(e.exercice,e.date)
  }
  if(e.type==='registre'&&id(e.exercice)&&String(e.valeur==null?'':e.valeur).trim()){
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
 const annuel=resultat.annuel===true||(Array.isArray(resultat.bilans)&&resultat.bilans.some(b=>b.ok))
 return {...resultat,xp,annuel,grade:grade(xp,annuel)}
}
return {grade,calculer,mois,seuils,niveaux,unifier}
})()


var NK_F_CAT=[{"id":"fin1","k":"fin","n":1,"pts":5,"portee":"seance","semestre":1},{"id":"part1","k":"part","n":1,"pts":2,"portee":"seance","semestre":1},{"id":"debut1","k":"debut","n":1,"pts":2,"portee":"parcours","semestre":1},{"id":"video1","k":"video","n":1,"pts":5,"portee":"parcours","semestre":1},{"id":"video3","k":"video","n":3,"pts":15,"portee":"parcours","semestre":1},{"id":"video10","k":"video","n":10,"pts":35,"portee":"parcours","semestre":1},{"id":"video15","k":"video","n":15,"pts":50,"portee":"parcours","semestre":1},{"id":"video20","k":"video","n":20,"pts":75,"portee":"parcours","semestre":1},{"id":"reps50","k":"reps","n":50,"pts":3,"portee":"seance","semestre":1},{"id":"reps100","k":"reps","n":100,"pts":4,"portee":"seance","semestre":1},{"id":"reps150","k":"reps","n":150,"pts":5,"portee":"seance","semestre":1},{"id":"reps200","k":"reps","n":200,"pts":6,"portee":"seance","semestre":1},{"id":"reps250","k":"reps","n":250,"pts":7,"portee":"seance","semestre":1},{"id":"kg1000","k":"kg","n":1000,"pts":4,"portee":"seance","semestre":1},{"id":"kg2500","k":"kg","n":2500,"pts":5,"portee":"seance","semestre":1},{"id":"kg5000","k":"kg","n":5000,"pts":6,"portee":"seance","semestre":1},{"id":"kg7500","k":"kg","n":7500,"pts":7,"portee":"seance","semestre":1},{"id":"kg10000","k":"kg","n":10000,"pts":8,"portee":"seance","semestre":1},{"id":"kg15000","k":"kg","n":15000,"pts":9,"portee":"seance","semestre":1},{"id":"record1","k":"record","n":1,"pts":8,"portee":"seance","semestre":1},{"id":"record2","k":"record","n":2,"pts":9,"portee":"seance","semestre":1},{"id":"record3","k":"record","n":3,"pts":10,"portee":"seance","semestre":1},{"id":"record5","k":"record","n":5,"pts":11,"portee":"seance","semestre":1},{"id":"charge1","k":"charge","n":1,"pts":5,"portee":"seance","semestre":1},{"id":"charge2","k":"charge","n":2,"pts":6,"portee":"seance","semestre":1},{"id":"charge3","k":"charge","n":3,"pts":7,"portee":"seance","semestre":1},{"id":"repetitions1","k":"repetitions","n":1,"pts":5,"portee":"seance","semestre":1},{"id":"repetitions2","k":"repetitions","n":2,"pts":6,"portee":"seance","semestre":1},{"id":"repetitions3","k":"repetitions","n":3,"pts":7,"portee":"seance","semestre":1},{"id":"volume1","k":"volume","n":1,"pts":5,"portee":"seance","semestre":1},{"id":"volume5","k":"volume","n":5,"pts":6,"portee":"seance","semestre":1},{"id":"volume10","k":"volume","n":10,"pts":7,"portee":"seance","semestre":1},{"id":"volume15","k":"volume","n":15,"pts":8,"portee":"seance","semestre":1},{"id":"sessions10","k":"sessions","n":10,"pts":10,"portee":"parcours","semestre":1},{"id":"sessions20","k":"sessions","n":20,"pts":11,"portee":"parcours","semestre":1},{"id":"sessions30","k":"sessions","n":30,"pts":12,"portee":"parcours","semestre":1},{"id":"sessions40","k":"sessions","n":40,"pts":13,"portee":"parcours","semestre":1},{"id":"sessions50","k":"sessions","n":50,"pts":14,"portee":"parcours","semestre":1},{"id":"sessions60","k":"sessions","n":60,"pts":15,"portee":"parcours","semestre":1},{"id":"sessions70","k":"sessions","n":70,"pts":16,"portee":"parcours","semestre":1},{"id":"sessions80","k":"sessions","n":80,"pts":17,"portee":"parcours","semestre":1},{"id":"sessions90","k":"sessions","n":90,"pts":18,"portee":"parcours","semestre":1},{"id":"sessions100","k":"sessions","n":100,"pts":19,"portee":"parcours","semestre":1},{"id":"bas1","k":"bas","n":1,"pts":2,"portee":"parcours","semestre":1},{"id":"ech1","k":"ech","n":1,"pts":2,"portee":"parcours","semestre":1},{"id":"ech5","k":"ech","n":5,"pts":5,"portee":"parcours","semestre":1},{"id":"ech15","k":"ech","n":15,"pts":10,"portee":"parcours","semestre":1},{"id":"ech30","k":"ech","n":30,"pts":15,"portee":"parcours","semestre":1},{"id":"ech50","k":"ech","n":50,"pts":20,"portee":"parcours","semestre":1},{"id":"ech75","k":"ech","n":75,"pts":25,"portee":"parcours","semestre":1},{"id":"ech100","k":"ech","n":100,"pts":35,"portee":"parcours","semestre":1},{"id":"haut1","k":"haut","n":1,"pts":2,"portee":"parcours","semestre":1},{"id":"note1","k":"note","n":1,"pts":5,"portee":"parcours","semestre":1},{"id":"registre1","k":"registre","n":1,"pts":3,"portee":"parcours","semestre":1},{"id":"registre3","k":"registre","n":3,"pts":8,"portee":"parcours","semestre":1},{"id":"registre10","k":"registre","n":10,"pts":15,"portee":"parcours","semestre":1},{"id":"registre15","k":"registre","n":15,"pts":20,"portee":"parcours","semestre":1},{"id":"registre20","k":"registre","n":20,"pts":30,"portee":"parcours","semestre":1},{"id":"vue1","k":"vue","n":1,"pts":2,"portee":"parcours","semestre":1},{"id":"vue3","k":"vue","n":3,"pts":5,"portee":"parcours","semestre":1},{"id":"vue10","k":"vue","n":10,"pts":10,"portee":"parcours","semestre":1},{"id":"vue15","k":"vue","n":15,"pts":15,"portee":"parcours","semestre":1},{"id":"vue20","k":"vue","n":20,"pts":20,"portee":"parcours","semestre":1},{"id":"sessions125","k":"sessions","n":125,"pts":20,"portee":"parcours","semestre":2},{"id":"sessions150","k":"sessions","n":150,"pts":25,"portee":"parcours","semestre":2},{"id":"sessions175","k":"sessions","n":175,"pts":30,"portee":"parcours","semestre":2},{"id":"sessions200","k":"sessions","n":200,"pts":35,"portee":"parcours","semestre":2},{"id":"sessions225","k":"sessions","n":225,"pts":40,"portee":"parcours","semestre":2},{"id":"sessions250","k":"sessions","n":250,"pts":50,"portee":"parcours","semestre":2},{"id":"ech125","k":"ech","n":125,"pts":40,"portee":"parcours","semestre":2},{"id":"ech150","k":"ech","n":150,"pts":45,"portee":"parcours","semestre":2},{"id":"ech175","k":"ech","n":175,"pts":50,"portee":"parcours","semestre":2},{"id":"ech200","k":"ech","n":200,"pts":55,"portee":"parcours","semestre":2},{"id":"ech225","k":"ech","n":225,"pts":60,"portee":"parcours","semestre":2},{"id":"ech250","k":"ech","n":250,"pts":65,"portee":"parcours","semestre":2},{"id":"video25","k":"video","n":25,"pts":30,"portee":"parcours","semestre":2},{"id":"video30","k":"video","n":30,"pts":40,"portee":"parcours","semestre":2},{"id":"video35","k":"video","n":35,"pts":50,"portee":"parcours","semestre":2},{"id":"video40","k":"video","n":40,"pts":60,"portee":"parcours","semestre":2},{"id":"vue25","k":"vue","n":25,"pts":5,"portee":"parcours","semestre":2},{"id":"vue30","k":"vue","n":30,"pts":10,"portee":"parcours","semestre":2},{"id":"vue35","k":"vue","n":35,"pts":15,"portee":"parcours","semestre":2},{"id":"vue40","k":"vue","n":40,"pts":20,"portee":"parcours","semestre":2},{"id":"registre25","k":"registre","n":25,"pts":5,"portee":"parcours","semestre":2},{"id":"registre30","k":"registre","n":30,"pts":10,"portee":"parcours","semestre":2},{"id":"registre35","k":"registre","n":35,"pts":15,"portee":"parcours","semestre":2},{"id":"registre40","k":"registre","n":40,"pts":20,"portee":"parcours","semestre":2},{"id":"note5","k":"note","n":5,"pts":5,"portee":"parcours","semestre":2},{"id":"note10","k":"note","n":10,"pts":10,"portee":"parcours","semestre":2},{"id":"note20","k":"note","n":20,"pts":15,"portee":"parcours","semestre":2},{"id":"progres1","k":"progres","n":1,"pts":5,"portee":"parcours","semestre":1},{"id":"progres5","k":"progres","n":5,"pts":10,"portee":"parcours","semestre":1},{"id":"progres10","k":"progres","n":10,"pts":15,"portee":"parcours","semestre":1},{"id":"progres20","k":"progres","n":20,"pts":25,"portee":"parcours","semestre":2},{"id":"progres30","k":"progres","n":30,"pts":40,"portee":"parcours","semestre":2},{"id":"progres40","k":"progres","n":40,"pts":50,"portee":"parcours","semestre":2},{"id":"plan1","k":"plan","n":1,"pts":5,"portee":"parcours","semestre":1},{"id":"plan4","k":"plan","n":4,"pts":10,"portee":"parcours","semestre":1},{"id":"plan12","k":"plan","n":12,"pts":20,"portee":"parcours","semestre":1},{"id":"plan24","k":"plan","n":24,"pts":30,"portee":"parcours","semestre":1},{"id":"plan36","k":"plan","n":36,"pts":40,"portee":"parcours","semestre":2},{"id":"plan48","k":"plan","n":48,"pts":60,"portee":"parcours","semestre":2},{"id":"retour1","k":"retour","n":1,"pts":10,"portee":"parcours","semestre":2},{"id":"double1","k":"double","n":1,"pts":15,"portee":"parcours","semestre":1},{"id":"suivi1","k":"suivi","n":1,"pts":15,"portee":"parcours","semestre":1},{"id":"reprise1","k":"reprise","n":1,"pts":10,"portee":"parcours","semestre":1},{"id":"tech1","k":"tech","n":1,"pts":20,"portee":"parcours","semestre":1},{"id":"equilibre1","k":"equilibre","n":1,"pts":35,"portee":"parcours","semestre":2}];
