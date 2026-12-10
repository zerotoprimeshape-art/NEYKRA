/* Onglet « Messages » : rappels essentiels (bilan, vidéos, photos et mensurations, partage). Contenu fixe, sans appel serveur. */
(function () {
  var RAPPELS = [
    ['📝', 'Ton bilan', [
      'Ton bilan se fait chaque samedi.',
      'Avant, remplis chaque jour ton suivi : entraînement, alimentation, poids, pas, sommeil et biofeedback.',
      'Le jour du bilan, ouvre l’onglet Bilan et réponds aux questions.'
    ]],
    ['🎥', 'Vidéos d’exécution', [
      'Filme en 1080p HD à 30 i/s : Réglages › Caméra › Enregistrer une vidéo.',
      'Rogne la vidéo dans ta galerie (Photos › Modifier) avant de l’envoyer.',
      'Envoie-la depuis l’onglet Corrections, avec « Envoyer une vidéo à mon coach ».'
    ]],
    ['📸', 'Photos et mensurations (semaines 8, 16 et 24)', [
      'Fais-les le vendredi matin, à jeun, après être passé aux toilettes. Si tu oublies, fais-les le samedi : c’est le dernier délai.',
      'Même endroit, devant un mur ou un rideau uni, même lumière, même distance, téléphone à hauteur de nombril.',
      'Filme une courte vidéo, puis capture les images dans ta galerie, sans les rogner.',
      'Note tes mensurations dans les notes de ton téléphone pour les reporter le jour du bilan.'
    ]],
    ['⭐', 'Partage tes victoires', [
      'Un pantalon qui flotte, un repas, une vidéo dont tu es fier : tague @neykra_coaching sur Instagram, avec une petite annotation. Je pourrai le partager en story.'
    ]]
  ];

  window.rendreMessagerie = function (v, api, esc) {
    var h = '<h1>💬 Messages</h1><p class="notes">Les rappels essentiels. Touche un titre pour l’ouvrir.</p>';
    RAPPELS.forEach(function (r) {
      h += '<details class="card" style="margin-bottom:10px"><summary style="font-weight:700;font-size:16px">' + r[0] + ' ' + esc(r[1]) + '</summary><ul style="margin:10px 0 0;padding-left:20px">' +
        r[2].map(function (t) { return '<li style="margin:6px 0">' + esc(t) + '</li>'; }).join('') + '</ul></details>';
    });
    v.innerHTML = h;
  };
})();
