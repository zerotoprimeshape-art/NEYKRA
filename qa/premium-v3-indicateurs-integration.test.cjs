'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const {dispatch}=require('./sandbox/indicateurs-v3-fixture.cjs');
const app=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
const apiSource=app.slice(app.indexOf('  function api(body, delai) {'),app.indexOf('  function setSyncBrut('));
assert.ok(apiSource.startsWith('  function api(')&&apiSource.endsWith('\n'));
const calls=[],saved=[],observed=[];let invalidations=0,intercept=null;
const context=vm.createContext({TOKEN:'fixture-A',bilanLecture:null,accesRefuse:false,verificationAcces:null,accesIncertain:false,generationAcces:0,
 navigator:{onLine:true},performance:{now:()=>0},AbortController,setTimeout,clearTimeout,lecturesSuivi:new Map(),LS:{s(){}},
 window:{NEKRA_API:'http://127.0.0.1/synthetic-only',NK_MESURE(){},NK_REGULARITE:{debut:()=>1,observer:(...a)=>observed.push(a)},NK_INDICATEURS_UI:{invalider:()=>invalidations++}},
 stockerSuivi:(id,j)=>saved.push({id,j}),debutModificationIndicateurs(){invalidations++},finModificationIndicateurs(){invalidations++},invaliderAcces(){},verifierAccesSecondaire(){},
 fetch:async(url,opt)=>{const b=JSON.parse(opt.body);calls.push(b);if(intercept)return intercept(b);const {k,...request}=b;const [status,result]=dispatch('Bearer '+k,request);return {text:async()=>JSON.stringify(result)};}});
vm.runInContext(fs.readFileSync(__dirname+'/../capacite.js','utf8'),context);
vm.runInContext(apiSource,context);
(async()=>{
 let j=await context.api({a:'tracking',indicateursV3:1},1000);assert.equal(j.indicateursV3.projection,'MESURES_JOUR_V1');assert.equal(saved.length,0);assert.equal(observed.length,0);assert.deepEqual(calls[0],{a:'tracking',indicateursV3:1,k:'fixture-A'});console.log('PASS API réelle extraite : lecture opt-in authentifiée, aucune persistance ni observation');
 intercept=()=>({text:async()=>JSON.stringify(j)});const normal=await context.api({a:'tracking'},1000);assert.equal(normal.indicateursV3,undefined);assert.equal(saved.length,1);assert.equal(saved[0].j.indicateursV3,undefined);assert.equal(observed.length,1);console.log('PASS lecture legacy : extension imprévue supprimée avant cache/Tracking');
 intercept=()=>({text:async()=>'{"ok":true}'});await context.api({a:'repas_validation'},1000);assert.equal(invalidations,2);await context.api({a:'tracking_ecrire'},1000);assert.equal(invalidations,4);console.log('PASS invalidation avant/après écritures Repas et Tracking');
 let resolve;intercept=()=>new Promise(r=>resolve=r);const late=context.api({a:'tracking',indicateursV3:1},1000);await new Promise(r=>setTimeout(r,60));context.generationAcces++;resolve({text:async()=>JSON.stringify(j)});await assert.rejects(late,e=>e.err==='SESSION_CHANGE');console.log('PASS réponse tardive refusée par génération de session');
 context.navigator.onLine=false;const n=calls.length;await assert.rejects(context.api({a:'tracking',indicateursV3:1},1000),e=>e.err==='RESEAU');assert.equal(calls.length,n);console.log('PASS hors ligne : aucune requête ni valeur de cache');
 const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8'),sw=fs.readFileSync(path.join(__dirname,'../sw.js'),'utf8');for(const f of ['indicateurs-v3.js','indicateurs-ui-v3.js','roadmap.js','app.js']){const resource=index.match(new RegExp(f.replace('.','\\.')+'\\?v=([^"\\s]+)'))?.[0];assert.ok(resource&&sw.includes(resource),f);}assert.ok(index.indexOf('indicateurs-v3.js')<index.indexOf('indicateurs-ui-v3.js'));assert.ok(index.indexOf('indicateurs-ui-v3.js')<index.indexOf('roadmap.js'));console.log('PASS cohérence index/cache et ordre de chargement');
 console.log('TOTAL 6 scénarios intégration réussis');
})().catch(e=>{console.error(e);process.exitCode=1;});
