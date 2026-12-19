const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
require('../coach-corrections.js');
const {contexte,expiree,groupes}=globalThis.NK_COACH_CORRECTIONS;

test('Coach 08 · contexte historique, brouillon et publication restent distincts',()=>{
 assert.deepEqual(contexte({nom:'S08 · Haut · Rowing · série 2 · démo.webm'}),
  {semaine:8,seance:'Haut',exercice:'Rowing',serie:2});
 assert.equal(contexte({nom:'ancienne vidéo.mp4'}).semaine,null);
 const d={id:'a',corr:'ancienne'}, b={id:'b',corr:'c'}, c={id:'c'};
 assert.deepEqual(groupes([d,b,c,c],{a:true}),{recues:[c],brouillons:[d],publiees:[b]});
 assert.equal(expiree({exp:1000},1000),true);
 assert.equal(expiree({},1000),false);
});

test('Coach 08 · première publication stable, anciennes corrections et délai de sept jours',()=>{
 const appels=[], now=Date.parse('2026-12-19T15:00:00Z');
 const ctx=vm.createContext({Date:class extends Date {static now(){return now;}},
  driveApi_:(method,path,body)=>appels.push([method,path,body])});
 vm.runInContext(fs.readFileSync(require.resolve('../apps-script/CoachCorrections.gs'),'utf8'),ctx);
 const fichier={id:'demo',createdTime:'2026-12-18T15:00:00Z',appProperties:{}};
 assert.equal(ctx.coachCorrectionPublication_(fichier),now-86400000);
 ctx.coachCorrectionPublier_(fichier);
 assert.equal(appels[0][2].appProperties.publieLe,String(now));
 fichier.appProperties=appels[0][2].appProperties;
 ctx.coachCorrectionPublier_(fichier);
 assert.equal(appels.length,1);
 assert.equal(ctx.coachCorrectionPublication_(fichier)+7*86400000,Date.parse('2026-12-26T15:00:00Z'));
 assert.equal(ctx.coachCorrectionMeta_('S8 · Rowing'),8);
});
