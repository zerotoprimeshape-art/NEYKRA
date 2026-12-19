const assert = require('node:assert/strict');
const { test } = require('node:test');
require('../coach-dossier.js');
const {clients,correspond,refVideo,urlClasseur,semaine}=globalThis.NK_COACH_DOSSIER;

test('annuaire: contacts partagés, présentiel, alias et accents',()=>{
  const liste=clients([{ref:'a',nom:'Émilie',alias:'Alizé'}],[{ref:'b',nom:'Bastien'},{ref:'a',nom:'Émilie'}]);
  assert.equal(liste.length,2);
  assert.deepEqual(liste.find(c=>c.ref==='a'),{ref:'a',nom:'Émilie',alias:'Alizé',enLigne:true,presentiel:true});
  assert.ok(correspond(liste[1],'alize'));
  assert.ok(correspond({nom:'Bastien',pseudo:'Céleste'},'celeste'));
  assert.equal(liste[0].enLigne,undefined);
});

test('la correction utilise une référence connue et refuse une correspondance ambiguë',()=>{
  const a={ref:'a',nom:'Camille'}, b={ref:'b',nom:'Camille'};
  assert.equal(refVideo({client:'Camille'},[a]),'a');
  assert.equal(refVideo({client:'Camille'},[a,b]),null);
  assert.equal(refVideo({client:'Camille',ref:'b'},[a,b]),'b');
});

test('classeur et période: références valides uniquement',()=>{
  const id='1_ALPHA_FICTIF_NEYKRA_030000000';
  assert.equal(urlClasseur(id),'https://docs.google.com/spreadsheets/d/'+id+'/edit');
  assert.equal(urlClasseur('https://docs.google.com.evil.invalid/spreadsheets/d/'+id),'');
  assert.equal(urlClasseur('javascript:alert(1)'),'');
  assert.equal(semaine(0),0);
  assert.equal(semaine(8),8);
  assert.equal(semaine('8'),null);
});
