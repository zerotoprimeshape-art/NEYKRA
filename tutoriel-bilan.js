/* Tutoriel vidéo à la demande : lecteur plein écran, aucune extension de tuile. */
(function(){
  'use strict';
  var URL='videos/tutoriel-bilan.mp4?v=1';
  function carte(){return '<button type="button" class="card nk-tuto-bilan nk-tuto-bilan-summary" data-nk-tuto-bilan aria-haspopup="dialog"><span aria-hidden="true">▶</span><span class="nk-tuto-bilan-label">Tutoriel Bilan</span><span class="nk-tuto-bilan-duration">1 min 11</span></button>';}
  function ouvrir(origine){
    if(document.querySelector('dialog[open]'))return false;
    var dlg=document.createElement('dialog');dlg.id='nk-tuto-video';dlg.setAttribute('aria-label','Tutoriel Bilan');
    dlg.innerHTML='<button class="nk-tuto-close" type="button" aria-label="Fermer le tutoriel">✕</button><video controls playsinline preload="metadata" aria-label="Tutoriel pour compléter ton bilan" src="'+URL+'"></video><div class="nk-guide-playrow nk-guide-paused" data-bilan-seek hidden><button class="s" type="button" data-seek="-10" aria-label="Reculer de 10 secondes">−10 s</button><button class="p" type="button" data-bilan-play>Reprendre</button><button class="s" type="button" data-seek="10" aria-label="Avancer de 10 secondes">+10 s</button></div>';
    var v=dlg.querySelector('video'),row=dlg.querySelector('[data-bilan-seek]'),vue=document.querySelector('#vue'),tab=vue?.dataset.tab;
    var obs=new MutationObserver(()=>{if(vue?.dataset.tab!==tab||window.NK_ACCESS_READY?.()===false)dlg.close();});
    function update(){row.hidden=!v.paused||v.ended;}
    ['pause','play','loadedmetadata'].forEach(e=>v.addEventListener(e,update));
    v.addEventListener('ended',()=>dlg.close());
    dlg.querySelector('.nk-tuto-close').onclick=()=>dlg.close();
    dlg.addEventListener('click',e=>{var b=e.target.closest('[data-seek],[data-bilan-play]');if(!b)return;if(b.hasAttribute('data-bilan-play'))v.play().catch(update);else if(v.paused&&Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+Number(b.dataset.seek)));});
    dlg.addEventListener('close',()=>{obs.disconnect();v.pause();v.removeAttribute('src');v.load();dlg.remove();if(origine?.isConnected)origine.focus({preventScroll:true});},{once:true});
    document.body.append(dlg);dlg.showModal();if(vue)obs.observe(vue,{childList:true,subtree:true,attributes:true,attributeFilter:['data-tab']});update();v.play().catch(update);return true;
  }
  document.addEventListener('click',e=>{var b=e.target.closest('button[data-nk-tuto-bilan]');if(b)ouvrir(b);});
  window.NK_TUTORIEL_BILAN={carte,contenu:carte,ouvrir};
})();
