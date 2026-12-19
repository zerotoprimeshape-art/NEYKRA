const assert = require('node:assert/strict');
const { test } = require('node:test');
require('../coach-aujourdhui.js');
const {donnees,ligneBilan,cle} = globalThis.NK_COACH_AUJOURDHUI;
const date = '2026-12-19';
const clients = [{ref:'a',nom:'Alpha'},{ref:'b',nom:'Bravo'}];
const bilans = [ligneBilan(clients[0],{semaine:7,version:'2026-12-17T17:00:00Z',statut:'a-faire'})];
const videos = [{id:'v',client:'Alpha',nom:'Squat',date:'2026-12-18T21:00:00Z'}];
const etat = {cl:{clients},bilansAccueil:{lignes:bilans},liste:videos,soutien:[],at10:[]};
const gestion = {rappelsActions:[{id:'r',nom:'Bravo',echeance:'2026-12-19'}],paiementsActions:[
  {id:'p0',nom:'Alpha',echeance:'2026-12-18',montant:100},
  {id:'p1',nom:'Alpha',echeance:'2026-12-20',montant:101}
]};
test('priorités réelles et réception décroissante sans échéance',()=>{
  const rows=donnees(etat,gestion,date).lignes;
  assert.deepEqual(rows.map(x=>x.id),['p0','r','p1','v','["a",7]']);
  assert.match(rows[0].priorite,/En retard/);
  assert.match(rows[1].priorite,/aujourd’hui/);
  assert.match(rows[2].priorite,/À venir/);
  assert.match(rows[3].priorite,/reçu/);
  assert.equal(rows[3].ref,'a');
});
test('identités stables et déduplication sans masquer les homonymes',()=>{
  const a=donnees({...etat,liste:[...videos,...videos]},gestion,date).lignes;
  const b=donnees({...etat,liste:[{id:'autre',client:'Alpha'},...videos]},gestion,date).lignes;
  assert.equal(a.filter(x=>x.cle===cle('corr','v')).length,1);
  assert.ok(b.some(x=>x.cle===cle('corr','v')));
  const c=donnees({...etat,cl:{clients:[...clients,{ref:'c',nom:'Alpha'}]}},gestion,date);
  assert.equal(c.lignes.find(x=>x.id==='v').ref,null);
  assert.ok(!donnees({...etat,liste:[...videos,{...videos[0],corr:true}]},gestion,date).lignes.some(x=>x.id==='v'));
});
test('une panne reste visible avec ou sans données précédentes',()=>{
  const d=donnees({...etat,listeErreur:true,bilansAccueil:{partiel:true}},gestion,date);
  assert.equal(d.erreur,true);
  assert.equal(d.fichiers.find(x=>x.id==='videos').etat,'Partiel ou non actualisé');
  assert.equal(d.tuiles.find(x=>x.type==='corr').valeur,'1+');
  assert.equal(d.fichiers.find(x=>x.id==='bilans').etat,'Indisponible');
  assert.equal(d.tuiles.find(x=>x.type==='bilans').valeur,'—');
});
