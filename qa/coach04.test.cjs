const assert = require('node:assert/strict');
const { test } = require('node:test');
require('../coach-rappels.js');
const {dateValide,aujourdhui,lister,ouvrir,vide}=globalThis.NK_COACH_RAPPELS;
const jour='2026-12-19', demain='2026-12-20';
const rappel={id:'a|trois|cycle',action:'Questionnaire',source:'messages',echeance:'2026-12-17'};
const stockage=()=>{
 const valeurs=new Map();
 return {getItem:cle=>valeurs.get(cle)||null,setItem:(cle,valeur)=>valeurs.set(cle,valeur)};
};
test('Paris, dates calendaires et report strictement futur',async()=>{
 assert.equal(aujourdhui(new Date('2026-12-19T23:10:00Z')),demain);
 assert.equal(dateValide('2027-02-29'),false);
 assert.equal(dateValide('2028-02-29'),true);
 await assert.rejects(ouvrir(stockage()).modifier('messages',rappel.id,'reporter',jour,jour),/après aujourd’hui/);
});
test('un rappel reporté réapparaît le jour choisi après relecture',async()=>{
 const mem=stockage(), magasin=ouvrir(mem);
 await magasin.modifier('messages',rappel.id,'reporter',jour,demain);
 assert.equal(lister(ouvrir(mem).lire(),[rappel],{},jour)[0].groupe,'avenir');
 assert.equal(lister(ouvrir(mem).lire(),[rappel],{},demain)[0].groupe,'jour');
 await magasin.modifier('messages',rappel.id,'annuler',jour);
 assert.equal(lister(magasin.lire(),[rappel],{},jour)[0].groupe,'retard');
});
test('achat marqué fait une seule fois, conservé dans l’historique puis annulé',async()=>{
 const mem=stockage(), magasin=ouvrir(mem);
 await magasin.creer('achat-1','Café','achat',jour,jour);
 const attendu=JSON.stringify(lister(magasin.lire(),[],{},jour)[0].suivi);
 const resultat=await Promise.allSettled([magasin.modifier('taches','achat-1','fait',jour,'',attendu),magasin.modifier('taches','achat-1','fait',jour,'',attendu)]);
 assert.equal(resultat.filter(r=>r.status==='fulfilled').length,1);
 assert.equal(lister(ouvrir(mem).lire(),[],{},jour)[0].statut,'Acheté');
 await magasin.modifier('taches','achat-1','annuler',jour);
 assert.equal(lister(magasin.lire(),[],{},jour)[0].groupe,'jour');
});
test('l’envoi serveur prévaut sur un report ou un état local',async()=>{
 const magasin=ouvrir(stockage());
 await magasin.modifier('messages',rappel.id,'reporter',jour,demain);
 const lignes=lister(magasin.lire(),[rappel],{[rappel.id]:jour},jour);
 assert.equal(lignes[0].statut,'Envoyé');
 assert.equal(lignes[0].annulable,false);
 assert.equal(lister(vide(),[rappel],{},jour)[0].groupe,'retard');
});
