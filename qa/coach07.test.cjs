const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');

require('../coach-photos-suivi.js');
const { actions, semaines } = globalThis.NK_COACH_PHOTOS;

test('Coach 07 · une entrée par échéance réelle, sans alerte pour une semaine future ou vide de calendrier', () => {
  const client={ref:'alpha',nom:'Alpha Test'};
  const jalons=[
    {semaine:8,date:'2026-12-19',due:true,posesManquantes:['dos'],mesuresManquantes:['Bras']},
    {semaine:16,date:'2027-02-13',due:false,posesManquantes:['dos']},
    {semaine:24,date:null,due:false,posesManquantes:['dos']}
  ];
  assert.deepEqual(actions(client,jalons).map(x=>[x.ref,x.semaine,x.echeance]),[['alpha',8,'2026-12-19']]);
  assert.match(actions(client,jalons)[0].contexte,/Dos.*Bras/);
});

test('Coach 07 · ne mélange ni les photos sans jalon avec S0 ni les prises hors de la date de suivi', () => {
  const p=[
    {id:'a',date:'2026-08-29',jalon:null,pose:'face'},
    {id:'b',date:'2026-10-24',jalon:0,pose:'dos'},
    {id:'c',date:'2026-12-19',jalon:8,pose:'face'},
    {id:'d',date:'2026-12-05',jalon:8,pose:'dos'}
  ];
  const res=semaines(p,null,{jalons:[{semaine:8,date:'2026-12-19'}]});
  assert.deepEqual(res.map(w=>[w.n,w.photos.map(x=>x.id)]),[[0,['b']],[8,['c']]]);
});

test('Coach 07 · Apps Script utilise le samedi réel, le profil applicable et les sources du seul dossier autorisé', () => {
  const traces=[];
  const base=vm.createContext({
    BILAN_PHYSIQUE_JALONS:{8:'Q',16:'R',24:'S'}, BILAN_APP:"'BILAN'!",
    BILAN_PHYSIQUE_PROFILS:{Femme:['Nombril','Hanches'],Homme:['Nombril','Bras']},
    PHOTO_SHEET:{poses:['face','dos','profil','bras']},
    Utilities:{formatDate:()=> '2026-12-19'},
    PropertiesService:{getScriptProperties:()=>({getProperty:()=>null})},
    profilIdDe_:ref=>{traces.push(ref);return ref==='alpha'?{id:'alpha-id'}:null;},
    roadmap_:id=>{assert.equal(id,'alpha-id');return {semaines:[
      {s:'S8',st:'EN COURS'},{s:'S16',st:'',ch:[['Phase','Suivi']]},
      {s:'S24',st:'À VENIR',ch:[]}
    ]};},
    norm_:s=>String(s).toLowerCase(),nomFeuille_:()=> 'Tracking',q_: x=>x+'!',
    trkLigne0_:s=>s==='S8'?124:260,
    lire_:(id,ranges)=>{
      assert.equal(id,'alpha-id');
      if(ranges[0]==='Tracking!G134')return [[['2026-12-19']],[['2027-02-13']]];
      assert.deepEqual(Array.from(ranges),["'BILAN'!P10","'BILAN'!Q14:Q20","'BILAN'!R14:R20"]);
      return [[['Femme']],[[71],['']],[]];
    },
    photoListe_:d=>{assert.equal(d.id,'alpha-id');return {photos:[
      {id:'face',date:'2026-12-19',pose:'face'},{id:'early',date:'2026-12-05',pose:'dos'}
    ]};}
  });
  for (const f of ['CoachSemaines.gs','CoachPhotosSuivi.gs']) vm.runInContext(
    fs.readFileSync(require.resolve('../apps-script/'+f),'utf8'),base);
  const lire=(client,ref)=>JSON.parse(JSON.stringify(base.coachPhotosSuivi_(client,{ref})));
  assert.equal(lire({coach:false},'alpha').err,'ACCES');
  assert.deepEqual(traces,[]);
  assert.equal(lire({coach:true},'alpha-id').err,'CLIENT');
  const r=lire({coach:true},'alpha');
  assert.ok(r.ok);
  assert.deepEqual(r.jalons.map(j=>[j.semaine,j.date,j.due]),[[8,'2026-12-19',true],[16,'2027-02-13',false]]);
  assert.deepEqual(r.jalons[0].posesManquantes,['dos','profil','bras']);
  assert.deepEqual(r.jalons[0].mesuresManquantes,['Hanches']);
  assert.equal(r.jalons[1].posesManquantes,undefined);
});
