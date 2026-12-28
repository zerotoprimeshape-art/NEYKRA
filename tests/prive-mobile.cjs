const {chromium}=require('playwright'),assert=require('node:assert/strict'),crypto=require("crypto"),fs=require("fs");
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
 const errors=[];try{
 const db={};
 async function phone(w,user,first=false){
  let signed=!first;
  const p=await b.newPage({viewport:{width:w,height:820},isMobile:true});p.setDefaultTimeout(3800);
  p.on('pageerror',e=>errors.push(e.message));p.on("dialog",x=>x.accept());
  await p.route('**/*',r=>{
    const url=new URL(r.request().url()),path=url.pathname.slice(1)||'index.html';
    if(url.hostname!=='fictif.test')return r.abort();
    if(path==='config.js')return r.fulfill({contentType:'text/javascript',body:'window.NEKRA_API="https://fictif.test/api"'});
    if(path==='api'){
      const q=r.request().postDataJSON();assert.equal(q.k,user);
      if(q.a==='rgpd'&&q.op==='signer')signed=true;
      const response={ok:true,semaine:'S1',seances:[],donnees:{},rgpd:signed&&{v:'2026-12-22',sante:true,images:false,mindset:false},pseudo:'Test',etat:{},jours:[],res:[]};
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
  if(first){
    await p.waitForFunction(()=>window.NK_PRIVATE?.state?.status()==='Local',null,{timeout:8000});
    assert(!db[user]);
    await p.locator('input[name=sante]').check();
    await p.locator('input[name=nom]').fill('Compte Fictif');
    await p.locator('dialog[data-accord] form button').click();
  }
  await p.waitForFunction(()=>window.NK_PRIVATE?.state?.status()==='',null,{timeout:9000});
  assert.equal(await p.locator('[data-t="organisation"]').count(),0);
  return p;
 }
 async function saved(p){
   assert.equal(await p.getByText('Activer ☁',{exact:true}).count(),0);
   await p.waitForFunction(()=>navigator.onLine&&window.NK_ACCESS_READY()&&window.NK_PRIVATE.state.status()==='',null,{timeout:15000});
 }
 for(const i of [1,2]){
   const id=crypto.randomBytes(24).toString('hex'),x=await phone(i===1?375:412,id,i===2);
   assert(db[id]);await x.evaluate(i=>window.NK_KN.messageLu('quiz'+i),i);await saved(x);assert(db[id]?.data);
   const y=await phone(i===1?768:390,id);await saved(y);
   assert(await y.evaluate(i=>NK_KN.messageEstLu('quiz'+i)&&!NK_KN.messageEstLu('quiz'+(3-i)),i));
   await y.context().setOffline(true);
   await y.evaluate(()=>NK_KN.messageLu('offline'));
   await y.context().setOffline(false);
   await y.waitForFunction(()=>navigator.onLine&&window.NK_ACCESS_READY()&&window.NK_PRIVATE.state.status()==='',null,{timeout:9000});
   await x.reload();await x.waitForFunction(()=>window.NK_PRIVATE?.state?.status()==='',null,{timeout:10000});
   assert(await x.evaluate(()=>NK_KN.messageEstLu('offline')));
   await y.locator('#sync').dispatchEvent('click');
   await y.getByText('Mettre en pause sur cet appareil',{exact:true}).click();
   await y.reload();
   await y.waitForFunction(()=>window.NK_PRIVATE?.state?.status()==='Local');
   const rev=db[id].rev;await y.evaluate(()=>{NK_KN.messageLu('paused');NK_PRIVATE.state.tick()});
   assert.equal(db[id].rev,rev);
 }
 assert.deepEqual(errors,[]);console.log('OK interface commune, consentement, 375/412/768/390, 2 comptes, reprise');
 }finally{if(errors.length)console.log(errors.slice(0,5));await b.close()}
})()
