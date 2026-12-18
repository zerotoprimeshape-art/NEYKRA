/* Guide vidéo NEYKRA, disponible à la demande dans Bilan et Rappels. */
(function () {
  'use strict';
  var URL = 'videos/tutoriel-bilan.mp4?v=1';
  function contenu() {
    return '<div class="nk-tuto-bilan-contenu" style="max-width:380px;margin:12px auto 0">' +
      '<video controls playsinline preload="none" style="display:block;width:100%;aspect-ratio:9/16;max-height:70vh;background:#090c13;border-radius:12px" aria-label="Tutoriel pour compléter ton bilan" src="' + URL + '">Ton navigateur ne lit pas cette vidéo.</video>' +
      '<p class="notes" style="margin:8px 0 0;text-align:center"><a style="color:#fff;text-decoration:underline" href="' + URL + '" target="_blank" rel="noopener noreferrer">Ouvrir la vidéo en plein écran</a></p>' +
      '</div>';
  }
  function carte() {
    return '<details class="card nk-tuto-bilan" data-nk-tuto-bilan><summary style="cursor:pointer;font-weight:800;color:#B1C8E7;min-height:24px">🎬 Tutoriel : compléter mon bilan <span style="font-size:12px;font-weight:600;color:var(--mut);margin-left:4px">1 min 11</span></summary>' +
      contenu() + '</details>';
  }
  document.addEventListener('ended', function(e){var video=e.target, bloc=video.closest?.('[data-nk-tuto-bilan]');if(!bloc||bloc.tagName!=='DETAILS')return;bloc.open=false;try{video.currentTime=0;}catch(_){}},true);
  window.NK_TUTORIEL_BILAN = { contenu: contenu, carte: carte };
})();

