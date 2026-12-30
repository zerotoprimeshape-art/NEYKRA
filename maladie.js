/* Aucun état médical persistant côté navigateur. */
(function(root){
  'use strict';
  function valide(r){return r&&r.ok===true&&typeof r.active==='boolean'&&Number.isInteger(r.revision)&&r.revision>=0;}
  // Un seul état en mémoire pour la session. Le serveur confirme chaque transition.
  let session;
  function reset(){
    session?.box?.remove();
    session={state:null,reading:null,pending:false,epoch:0,stamp:0,error:'',message:''};
  }
  reset();
  root.addEventListener('nk-acces-revoque',reset);
  function afficher(s){
    if(s!==session||!s.box)return;
    const {box,title,status,btn,state:r}=s;
    const action=r?.active?'Signaler mon rétablissement':'Signaler un épisode de maladie';
    title.textContent=r?action+(r.active?' 🌿':' 🤒'):'Épisode de maladie';
    box.dataset.episode=r?(r.active?'actif':'inactif'):'attente';
    status.textContent=s.pending?'Envoi…':s.error||s.message||(!r?'Vérification…':r.active?'Épisode signalé à ton coach. Prends le temps dont tu as besoin.':'Aucun épisode en cours.');
    btn.disabled=s.pending||(!r&&!s.error)||!!(s.error&&s.reading);
    btn.dataset.mode=s.error?'lire':!r?'attente':r.active?'fin':'debut';
    btn.textContent=s.error?'Vérifier l’état':r?action:'Vérification…';
  }
  function accepter(s,r){
    if(!valide(r)||s!==session)return false;
    if(s.state&&(r.revision<s.state.revision||(r.revision===s.state.revision&&r.active!==s.state.active)))return false;
    if(s.state?.revision!==r.revision)s.message='';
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
      v.append(s.box);
      lire(s);
      return;
    }
    const box=document.createElement('details');
    box.className='card';box.dataset.nkMaladie='';
    box.innerHTML='<summary></summary><p class="notes">Ce signalement facultatif est réservé à ton coach. Aucun diagnostic ni détail médical demandé.</p><p data-maladie-etat role="status"></p><button class="s" type="button" disabled data-maladie-action></button>';
    const btn=box.querySelector('button');
    Object.assign(s,{box,btn,title:box.querySelector('summary'),status:box.querySelector('[data-maladie-etat]')});
    box.ontoggle=()=>{if(box.open)lire(s);};
    btn.onclick=async function(){
      if(s!==session||s.pending||!box.isConnected)return;
      if(s.error)return lire(s,true);
      if(!s.state)return;
      const active=!s.state.active;
      if(!root.confirm(active?'Signaler cet épisode à ton coach ?':'Informer ton coach de ton rétablissement ?'))return;
      root.NK_SON?.preparer?.();
      s.epoch++;s.reading=null;s.pending=true;s.message='';afficher(s);
      try{
        const r=await s.api({a:active?'maladie_debut':'maladie_fin',revision:s.state.revision});
        if(s!==session)return;
        if(!valide(r)||r.active!==active||!accepter(s,r))throw Error();
        if(!active)s.message='Rétablissement signalé à ton coach. Reprends à ton rythme.';
        if(box.isConnected)root.dispatchEvent(new CustomEvent('nk-fete',{detail:{type:active?'maladie':'retablissement',valide:()=>s===session&&box.isConnected&&s.state?.active===active}}));
      }catch(_){
        s.error='Envoi non confirmé. Vérifie l’état avant de réessayer.';
      }finally{s.pending=false;afficher(s);}
    };
    afficher(s);v.append(box);lire(s);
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
