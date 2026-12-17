(function () {
  'use strict';
  var MAX_CARACTERES = 66, MAX_DUREE = 6;
  function texteBrut(texte) {
    return String(texte || '').replace(/\s+/gu, ' ').trim()
      .replace(/(\p{L})\s*(['’])\s*(?=\p{L})/gu, '$1$2')
      .replace(/(\p{L})\s+-(?=\p{L})/gu, '$1-');
  }
  function mots(texte) { return texte.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []; }

  // Détecte les boucles sur un mot ou une courte phrase. Deux répétitions naturelles restent possibles.
  function boucle(unites, i) {
    for (var taille = 1; taille <= 8 && i + taille * 4 <= unites.length; taille++) {
      var j = taille;
      while (i + j < unites.length && unites[i + j] && unites[i + j] === unites[i + j % taille]) j++;
      if (j >= taille * 4) return j;
    }
    return 0;
  }
  function douteux(texte) {
    if (texte.includes('\uFFFD')) return true;
    var unites = mots(texte);
    return unites.some(function (_, i) { return boucle(unites, i) !== 0; });
  }
  function filtrer(segments) {
    var propres = [], ecartes = 0, finPrecedente = 0;
    (Array.isArray(segments) ? segments : []).forEach(function (s) {
      var texte = texteBrut(s && s.texte), t0 = s && s.debut, t1 = s && s.fin;
      if (!texte || !Number.isFinite(t0) || !Number.isFinite(t1) || t0 < 0 || t1 <= t0 ||
          texte.length > MAX_CARACTERES || t1 - t0 > MAX_DUREE || douteux(texte)) {
        ecartes++; return;
      }
      t0 = Math.max(t0, finPrecedente);
      if (t0 >= t1) { ecartes++; return; }
      propres.push({ debut:t0, fin:t1, texte:texte });
      finPrecedente = t1;
    });
    return { segments:propres, partielle:ecartes > 0 };
  }
  function grouper(resultat, duree) {
    var chunks = resultat.chunks || [], unites = chunks.map(function (c) { return mots(c.text).join(' '); });
    var segments = [], courant, partielle = false;
    function vider() { if (courant) segments.push(courant); courant = null; }
    for (var i = 0; i < chunks.length; i++) {
      var repetition = boucle(unites, i);
      if (repetition) {
        vider(); partielle = true; i += repetition - 1; continue;
      }
      var c = chunks[i], texte = texteBrut(c.text), t = c.timestamp || [];
      if (douteux(texte)) { vider(); partielle = true; continue; }
      if (!texte || !Number.isFinite(t[0]) || t[0] < 0 || t[0] >= duree) continue;
      var t0 = t[0], t1 = Number.isFinite(t[1]) ? t[1] : t0 + .35;
      if (t1 - t0 > MAX_DUREE) { vider(); partielle = true; continue; }
      t1 = Math.min(duree, Math.max(t0 + .08, t1));
      var joint = courant ? courant.texte + (/^[,.;:!?…)]/u.test(texte) ? '' : ' ') + texte : texte;
      if (courant && (t0 - courant.fin > .7 || t1 - courant.debut > 5 || joint.length > MAX_CARACTERES ||
          (/[.!?…]$/u.test(courant.texte) && courant.fin - courant.debut >= 1.2))) {
        vider(); joint = texte;
      }
      courant = { debut:courant ? courant.debut : t0, fin:t1, texte:joint };
    }
    vider();
    var resultatFiltre = filtrer(segments);
    return {
      texte:resultatFiltre.segments.map(function(s){return s.texte;}).join(' '),
      segments:resultatFiltre.segments, partielle:partielle || resultatFiltre.partielle
    };
  }
  window.NK_SOUS_TITRES = { filtrer:filtrer, grouper:grouper };
})();
