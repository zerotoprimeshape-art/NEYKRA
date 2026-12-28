const {chromium}=require('playwright'),assert=require('node:assert/strict'),crypto=require("crypto"),fs=require("fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 try{
 const db={},errors=[];
 async function phone(w,user){
  const p=await b.newPage({viewport:{width:w,height:820},isMobile:true});p.setDefaultTimeout(3800);
  p.on('pageerror',e=>errors.push(e.message));p.on("dialog",x=>x.accept());
  await p.route("https://fictif.test/**",r=>r.fulfill({contentType:"text/html",body:'<meta name="viewport" content="width=device-width, initial-scale=1">'}));await p.goto("https://fictif.test/");
  await p.exposeFunction("service",(k,o)=>{
    assert.equal(k,user);let s=db[k]??={key:crypto.randomBytes(32).toString('base64'),rev:'0',data:''};
    if(o.op==='read')return {...s,ok:true};
    if(s.rev!==o.rev)throw Error('conflict');
    s.data=o.data||'';s.rev=crypto.randomUUID();return {ok:true,rev:s.rev};
  });
  await p.evaluate(k=>{window.NK_RGPD={mindsetAutorise:()=>true};window.NK_CLE_MINDSET=async()=>k;window.NK_MINDSET_API=(id,o)=>{if(window.off)throw Error();return service(id,o)}},user);
  await p.addScriptTag({path:'mindset.js'});return p;
 }
 const open=p=>p.evaluate(()=>NK_MINDSET.ouvrir()), click=(p,t)=>p.getByText(t,{exact:false}).first().click(),close=p=>p.locator('dialog').evaluate(d=>d.close());
 const a=await phone(390,'A'),b2=await phone(375,'A'),c=await phone(360,'B');
 await a.evaluate(()=>{let a=Array.from({length:9},()=>['','','']);a[0][0]='Ancienne réponse';localStorage.setItem('A',JSON.stringify({a,ok:[true],i:1,j:0,h:[{a,t:123456789}]}))});
 await open(a);assert.equal(await a.getByText('Activer la synchronisation').count(),0);await a.getByText('Synchronisé avec ton compte').waitFor();
 assert(db.A.data&&!db.A.data.includes('Ancienne'));await open(b2);
 let local=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('A')));
 assert.deepEqual(await local(a),await local(b2));assert.equal((await local(b2)).h.length,1);
 await open(c);assert.equal(await local(c),null);assert(!db.B.data);
 await click(a,'Reprendre ·');await a.locator('textarea').fill('Nouveau texte');await click(a,'Enregistrer et reprendre plus tard');
 await a.getByText('Synchronisé avec ton compte').waitFor();
 await click(b2,'Reprendre ·');await b2.locator('textarea').fill('Hors ligne');await click(b2,'Enregistrer et reprendre plus tard');
 await b2.getByText('Réessayer').waitFor();await click(b2,'Réessayer');await b2.getByText('Deux versions différentes').waitFor();
 await click(b2,'Utiliser la version du compte');assert.deepEqual(await local(a),await local(b2));
 await b2.evaluate(()=>window.off=true);await click(b2,'Reprendre ·');await b2.locator('textarea').fill('Retour réseau');await click(b2,'Enregistrer et reprendre plus tard');await b2.getByText('Réessayer').waitFor();
 await b2.evaluate(()=>{window.off=false;window.dispatchEvent(new Event('online'))});await b2.getByText('Synchronisé avec ton compte').waitFor();
 await close(a);await open(a);assert.deepEqual(await local(a),await local(b2));
 await click(a,'Effacer mon parcours');await a.getByText('Synchronisé avec ton compte').waitFor();assert(!db.A.data);
 await close(b2);await open(b2);assert.equal(await local(b2),null);assert.deepEqual(errors,[]);
 console.log("OK migration consentie, chiffrement, versions, deux appareils, compte distinct, conflit, hors ligne, suppression");
 }finally{await b.close()}
})();
