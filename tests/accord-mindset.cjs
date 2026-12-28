const {chromium}=require('playwright'),assert=require('node:assert/strict'),crypto=require("crypto"),fs=require("fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 const errors=[];try{
 const db={};
 const choices={},cloud={};
 async function phone(w,user,first=false){
  let signed=!first;
  const p=await b.newPage({viewport:{width:w,height:820},isMobile:true});p.setDefaultTimeout(9500);
  p.on('pageerror',e=>errors.push(e.message));p.on("dialog",x=>x.accept());
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
    if(url.hostname!=='fictif.test')return r.abort();
    if(path==='config.js')return r.fulfill({contentType:'text/javascript',body:'window.NEKRA_API="https://fictif.test/api"'});
    if(path==='api'){
      const q=r.request().postDataJSON();assert.equal(q.k,user);
      if(q.a==='rgpd'){
        if(q.op==='signer'){signed=true;assert.equal(q.images,false)}
        if(['signer','mindset'].includes(q.op))choices[user]=q.mindset;
      }
      if(q.a==='mindset_v1'){
        assert.equal(choices[user],true);
        const s=cloud[user]??={key:crypto.randomBytes(32).toString('base64'),rev:'0',data:''};
        if(q.op==='save'){assert.equal(s.rev,q.rev);s.data=q.data;s.rev=crypto.randomUUID()}
        return r.fulfill({json:{ok:true,...s}})
      }
      const response={ok:true,semaine:'S1',seances:[],donnees:{},rgpd:signed&&{v:'2026-12-22',sante:true,images:false,mindset:choices[user]},pseudo:'Test',etat:{},jours:[],res:[]};
      if(q.a==='prive_v1'){
        const s=db[user]??={key:crypto.randomBytes(32).toString('base64'),rev:'0',data:''};
        if(q.op==='save'){assert.equal(s.rev,q.rev);s.data=q.data;s.rev=crypto.randomUUID()}
        return r.fulfill({json:{ok:true,...s}})
      }
      return r.fulfill({json:response});
    }
    if(!/^[a-z0-9.-]+$/.test(path)||!fs.existsSync(path))return r.fulfill({body:path.endsWith('json')?'[]':''});
    return r.fulfill({path});
  });
  await p.goto('https://fictif.test/#k='+user);

  return p;
 }
 const id=()=>crypto.randomBytes(20).toString('hex'),a=id(),b2=id(),c=id();
 const opened=async p=>{await p.waitForFunction(()=>window.NK_ACCESS_READY?.());await p.evaluate(()=>NK_MINDSET.ouvrir());assert.equal(await p.getByText('Activer la synchronisation').count(),0)};
 const sign=async(p,on)=>{
   const check=p.locator('dialog[data-accord] input[name=mindset]');
   await check.waitFor();assert(!await check.isChecked());
   if(on)await check.check();
   await p.locator('input[name=sante]').check();await p.locator('input[name=nom]').fill('Profil Fictif');
   await p.locator('dialog[data-accord] form button').click();
   await p.locator('dialog[data-accord]').waitFor({state:'detached'});
 };
 const fill=async p=>{
   await p.getByText('Commencer ·').first().click();await p.locator('textarea').fill('Exemple privé');
   await p.getByText('Enregistrer et reprendre plus tard').click();
 };
 const x=await phone(375,a,true);await sign(x,true);await opened(x);await fill(x);
 await x.getByText('Synchronisé avec ton compte').waitFor();
 assert(cloud[a].data&&!cloud[a].data.includes('Exemple'));
 const y=await phone(768,a);await opened(y);
 await y.getByText('Reprendre ·').first().click();assert.equal(await y.locator('textarea').inputValue(),'Exemple privé');
 await y.evaluate(()=>document.querySelector('dialog.nk-ms').close());
 await y.locator('#sync').dispatchEvent('click');
 await y.getByRole('button',{name:'Mes données',exact:true}).click();
 await y.locator('[data-ms]').click();await y.getByText('Autoriser la sauvegarde Mindset').waitFor();assert.equal(choices[a],false);
 const z=await phone(412,b2,true);await sign(z,false);await opened(z);await fill(z);
 await z.getByText('Enregistré uniquement sur cet appareil').first().waitFor();assert(!cloud[b2]);
 const old=await phone(390,c);
 await old.locator('dialog[data-ms-choix]').waitFor();
 await old.evaluate(async()=>{const key=await NK_CLE_MINDSET(),a=Array.from({length:9},()=>['','','']);a[0][0]='Version locale';localStorage.setItem(key,JSON.stringify({a,ok:[],i:0,j:0,h:[]}))});
 await old.locator('input[name=mindset]').check();await old.getByText('Enregistrer mon choix').click();
 const localKey=await old.evaluate(()=>NK_CLE_MINDSET());await old.waitForFunction(k=>{const m=JSON.parse(localStorage.getItem(k+':cloud1')||'{}');return m.enabled===true&&!m.dirty},localKey);
 assert(cloud[c].data);assert.deepEqual(errors,[]);
 console.log('OK première signature, case facultative, reprise chiffrée, refus, retrait, migration sans ouvrir Mindset');
 }finally{if(errors.length)console.log(errors.slice(0,5));await b.close()}
})()
