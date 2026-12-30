/* État de signalement en mémoire. Les précisions utilisent la note du Tracking. */
(function(root){
  'use strict';
  function valide(r){return r&&r.ok===true&&typeof r.active==='boolean'&&Number.isInteger(r.revision)&&r.revision>=0;}
  // Un seul état en mémoire pour la session. Le serveur confirme chaque transition.
  let session;
  function reset(){
    session?.dialog?.close();session?.box?.remove();
    session={state:null,reading:null,pending:false,epoch:0,stamp:0,error:''};
  }
  reset();
  root.addEventListener('nk-acces-revoque',reset);
  function afficher(s){
    if(s!==session||!s.box)return;
    const {box,status,btn,state:r}=s;
    box.dataset.episode=r?(r.active?'actif':'inactif'):'attente';
    status.textContent=s.error;
    status.hidden=!s.error;
    btn.disabled=s.pending||(!r&&!s.error)||!!(s.error&&s.reading);
    btn.dataset.mode=s.error?'lire':!r?'attente':r.active?'fin':'debut';
    btn.textContent=s.error?'Vérifier l’état':!r?'Vérification…':r.active?'Signaler mon rétablissement 🌿':'Signaler un épisode de maladie 🤒';
    btn.setAttribute('aria-busy',String(s.pending));
    s.extra.hidden=!r?.active||!note(box.parentElement);
    s.extra.disabled=s.pending||!!s.error;
  }
  function note(v){
    return Array.from(v?.querySelectorAll('details.tk-g')||[])
      .find(g=>/observation[s]? libre/i.test(g.querySelector('summary')?.textContent||''))
      ?.querySelector('input[type=text][data-c]:not(:disabled):not([readonly])');
  }
  function demander(s,precision){
    return new Promise(resolve=>{
      if(s.dialog)return resolve(false);
      const d=document.createElement('dialog'),rev=s.state.revision;
      s.dialog=d;d.className='nk-episode-confirm';
      d.setAttribute('aria-labelledby','nk-episode-question');
      d.innerHTML='<form method="dialog"><h3 id="nk-episode-question"></h3><div class="actions"><button value="non" type="submit" autofocus>Annuler</button><button value="oui" type="submit">Confirmer</button></div></form>';
      const titre=d.querySelector('h3'),v=s.box.parentElement;
      titre.textContent=s.state.active?'Informer ton coach de ton rétablissement ?':'Signaler cet épisode à ton coach ?';
      if(precision){
        const champ=note(v),date=v.querySelector('[data-tk-date]')?.textContent;
        if(!champ||!date){s.dialog=null;return resolve(false);}
        const avant=champ.value,prefix=(avant?' · ':'')+'Symptômes : ';
        titre.textContent='Précisions pour ton coach';
        const label=document.createElement('label'),input=document.createElement('textarea');
        label.textContent='Ajouter à « Observation libre » · '+date;
        input.rows=4;input.maxLength=Math.max(0,(champ.maxLength>0?champ.maxLength:500)-avant.length-prefix.length);
        label.append(input);titre.after(label);
        const ok=d.querySelector('[value=oui]');
        ok.textContent='Ajouter à la note';ok.disabled=true;
        if(!input.maxLength)input.placeholder='La note de ce jour est pleine.';
        input.oninput=()=>{ok.disabled=!input.value.trim();};
        d.querySelector('form').onsubmit=e=>{
          if(e.submitter!==ok)return;
          const cible=note(v);
          if(!cible||!s.box.isConnected||s!==session||rev!==s.state?.revision||s.pending||s.error||cible.value!==avant||date!==v.querySelector('[data-tk-date]')?.textContent){
            e.preventDefault();titre.textContent='La journée ou la note a changé. Vérifie avant d’ajouter.';return;
          }
          cible.value=avant+prefix+input.value.trim().replace(/[\r\n]+/g,' ');
          cible.dispatchEvent(new Event('input',{bubbles:true}));
          cible.dispatchEvent(new Event('change',{bubbles:true}));
        };
      }
      d.onclose=()=>{s.dialog=null;d.remove();resolve(d.returnValue==='oui'&&s===session&&rev===s.state?.revision&&s.box.isConnected&&!s.error);};
      document.body.append(d);d.showModal();
    });
  }
  function accepter(s,r){
    if(!valide(r)||s!==session)return false;
    if(s.state&&(r.revision<s.state.revision||(r.revision===s.state.revision&&r.active!==s.state.active)))return false;
    s.state={active:r.active,revision:r.revision};
    s.stamp=Date.now();s.error='';
    return true;
  }
  function lire(s,force=false){
    if(s!==session||s.pending||s.reading||!s.box?.isConnected)return;
    if(!force&&s.state&&Date.now()-s.stamp<30000)return;
    const epoch=s.epoch;
    s.reading=Promise.resolve().then(()=>s===session&&epoch===s.epoch?s.api({a:'maladie_etat'}):null).then(r=>{
      if(s!==session||epoch!==s.epoch)return;
      if(!accepter(s,r))throw Error();
    }).catch(()=>{
      if(s===session&&epoch===s.epoch)s.error='État à vérifier. Réessaie quand la connexion est disponible.';
    }).finally(()=>{
      if(epoch!==s.epoch)return;
      s.reading=null;afficher(s);
    });
    if(s.error)afficher(s);
  }
  function carte(v,api){
    const s=session;
    s.api=api;
    if(s.box){
      v.append(s.box);afficher(s);
      lire(s);
      return;
    }
    const box=document.createElement('div');
    box.dataset.nkMaladie='';
    box.innerHTML='<button type="button" disabled data-maladie-action></button><button type="button" hidden data-symptomes>Veux-tu ajouter des précisions concernant tes symptômes ? <small>(facultatif)</small></button><p hidden role="status"></p>';
    const btn=box.querySelector('button'),extra=box.querySelector('[data-symptomes]');
    Object.assign(s,{box,btn,extra,status:box.querySelector('[role=status]')});
    extra.onclick=()=>demander(s,true);
    btn.onclick=async function(){
      if(s!==session||s.pending||!box.isConnected)return;
      if(s.error)return lire(s,true);
      if(!s.state)return;
      const active=!s.state.active;
      if(!await demander(s,false)||s.pending)return;
      root.NK_SON?.preparer?.();
      s.epoch++;s.reading=null;s.pending=true;afficher(s);
      try{
        const r=await s.api({a:active?'maladie_debut':'maladie_fin',revision:s.state.revision});
        if(s!==session)return;
        if(!valide(r)||r.active!==active||!accepter(s,r))throw Error();
        if(box.isConnected)root.dispatchEvent(new CustomEvent('nk-fete',{detail:{type:active?'maladie':'retablissement',valide:()=>s===session&&box.isConnected&&s.state?.active===active}}));
      }catch(_){
        s.error='Envoi non confirmé. Vérifie l’état avant de réessayer.';
      }finally{s.pending=false;afficher(s);}
    };
    v.append(box);afficher(s);lire(s);
  }
  root.addEventListener('online',()=>lire(session,true));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)lire(session);});
  async function accueil(v,api){
    const marker=document.createElement('div');marker.hidden=true;marker.dataset.nkMaladieAccueil='';v.querySelector('.aj-entete')?.after(marker);
    const s=session,epoch=s.epoch;
    try{const r=await api({a:'maladie_etat'});if(!marker.isConnected||s.pending||epoch!==s.epoch||!accepter(s,r))return;
      afficher(s);
      root.NK_BOITE?.poser('maladie',r.active?{titre:'Prends soin de toi 🌿',texte:'Ton épisode est signalé à ton coach : avance à ton rythme, sans pression.',lecture:'msg-maladie-'+r.revision}:null);if(!r.active)return;
      marker.hidden=false;
      const titre=v.querySelector('.aj-journee-titre h2'); if(titre)titre.textContent='Ton suivi, à ton rythme';
      const style=document.createElement('style');style.textContent='#vue [data-nk-maladie-accueil]{display:none}[data-nk-maladie-accueil]:not([hidden]) ~ .aj-journee #aj-compteur,[data-nk-maladie-accueil]:not([hidden]) ~ .aj-journee #aj-avancement,[data-nk-maladie-accueil]:not([hidden]) ~ #aj-aventure{display:none!important}';marker.append(style);
    }catch(_){}
  }
  root.NK_MALADIE=Object.freeze({carte,accueil,valide});
})(window);
