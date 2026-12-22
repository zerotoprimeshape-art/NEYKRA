/* Sandbox d'interface. Aucun appel Google Sheets; aucune donnée ou clé réelle. */
(function(){
'use strict';
const role=location.pathname.endsWith('coach.html')?'coach':location.search.includes('client=b')?'b':'a';
const parcoursFini=role==='a'&&location.search.includes('parcours=termine');
const tokenA='TESTCLIENTAAAA00000000000000000000',tokenB='TESTCLIENTBBBB00000000000000000000',tokenCoach='TESTCOACHFAKE000000000000000000000';
let soutienStockage;try{soutienStockage=window.localStorage;}catch(_){}
const lot26=/(?:^|[?&])lot=26(?:&|$)/.test(location.search);
const lot25=/(?:^|[?&])lot=25(?:&|$)/.test(location.search);
const lot11=location.search.includes('lot=11');
const storage=new Map([['nk_token',JSON.stringify(role==='b'?tokenB:tokenA)],['nk_splash_v2','1'],['nk_tuto','1'],['nk_son','0']]);
if(role==='coach')storage.set('nk_coach_token',tokenCoach);
// Lot 15 : historique fictif uniquement ; Alpha à 9 utilisations de riz et Bravo à 10.
if(location.search.includes('lot=15')&&role!=='coach'){
 const scope=role==='b'?tokenB:tokenA,now=Date.now(),l=[];
 function historique(nom,q,n){for(let i=0;i<n;i++)l.push({id:'fixture:'+nom+':'+i,nom,q,t:now-(n-i)*86400000});}
 historique('Riz cuit (test)',role==='b'?220:150,role==='b'?10:9);
 if(role==='a')historique('Poulet (test)',100,10);
 storage.set('nk_portions_v1:'+scope,JSON.stringify(l));
}

function qaP11(k){return lot11&&/^(nk_courses_v2:|nk_plan:)/.test(k)&&/^.*:TESTCLIENT[AB]+0+$/.test(k);}
const lotCoach05=/(?:^|[?&])lot=coach05(?:&|$)/.test(location.search);
const lotCoach14=/(?:^|[?&])lot=coach14(?:&|$)/.test(location.search);
const lotCoach12=/(?:^|[?&])lot=coach12(?:&|$)/.test(location.search);
const lotCoach11=/(?:^|[?&])lot=coach11(?:&|$)/.test(location.search);
const lotCoach10=/(?:^|[?&])lot=coach10(?:&|$)/.test(location.search);
const lotCoach09=/(?:^|[?&])lot=coach09(?:&|$)/.test(location.search);
const lotCoach08=/(?:^|[?&])lot=coach08(?:&|$)/.test(location.search);
const lotCoach07=/(?:^|[?&])lot=coach07(?:&|$)/.test(location.search);
const lotCoach06=/(?:^|[?&])lot=coach06(?:&|$)/.test(location.search);
const lotCoach04=role==='coach' && /(?:^|[?&])lot=coach04(?:&|$)/.test(location.search);
function clePersistante(k){
 if(lot26&&/^(nk_cache|nk_plan|nk_trk|nk_repas|nk_pending|nk_aliments_profil|nk_acces_refuse|nk_brouillons26|nk_s|nk_e)(:envois)?:TESTCLIENT[AB]+0+(:[0-9]+|:conflits|:cloture(:[0-9]+)?)*$/.test(k))return "nk_qa_lot26:"+k;
 if(lot26&&/^nk_bilan18.*[a-f0-9]{64}/.test(k))return "nk_qa_lot26:"+k;
 if(lot25&&/^(nk_cache|nk_plan|nk_trk|nk_repas|nk_pending|nk_aliments_profil|nk_acces_refuse)(:envois)?:TESTCLIENT[AB]+0+(:[0-9]+|:conflits|:cloture(:[0-9]+)?)*$/.test(k))return 'nk_qa_lot25:'+k;
 if(/(?:^|[?&])lot=24(?:&|$)/.test(location.search)&&/^(nk_cache|nk_plan|nk_trk|nk_repas|nk_pending|nk_aliments_profil|nk_acces_refuse)(:envois)?:TESTCLIENT[AB]+0+(:[0-9]+)?$/.test(k))return 'nk_qa_lot24:'+k;
 if(qaP11(k))return 'nk_qa_lot11:'+k;
 if(lotCoach04&&k==='nk_coach_rappels_v1')return 'nk_qa_coach04:'+k;
 return null;
}
const mem={
 getItem:k=>storage.has(k)?storage.get(k):clePersistante(k)?soutienStockage?.getItem(clePersistante(k))||null:null,
 setItem:(k,v)=>{storage.set(String(k),String(v));const cle=clePersistante(k);if(cle)soutienStockage?.setItem(cle,String(v));},
 removeItem:k=>{storage.delete(k);const cle=clePersistante(k);if(cle)soutienStockage?.removeItem(cle);},
 clear:()=>storage.clear(),key:i=>Array.from(storage.keys())[i]??null,get length(){return storage.size}
};
Object.defineProperty(window,'localStorage',{value:mem,configurable:true});
Object.defineProperty(window,'sessionStorage',{value:mem,configurable:true});
try{Object.defineProperty(window,'caches',{value:undefined});}catch(_){}
try{Object.defineProperty(navigator,'serviceWorker',{value:{register:()=>Promise.resolve({})}});}catch(_){}
window.NEKRA_API='https://sandbox.invalid/api';
const names=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
let date=new Date(),start=new Date(date);start.setDate(date.getDate()-date.getDay());
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const jours=names.map((nom,i)=>{let d=new Date(start);d.setDate(start.getDate()+i);return {nom,date:iso(d)}}), j=date.getDay();
function data(nom){return {pseudo:nom,training:{semaine:8,seances:[{i:0,titre:'Séance test '+nom,nbExo:2}],donnees:{0:{semaine:8,titre:'Séance test '+nom,exos:[{e:0,nom:'Élévations latérales unilatérales — poulie haute (exercice test)',notes:'Hauteur de poulie : [ ] Position de départ : [ ]',muscle:'Deltoïde',progression:{pct:5,step:2.5,family:'TEST-POUSSÉE',threshold:80},series:[{n:1,reps:null,kg:null,cible:'10-15',repos:'150s',rir:'2'},{n:2,reps:null,kg:null,cible:'10-15',repos:'150s',rir:'2'}]},{e:1,nom:'Tirage horizontal [SM]',notes:'Position du siège (1–9) : [ ] Boudin cuisses (1–4) : [ ]',muscle:'Dos',progression:{pct:2.5,step:5,family:'TEST-TIRAGE',threshold:80},series:[{n:1,reps:null,kg:null,cible:'10-15',repos:'120s',rir:'2'}]}]}}},tracking:{sem:8,jours,validations:names.map(()=>false),champs:[{c:'I',t:'Poids',g:'MESURES',y:'num',obligatoire:true},{c:'P',t:'Pas',g:'ACTIVITÉ',y:'num',obligatoire:true},{c:'AK',t:'Coucher',g:'SOMMEIL',y:'time',obligatoire:true},{c:'AL',t:'Lever',g:'SOMMEIL',y:'time',obligatoire:true},{c:'M',t:'Plan',g:'REPAS',y:'bool'},{c:'N',t:'libre',g:'REPAS',y:'bool'}],v:names.map(()=>['','','','',false,false]),a:names.map(()=>['','','','',false,false]),kc:names.map(()=>[0,0]),cibles:{}},repas:{semaine:8,validations:names.map(()=>false),jours:jours.map(d=>({...d,sections:[{m:0,label:'Compléments',items:[],libre:-1},{m:1,label:'Petit-déjeuner',items:[],libre:0},{m:2,label:'Déjeuner',items:[],libre:0},{m:3,label:'Collation 1',items:[],libre:0},{m:4,label:'Dîner',items:[],libre:0},{m:5,label:'Collation 3',items:[],libre:0}],totaux:{},objectifs:{}}))},bilan:{semaine:8,valide:false,revision:1,questions:['Comment s’est passée ta semaine ?','Note de la semaine','Remarques','Nombre de séances'],reponses:['','','',''],notes:['⭐','⭐⭐','⭐⭐⭐','⭐⭐⭐⭐','⭐⭐⭐⭐⭐'],physique:{revision:1,champs:[{titre:'Tour de taille',valeur:''},{titre:'Mollet',valeur:''}],photos:'DISPONIBLES'}},photos:[]}}
const accounts={[tokenA]:data('Alpha'),[tokenB]:data('Bravo')};
const lot29=/(?:^|[?&])lot=29(?:&|$)/.test(location.search);
if(lot29){storage.set('nk_phy',JSON.stringify({ok:true,absent:false,legacy:'NE PAS AFFICHER'}));storage.set('nk_prot',JSON.stringify({ok:true,absent:false,legacy:'NE PAS AFFICHER'}));storage.set('nk_sante',JSON.stringify({ok:true,legacy:'NE PAS AFFICHER'}));storage.set('nk_outils',JSON.stringify({t:{c:'98765'},g:{}}));}
const lot28=/(?:^|[?&])lot=28(?:&|$)/.test(location.search);
if(lot28){
 const a=accounts[tokenA];
 const original=structuredClone(a.training.donnees[0]);
 a.training.seances=Array.from({length:5},(_,i)=>({i,titre:['Push','Pull','Legs','Upper','Lower'][i],nbExo:i===0?2:1}));
 a.training.donnees[0].titre='Push';if(lot29)a.training.seances[1].titre='DELT.MOY/ISCHIOS/FESSIERS/BICEPS';
 a.training.donnees[0].exos.forEach(e=>e.series.forEach(x=>{x.reps=10;x.kg=20}));
 for(let i=1;i<5;i++){
  a.training.donnees[i]={semaine:8,titre:a.training.seances[i].titre,exos:[{...structuredClone(original.exos[0]),e:0,nom:['','Rowing test','Squat test','Développé test','Leg curl test'][i],series:[{n:1,reps:null,kg:null,cible:'10-15',repos:'60s',rir:'2'}]}]};
  if(lot29&&i===2){let series=a.training.donnees[i].exos[0].series;series[0].reps=10;series[0].kg=20;series.push({...series[0],n:2,reps:null,kg:null});}
 }
}

if (/(?:^|[?&])lot=19(?:&|$)/.test(location.search)) {
 for(const d of Object.values(accounts)){
  d.bilan.questions=['De quoi es-tu fier cette semaine, même si ça te paraît petit ?','As-tu aimé tes séances cette semaine ?','Quelle séance ou quel exercice veux-tu ajuster, et pourquoi ?','Si tu as pris des repas hors plan, combien en as-tu pris ?','Pour ces repas, qu’as-tu mangé et bu ?','Qu’est-ce qui t’a aidé à avancer cette semaine ?','Un événement pourrait-il modifier ton programme la semaine prochaine ?\nVacances, mariage, déplacement… Si oui, précise la date.','Quelle petite action à ta portée veux-tu faire la semaine prochaine pour avancer vers ton objectif ?','Si un obstacle se présente, lequel est le plus probable ?','Si ça arrive, quel plan B te permettrait de continuer à avancer ?','Si tu as une remarque ou un point à clarifier ou à ajuster ensemble, note-le ici.'];
  d.bilan.reponses=d.bilan.questions.map(()=> '');
 }
}
// Tracking : fixture isolée, sans donnée client ni formule de production.
const actCards=/(?:^|[?&])lot=actcards(?:&|$)/.test(location.search);
if(actCards&&role!=='coach'){
 for(const d of [accounts[tokenA],accounts[tokenB]]){
  const g='ACTIVITÉ QUOTIDIENNE',t=d.tracking;
  const cols=[
   {c:'Q',t:'Tapis',y:'list',o:['Marche inclinée — test','Marche à plat — test']},{c:'R',t:'Minutes',y:'num'},{c:'S',t:'Tapis · kcal estimées',y:'num',l:true,kcal:['Q','R']},
   {c:'U',t:'Escaliers',y:'list',o:['Intensité modérée — test','Intensité élevée — test']},{c:'V',t:'Minutes',y:'num'},{c:'W',t:'Escaliers · kcal estimées',y:'num',l:true,kcal:['U','V']},
   {c:'X',t:'Vélo d’appartement',y:'list',o:['Intensité modérée — test']},{c:'Y',t:'Minutes',y:'num'},{c:'Z',t:'Vélo · kcal estimées',y:'num',l:true,kcal:['X','Y']},
   {c:'AA',t:'Activité secondaire',y:'list',o:['Natation — test']},{c:'AB',t:'Minutes',y:'num'},{c:'AC',t:'Activité secondaire · kcal estimées',y:'num',l:true,kcal:['AA','AB']},
   {c:'AD',t:'Stratégie',y:'text',l:true},{c:'AE',t:'Résultat',y:'num',l:true}
  ].map(c=>({...c,g,obligatoire:false}));
  t.champs.find(c=>c.c==='P').g=g;t.champs.push(...cols);
  const a=['Marche inclinée — test',30,250,'Intensité modérée — test',20,180,'Intensité modérée — test',15,90,'', '', '', '—',520];
  t.v.forEach((r,j)=>r.push(...(j===0&&d===accounts[tokenA]?a:cols.map(c=>c.c==='AE'?0:''))));
  t.a.forEach((r,j)=>r.push(...t.v[j].slice(-cols.length).map((v,k)=>typeof v==='number'&&cols[k].l?v+' kcal':v)));
 }
}
// Lot 18 : états datés fictifs et comptes distincts, sans données personnelles.
if(location.search.includes('lot=18')&&role!=='coach'){
 const a=accounts[tokenA],b=accounts[tokenB];
 for(const d of [a,b]){
   d.tracking.champs.push({c:'TEST_REPOS',t:'Entraînement',g:'ACTIVITÉ',y:'list',obligatoire:false});
   d.tracking.v.forEach(r=>r.push(''));d.tracking.a.forEach(r=>r.push(''));
 }
 a.tracking.v[0][0]=80;a.tracking.validations[0]=true;a.repas.validations[0]=true;
 a.repas.jours[0].sections[1].items=[{n:0,a:'Riz cuit (test)',q:150}];
 a.tracking.v[1][1]=7500;a.repas.jours[1].sections[1].items=[{n:0,a:'Pomme (test)',q:100}];
 a.tracking.v[2][6]='Repos';
 b.tracking.v[0][0]=95; // Bravo : partiel, jamais la validation Alpha.
 b.tracking.v[1][6]='Repos';
 b.tracking.validations[3]=true;b.repas.validations[3]=true;
}
// Lot 17 : motifs géométriques fictifs, mêmes ID de test entre comptes pour vérifier l'isolation.
if(location.search.includes('lot=17')){
 for(const [k,d] of Object.entries(accounts)){
  d.photos=[
   {id:'qa17-face-0',pose:'face',date:'2026-08-29',jalon:0,poids:d.pseudo==='Alpha'?80:95},
   {id:'qa17-dos-0',pose:'dos',date:'2026-08-29',jalon:0},
   {id:'qa17-face-8',pose:'face',date:'2026-10-24',jalon:8,poids:d.pseudo==='Alpha'?77:92},
   {id:'qa17-dos-8',pose:'dos',date:'2026-10-24',jalon:8},
   {id:'qa17-profil-16',pose:'profil',date:'2026-12-19',jalon:16,poids:d.pseudo==='Alpha'?75:90}];
 }
}
if(lotCoach07) {
 for(const d of Object.values(accounts)) {
  const avant = d.pseudo==='Alpha' ? '2026-10-24' : '2026-11-07';
  const date8 = d.pseudo==='Alpha' ? '2026-12-19' : '2027-01-02';
  d.photos = [
    {id:'coach07-face-s0',pose:'face',date:avant,jalon:0},
    {id:'coach07-dos-s0',pose:'dos',date:avant,jalon:0}
  ];
  if(d.pseudo==='Alpha')d.photos.push({id:'coach07-face-s8',pose:'face',date:date8,datePrise:'2026-12-18',jalon:8});
 }
}
function bilanPhotosCoach07(ref) {
 if(ref==='fake-bravo') return [{semaine:8,date:'2027-01-02',due:false}];
 return [{semaine:8,date:'2026-12-19',due:true,posesManquantes:['dos','profil','bras'],mesuresManquantes:['Bras']},
   {semaine:16,date:'2027-02-13',due:false}];
}
function imageQA17(d,id){
 const p=d.photos.find(p=>p.id===id);if(!p)return null;
 const c=document.createElement('canvas');c.width=p.jalon===8?320:240;c.height=p.jalon===8?400:480;
 const ctx=c.getContext('2d');ctx.fillStyle=d.pseudo==='Alpha'?'#153764':'#461f5a';ctx.fillRect(0,0,c.width,c.height);
 ctx.fillStyle=p.jalon===8?'#d7c27f':'#a7d6f9';ctx.fillRect(c.width*.24,c.height*.18,c.width*.52,c.height*.64);
 ctx.fillStyle='#fff';ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText(d.pseudo,c.width/2,36);ctx.fillText(p.pose+' S'+p.jalon,c.width/2,c.height-24);
 return c.toDataURL('image/png');
}
// Lot 4 : fixture fictive, uniquement sur l'URL de test ciblée.
if(location.search.includes('lot=4')){
  const e=accounts[tokenA].training.donnees[0].exos[0];
  e.notesBase='Hauteur de poulie : [ ] Position de départ : [ ]\n1. Place-toi de façon stable.\n2. Garde le tronc stable.\n3. Contrôle le mouvement.\n4. Observe le placement de tes poignets.\n5. Respire naturellement.\n6. Évite les mouvements brusques.\n7. Conserve une amplitude confortable.\n8. Reviens en position de départ.\n9. Respecte tes limites.\n10. Garde une technique régulière.';
  e.notes='Hauteur de poulie : [ Repère 7 ] Position de départ : [ ]\nAncien repère personnel de test.';
  e.ind=['Deltoïde antérieur'];
  const e2=accounts[tokenA].training.donnees[0].exos[1];
  e2.notesBase=e2.notes;
}
// Lot 5 : charges prévues fictives et famille commune pour tester la montée en gamme.
if(location.search.includes('lot=5')){
  const exos=accounts[tokenA].training.donnees[0].exos;
  exos[0].series[0].kg=100;
  exos[1].series[0].kg=100;
  exos[1].progression={pct:5,step:1.25,family:'TEST-POUSSÉE',threshold:80};
}
if(location.search.includes('lot=6')){
  const e=accounts[tokenA].training.donnees[0].exos[0];
  e.nom='Développé couché [BL] (test)';
  e.series[0].kg=75;
}
if((location.search.includes('lot=7')||location.search.includes('lot=8')||location.search.includes('lot=9'))){
  const e=accounts[tokenA].training.donnees[0].exos;
  e[0].series[0].kg=75;e[0].series[0].reps=12;
  e[0].series[1].kg=70;e[0].series[1].reps=10;
  e[1].series[0].kg=45;
}
const lot10=location.search.includes('lot=10');
if(lot10){
  const ex=accounts[tokenA].training.donnees[0].exos;
  Object.assign(ex[0].series[0],{reps:12,kg:75});Object.assign(ex[0].series[1],{reps:10,kg:70});
  Object.assign(ex[1].series[0],{reps:10,kg:45});
}
function at10Historique(d){return [6,7].flatMap(sem=>d.training.donnees[0].exos.map((e,i)=>({sem,s:1,e:i+1,nom:e.nom,v:i?[10,45]:[10,70,10,70]})));}
const at10Rows=new Map(),at10Key='nk_qa_at10_v1';
function at10Relire(){try{if(soutienStockage){const v=JSON.parse(soutienStockage.getItem(at10Key)||'[]');at10Rows.clear();v.forEach(([k,r])=>at10Rows.set(k,r));}}catch(_){}}
function at10Sauver(){try{soutienStockage?.setItem(at10Key,JSON.stringify([...at10Rows]));}catch(_){}}
if(parcoursFini){const d=accounts[tokenA];d.training.semaine=d.training.donnees[0].semaine=d.tracking.sem=d.repas.semaine=d.bilan.semaine=24;d.bilan.valide=true;}
const clients=[{ref:'fake-alpha',nom:'Alpha Test'},{ref:'fake-bravo',nom:'Bravo Test'}];
const coachBilans={ 'fake-alpha':[{semaine:8,statut:'a-faire',note:'',version:1,revision:1}], 'fake-bravo':[{semaine:8,statut:'en-cours',note:'',version:1,revision:1}]};
const cleBilansCoach05='nk_qa_coach05:bilans';
const reponsesCoach05=[{question:'Séances réalisées',valeur:'4'},{question:'Contexte',valeur:'Déplacement professionnel <test>'},{question:'Énergie',valeur:''}];
let bilansSauvesCoach05={}, mfaCoach05='';
if(lotCoach05) {
  try { bilansSauvesCoach05=JSON.parse(soutienStockage?.getItem(cleBilansCoach05)||'{}'); } catch (_) {}
  coachBilans['fake-alpha']=[
    {semaine:8,statut:'a-faire',note:'',retour:'',version:'2026-12-19 10:00:00',envoyeLe:'2026-12-19 10:00:00',revision:1},
    {semaine:7,statut:'a-faire',note:'',retour:'',version:'2026-12-12 10:00:00',envoyeLe:'2026-12-12 10:00:00',revision:1}
  ].map(b=>bilansSauvesCoach05['fake-alpha:'+b.semaine]||b);
  coachBilans['fake-bravo']=[];
}
const paramsCoach = role==='coach' ? new URLSearchParams(location.search) : null;
const coach03 = lotCoach14 || lotCoach12 || lotCoach11 || lotCoach10 || lotCoach09 || lotCoach07 || lotCoach06 || lotCoach04 || lotCoach05&&role==='coach' || paramsCoach?.get('lot')==='coach03';
const coach02 = coach03 || paramsCoach?.get('lot')==='coach02';
const coach01 = coach02 || paramsCoach?.get('lot')==='coach01';
const coach01Mode = coach01 ? paramsCoach.get('etat') : null;
let panneCoach02 = coach02 && coach01Mode==='partiel';
let conflitCoach02 = coach02 && coach01Mode==='conflit';
const coach01Vide = coach01Mode==='vide';
if(coach02&&!lotCoach05) {
 coachBilans['fake-alpha'][0].version='2026-12-18T10:00:00Z';
 coachBilans['fake-bravo'][0].version='2026-12-18T11:00:00Z';
}
if(coach01 && !coach01Vide && !lotCoach05) {
 for(const [ref,semaine] of [['fake-alpha',7],['fake-bravo',6]]) {
   coachBilans[ref].push({semaine,statut:'a-faire',note:'',version:1,revision:1});
 }
}
const coach01Videos = [
  {id:'coach01-video-alpha',client:'Alpha Test',nom:'Squat · série 2',date:'2026-12-17T09:00:00Z',ref:'fake-alpha',taille:1000,desc:'Contrôler la profondeur.',corr:false},
  {id:'coach01-video-bravo',client:'Bravo Test',nom:'Rowing · série 1',date:'2026-12-18T09:00:00Z',ref:'fake-bravo',taille:1000,desc:'Vérifier la trajectoire.',corr:false}
];
const coach01Dossiers = [{
 id:'coach01-dossier',ref:'fake-alpha',prenom:'Alpha',nom:'Test',offre:'ligne',mode:'mensuel',
 debut:'2026-09-01',duree:3,montant:15000,paye:{'2026-10-01':{montant:15000,date:'2026-10-01',moyen:'Virement'},'2026-11-01':{montant:15000,date:'2026-11-01',moyen:'Virement'}},seances:[]
}];
if(coach02) {
 const prochain = new Date(date); prochain.setDate(date.getDate()+2);
 coach01Dossiers.push(
   {id:'coach02-cejour',ref:'fake-alpha',prenom:'Alpha',nom:'Test',offre:'training',mode:'unique',debut:iso(date),duree:1,montant:11900,paye:{},seances:[]},
   {id:'coach02-avenir',ref:'fake-bravo',prenom:'Bravo',nom:'Test',offre:'training',mode:'unique',debut:iso(prochain),duree:1,montant:11900,paye:{},seances:[]}
 );
}
if(lotCoach12)coach01Dossiers.push({id:'coach12-formule',ref:'fake-lie-coach12',prenom:'Léa',nom:'Sheets',offre:'p2',
  mode:'mensuel',debut:iso(date),duree:1,montant:12000,paye:{},seances:[]});
let suiviCoachQA={dossiers:coach01&&!coach01Vide?coach01Dossiers:[],liens:coach02?{trois:'https://example.invalid/formulaire',fin:'https://example.invalid/formulaire'}:{},envois:{}};
let revisionCoachQA=1;
const cleGestionQA=lotCoach14?'nk_qa_coach14:gestion':lotCoach12?'nk_qa_coach12:gestion':lotCoach11?'nk_qa_coach11:gestion':'nk_qa_coach04:gestion';
let financeJournalQA=[];
const classeursCoach03={...(lotCoach12?{'fake-lie-coach12':'1_COACH12_TEST_SHEETS_00000000'}:{}),'fake-alpha':'1_ALPHA_FICTIF_NEYKRA_030000000','fake-bravo':'1_BRAVO_FICTIF_NEYKRA_030000000'};
const accesCoach03={'fake-alpha':'gere','fake-bravo':'historique'};
if(coach03) {
 clients[0].alias='Élan Bleu';
 clients[1].pseudo='Bêta';
 suiviCoachQA.presentiel={clients:[{ref:'fake-sans-sheet',nom:'Célia Sans Classeur',alias:'Horizon'}],seances:[],avances:[]};
}

if(lotCoach04||lotCoach11||lotCoach12||lotCoach14){
 const sauve=JSON.parse(soutienStockage?.getItem(cleGestionQA)||'null');
 if(sauve){suiviCoachQA=sauve.etat;revisionCoachQA=sauve.revision;financeJournalQA=sauve.journal||[];}
}


let mfaCoach06 = false;
function semainesCoach06(ref) {
 const base = 'https://docs.google.com/spreadsheets/d/' + classeursCoach03[ref] + '/edit#gid=42&range=';
 const mesure = (n, unite, plage, jours, echelle) => ({n,unite,url:base+plage,jours,echelle});
 const bravo = ref === 'fake-bravo';
 return [
  {n:8,etat:'active',partielle:true,debut:'2026-12-13',fin:'2026-12-19',
   poids:mesure(bravo?95:77,'kg','I128:I134',[0,1,2]),seances:mesure(2,'séance(s)','P:AP'),
   tracking:mesure(3,'j','G128:CL134'),repas:null,bio:[],
   bilan:{recu:false,url:base+'L12:Y12'}},
  {n:7,etat:'archive',partielle:false,debut:'2026-12-06',fin:'2026-12-12',
   poids:mesure(bravo?96:78,'kg','I111:I117',[0,1,2]),seances:mesure(4,'séance(s)','A80:Q93'),
   tracking:mesure(7,'j','G111:CL117'),repas:mesure(6,'j','B8:H8'),
   bio:[{cle:'AT',nom:'Énergie',mesure:mesure(4,'pts','AT111:AT117',[0,1,2],'1,2,3,4,5')}],
   bilan:{recu:true,url:base+'L11:Y11',reponses:[
    {question:'Qu’est-ce qui t’a aidé ?',texte:'Planning fictif',url:base+'Q11'},
    {question:'Un événement pourrait-il modifier ton programme la semaine prochaine ?',texte:'Événements : Vacances\nPrécision : ' + (bravo?'Bravo':'Alpha') + ' <test>',url:base+'R11'}
   ]}},
  {n:6,etat:'archive',partielle:false,debut:'2026-11-29',fin:'2026-12-05',
   poids:mesure(bravo?97:79,'kg','I94:I100',[0,1,2]),seances:mesure(0,'séance(s)','A60:Q79'),
   tracking:mesure(5,'j','G94:CL100'),repas:mesure(7,'j','B7:H7'),
   bio:[{cle:'AT',nom:'Énergie',mesure:mesure(6,'pts','AT94:AT100',[0,1,2],'1,2,3,4,5,6,7,8,9,10')}],
   bilan:null}
 ];
}
// Vidéo de couleur unie et piste sinusoïdale, générées pour la sandbox.
const mediaCoach08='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';
const cleMedia08='nk_qa_coach08:correction';
const dureeCoach08=7*86400000;
let scribeCoach08='';
const videoCoach08={id:'coach08-video-alpha',ref:'fake-alpha',client:'Alpha Test',
 nom:'S8 · Haut du corps · Rowing · série 2 · démo.webm',exo:'Rowing',seance:'Haut du corps',serie:2,
 date:new Date(Date.now()-86400000).toISOString(),mime:'video/webm',taille:lotCoach08?atob(mediaCoach08).length:0};
const etatCoach08=()=>JSON.parse(soutienStockage?.getItem(cleMedia08)||'null');
if(lotCoach08 && role==='coach') {
 // La sandbox n’autorise aucun appel réseau. Seul le PUT fictif est remplacé ici.
 const transport=window.XMLHttpRequest;
 window.XMLHttpRequest=class extends transport {
  open(methode,url,...reste) {
   this.fictif=methode==='PUT'&&url==='https://sandbox.invalid/coach08-upload';
   if(!this.fictif)super.open(methode,url,...reste);
  }
  setRequestHeader(...args){if(!this.fictif)super.setRequestHeader(...args);}
  getResponseHeader(...args){return this.fictif?null:super.getResponseHeader(...args);}
  get status(){return this.fictif?201:super.status;}
  get responseText(){return this.fictif?'{"id":"coach08-correction-alpha"}':super.responseText;}
  send(blob){if(this.fictif)setTimeout(()=>this.onload?.(),20);else super.send(blob);}
 };
}
const clePrg10='nk_qa_coach10:programme';
const prg10=(cible)=>({seances:[{i:0,titre:'Tirage horizontal',exercices:[
 {e:0,nom:'Rowing '+(cible==='fake-alpha'?'Alpha':'Bravo'),variante:'',consignes:'Contrôler le retour.',
  series:[{reps:String(cible==='fake-alpha'?(soutienStockage?.getItem(clePrg10+'-cible')||10):12),rir:'2',repos:'90 s'}]}
]}]});
const historique10=ref=>{
 const k=clePrg10+':'+ref;
 const garde=JSON.parse(soutienStockage?.getItem(k)||'null');
 if(garde)return garde;
 if(ref!=='fake-alpha')return [];
 const initial=prg10(ref);
 initial.seances[0].exercices[0].series[0].reps='10';
 return [{id:'initial-fictif-10',version:1,type:'version',application:'2026-12-01',
   date:'2026-12-01T10:00:00Z',motif:'Cycle fictif initial',source:null,programme:initial}];
};
const sources10=ref=>ref==='fake-alpha'?[{id:'bilan:8:1',type:'bilan',semaine:8,version:'1',libelle:'Bilan · S8'},
 {id:'training:fake-alpha:8',type:'alerte',semaine:8,libelle:'Stagnation · S8',exercices:['Rowing Alpha']}]:[];
const performances10=()=>{
 return JSON.parse(soutienStockage?.getItem(clePrg10+'-perf')||'{}');
};
let delay=100,offline=false, journal=[], refus26=new Set(), pseudo26=false;
let recupCoach09={id:'recup-fixture',ref:'fake-alpha',nom:'Alpha Test',type:'recuperation',depuis:'2026-12-17',date:'2026-12-18',indicateurs:['Qualité du sommeil']};
const soutien=new Map(), soutienCle='nk_qa_soutien_v1';
const signalCoach02 = {id:'coach02-contact-bravo',ref:'fake-bravo',nom:'Bravo Test',date:iso(date),statut:'a-traiter'};
function relireSoutien(){if(!soutienStockage)return;try{const r=JSON.parse(soutienStockage.getItem(soutienCle)||'[]');soutien.clear();r.forEach(([k,v])=>soutien.set(k,v));}catch(_){}}
function sauverSoutien(){try{soutienStockage?.setItem(soutienCle,JSON.stringify([...soutien]));}catch(_){}}


const maladieQA=new Map(), maladieCle='nk_qa_maladie_v1';
function relireMaladie(){try{if(soutienStockage){const l=JSON.parse(soutienStockage.getItem(maladieCle)||'[]');maladieQA.clear();l.forEach(([k,v])=>maladieQA.set(k,v));}}catch(_){}}
function sauverMaladie(){try{soutienStockage?.setItem(maladieCle,JSON.stringify([...maladieQA]));}catch(_){}}
function handle(q){
 let d=accounts[q.k],coach=q.k===tokenCoach,a=q.a;
 if(a.startsWith('coach_')&&!coach)return {ok:false,err:'ACCES'};
 if(!coach&&!d)return {ok:false,err:'ACCES'};
 if(coach&&!a.startsWith('coach_'))return {ok:false,err:'ACCES'};
 const presentielConnu=coach&&suiviCoachQA.presentiel?.clients?.some(c=>c.ref===q.ref);
 const accesPresentiel=presentielConnu&&(a==='coach_paiements_journal'||q.presentiel===true&&a.startsWith('coach_training_'));
 if(q.ref&&!clients.some(c=>c.ref===q.ref)&&!accesPresentiel)return {ok:false,err:'ACCES'};
 if(a.includes('soutien_'))relireSoutien();
 if(a.includes('maladie_')||a.includes('soutien_'))relireMaladie();
 let out={};
 switch(a){
 case 'alertes_training_sync': {
  if(Object.keys(q).some(k=>!['a','k','sem'].includes(k)))return {ok:false,err:'REQUETE'};
  if(!window.NK_ALERTES_TRAINING)return {ok:false,err:'SANDBOX_NON_SIMULE'};
  if(String(q.sem)!==String(d.training.semaine))return {ok:false,err:'SEMAINE'};
  at10Relire();const A=window.NK_ALERTES_TRAINING,ref=q.k===tokenA?'fake-alpha':'fake-bravo',w=d.training.semaine;
  const events=A.calcul(d.training,{lignes:at10Historique(d)});
  for(const [s,items] of Object.entries(events)){
    const k=ref+':'+w+':'+s;if(!items.length){at10Rows.delete(k);continue;}
    const r=A.reconcilier(at10Rows.get(k),items,w,Date.now());
    for(const x of r.items)if(x.type==='stagnation'&&[...at10Rows.values()].some(y=>y.ref===ref&&y.semaine===w-1&&y.items.some(z=>A.signatureItem(z)===A.signatureItem(x))))x.lu=true;
    at10Rows.set(k,{...r,ref,nom:d.pseudo,s,titre:d.training.donnees[s].titre});
  }
  at10Sauver();out={synchronise:true};break;
 }
 case 'coach_alertes_training_liste':{
  if(Object.keys(q).some(k=>!['a','k','sessionCoach'].includes(k)))return {ok:false,err:'REQUETE'};
  at10Relire();
  if((lotCoach09||lotCoach10)&&!at10Rows.has('fake-alpha:8:demo')) {
   const ref=(semaine)=>({semaine,s:0,e:0});
   at10Rows.set('fake-alpha:8:demo',{ref:'fake-alpha',nom:'Alpha Test',semaine:8,s:0,titre:'Tirage',maj:Date.now(),items:[
    {type:'stagnation',exo:'Rowing Alpha',depuis:6,avant:{reps:10,kg:35},actuel:{reps:10,kg:35},courante:ref(8),references:[ref(6),ref(7)]},
    {type:'record',exo:'Développé Alpha',avant:{reps:10,kg:40},actuel:{reps:10,kg:45},courante:ref(8),references:[ref(7)]}
   ]});
   at10Sauver();
  }
  out={groupes:window.NK_ALERTES_TRAINING.groupes([...at10Rows.values()]),records:window.NK_ALERTES_TRAINING.groupes([...at10Rows.values()],true)};break;
 }
 case 'coach_alertes_training_traiter':{
  if(Object.keys(q).some(k=>!['a','k','sessionCoach','id','version'].includes(k)))return {ok:false,err:'REQUETE'};
  at10Relire();const g=window.NK_ALERTES_TRAINING.groupes([...at10Rows.values()]).find(x=>x.id===q.id);
  if(!g||g.version!==q.version)return {ok:false,err:'CONFLIT'};
  for(const r of at10Rows.values())if(r.ref+':'+r.semaine===g.id)r.items.forEach(x=>x.lu=true);
  at10Sauver();out={traite:true};break;
 }
 case 'maladie_etat':case 'maladie_debut':case 'maladie_fin':{
  if(Object.keys(q).some(k=>!['a','k','revision'].includes(k)))return {ok:false,err:'REQUETE'};
  const ref=q.k===tokenA?'fake-alpha':'fake-bravo',st=maladieQA.get(ref)||{active:false,revision:0,depuis:null};
  if(a==='maladie_etat'||st.active===(a==='maladie_debut')){out=st;break;}
  if(q.revision!==st.revision)return {ok:false,err:'CONFLIT'};
  const active=a==='maladie_debut',date=iso(new Date()),id='maladie-'+ref+'-'+(st.revision+1);
  out={active,revision:st.revision+1,depuis:active?date:null};maladieQA.set(ref,out);
  for(const [k,v] of maladieQA)if(v.type&&v.ref===ref)maladieQA.delete(k);
  maladieQA.set(id,{id,ref,nom:d.pseudo,date,type:a});sauverMaladie();break;
 }
 case 'soutien_etat':out={recu:soutien.has((q.k===tokenA?'fake-alpha':'fake-bravo')+':'+iso(new Date()))};break;
 case 'soutien_signaler':{
  if(q.ref)return {ok:false,err:'ACCES'};
  const ref=q.k===tokenA?'fake-alpha':'fake-bravo',id=ref+':'+iso(new Date());
  if(!soutien.has(id))soutien.set(id,{id,ref,nom:d.pseudo,date:iso(new Date()),statut:'a-traiter'});
  sauverSoutien();out={recu:true};break;}
 case 'coach_soutien_liste':if(lotCoach05&&mfaCoach05)return {ok:false,err:'COACH_MFA_REQUISE'};out={alertes:(coach02&&!coach01Vide&&!lotCoach09?[signalCoach02]:Array.from(soutien.values())).filter(x=>x.statut==='a-traiter').concat([...maladieQA.values()].filter(x=>x.type),lotCoach09&&recupCoach09?[recupCoach09]:[])};break;
 case 'coach_soutien_traiter':{if(lotCoach09&&q.id===recupCoach09?.id){recupCoach09=null;out={traite:true};break;}if(String(q.id).startsWith('maladie-')){maladieQA.delete(q.id);sauverMaladie();out={traite:true};break;}const signal=coach02&&q.id===signalCoach02.id?signalCoach02:soutien.get(q.id);if(!signal)return {ok:false,err:'ACCES'};signal.statut='traite';if(!coach02)sauverSoutien();out={traite:true};break;}
 case 'training_v4':out={journal:structuredClone(q.journal)};break;
 case 'tout':out=structuredClone(d.training);for(const sec of Object.values(out.donnees))for(const ex of sec.exos){const r=d.reglages?.[ex.nom.toLowerCase().trim()];if(r)ex.reglages=r;}if(location.search.includes('rgpd=1'))out.rgpd=window.__rgpd||false;break;
 case 'rgpd':if(window.__rgpdPanne)return {ok:false,err:'OCCUPE'};if(q.op==='signer')window.__rgpd={v:q.v,nom:q.nom,sante:new Date().toISOString(),images:q.images?new Date().toISOString():null};else if(q.op==='images')window.__rgpd={...window.__rgpd,images:q.images?new Date().toISOString():null};else window.__rgpd={...window.__rgpd,sante:null,images:null};out={rgpd:window.__rgpd};break;
 case 'reglages_ecrire':{
  if(q.id||q.ref)return {ok:false,err:'ACCES'};
  const ex=d.training.donnees[q.s]?.exos.find(x=>x.e===q.e);
  if(!ex||ex.nom!==q.nom)return {ok:false,err:'EXERCICE'};
  const r=q.reglages;if(!r||!r.champs||typeof r.note!=='string'||r.note.length>350||Object.keys(r.champs).length>16||Object.values(r.champs).some(v=>typeof v!=='string'||v.length>60))return {ok:false,err:'REQUETE'};
  d.reglages ||= {};d.reglages[ex.nom.toLowerCase().trim()]=structuredClone(r);out={reglages:r};break;
 }
 case 'exo_note':{const ex=d.training.donnees[q.s]?.exos.find(x=>x.e===q.e);if(!ex||ex.nom!==q.nom)return {ok:false,err:'EXERCICE'};ex.notesBase ||= ex.notes;ex.notes=q.texte;break;}
 case 'seance_cloture':{
  const x=d.training.donnees[q.s];
  if(q.id||q.ref)return {ok:false,err:'ACCES'};
  if(!x||typeof q.fermer!=='boolean'||!Number.isInteger(q.s))return {ok:false,err:'REQUETE'};
  if(String(q.sem)!==String(d.training.semaine))return {ok:false,err:'SEMAINE'};
  const series=x.exos.flatMap(e=>e.series),faites=series.filter(s=>s.reps!=null).length;
  if(q.fermer&&(!faites||faites===series.length))return {ok:false,err:'SEANCE_ETAT'};
  x.cloturePartielle=q.fermer;out={cloturePartielle:q.fermer,faites,total:series.length};break;
 }

 case 'tracking':out=d.tracking;break;
 case 'repas':out=d.repas;break;
 case 'bilan':{
  const dernier=lotCoach05&&q.k===tokenA?Object.values(bilansSauvesCoach05).filter(b=>b.valideLe).sort((a,b)=>b.revision-a.revision)[0]:null;
  out={...d.bilan,retourCoach:dernier?{semaine:dernier.semaine,texte:dernier.retour,date:dernier.valideLe}:undefined};break;
 }
 case 'ecrire':if(d.training.donnees[q.s]?.cloturePartielle)return {ok:false,err:'SEANCE_CLOTUREE'};for(const c of q.cells||[]){const e=d.training.donnees[q.s]?.exos.find(x=>x.e===c.e);if(!e)continue;if(c.c==='rem')e.remarque=c.v;else if(e.series[c.n])e.series[c.n][c.c]=c.v===''?null:c.v;}break;
 case 'tracking_ecrire':{let i=d.tracking.champs.findIndex(x=>x.c===q.c);if(i>=0){let ch=d.tracking.champs[i],v=q.v;if(ch.y==='num'&&v!=='')v=Number(v);if(ch.y==='time'&&typeof v==='string'&&v.includes(':')){let [h,m]=v.split(':').map(Number);v=(h*60+m)/1440;}d.tracking.v[q.j][i]=v;}if(actCards){const t=d.tracking,rv=t.v[q.j],ra=t.a[q.j],ix=c=>t.champs.findIndex(x=>x.c===c);let total=0;for(const [a,b,c] of [['Q','R','S'],['U','V','W'],['X','Y','Z'],['AA','AB','AC']]){const n=rv[ix(a)]&&Number(rv[ix(b)])>0?Math.round(Number(rv[ix(b)])*5):'';rv[ix(c)]=n;ra[ix(c)]=n===''?'':n+' kcal';total+=Number(n)||0;}rv[ix('AE')]=total;ra[ix('AE')]=total+' kcal';}out={jour:{v:d.tracking.v[q.j],a:d.tracking.a[q.j],kc:[0,0]}};break;}
 case 'suivi_validation':d.tracking.validations[q.j]=!!q.valide;out={valide:!!q.valide};break;
 case 'repas_validation':d.repas.validations[q.j]=!!q.valide;out={valide:!!q.valide};break;
 case 'repas_copie_jour':{const j=d.repas.jours[q.j];if(!j||d.repas.validations[q.j]||!q.blocs?.length)return {ok:false,err:'COPIE_CONFLIT'};for(const b of q.blocs){if(!j.sections[b.m]||b.m<1||j.sections[b.m].items.length)return {ok:false,err:'COPIE_CONFLIT'};}for(const b of q.blocs){const sec=j.sections[b.m];sec.items=b.items.map((x,n)=>({n,a:x.aliment,q:x.q,note:x.note||''}));sec.libre=sec.items.length;}out={jour:j};break;}
 case 'repas_ecrire':{let s=d.repas.jours[q.j]?.sections[q.m];if(s){s.items=s.items.filter(x=>x.n!==q.n);if(q.aliment)s.items.push({n:q.n,a:q.aliment,q:q.q,note:q.note||''});s.items.sort((a,b)=>a.n-b.n);s.libre=Array.from({length:10},(_,i)=>i).find(i=>!s.items.some(x=>x.n===i))??-1;}out={jour:d.repas.jours[q.j]};break;}
 case 'bilan_ecrire':if(q.reponses)d.bilan.reponses=q.reponses;if(q.mesures)q.mesures.forEach((v,i)=>{if(d.bilan.physique.champs[i])d.bilan.physique.champs[i].valeur=v});d.bilan.valide=!!q.valider||d.bilan.valide;d.bilan.revision++;out=d.bilan;break;
 case 'photo_liste':out={photos:d.photos};break;
 case 'photo_donnee':{const image=location.search.includes('lot=17')&&imageQA17(d,q.id);if(!image)return {ok:false,err:'PHOTO_INCONNUE'};out={data:image};break;}
 case 'photo_sync':out={restant:0};break;
 case 'mesures_s0_lire':out={ok:true,sexe:'H',champs:[{titre:'Tour de taille',valeur:80},{titre:'Bras',valeur:35}]};break;
 case 'mesures_s0_ecrire':out={ok:true,sexe:'H',champs:[{titre:'Tour de taille',valeur:q.mesures[0]},{titre:'Bras',valeur:q.mesures[1]}]};break;
 case 'photo_mesures':out={jalons:[0,8,16,24],lignes:[]};break;
 case 'succes':out={pseudo:d.pseudo,score:d.score??105,succes:[],besoinPseudo:false};break;
 case 'physio':out={absent:true};break;
 case 'physio_doc':if(!lot29)return {ok:false,err:'SANDBOX_NON_SIMULE'};out=q.m?{t:'Fiche de test '+q.cat+' / '+q.m}:{l:[{c:'Groupe A',m:'Fiche commune'},{c:'Groupe B',m:'Fiche commune'},{c:'Groupe B',m:'Fiche B'}]};break;
 case 'roadmap':{const fin=parcoursFini&&q.k===tokenA;out={tailleCm:q.k===tokenA?155:185,semaines:Array.from({length:24},(_,i)=>({s:i+1,st:fin||i<7?'TERMINÉ':i===7?'EN COURS':'À VENIR',mesures:lot29?{pas:[5000,10000],energie:[283,1313]}:undefined,ch:[['Phase',fin?(i<4?'PRIMING':i<16?'PERTE DE GRAS':'MAINTIEN'):'PRIMING']]})),cartes:[],strat:['╰➤ OPTION 1/ "PAS" : 70 000 pas/sem, ou 10 000 pas/j','╰➤ OPTION 2/ "NEAT" : 5 000 pas/j + brûler '+(q.k===tokenA?'139':'169')+' kcal/j'],poids:[{s:fin?24:8,p:q.k===tokenA?74:90}],macros:{}};break;}
 case 'evolution':out={seances:[{i:0,nom:'Séance test '+d.pseudo,tot:parcoursFini&&q.k===tokenA?Array.from({length:24},(_,i)=>[i+1,4000+i*125]):[[7,400],[8,525]],exos:[]}]};break;
 case 'historique':if(lot10){out={lignes:at10Historique(d)};break;}out={lignes:d.training.donnees[0].exos.map((e,i)=>(location.search.includes('lot=7')||location.search.includes('lot=8')||location.search.includes('lot=9'))&&q.k===tokenA?({sem:7,nom:e.nom,v:i?[10,40]:[10,70,10,70]}):location.search.includes('lot=6')&&q.k===tokenA?({sem:i?6:7,nom:e.nom,v:[12,72.5,null,null]}):({sem:7,nom:e.nom,v:[12,10,10,10]}))};break;
 case 'aliments':out={res:['Riz cuit (test)','Poulet (test)','Pomme (test)'].filter(n=>n.toLowerCase().includes(String(q.q||'').toLowerCase()))};break;
 case 'aliments_perso': {
  const liste=['Riz cuit (test)','Poulet (test)','Pomme (test)'];
  d.profilAliments ||= {favoris:(location.search.includes('lot=24')||lot25||lot26)?[q.k===tokenA?'Riz cuit (test)':'Pomme (test)']:[],utilises:[],recherches:[]};
  if(q.operation==='chercher')out={res:liste.filter(n=>n.toLowerCase().includes(String(q.q||'').toLowerCase()))};
  else if(q.operation==='favori'){d.profilAliments.favoris=d.profilAliments.favoris.filter(n=>n!==q.aliment);if(q.actif)d.profilAliments.favoris.push(q.aliment);out={profil:d.profilAliments};}
  else out={profil:d.profilAliments};break;}
 case 'recette_qte':
 case 'recette_portions':{
   if(!(location.search.includes('lot=rec04')||(location.search.includes('lot=rec05')||(location.search.includes('lot=rec06')||location.search.includes('lot=rec07')))))return {ok:false,err:'SANDBOX_NON_SIMULE'};
   const r=(d.recipe12||[]).find(r=>r.n===q.n);
   if(!r||!r.edit)return {ok:false,err:'RECETTE'};
   if(q.a==='recette_qte'){
     if(!Array.isArray(q.q)||q.q.length!==r.ing.length||q.q.some(n=>typeof n!=='number'||!(n>0)||n>5000))return {ok:false,err:'QUANTITE'};
     const ratio=q.q[0]/r.ing[0].q;r.ing=r.ing.map((x,i)=>({...x,q:q.q[i]}));
     for(const k of ['k','p','g','l','f'])if(typeof r[k]==='number')r[k]=Math.round(r[k]*ratio*10)/10;
   }else{
     if(!Number.isInteger(q.po)||q.po<1||q.po>12)return {ok:false,err:'PORTIONS'};
     const ratio=r.po/q.po;r.po=q.po;r.ing=r.ing.map(x=>({...x,q:Math.round(x.q*ratio*10)/10}));
     for(const k of ['k','p','g','l','f'])if(typeof r[k]==='number')r[k]=Math.round(r[k]*ratio*10)/10;
   }
   out=JSON.parse(JSON.stringify(r));break;
 }
 case 'recettes_liste':if(location.search.includes('lot=rec08')&&!d.recipe12){
  const f=(c,n,t,po)=>({c,n,titreCatalogue:n,t,po,pe:false,edit:true,k:420,p:30,g:45,l:12,f:6,tt:18,tp:10,tc:8,ing:[{al:'Riz cuit (test)',q:150},{al:'Poulet (test)',q:100}],et:['Préparer.','Servir.']});
  d.recipe12=[f(4,'🥪 Croques-monsieur protéinés','dj',1),f(540,'🥔 Gratin de pommes de terre crémeux','dj',5),f(24,'🥪 Mini-sandwich jambon/beurre [24]','pd',1),f(560,'🥪 Mini-sandwich jambon/beurre [560]','pd',1),f(807,'🍞 Pain aux graines','pd',10),{...f(4,'⭐ Recette personnelle fictive','dj',1),pe:true,s:1}];
 }if((location.search.includes('lot=rec04')||(location.search.includes('lot=rec05')||(location.search.includes('lot=rec06')||location.search.includes('lot=rec07'))))&&!d.recipe12){
   d.recipe12=[{n:'Gratin démonstration '+d.pseudo,titreCatalogue:'Gratin de démonstration — '+d.pseudo,t:'dj',po:4,edit:true,c:4,k:487.5,p:32.7,g:45.2,l:19.1,f:8.3,tt:35,tp:10,tc:25,ing:[{al:'Riz cuit (test)',q:150,note:'4 cuillères'},{al:'Poulet (test)',q:100,note:'2 tranches'},{al:'Pain complet — marque de démonstration',q:80,note:'2 tranches'},{al:'Pomme (test)',q:45},{al:'Carotte crue (test)',q:40},{al:'Fromage frais (test)',q:25},{al:'Œuf (1 = 1 œuf)',q:1}],et:['Préparer les ingrédients.','Assembler le plat.','Servir en quatre portions.']},{n:'Fiche incomplète '+d.pseudo,t:'dj',po:1,edit:false,k:0,p:null,g:'',l:0,tt:5,ing:[{al:'Pomme (test)',q:100,note:'1 pièce'}],prep:'Préparation fictive.'}];
 if((location.search.includes('lot=rec05')||(location.search.includes('lot=rec06')||location.search.includes('lot=rec07'))))d.recipe12[0].et=['Préparer les ingrédients.','Mélanger pendant 10 secondes.','Cuire 5 min.','Servir.'];
 }if(location.search.includes('lot=rec03')&&!d.recipe12){const f=(n,t,pe,c,k,p,tt)=>({n,t,pe,c,k,p,tt,po:1,edit:true,prep:'Mélanger.\nServir.',ing:[{al:'Riz cuit (test)',q:150},{al:'Poulet (test)',q:100}],s:pe?1:-1});d.recipe12=[f('Croques-monsieur fictifs '+d.pseudo,'dj',0,4,601,44,18),f('Bolognaise fictive '+d.pseudo,'dj',0,43,520,35.4,30),f('Pain aux graines '+d.pseudo,'dv',0,807,191,6.8,130),f('Pomme cannelle '+d.pseudo,'pd',0,62,207,23.4,3),f('⭐ Recette personnelle '+d.pseudo,'pd',1,940,380,23,10)];d.recipe12[0].titreCatalogue='Croques-monsieur protéinés '+d.pseudo;}if(location.search.includes('lot=14')&&!d.recipe12)d.recipe12=[{n:'⭐ Poulet cuisine '+d.pseudo,t:'plat',po:4,s:1,pe:true,edit:true,tp:5,tc:12,tt:17,ing:[{al:'Poulet (test)',q:100},{al:'Riz cuit (test)',q:150},{al:'Pomme (test)',q:45}],et:['Cuire le riz 10 min.','Mélanger 10 secondes.','Laisser reposer 5 min.','Assembler et servir.']}];out={fiches:(d.recipe12||[]),libres:[1,2,3].filter(s=>!(d.recipe12||[]).some(r=>r.s===s)),max:3};break;
 case 'recette_images':if(!q.consent||!Array.isArray(q.images)||q.images.length<1||q.images.length>4)return {ok:false,err:'IMAGE'};out={pages:[{page:1,titre:'Gratin fictif '+d.pseudo,portions:'4 portions',ingredients:['400 g Poulet (test)','600 g Riz cuit (test)','1 Pomme (test)'],etapes:['Cuire le riz.','Préparer le poulet.'],tp:10,tc:15},...(q.images.length>1?[{page:2,titre:'Gratin fictif '+d.pseudo,portions:'4 portions',ingredients:['600 g Riz cuit (test)','800 g Poulet (test)'],etapes:['Préparer le poulet.','Assembler.'],tp:10,tc:15}]:[])]};break;
 case 'recette_importer':if(!/^https:\/\/www\.marmiton\.org\//.test(q.url))return {ok:false,err:'IMPORT_URL'};out={source:q.url,recette:{titre:'Bowl importé '+d.pseudo,po:4,yieldText:'4 personnes',tp:10,tc:15,ingredients:['400 g Poulet (test)','600 g Riz cuit (test)','1 Pomme (test)'],prep:'1. Cuire le riz.\n2. Assembler.'}};break;
 case 'recette_perso':if(!q.ing?.length||q.ing.some(r=>!['Riz cuit (test)','Poulet (test)','Pomme (test)'].includes(r.al)||!(r.q>0)))return {ok:false,err:'ALIMENT'};d.recipe12 ||= [];if(d.recipe12.some(r=>r.s===q.s))return {ok:false,err:'OCCUPE'};{const n='⭐ '+q.titre;d.recipe12.push({n,titre:q.titre,t:q.t,po:q.po,s:q.s,pe:true,tp:q.tp,tc:q.tc,prep:q.prep,ing:q.ing,edit:true,k:420,p:30,g:50,l:12});out={n,liste:{fiches:d.recipe12,libres:[1,2,3].filter(s=>!d.recipe12.some(r=>r.s===s)),max:3}};}break;
 case 'recette_fiche':{const r=(d.recipe12||[]).find(r=>r.n===q.n);if(!r)return {ok:false,err:'RECETTE'};out=r;break;}
 case 'recettes':out={recettes:(location.search.includes('lot=rec04')||(location.search.includes('lot=rec05')||(location.search.includes('lot=rec06')||location.search.includes('lot=rec07'))))&&d.recipe12?d.recipe12.map(r=>r.n):['Bowl test '+d.pseudo]};break;
 case 'repas_recette':{const s=d.repas.jours[q.j]?.sections[q.m];const r=(location.search.includes('lot=rec04')||(location.search.includes('lot=rec05')||(location.search.includes('lot=rec06')||location.search.includes('lot=rec07'))))&&(d.recipe12||[]).find(r=>r.n===q.recette);if(!s||(!r&&q.recette!=='Bowl test '+d.pseudo))return {ok:false,err:'RECETTE'};s.recette=q.recette;s.items=r?r.ing.map((x,i)=>({n:i,a:x.al,q:x.q,note:x.note})):[{n:0,a:'Riz cuit (test)',q:150},{n:1,a:'Poulet (test)',q:100}];s.libre=2;out={jour:d.repas.jours[q.j]};break;}
 case 'repas_vider':{const s=d.repas.jours[q.j]?.sections[q.m];if(!s)return {ok:false,err:'SEMAINE'};s.items=[];s.recette='';s.libre=0;out={jour:d.repas.jours[q.j]};break;}
 case 'illustration_exercice':out={image:q.e===1?'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFoAAACWCAIAAADR4AiaAAABc0lEQVR4nO3XsU3DUBRA0ThiAHagyAykT8sKmS0r0KaHGSiyAxt8KorrpKCwYqScU77i6+nqFfY0xtjwa7v2Av+LHCFHyBFyhBzxdD36Phzuv8cqns/n2cR1hBwhR8gRcoQcMS37R7t7fVvwtT/6+nxf6inXEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEXKEHCFHyBFyhBwhR8gRcoQcIUfIEdMYYzZ6+Tiussr9Xfan2cR1hBwhR8gRcoQcIUfc+O54ZK4j5Ag5Qo6QI34AoFkWH07/DMAAAAAASUVORK5CYII=':'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aKxkAAAAASUVORK5CYII='};break;
 case 'courses':out={cats:[{t:'Épicerie',items:[{n:'Riz fictif',l:lot29?'https://example.invalid/produit-fictif':''}]}]};break;
 case 'plan':if(lot11){out={micro:[],jours:jours.map((j,i)=>({...j,repas:q.k===tokenA?[{label:'Petit-déjeuner',items:[{n:'Skyr (test)',q:'150 g'},{n:'Banane (test)',q:'1 unité'}]},{label:'Déjeuner',items:[{n:'Poulet (test)',q:'120 g'},{n:'Riz cuit (test)',q:'100 g'}]},{label:'Dîner',items:[{n:'Poulet (test)',q:'80 g'},{n:'riz cuit (test)',q:i%2?'0,1 kg':'100 g'},{n:'Huile d’olive (test)',q:'10 ml'}]},{label:'Collation 3',supp:true,items:[{n:'Complément fictif',q:'1 gélule'}]}]:[{label:'Déjeuner',items:[{n:'Saumon Bravo (test)',q:'180 g'}]}],totaux:{},objectifs:{}}))};break;}out={micro:[],jours:jours.map(j=>({...j,repas:[{label:'Petit-déjeuner',items:[{n:'Aliment fictif',q:'100 g'}]},{label:'Déjeuner',items:[{n:'Aliment fictif B',q:'120 g'}]},{label:'Collation 1',items:[{n:'Aliment fictif C',q:'150 ml'}]},{label:'Dîner',items:[{n:'Aliment fictif D',q:'200 g'}]},{label:'Collation 3',items:[{n:'Complément fictif A',q:'1 gélule'},{n:'Complément fictif B',q:'3 capsules'},{n:'Aliment fictif E',q:'5 g'}]}],totaux:{kcal:500,p:25,g:60,l:20,f:5},objectifs:{kcal:2000},nutriments:[{titre:'Vitamines',lignes:[{nom:'Vitamine C',v:10}]}]}))};break;
 case 'media_liste':{
  if(lot28&&q.k===tokenA){out={videos:[
   {id:'qa28-historique',nom:'S7 · Ancien titre · Tirage horizontal [SM] · Série 1',sem:7,seance:'Ancien titre',exo:'Tirage horizontal [SM]',serie:1},
   {id:'qa28-courant',nom:'S8 · Push · Élévations latérales unilatérales — poulie haute (exercice test) · Série 1',sem:8,seance:'Push',exo:'Élévations latérales unilatérales — poulie haute (exercice test)',serie:1},
   {id:'qa28-inconnu',nom:'S7 · Ancienne séance · Exercice absent · Série 1',sem:7,seance:'Ancienne séance',exo:'Exercice absent',serie:1}
  ]};break;}
  const c=lotCoach08&&q.k===tokenA?etatCoach08():null;
  out={videos:c?[{...videoCoach08,...c}]:[]};break;
 }
 case 'correction_vue':out={};break;
 case 'coach_corr_init':
  if(!lotCoach08||q.src!==videoCoach08.id)return {ok:false,err:'REQUETE'};
  out={url:'https://sandbox.invalid/coach08-upload'};break;
 case 'coach_tuto':out={liens:[]};break;
 case 'coach_scribe_pilote':
  if(!lotCoach08)return {ok:false,err:'REQUETE'};
  if(scribeCoach08)return {ok:false,err:scribeCoach08};
  if(q.verifier){out={};break;}
  if(q.src!==videoCoach08.id||q.corr!=='coach08-correction-alpha'||!q.audio)return {ok:false,err:'REQUETE'};
  out={mots:[{text:'Consigne',timestamp:[0.1,0.5]},{text:'fictive',timestamp:[0.5,1.05]}]};break;
 case 'coach_corr_fin':{
  if(!lotCoach08||q.src!==videoCoach08.id||q.corr!=='coach08-correction-alpha')return {ok:false,err:'REQUETE'};
  const actuel=etatCoach08();
  if(q.transcriptionSeule&&(!actuel||actuel.exp<=Date.now()))return {ok:false,err:'EXPIREE'};
  const suivant={corr:q.corr,exp:actuel?.exp||Date.now()+dureeCoach08,pts:q.pts||actuel?.pts,rem:q.rem||actuel?.rem};
  soutienStockage?.setItem(cleMedia08,JSON.stringify(suivant));
  out={transcrit:Boolean(q.transcription?.segments?.length)};break;
 }
 case 'coach_morceau':
 case 'correction_morceau':{
  const c=etatCoach08(), correction=q.id==='coach08-correction-alpha';
  if(!lotCoach08||!correction&&(a==='correction_morceau'||q.id!==videoCoach08.id)||
     a==='correction_morceau'&&q.k!==tokenA||correction&&!c)return {ok:false,err:'REQUETE'};
  if(correction&&c.exp<=Date.now())return {ok:false,err:'EXPIREE'};
  const total=atob(mediaCoach08).length;
  out={d:mediaCoach08,total,mime:'video/webm',exp:correction?c.exp:null};break;
 }
 case 'coach_liste':if(lotCoach08){out={videos:[{...videoCoach08,...etatCoach08()}]};break;}if(lotCoach05&&mfaCoach05==='expire')return {ok:false,err:'COACH_MFA_REQUISE'};out={videos:coach01&&!coach01Vide?(coach02?[...coach01Videos,coach01Videos[0]]:coach01Videos):[]};break;
 case 'coach_clients':out={clients,aujourdhui:[],semaine:[]};break;
 case 'coach_kn_get': {
  if(!lotCoach14)return {ok:false,err:'REQUETE'};
  const d=JSON.parse(soutienStockage.getItem('nk_qa_coach14:savoir')||'null');
  out={d:d||{K005:{st:'m',n:'Note confidentielle de démonstration'},K008:{st:'g'}}};
  break;
 }
 case 'coach_kn_set': {
  if(!lotCoach14)return {ok:false,err:'REQUETE'};
  const d=handle({a:'coach_kn_get',k:q.k}).d;
  if(q.e)d[q.id]=q.e;else delete d[q.id];
  soutienStockage.setItem('nk_qa_coach14:savoir',JSON.stringify(d));
  out={};break;
 }
 case 'coach_gestion_lire':out={revision:revisionCoachQA,etat:suiviCoachQA};break;
 case 'coach_gestion_ecrire':
  if(!coach02||q.revision!==revisionCoachQA)return {ok:false,err:'CONFLIT'};
  if(lotCoach11||lotCoach12)financeJournalQA.push(...window.NK_COACH_PAIEMENTS.journal(suiviCoachQA,q.etat,q.motifFinance,new Date().toISOString()));
  suiviCoachQA=structuredClone(q.etat);out={revision:++revisionCoachQA};
  if(lotCoach04||lotCoach11||lotCoach12||lotCoach14)soutienStockage?.setItem(cleGestionQA,JSON.stringify({etat:suiviCoachQA,revision:revisionCoachQA,journal:financeJournalQA}));
  break;
 case 'coach_paiements_journal': {
  if(!lotCoach11&&!lotCoach12)return {ok:false,err:'REQUETE'};
  const lignes=financeJournalQA.slice().reverse().filter(e=>!q.ref||e.ref===q.ref);
  const position=q.curseur||0;
  out={evenements:lignes.slice(position,position+30),curseur:lignes.length>position+30?position+30:null};
  break;
 }
 case 'coach_formulaires':out={formulaires:{}};break;
 case 'coach_bilans':if(lotCoach05||lotCoach10){
  const liste=coachBilans[q.ref];if(!liste)return {ok:false,err:'ACCES'};
  if(q.op==='lire'){out={suiviBilans:2,attendus:q.ref==='fake-bravo'?[8]:[],bilans:liste.length?[...liste,liste[0]]:[]};break;}
  const index=liste.findIndex(b=>b.semaine===q.semaine), b=liste[index];
  if(!b||b.version!==q.version)return {ok:false,err:'CONFLIT'};
  if(q.op==='detail'){out={bilan:{...b,reponses:reponsesCoach05}};break;}
  if(b.revision!==q.revision||b.valideLe)return {ok:false,err:'CONFLIT'};
  if(q.op==='valider'&&!q.retour?.trim())return {ok:false,err:'REQUETE'};
  const suivant={...b,note:q.note,retour:q.retour,statut:q.op==='valider'?'termine':q.statut,revision:b.revision+1,
    valideLe:q.op==='valider'?'2026-12-19T13:00:00Z':''};
  liste[index]=suivant;bilansSauvesCoach05[q.ref+':'+q.semaine]=suivant;
  soutienStockage?.setItem(cleBilansCoach05,JSON.stringify(bilansSauvesCoach05));
  out={bilan:suivant};break;
 }
 else if((panneCoach02||(!coach02&&coach01Mode==='partiel'))&&q.ref==='fake-bravo')return {ok:false,err:'INDISPONIBLE'};if(coach01Vide&&coachBilans[q.ref]){out={bilans:[]};break;}if(!coachBilans[q.ref])return {ok:false,err:'ACCES'};if(q.op==='enregistrer'){let b=coachBilans[q.ref].find(x=>x.semaine===(q.semaine??8));if(!b||q.revision!==b.revision||conflitCoach02)return {ok:false,err:'CONFLIT'};b.statut=q.statut;b.note=q.note;b.revision++;out={bilan:b}}else out={bilans:coachBilans[q.ref]};break;
 case 'coach_semaines':{
  if(!lotCoach06||!classeursCoach03[q.ref])return {ok:false,err:'CLIENT'};
  if(mfaCoach06)return {ok:false,err:'COACH_MFA_REQUISE'};
  const semaines=semainesCoach06(q.ref);
  if(q.semaines===undefined){out={choix:semaines.map(({n,etat})=>({n,etat}))};break;}
  if(!Array.isArray(q.semaines)||q.semaines.some(n=>!semaines.some(w=>w.n===n)))return {ok:false,err:'SEMAINE'};
  out={semaines:q.semaines.map(n=>semaines.find(w=>w.n===n))};break;
 }
 case 'coach_profil':out={champs:[],maj:'',jour:''};break;
 case 'coach_presentiel_classeur':
  if(!lotCoach12||q.id!=='1_COACH12_TEST_SHEETS_00000000')return {ok:false,err:'CLASSEUR_PRESENTIEL'};
  out={ref:'fake-lie-coach12'};break;
 case 'coach_admin_acces':{
  if(!coach03){out={classeur:'',actif:false};break;}
  if(!classeursCoach03[q.ref])return {ok:false,err:'CLIENT'};
  if(q.op==='reveler'){
   if(accesCoach03[q.ref]!=='gere')return {ok:false,err:'LIEN_INDISPONIBLE'};
   out={token:'JETON_FICTIF_COACH03',url:'https://example.invalid/lien-client'};break;
  }
  if(q.op==='revoquer')accesCoach03[q.ref]='revoque';
  if(q.op==='rotation'||q.op==='generer')accesCoach03[q.ref]='gere';
  out={nom:clients.find(c=>c.ref===q.ref).nom,classeur:'https://docs.google.com/spreadsheets/d/'+classeursCoach03[q.ref]+'/edit',statut:accesCoach03[q.ref]};break;
 }
 case 'coach_photos_suivi':
  if(lotCoach07){out={jalons:bilanPhotosCoach07(q.ref),partiel:false};break;}
  if(coach03||coach02||coach01){out={jalons:[],partiel:false};break;}
  return {ok:false,err:'SANDBOX_NON_SIMULE'};
 case 'coach_photo_mesures':
  if(!lotCoach07)return {ok:false,err:'SANDBOX_NON_SIMULE'};
  out={jalons:[0,8,16,24],lignes:[
    {l:'Nombril',v:q.ref==='fake-alpha'?[82,79,null,null]:[96,null,null,null]},
    {l:'Bras',v:q.ref==='fake-alpha'?[33,null,null,null]:[41,null,null,null]}]};break;
 case 'coach_photo_donnee':{
  if(!lotCoach07)return {ok:false,err:'SANDBOX_NON_SIMULE'};
  const d=accounts[q.ref==='fake-alpha'?tokenA:tokenB],src=imageQA17(d,q.id);
  if(!src)return {ok:false,err:'REQUETE'};
  out={data:src};break;
 }
 case 'coach_photos':if(!coach03||!classeursCoach03[q.ref])return {ok:false,err:'CLIENT'};out={photos:lotCoach07?accounts[q.ref==='fake-alpha'?tokenA:tokenB].photos:[],prenom:clients.find(c=>c.ref===q.ref).nom};break;
 case 'coach_programmes':{
  if(!lotCoach10||!classeursCoach03[q.ref])return {ok:false,err:'CLIENT'};
  const lignes=historique10(q.ref), dernier=lignes.at(-1),courant=prg10(q.ref),sources=sources10(q.ref);
  const resume=({programme,...entry})=>entry, empreinte=JSON.stringify(courant);
  if(q.op==='lire'){
   out={aujourd:'2026-12-19',historique:lignes.slice().reverse().map(resume),revision:dernier?.id||'',
    courant,avant:dernier?.programme||null,empreinte,sources};break;
  }
  if(q.op==='detail'){
   const i=lignes.findIndex(x=>x.id===q.id);
   if(i<0)return {ok:false,err:'INTROUVABLE'};
   out={entree:lignes[i],avant:lignes[i].type==='decision'?lignes[i].programme:lignes[i-1]?.programme||null};break;
  }
  if(q.revision!==dernier?.id||q.empreinte!==empreinte)return {ok:false,err:'CONFLIT'};
  if(q.source&&!sources.some(s=>s.id===q.source))return {ok:false,err:'SOURCE'};
  const identique=JSON.stringify(dernier?.programme)===empreinte;
  const entree={id:q.demande,version:identique?dernier.version:(dernier?.version||0)+1,type:identique?'decision':'version',
   application:q.application,date:'2026-12-19T15:00:00Z',motif:q.motif,source:sources.find(s=>s.id===q.source)||null,programme:courant};
  lignes.push(entree);soutienStockage?.setItem(clePrg10+':'+q.ref,JSON.stringify(lignes));out={entree:resume(entree)};break;
 }
 case 'coach_training_ecrire':{
  if(!lotCoach10||!classeursCoach03[q.ref]||![6,7,8].includes(q.w)||q.s!==0)return {ok:false,err:'CLIENT'};
  const p=performances10(),k=q.ref+':'+q.w;
  p[k]||={reps:12,kg:q.w===8?35:30};
  for(const c of q.cells)p[k][c.c]=Number(c.v);
  soutienStockage?.setItem(clePrg10+'-perf',JSON.stringify(p));out={ecrit:q.cells.length};break;
 }
 case 'coach_training_semaines':if(!coach03||!classeursCoach03[q.ref])return {ok:false,err:'CLIENT'};out={semaines:[6,7,8],active:8,seances:[{i:0,titre:'Séance test '+q.ref}]};break;
 case 'coach_training_lire':if(!coach03||!classeursCoach03[q.ref])return {ok:false,err:'CLIENT'};out={exos:[{e:0,nom:(lotCoach09||lotCoach10)&&q.ref==='fake-alpha'?'Rowing Alpha':'Exercice '+q.ref+' S'+q.w,series:[lotCoach10?(performances10()[q.ref+':'+q.w]||{reps:12,kg:q.w===8?35:30}):{reps:12,kg:35}]}]};break;
 default: return {ok:false,err:'SANDBOX_NON_SIMULE'};
 }
 return Object.assign({ok:true},structuredClone(out));
}
let perteReponse=false,perte25='',attente25=0;
if(lot25){try{const saved=JSON.parse(soutienStockage?.getItem('nk_qa_lot25:serveur')||'null');if(saved)for(const k of [tokenA,tokenB])if(saved[k])Object.assign(accounts[k],saved[k]);}catch(_){}}
function sauverServeur25(){if(lot25)try{const d={};for(const k of [tokenA,tokenB])d[k]={training:accounts[k].training,tracking:accounts[k].tracking,repas:accounts[k].repas};soutienStockage?.setItem('nk_qa_lot25:serveur',JSON.stringify(d));}catch(_){}}

const fetchOrigine=window.fetch?.bind(window);
window.fetch=async function(url,init){
 if(lotCoach14&&role==='coach'&&fetchOrigine&&(!init?.method||init.method==='GET')){
  const cible=new URL(url,document.baseURI);
  if(cible.origin===location.origin&&cible.pathname===new URL('connaissances.json',document.baseURI).pathname)return fetchOrigine(cible,init);
 }
 if(String(url)!==window.NEKRA_API)return Promise.reject(new Error('Réseau externe bloqué dans la sandbox'));
 let q;try{q=JSON.parse(init?.body||'{}')}catch(e){return new Response(JSON.stringify({ok:false,err:'FORMAT'}))}
 journal.push({action:q.a,role:q.k===tokenCoach?'coach':q.k===tokenA?'alpha':q.k===tokenB?'bravo':'inconnu'});
 await new Promise(r=>setTimeout(r,delay));if(offline)throw new TypeError('Simulation connexion perdue');
 const result=lot26&&refus26.has(q.a)?{ok:false,err:'ACCES'}:lot26&&pseudo26&&q.a==='succes'?{ok:true,besoinPseudo:true,succes:[],score:0}:handle(q);
 if(lot25&&result.ok&&['ecrire','tracking_ecrire','repas_ecrire','repas_copie_jour'].includes(q.a)){
  sauverServeur25();
  if(perte25===q.a){perte25='';if(attente25)await new Promise(r=>setTimeout(r,attente25));throw new TypeError('Lot25 : réponse perdue après écriture');}
 }
 if(perteReponse&&result.ok&&['repas_ecrire','repas_copie_jour','repas_recette','repas_vider'].includes(q.a)){perteReponse=false;document.getElementById?.('qa-lot16-perte')?.setAttribute('aria-pressed','false');throw new TypeError('Simulation : écriture réussie, réponse perdue');}
 return new Response(JSON.stringify(result),{headers:{'Content-Type':'application/json'}});
};
window.NK_QA={handle,accounts,clients,coachBilans,journal,refuser26:(a,v=true)=>{if(lot26){if(v)refus26.add(a);else refus26.delete(a);}},pseudo26:v=>{if(lot26)pseudo26=!!v;},setDelay:v=>delay=v,setOffline:v=>offline=v,perdre25:(a,ms=0)=>{if(lot25){perte25=a;attente25=ms;}},sauverServeur25,ajusterProgramme10:v=>{if(lotCoach10)soutienStockage?.setItem(clePrg10+'-cible',String(v));},setScribeCoach08:v=>{if(lotCoach08)scribeCoach08=v;},setMfaCoach06:v=>{if(lotCoach06)mfaCoach06=v;},setMfaCoach05:v=>{if(lotCoach05)mfaCoach05=v;},reprendreCoach02:()=>{panneCoach02=false;conflitCoach02=false;}};
document.addEventListener('DOMContentLoaded',()=>{
 if(location.search.includes('lot=13')){
   const observer=new MutationObserver(()=>{
     const input=document.querySelector('#ri-files');if(!input||document.querySelector('#qa-ri-fixtures'))return;
     const b=document.createElement('button');b.id='qa-ri-fixtures';b.type='button';b.className='s';b.textContent='Sandbox : charger deux captures fictives';input.after(b);
     b.onclick=async()=>{const transfer=new DataTransfer();for(const [i,lines] of [[1,['Gratin fictif','4 portions','400 g Poulet (test)','600 g Riz cuit (test)','1 Pomme (test)','Cuire le riz.','Préparer le poulet.']],[2,['Gratin fictif','4 portions','600 g Riz cuit (test)','800 g Poulet (test)','Préparer le poulet.','Assembler.']]]){
       const c=document.createElement('canvas');c.width=800;c.height=1000;const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,800,1000);ctx.fillStyle='#000';ctx.font='34px Arial';lines.forEach((l,j)=>ctx.fillText(l,32,70+j*60));
       const blob=await new Promise(r=>c.toBlob(r,'image/png'));transfer.items.add(new File([blob],'capture-test-'+i+'.png',{type:'image/png'}));
     }input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));};
   });observer.observe(document.body,{childList:true,subtree:true});
 }

 const bar=document.createElement('aside');bar.style.cssText='background:#453718;color:#fff4cd;text-align:center;padding:8px;font:700 12px system-ui';bar.textContent='SANDBOX — données fictives · '+role.toUpperCase();document.body.prepend(bar);
 if(parcoursFini){bar.textContent='SANDBOX — parcours fictif de 24 semaines terminé';if(!location.search.includes('lot=24')&&!lot25&&!lot26)setTimeout(()=>window.NK_OUVRIR?.('roadmap'),400);}
 const b=document.createElement('button');b.textContent='Connexion simulée : active';b.style.cssText='display:block;margin:4px auto;padding:8px';b.onclick=()=>{offline=!offline;b.textContent='Connexion simulée : '+(offline?'coupée':'active');if(!offline)window.dispatchEvent(new Event('online'));};bar.appendChild(b);
 if(location.search.includes('lot=16')){
 const f=document.createElement('button');f.id='qa-lot16-perte';f.textContent='Simuler une réponse d’écriture perdue';f.setAttribute('aria-pressed','false');f.style.cssText='display:block;margin:4px auto;padding:8px';f.onclick=()=>{perteReponse=true;f.setAttribute('aria-pressed','true');};bar.appendChild(f);
 }
 const status=document.createElement('p');status.style.margin='4px';status.textContent='Isolation des rôles : '+(handle({a:'coach_liste',k:tokenA}).err==='ACCES'&&handle({a:'tout',k:tokenCoach}).err==='ACCES'&&handle({a:'tout',k:tokenA}).donnees[0].titre!==handle({a:'tout',k:tokenB}).donnees[0].titre?'OK':'ÉCHEC');bar.appendChild(status);
});
})();





