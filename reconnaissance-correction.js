(function () {
  'use strict';
  function transcrireCorrection(blob, etat) {
    var Audio = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Audio || !window.Worker) return Promise.reject(new Error('Audio indisponible'));
    var audio = new Audio(1, 1, 16000);
    return blob.arrayBuffer().then(function (octets) { return audio.decodeAudioData(octets); }).then(function (piste) {
      var echantillons = new Float32Array(piste.length), canaux = piste.numberOfChannels;
      for (var k = 0; k < canaux; k++) {
        var valeurs = piste.getChannelData(k);
        for (var i = 0; i < echantillons.length; i++) echantillons[i] += valeurs[i] / canaux;
      }
      etat('Préparation du modèle de transcription…');
      return new Promise(function (resolve, reject) {
        var worker = new Worker(new URL('transcription-correction.js?v=fr3', document.baseURI), { type: 'module' });
        function terminer(callback, valeur) { clearTimeout(delai); worker.terminate(); callback(valeur); }
        var dureeMax = Math.max(240000, Math.min(1200000, Math.ceil(piste.duration * 3000)));
        var delai = setTimeout(function () { terminer(reject, new Error('Délai dépassé')); }, dureeMax);
        worker.onerror = function () { terminer(reject, new Error('Modèle indisponible')); };
        worker.onmessage = function (ev) {
          if (ev.data.type === 'analyse') etat('Transcription de la correction… ' + ev.data.pourcentage + ' %');
          if (ev.data.type === 'erreur') terminer(reject, new Error('Analyse indisponible'));
          if (ev.data.type === 'resultat') {
            var r = ev.data.resultat;
            terminer(resolve, window.NK_SOUS_TITRES.grouper(r, piste.duration));
          }
        };
        try { worker.postMessage(echantillons, [echantillons.buffer]); }
        catch (e) { terminer(reject, e); }
      });
    });
  }

  window.NK_TRANSCRIRE_CORRECTION = transcrireCorrection;
})();
