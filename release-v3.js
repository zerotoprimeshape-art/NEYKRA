/* Mise à jour de l'enveloppe publique uniquement. Aucun accès aux données ou identifiants client. */
(function(){
  'use strict';
  var build=document.querySelector('meta[name="neykra-build"]')?.content;
  var foot=document.querySelector('footer.signature-client');
  if(!build || !foot || !/^[a-z0-9._-]+$/i.test(build))return;
  var bloc=document.createElement('div');bloc.id='nk-release';bloc.style.cssText='display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:8px;font-style:normal';
  var label=document.createElement('small');label.id='nk-release-version';label.textContent='Version '+build;
  var button=document.createElement('button');button.type='button';button.className='s';button.style.cssText='font-size:12px;padding:8px 14px;min-height:44px';button.textContent='Vérifier la version';
  var status=document.createElement('small');status.setAttribute('role','status');status.style.maxWidth='100%';
  bloc.append(label,button,status);foot.append(bloc);
  var reg=null,checking=null,last=0,available=null,demandeManuelle=false;
  var sw=navigator.serviceWorker;
  function message(t){status.textContent=t||'';}
  function ping(worker){
    return new Promise(function(resolve){
      if(!worker||typeof MessageChannel==='undefined')return resolve(null);
      var c=new MessageChannel(),timer=setTimeout(function(){c.port1.close();resolve(null);},1500);
      c.port1.onmessage=function(e){clearTimeout(timer);c.port1.close();resolve(typeof e.data==='string'&&/^[a-z0-9._-]+$/i.test(e.data)?e.data:null);};
      try{worker.postMessage('NK_BUILD',[c.port2]);}catch(_){clearTimeout(timer);c.port1.close();resolve(null);}
    });
  }
  async function versionPublique(){
    // URL publique fixe + paramètre unique, jamais le fragment ou le code du client.
    var u=new URL('index.html',document.baseURI);u.searchParams.set('nk_verification',Date.now().toString(36));
    var ctl=new AbortController(),timer=setTimeout(function(){ctl.abort();},8000);
    try{
      var r=await fetch(u.href,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
      if(!r.ok)throw Error('HTTP');
      var html=new DOMParser().parseFromString(await r.text(),'text/html');
      var v=html.querySelector('meta[name="neykra-build"]')?.content;
      if(!v||!/^[a-z0-9._-]+$/i.test(v))throw Error('Version non vérifiable');
      return v;
    }finally{clearTimeout(timer);}
  }
  let idle,requested=null;
  function safe(){return !document.hidden&&navigator.onLine!==false&&window.NK_RELEASE_SAFE?.()===true}
  async function apply(){
    if(!available||!safe())return;
    const target=available,worker=reg?.waiting;
    if(worker){
      if(await ping(worker)!==target||worker!==reg.waiting||!safe()||target!==available)return;
      requested=target;
      worker.postMessage('NK_IDLE_ACTIVATE');
      schedule();
      message('Mise à jour prête. Ferme les autres onglets NEYKRA si nécessaire.');
    }else if(await ping(sw?.controller)===target&&safe()&&target===available){
      location.reload();
    }
  }
  function schedule(){
    clearTimeout(idle);
    if(!available||document.hidden||!reg)return;
    idle=setTimeout(()=>{if(safe())void apply();else schedule()},12000);
  }
  for(const name of ['pointerdown','keydown','input','focusin','scroll','visibilitychange'])
    document.addEventListener(name,schedule,{capture:true,passive:true});
  function watch(registration){
    const listen=()=>{
      const worker=registration.installing;
      worker?.addEventListener('statechange',()=>{if(worker.state==='installed')schedule()});
    };
    registration.addEventListener('updatefound',listen);listen();
  }
  async function verifier(manuel){
    if(navigator.onLine===false){if(manuel)message('Hors ligne. Aucune saisie supprimée.');return;}
    if(manuel){demandeManuelle=true;button.disabled=true;message('Vérification…');}
    if(checking)return checking;
    if(!manuel&&Date.now()-last<60000)return;
    last=Date.now();
    checking=(async function(){
      try{
        if(sw && !reg){try{reg=await sw.register('sw.js',{updateViaCache:'none'});watch(reg);}catch(_){}}
        if(reg){try{await reg.update();}catch(_){}}
        var publique=await versionPublique();
        available=publique!==build?publique:null;
        if(available){button.textContent='Appliquer la mise à jour';message('Nouvelle version disponible. Termine tes saisies avant de l’appliquer.');}
        else {
          button.textContent='Vérifier la version';
          var active=await ping(sw?.controller);
          if(active && active!==build){
            available=publique;
            button.textContent='Appliquer la mise à jour';
            message('Le cache de cet appareil utilise encore une ancienne version.');
          }else if(demandeManuelle)message('Application à jour.');
        }
      }catch(_){if(demandeManuelle)message('Version non vérifiable pour le moment. Réessaie en ligne.');}
      finally{schedule();button.disabled=false;checking=null;demandeManuelle=false;}
    })();
    return checking;
  }
  button.addEventListener('click',async function(){
    if(!available){await verifier(true);return;}
    if(navigator.onLine===false){message('Reconnecte-toi avant de mettre à jour.');return;}
    if(!window.NK_RELEASE_SAFE?.()){message('Reviens à l’accueil après avoir terminé tes saisies.');return;}
    if(reg){
      message('Préparation de la mise à jour…');await apply();
    }else{
      var u=new URL(location.href);u.searchParams.set('nk_version',available);location.assign(u.href);
    }
  });
  sw?.addEventListener('controllerchange',async function(){
    if(requested&&requested===available&&await ping(sw.controller)===requested&&safe()){
      location.reload();return;
    }
    last=0;verifier(false);
  });
  window.addEventListener('online',function(){verifier(false);});
  window.addEventListener('pageshow',function(){verifier(false);});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)verifier(false);});
  verifier(false);
})();
