/* Tutoriel vidéo à la demande : lecteur plein écran, aucune extension de tuile. */
(function(){
  'use strict';
  var URL='videos/tutoriel-bilan.mp4?v=2';
  function carte(){return '<button type="button" class="card nk-tuto-bilan nk-tuto-bilan-summary" data-nk-tuto-bilan aria-haspopup="dialog"><span aria-hidden="true">▶</span><span class="nk-tuto-bilan-label">Tutoriel Bilan</span><span class="nk-tuto-bilan-duration">1 min 02</span></button>';}
  function ouvrir(origine, accueil=false){
    const source=accueil?'videos/NEYKRA-Accueil.mp4?v=1':URL;
    if(document.querySelector('dialog[open]'))return false;
    var dlg=document.createElement('dialog');dlg.id='nk-tuto-video';dlg.setAttribute('aria-label',accueil?'Tutoriel Accueil':'Tutoriel Bilan');
    dlg.innerHTML='<video playsinline webkit-playsinline disablepictureinpicture disableremoteplayback preload="metadata" aria-label="'+(accueil?'Tutoriel Accueil':'Tutoriel pour compléter ton bilan')+'" src="'+source+'"></video><footer class="nk-guide-footer"><p class="nk-guide-media-status" role="status" hidden></p><div class="nk-guide-playrow" data-bilan-seek><button class="s" type="button" data-seek="-10" aria-label="Reculer de 10 secondes" hidden>−10 s</button><button class="p" type="button" data-bilan-play>Pause</button><button class="s" type="button" data-seek="10" aria-label="Avancer de 10 secondes" hidden>+10 s</button></div><button class="s nk-guide-skip" type="button">Passer le guide</button></footer>';
    var v=dlg.querySelector('video'),row=dlg.querySelector('[data-bilan-seek]'),play=row.querySelector('[data-bilan-play]'),status=dlg.querySelector('[role=status]'),vue=document.querySelector('#vue'),tab=vue?.dataset.tab;
    var obs=new MutationObserver(()=>{if(vue?.dataset.tab!==tab||window.NK_ACCESS_READY?.()===false)dlg.close();});
    var wanted=true,revision=0;
    function update(){var paused=!wanted;play.textContent=paused?'Reprendre':'Pause';row.classList.toggle('nk-guide-paused',paused);row.querySelectorAll('[data-seek]').forEach(b=>{b.hidden=!paused;b.disabled=!Number.isFinite(v.duration);});}
    v.addEventListener('loadedmetadata',update);v.addEventListener('play',()=>{if(!wanted)v.pause();update();});v.addEventListener('pause',()=>{if(v.paused&&v.readyState>0){wanted=false;update();}});
    v.addEventListener('ended',()=>dlg.close());v.addEventListener('error',()=>{wanted=false;status.hidden=false;status.textContent='Vidéo indisponible. Réessaie lorsque la connexion est rétablie.';update();});
    dlg.querySelector('.nk-guide-skip').onclick=()=>dlg.close();
    function resume(){wanted=true;var token=++revision;update();v.play().catch(()=>{if(token===revision){wanted=false;update();}});}
    dlg.addEventListener('click',e=>{var b=e.target.closest('[data-seek],[data-bilan-play]');if(!b)return;if(b.hasAttribute('data-bilan-play')){if(!wanted)resume();else{wanted=false;++revision;v.pause();update();}}else if(!wanted&&Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(Math.max(0,v.duration-.05),v.currentTime+Number(b.dataset.seek)));});
    dlg.addEventListener('close',()=>{obs.disconnect();v.pause();v.removeAttribute('src');v.load();dlg.remove();if(origine?.isConnected)origine.focus({preventScroll:true});},{once:true});
    document.body.append(dlg);dlg.showModal();if(vue)obs.observe(vue,{childList:true,subtree:true,attributes:true,attributeFilter:['data-tab']});resume();return true;
  }
  document.addEventListener('click',e=>{var b=e.target.closest('button[data-nk-tuto-bilan]');if(b)ouvrir(b);});
  window.NK_TUTORIEL_ACCUEIL={ouvrir:origine=>ouvrir(origine,true)};
  window.NK_TUTORIEL_BILAN={carte,contenu:carte,ouvrir};
})();
