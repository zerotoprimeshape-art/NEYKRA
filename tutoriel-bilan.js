/* Guide vidéo NEYKRA, disponible à la demande dans Bilan et Rappels. */
(function () {
  'use strict';
  var URL = 'videos/tutoriel-bilan.mp4?v=1';
  function contenu() {
    return '<div class="nk-tuto-bilan-contenu" style="max-width:380px;margin:12px auto 0">' +
      '<video controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:9/16;max-height:70vh;background:#090c13;border-radius:12px" aria-label="Tutoriel pour compléter ton bilan" src="' + URL + '">Ton navigateur ne lit pas cette vidéo.</video>' +
      '<div class="nk-guide-playrow nk-guide-paused" data-bilan-seek hidden><button class="s" type="button" data-seek="-10">−10 s</button><button class="p" type="button" data-bilan-play>Reprendre</button><button class="s" type="button" data-seek="10">+10 s</button></div>' +
      '<p class="notes" style="margin:8px 0 0;text-align:center"><a style="color:#fff;text-decoration:underline" href="' + URL + '" target="_blank" rel="noopener noreferrer">Ouvrir la vidéo en plein écran</a></p>' +
      '</div>';
  }
  function carte() {
    return '<details class="card nk-tuto-bilan" data-nk-tuto-bilan><summary class="nk-tuto-bilan-summary"><span class="nk-tuto-bilan-label">Tutoriel Bilan</span><span class="nk-tuto-bilan-duration">1 min 11</span></summary>' +
      contenu() + '</details>';
  }
  document.addEventListener('ended', function(e){var video=e.target, bloc=video.closest?.('[data-nk-tuto-bilan]');if(!bloc||bloc.tagName!=='DETAILS')return;bloc.open=false;try{video.currentTime=0;}catch(_){}},true);
  function blocVideo(v){return v?.closest?.('.nk-tuto-bilan-contenu');}
  function afficherCommandes(v){var ligne=blocVideo(v)?.querySelector('[data-bilan-seek]');if(ligne)ligne.hidden=!v.paused||v.ended;}
  ['pause','play','loadedmetadata','ended'].forEach(function(evt){document.addEventListener(evt,function(e){if(blocVideo(e.target))afficherCommandes(e.target);},true);});
  document.addEventListener('click',function(e){var b=e.target.closest('[data-seek],[data-bilan-play]'),v=b?.closest('.nk-tuto-bilan-contenu')?.querySelector('video');if(!v)return;
    if(b.hasAttribute('data-bilan-play')){v.play().catch(function(){});return;}
    if(v.paused&&Number.isFinite(v.duration))v.currentTime=Math.max(0,Math.min(v.duration,v.currentTime+Number(b.dataset.seek)));
  });
  document.addEventListener('toggle',function(e){var d=e.target;if(d.matches?.('[data-nk-tuto-bilan]')&&d.open){var v=d.querySelector('video');if(v){afficherCommandes(v);v.play().catch(function(){});}}else if(d.matches?.('[data-nk-tuto-bilan]'))d.querySelector('video')?.pause();},true);
  function ouvrir(){
    var d=document.querySelector('#vue [data-nk-tuto-bilan]');
    if(!d)return false;
    d.open=true;d.scrollIntoView({block:'nearest'});var v=d.querySelector('video');if(v)v.play().catch(function(){afficherCommandes(v);});
    return true;
  }
  window.NK_TUTORIEL_BILAN = { contenu: contenu, carte: carte, ouvrir: ouvrir };
})();

