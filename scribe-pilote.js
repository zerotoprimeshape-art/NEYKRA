(function () {
  'use strict';
  var TAUX = 16000, SECONDES = 30;
  var erreurs = {
    SCRIBE_CONFIG: 'Clé ElevenLabs manquante dans les propriétés du serveur NEYKRA.',
    SCRIBE_ACCES: 'ElevenLabs refuse la clé ou son accès à la transcription.',
    SCRIBE_QUOTA: 'Vérifie le crédit ou les limites du compte ElevenLabs.',
    SCRIBE_MODELE: 'Scribe v3 n’a pas rendu de transcription. Vérifie que le modèle est accessible sur ton compte.',
    SCRIBE_RESEAU: 'Le serveur n’a pas pu joindre ElevenLabs. Vérifie l’historique avant de relancer.',
    ACTION: 'Le serveur NEYKRA ne reconnaît pas la demande de transcription Scribe v3.',
    REQUETE: 'Le serveur NEYKRA n’a pas reconnu le lien entre cette vidéo et sa correction.',
    AUDIO: 'Le serveur NEYKRA a rejeté le format de la piste audio.',
    SCRIBE_FORMAT: 'Le serveur a répondu sans l’horodatage des mots. Vérifie sa version Scribe v3.',
    SCRIBE_VIDE: 'Aucun passage exploitable n’a été reconnu dans la piste audio.',
    SCRIBE_PUBLICATION: 'Le serveur a reçu les sous-titres mais n’a pas confirmé leur enregistrement.',
    SCRIBE_TRANSPORT: 'La demande de transcription s’est interrompue. Vérifie l’historique ElevenLabs avant de relancer.',
    SCRIBE_AUDIO: 'Impossible d’extraire une piste audio lisible de cette correction. Aucun audio n’a été envoyé à ElevenLabs.',
    SCRIBE_SILENCE: 'Le son de la correction est absent ou presque inaudible. Aucun audio n’a été envoyé à ElevenLabs.',
    EXPIREE: 'Cette correction a expiré après son délai de disponibilité.',
    EXTRAIT: 'Choisis un début qui laisse au moins une seconde avant la fin de la vidéo.'
  };
  function creerWav(piste, debut, secondes) {
    var position = Math.round(debut * TAUX), longueur = Math.min((secondes || SECONDES) * TAUX, piste.length - position);
    if (longueur <= 0 || (!secondes && longueur < TAUX)) throw {err:'EXTRAIT'};
    var buffer = new ArrayBuffer(44 + 2 * Math.max(TAUX, longueur)), vue = new DataView(buffer);
    function texte(s, i) { for (var k = 0; k < s.length; k++) vue.setUint8(i+k, s.charCodeAt(k)); }
    texte('RIFF', 0); vue.setUint32(4, buffer.byteLength - 8, true);
    texte('WAVEfmt ', 8); vue.setUint32(16, 16, true); vue.setUint16(20, 1, true); vue.setUint16(22, 1, true);
    vue.setUint32(24, TAUX, true); vue.setUint32(28, TAUX * 2, true);
    vue.setUint16(32, 2, true); vue.setUint16(34, 16, true);
    texte('data', 36); vue.setUint32(40, buffer.byteLength - 44, true);
    var canaux = Array.from({length:piste.numberOfChannels}, function (_, k) { return piste.getChannelData(k); });
    for (var i = 0; i < longueur; i++) {
      var son = 0;
      for (var c = 0; c < canaux.length; c++) son += canaux[c][position+i];
      son = Math.min(1, Math.max(-1, son / canaux.length));
      vue.setInt16(44 + i*2, Math.round(son < 0 ? 32768 * son : 32767 * son), true);
    }
    return new Blob([buffer], {type:'audio/wav'});
  }
  async function decoder(blob) {
    var Audio = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    try {
      if (!Audio) throw Error('Décodage audio indisponible.');
      var contexte = new Audio(1, 1, TAUX);
      return await contexte.decodeAudioData(await blob.arrayBuffer());
    } catch (e) { throw {err:'SCRIBE_AUDIO'}; }
  }
  function encoder(extrait) {
    return new Promise(function (ok, ko) {
      var lecteur = new FileReader();
      lecteur.onload = function () { ok(lecteur.result.split(',')[1]); };
      lecteur.onerror = ko;
      lecteur.readAsDataURL(extrait);
    });
  }
  function sonore(piste) {
    for (var c = 0; c < piste.numberOfChannels; c++) {
      var canal = piste.getChannelData(c);
      for (var i = 0; i < canal.length; i++) if (Math.abs(canal[i]) >= 0.001) return true;
    }
    return false;
  }
  async function transcrire(video, blob, api, progression) {
    var secondes = 90, mots = [];
    progression('Préparation de l’audio…');
    var piste = await decoder(blob), duree = piste.length / TAUX;
    if (!sonore(piste)) throw {err:'SCRIBE_SILENCE'};
    var total = Math.ceil(duree / secondes), interruption;
    for (var i = 0; i < total; i++) {
      var debut = i * secondes;
      progression('Sous-titres Scribe v3 · ' + (i + 1) + '/' + total);
      try {
        var audio = await encoder(creerWav(piste, debut, secondes));
        var r = await api({a:'coach_scribe_pilote',mode:'sous_titres',src:video.id,corr:video.corr,audio:audio});
        if (!Array.isArray(r.mots)) throw {err:'SCRIBE_FORMAT'};
        var fin = Math.min(duree, debut + secondes);
        r.mots.forEach(function (m) {
          if (typeof m?.text !== 'string' || !Number.isFinite(m.timestamp?.[0]) || !Number.isFinite(m.timestamp?.[1])) return;
          var t0 = m.timestamp[0] + debut, t1 = Math.min(fin, m.timestamp[1] + debut);
          if (t0 >= debut && t1 > t0) mots.push({text:m.text,timestamp:[t0,t1]});
        });
      } catch (e) {
        interruption = erreurs[e?.err] ? e.err : 'SCRIBE_TRANSPORT';
        break;
      }
    }
    var resultat = window.NK_SOUS_TITRES.grouper({chunks:mots}, duree);
    if (!resultat.segments.length) throw {err:interruption || 'SCRIBE_VIDE'};
    resultat.modele = 'scribe_v3';
    if (interruption) {
      resultat.partielle = true;
      resultat.interruption = interruption;
    }
    return resultat;
  }
  function ouvrir(video, api, charger) {
    if (document.querySelector('[data-scribe-dialogue]')) return;
    var dlg = document.createElement('dialog');
    dlg.className = 'ad-dialogue';
    dlg.setAttribute('data-scribe-dialogue','');
    dlg.setAttribute('aria-labelledby','scribe-pilote-titre');
    dlg.innerHTML = '<form class="ad-form"><header><h2 id="scribe-pilote-titre">Essai Scribe v3</h2><button class="s" type="button" data-fin>Fermer</button></header>' +
      '<p class="lib">Jusqu’à 30 secondes d’audio seront envoyées à ElevenLabs. Le résultat s’affiche ici, côté coach.</p>' +
      '<label>Début de l’extrait (secondes)<input type="number" min="0" max="14400" step="1" value="0" required name="debut"></label>' +
      '<p role="status" class="lib"></p><p data-resultat style="white-space:pre-wrap;overflow-wrap:anywhere"></p><button class="p" type="submit">Lancer l’essai</button></form>';
    var f = dlg.querySelector('form'), btn = f.querySelector('[type=submit]'), etat = f.querySelector('[role=status]'), sortie = f.querySelector('[data-resultat]');
    var enCours = false, blob;
    dlg.querySelector('[data-fin]').onclick = function () { if (!enCours) dlg.close(); };
    dlg.addEventListener('cancel', function (e) { if (enCours) e.preventDefault(); });
    dlg.addEventListener('close', function () { dlg.remove(); }, {once:true});
    f.onsubmit = async function (e) {
      e.preventDefault();
      if (enCours) return;
      var debut = Number(f.elements.debut.value);
      enCours = btn.disabled = f.elements.debut.disabled = true;
      sortie.textContent = '';
      try {
        etat.textContent = 'Vérification du pilote…';
        await api({a:'coach_scribe_pilote',verifier:true});
        if (!blob) blob = await charger(video.corr, '', function (p) { etat.textContent = 'Récupération de la correction… ' + p + ' %'; });
        etat.textContent = 'Extraction de l’audio…';
        var piste = await decoder(blob);
        if (!sonore(piste)) throw {err:'SCRIBE_SILENCE'};
        var audio = await encoder(creerWav(piste, debut));
        etat.textContent = 'Transcription avec Scribe v3…';
        var r = await api({a:'coach_scribe_pilote',src:video.id,corr:video.corr,audio:audio});
        etat.textContent = r.texte ? 'Résultat du test' : 'Aucune parole reconnue dans cet extrait.';
        sortie.textContent = r.texte || '';
      } catch (x) { etat.textContent = erreurs[x && x.err] || 'Essai interrompu. Si la demande est partie, vérifie l’historique ElevenLabs avant de relancer.'; }
      finally { enCours = btn.disabled = f.elements.debut.disabled = false; }
    };
    document.body.appendChild(dlg);
    dlg.showModal();
  }
  window.NK_SCRIBE_PILOTE = {ouvrir:ouvrir, transcrire:transcrire, erreur:function (x) { return erreurs[x && x.err]; }};
})();
