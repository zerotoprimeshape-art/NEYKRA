/* NEYKRA : thème local visuel, adapté uniquement au profil authentifié déclaré. */
(function(){
  'use strict';
  const root=document.documentElement;
  let generation=0, compte=null, demande=false;
  function appliquer(choix){
    root.dataset.nkTheme='premium';
    root.dataset.nkWallpaper=choix;
  }
  function feminin(sexe){
    const s=String(sexe||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    return /^(f|femme|feminin|female)$/.test(s)?true:/^(h|homme|masculin|male|m)$/.test(s)?false:null;
  }
  function contexte(token,api,profil){
    if(compte!==token){compte=token;generation++;demande=false;appliquer('cosmos-stars');}
    if(!token||!window.NK_ACCESS_READY?.())return;
    const choix=feminin(profil?.sexe);
    if(choix!==null){demande=true;appliquer(choix?'aurore-stars':'cosmos-stars');return;}
    if(demande||typeof api!=='function')return;
    demande=true;const g=generation;
    api({a:'mesures_s0_lire'},18000).then(r=>{
      if(g!==generation||!window.NK_ACCESS_READY?.()||!r?.ok)return;
      const f=feminin(r.sexe);
      if(f!==null)appliquer(f?'aurore-stars':'cosmos-stars');
    }).catch(()=>{if(g===generation)demande=false;});
  }
  appliquer('cosmos-stars');
  window.NK_THEME_V3={contexte};
})();
