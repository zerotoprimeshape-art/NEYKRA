/** Transcription de corrections côté coach. Les extraits audio ne sont pas stockés par NEYKRA. */
function coachScribePilote_(client, req) {
  if (!client.coach) return {ok:false, err:'ACCES'};
  var cle = PropertiesService.getScriptProperties().getProperty('ELEVENLABS_API_KEY');
  if (!cle) return {ok:false, err:'SCRIBE_CONFIG'};
  if (req.verifier === true) return {ok:true};
  if (!idValide_(req.src) || !idValide_(req.corr)) return {ok:false, err:'REQUETE'};
  var sousTitres = req.mode === 'sous_titres', maxSecondes = sousTitres ? 90 : 30;
  var src = mediaFichier_(req.src), corr = mediaFichier_(req.corr);
  var dossier = (src.parents || [])[0], sp = src.appProperties || {}, cp = corr.appProperties || {};
  if (src.trashed || corr.trashed || !mediaDossiers_()[dossier] || (corr.parents || [])[0] !== dossier ||
      cp.role !== 'correction' || cp.src !== src.id || (!sousTitres && sp.corr !== corr.id)) return {ok:false, err:'REQUETE'};
  if (correctionExpiration_(corr) <= Date.now()) return {ok:false, err:'EXPIREE'};
  var code = req.audio;
  if (typeof code !== 'string' || code.length > 4 * Math.ceil((44 + 32000 * maxSecondes) / 3) || !/^[A-Za-z0-9+/]+={0,2}$/.test(code)) return {ok:false, err:'AUDIO'};
  var octets;
  try { octets = Utilities.base64Decode(code); } catch (e) { return {ok:false, err:'AUDIO'}; }
  if (!scribeWavValide_(octets, maxSecondes)) return {ok:false, err:'AUDIO'};
  var bord = 'nk-scribe-' + Utilities.getUuid();
  var champs = [
    ['model_id', 'scribe_v3'], ['language_code', 'fra'], ['timestamps_granularity', 'word'], ['tag_audio_events', 'false'],
    ['keyterms', 'hip thrust'], ['keyterms', 'glute bridge'], ['keyterms', 'poulie basse'], ['keyterms', 'RIR'], ['keyterms', 'logbook']
  ];
  var tete = champs.map(function (p) {
    return '--' + bord + '\r\nContent-Disposition: form-data; name="' + p[0] + '"\r\n\r\n' + p[1] + '\r\n';
  }).join('') + '--' + bord + '\r\nContent-Disposition: form-data; name="file"; filename="extrait.wav"\r\nContent-Type: audio/wav\r\n\r\n';
  var fin = '\r\n--' + bord + '--\r\n';
  var rep;
  try {
    rep = UrlFetchApp.fetch('https://api.elevenlabs.io/v1/speech-to-text', {
      method:'post', contentType:'multipart/form-data; boundary=' + bord,
      headers:{'xi-api-key':cle}, followRedirects:false, muteHttpExceptions:true,
      payload:Utilities.newBlob(tete).getBytes().concat(octets, Utilities.newBlob(fin).getBytes())
    });
  } catch (e) { return {ok:false, err:'SCRIBE_RESEAU'}; }
  var statut = rep.getResponseCode();
  if (statut === 401 || statut === 403) return {ok:false, err:'SCRIBE_ACCES'};
  if (statut === 402 || statut === 429) return {ok:false, err:'SCRIBE_QUOTA'};
  if (statut < 200 || statut >= 300) return {ok:false, err:'SCRIBE_MODELE'};
  try {
    var resultat = JSON.parse(rep.getContentText());
    if (!sousTitres) return {ok:true, texte:String(resultat.text || '').slice(0,8000)};
    var duree = (octets.length - 44) / 32000;
    var mots = (resultat.words || []).filter(function (m) {
      return m.type === 'word' && typeof m.text === 'string' && m.text.length <= 120 &&
        Number.isFinite(m.start) && Number.isFinite(m.end) && m.start >= 0 && m.start < duree && m.end > m.start;
    }).map(function (m) { return {text:m.text, timestamp:[m.start, Math.min(m.end, duree)]}; });
    return {ok:true, mots:mots};
  } catch (e) { return {ok:false, err:'SCRIBE_MODELE'}; }
}
function scribeWavValide_(octets, maxSecondes) {
  function texte(i, n) { return octets.slice(i, i + n).map(function (v) { return String.fromCharCode(v & 255); }).join(''); }
  function entier(i, n) {
    var v = 0;
    for (var k = 0; k < n; k++) v += (octets[i+k] & 255) * Math.pow(256, k);
    return v;
  }
  var taille = octets.length - 44;
  return taille >= 32000 && taille <= maxSecondes * 32000 && taille % 2 === 0 &&
    texte(0,4) === 'RIFF' && entier(4,4) === octets.length - 8 && texte(8,8) === 'WAVEfmt ' &&
    entier(16,4) === 16 && entier(20,2) === 1 && entier(22,2) === 1 && entier(24,4) === 16000 &&
    entier(28,4) === 32000 && entier(32,2) === 2 && entier(34,2) === 16 &&
    texte(36,4) === 'data' && entier(40,4) === taille;
}
