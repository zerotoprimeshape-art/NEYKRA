'use strict';
// Completely synthetic input. No imports/configuration from production.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'indicateurs-v3-extension.gs'),'utf8'),context);
const project=(native,ctx,source)=>JSON.parse(JSON.stringify(context.nkIndicateursV3Extension_(native,ctx,source)));
const fields=['AI','AJ','AK','AL','AM','AR','AS','P','Q','R','S','U','V','W','X','Y','Z','AA','AB','AC','AE','BP','BQ'];
const values=[80,8/24,'23:00','07:00',5,4,2,5000,'','','','','','','Vélo',20,100,'','','',100,100,250];
function fixture(compte='fixture-A',semaine=1,n=3){
  const revision='synthetic-rev-'+compte+'-'+semaine;
  const ctx={autorise:true,scope:compte,semaine,revision};
  const row=values.slice(); if(compte==='fixture-B'){row[0]=70;row[1]=7/24;row[3]='06:00';}
  const native={ok:true,sem:semaine,champs:fields.map(c=>({c,t:c==='AK'?'Coucher':c==='AL'?'Réveil':c})),v:Array.from({length:7},()=>row.slice()),validations:Array.from({length:7},(_,i)=>i<n),pasActivites:Array.from({length:7},()=>({requis:true,confirme:true,signature:JSON.stringify([5000,['velo','Vélo',20]])}))};
  const source={scope:compte,semaine,revision,jours:Array.from({length:7},(_,i)=>({index:i,revision,validationTracking:i<n,semantiqueBW:'VALIDATION_NUTRITION_V1',valeurs:{BO:150,BJ:2100,BK:150,BL:220,BM:70,BW:true,BX:224.2}})),planSnapshot:{type:'WEEKLY_IMMUTABLE_V1',scope:compte,semaine,semaineCapture:semaine,id:'fixture-plan',comptabilite:'PARTITION_VERIFIEE_V1',f31:2000,f52:200,composants:[{type:'baseNeat',kcalJour:1700,sources:['non-exercise']},{type:'musculation',kcalJour:200,sources:['resistance']},{type:'sport',kcalJour:100,sources:['other-sport']},{type:'cardio',kcalJour:200,sources:['planned-cardio']}]}};
  return {native,ctx,source};
}
// Fake accounts resolved on server only. Requests cannot supply source, plan,
// proof, revision, or arbitrary account. One opt-in read, no write route.
function dispatch(auth,body){
  const compte=auth==='Bearer fixture-A'?'fixture-A':auth==='Bearer fixture-B'?'fixture-B':null;
  if(!compte)return [401,{ok:false,err:'ACCES'}];
  if(!body||body.a!=='tracking'||Object.keys(body).some(k=>!['a','indicateursV3'].includes(k)))return [400,{ok:false,err:'REQUETE'}];
  const f=fixture(compte,compte==='fixture-A'?1:2,compte==='fixture-A'?3:1);
  return [200,body.indicateursV3===1?project(f.native,f.ctx,f.source):f.native];
}
function sandboxServer(){
  return require('node:http').createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json; charset=utf-8');
    if(req.url!=='/tracking'||req.method!=='POST'){res.writeHead(404);res.end('{"ok":false}');return;}
    try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>1024){res.writeHead(413);res.end('{"ok":false}');return;}}
      const [status,data]=dispatch(req.headers.authorization,JSON.parse(raw));res.writeHead(status);res.end(JSON.stringify(data));
    }catch(_){res.writeHead(400);res.end('{"ok":false}');}
  });
}
module.exports={fixture,project,dispatch,sandboxServer};
