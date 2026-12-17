(function () {
  'use strict';
  function sousTitres(resultat, duree) {
    var morceaux = resultat.chunks || [], dernier = 0;
    return morceaux.reduce(function (segments, morceau, i) {
      var t = morceau.timestamp || [], texte = String(morceau.text || '').trim();
      if (!texte || !Number.isFinite(t[0])) return segments;
      var debut = Math.max(dernier, t[0]);
      var suivant = morceaux[i + 1], prochaine = suivant && (suivant.timestamp || [])[0];
      var fin = Number.isFinite(t[1]) ? t[1] : Number.isFinite(prochaine) ? prochaine : debut + 4;
      if (Number.isFinite(prochaine) && prochaine > debut) fin = Math.min(fin, prochaine);
      fin = Math.min(duree, fin);
      if (fin - debut >= 0.05) { segments.push({ debut: debut, fin: fin, texte: texte }); dernier = fin; }
      return segments;
    }, []);
  }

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
        var worker = new Worker(new URL('transcription-correction.js?v=1', document.baseURI), { type: 'module' });
        function terminer(callback, valeur) { clearTimeout(delai); worker.terminate(); callback(valeur); }
        var dureeMax = Math.max(240000, Math.min(1200000, Math.ceil(piste.duration * 3000)));
        var delai = setTimeout(function () { terminer(reject, new Error('Délai dépassé')); }, dureeMax);
        worker.onerror = function () { terminer(reject, new Error('Modèle indisponible')); };
        worker.onmessage = function (ev) {
          if (ev.data.type === 'analyse') etat('Transcription de la correction…');
          if (ev.data.type === 'erreur') terminer(reject, new Error('Analyse indisponible'));
          if (ev.data.type === 'resultat') {
            var r = ev.data.resultat;
            terminer(resolve, { texte: String(r.text || '').trim(), segments: sousTitres(r, piste.duration) });
          }
        };
        try { worker.postMessage(echantillons, [echantillons.buffer]); }
        catch (e) { terminer(reject, e); }
      });
    });
  }

  window.NK_TRANSCRIRE_CORRECTION = transcrireCorrection;
})();
