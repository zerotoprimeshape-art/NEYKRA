/* NEYKRA Premium V3 — préférence visuelle de l'appareil, sans données métier.
   Profil déclaré = défaut seulement ; le choix manuel est local et réversible. */
(function(){
  'use strict';
  const root=document.documentElement,CLE='nk_theme_v3';
  const labels={auto:'Automatique', 'cosmos-stars':'Cosmos · Étoiles', 'aurore-stars':'Aurore · Étoiles',classic:'Classique'};
  let generation=0,compte=null,demande=false,profilChoix='cosmos-stars',choix='auto';
  const normaliser=v=>v==='premium'?'cosmos-stars':v==='aurore'?'aurore-stars':Object.hasOwn(labels,v)?v:'auto';
  try{choix=normaliser(localStorage.getItem(CLE));}catch(_){}
  function appliquer(){
    const v=choix==='auto'?profilChoix:choix;
    root.dataset.nkTheme=v==='classic'?'classic':'premium';
    if(v==='classic')delete root.dataset.nkWallpaper;else root.dataset.nkWallpaper=v;
  }
  function feminin(sexe){
    const s=String(sexe||'').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    return /^(f|femme|feminin|female)$/.test(s)?true:/^(h|homme|masculin|male|m)$/.test(s)?false:null;
  }
  function contexte(token,api,profil){
    if(compte!==token){compte=token;generation++;demande=false;profilChoix='cosmos-stars';appliquer();}
    if(!token||!window.NK_ACCESS_READY?.())return;
    const f=feminin(profil?.sexe);
    if(f!==null){demande=true;profilChoix=f?'aurore-stars':'cosmos-stars';appliquer();return;}
    if(demande||typeof api!=='function')return;
    demande=true;const g=generation;
    api({a:'mesures_s0_lire'},18000).then(r=>{
      if(g!==generation||!window.NK_ACCESS_READY?.()||!r?.ok)return;
      const f=feminin(r.sexe);
      if(f!==null){profilChoix=f?'aurore-stars':'cosmos-stars';appliquer();}
    }).catch(()=>{if(g===generation)demande=false;});
  }
  function monter(v){
    const header=v.querySelector('.aj-entete');if(!header||header.querySelector('#nk-theme-open'))return;
    const b=document.createElement('button');b.type='button';b.id='nk-theme-open';b.className='s';b.textContent='✦';b.setAttribute('aria-label','Choisir les étoiles ou le thème classique');b.setAttribute('aria-haspopup','dialog');header.append(b);
    b.onclick=()=>{
      if(document.querySelector('dialog[open]'))return;
      const d=document.createElement('dialog');d.id='nk-theme-dialog';d.setAttribute('aria-labelledby','nk-theme-title');
      const h=document.createElement('h2');h.id='nk-theme-title';h.textContent='Ton univers';d.append(h);
      const opts=[];
      for(const [key,label] of Object.entries(labels)){
        const o=document.createElement('button');o.type='button';o.className='s';o.textContent=label;o.dataset.themeChoice=key;o.setAttribute('aria-pressed',String(choix===key));d.append(o);opts.push(o);
        o.onclick=()=>{choix=key;appliquer();try{localStorage.setItem(CLE,key);}catch(_){};opts.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.themeChoice===key)));};
      }
      const close=document.createElement('button');close.type='button';close.className='s';close.dataset.themeClose='';close.textContent='Fermer';close.onclick=()=>d.close();d.append(close);
      d.addEventListener('close',()=>{d.remove();if(b.isConnected)b.focus();},{once:true});
      document.body.append(d);try{d.showModal();}catch(_){d.remove();}
    };
  }
  window.addEventListener('storage',e=>{if(e.key===CLE){choix=normaliser(e.newValue);appliquer();}});
  appliquer();
  window.NK_THEME_V3={contexte,monter};
})();
