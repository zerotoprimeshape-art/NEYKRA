/* Aucun état médical persistant côté navigateur. */
(function(root){
  'use strict';
  function valide(r){return r&&r.ok===true&&typeof r.active==='boolean'&&Number.isInteger(r.revision)&&r.revision>=0;}
  function carte(v,api){
    const box=document.createElement('details');box.className='card';box.dataset.nkMaladie='';box.innerHTML='<summary>Épisode de maladie 🤒</summary><p class="notes">Ce signalement facultatif est réservé à ton coach. Aucun diagnostic ni détail médical demandé.</p><p data-maladie-etat role="status">Vérification…</p><button class="s" type="button" disabled data-maladie-action>Signaler</button>';
    v.append(box);
    const status=box.querySelector('[data-maladie-etat]'), btn=box.querySelector('button'), title=box.querySelector('summary');let state=null,busy=false;
    function afficher(r){state=r;title.textContent=r.active?'Signaler mon rétablissement 🌿':'Signaler un épisode de maladie 🤒';box.dataset.episode=r.active?'actif':'inactif';status.textContent=r.active?'Épisode signalé à ton coach. Prends le temps dont tu as besoin.':'Aucun épisode en cours.';btn.textContent=r.active?'Signaler mon rétablissement':'Signaler un épisode de maladie';btn.disabled=false;btn.dataset.mode=r.active?'fin':'debut';}
    async function lire(){try{const r=await api({a:'maladie_etat'});if(!valide(r))throw Error();if(box.isConnected)afficher(r);}catch(_){if(box.isConnected){title.textContent='Épisode de maladie · état indisponible';status.textContent='État indisponible. Réessayer.';btn.textContent='Réessayer';btn.dataset.mode='lire';btn.disabled=false;}}}
    btn.onclick=async function(){
      if(busy)return;if(btn.dataset.mode==='lire'){btn.disabled=true;return lire();}
      if(!state)return;
      const active=!state.active;
      if(!root.confirm(active?'Signaler cet épisode à ton coach ?':'Informer ton coach de ton rétablissement ?'))return;
      root.NK_SON?.preparer?.();busy=true;btn.disabled=true;status.textContent='Envoi…';
      try{const r=await api({a:active?'maladie_debut':'maladie_fin',revision:state.revision});if(!valide(r)||r.active!==active)throw Error();if(box.isConnected){afficher(r);status.textContent=active?'Épisode signalé à ton coach. Prends le temps dont tu as besoin.':'Rétablissement signalé à ton coach. Reprends à ton rythme.';root.dispatchEvent(new CustomEvent('nk-fete',{detail:{type:active?'maladie':'retablissement',valide:()=>box.isConnected&&state?.active===active}}));}}
      catch(_){if(box.isConnected){title.textContent='Épisode de maladie · état à vérifier';status.textContent='L’envoi n’est pas passé. Vérifie avant de réessayer.';btn.textContent='Vérifier l’état';btn.dataset.mode='lire';btn.disabled=false;}}
      finally{busy=false;}
    };
    lire();
  }
  async function accueil(v,api){
    const marker=document.createElement('div');marker.hidden=true;marker.dataset.nkMaladieAccueil='';v.querySelector('.aj-entete')?.after(marker);
    try{const r=await api({a:'maladie_etat'});if(!valide(r)||!marker.isConnected||!r.active)return;
      marker.className='card';marker.textContent='Prends soin de toi. Ton épisode est signalé à ton coach : avance à ton rythme, sans pression.';marker.hidden=false;
      const titre=v.querySelector('.aj-journee-titre h2'); if(titre)titre.textContent='Ton suivi, à ton rythme';
      const style=document.createElement('style');style.textContent='#vue [data-nk-maladie-accueil].card{font-size:clamp(11px,3.4vw,14px);line-height:1.4;padding:11px 12px;text-wrap:balance}#vue [data-nk-maladie-accueil] p{margin:0}[data-nk-maladie-accueil]:not([hidden]) ~ .aj-journee #aj-compteur,[data-nk-maladie-accueil]:not([hidden]) ~ .aj-journee #aj-avancement,[data-nk-maladie-accueil]:not([hidden]) ~ #aj-aventure, .aj-entete:has(+ [data-nk-maladie-accueil]:not([hidden])) #aj-serie{display:none!important}';marker.append(style);
    }catch(_){}
  }
  root.NK_MALADIE=Object.freeze({carte,accueil,valide});
})(window);
