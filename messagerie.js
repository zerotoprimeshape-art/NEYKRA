/* Onglet « Messages » : messages du jour (calculés sur l'appareil), bulle de non-lus et rappels essentiels. Aucun appel serveur. */
(function () {
  var CLE = 'nk_msg_vus';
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

  function vus() { try { return JSON.parse(localStorage.getItem(CLE) || '[]'); } catch (e) { return []; } }
  function jour(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  /* Samedi de la semaine en cours (le samedi précédent si on est dimanche), comme dans l'onglet Photos. */
  function samediIso() { var d = new Date(), j = d.getDay(); d.setDate(d.getDate() + (j === 0 ? -1 : 6 - j)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  /* Photos déjà envoyées cette semaine (liste mise en cache par l'onglet Photos). */
  function photosFaites() { try { var c = JSON.parse(localStorage.getItem('nk_ph') || '{}'), sa = samediIso(); return (c.liste || []).some(function (p) { return p.date === sa; }); } catch (e) { return false; } }

  /* Messages du jour : photos et mensurations (S8/16/24, vendredi et samedi), bilan (samedi), suivi du soir (après 20 h). */
  function messages() {
    var d = new Date(), j = d.getDay(), h = d.getHours(), k = jour(d), m = [];
    var sem = parseInt(String((document.querySelector('#sem') || {}).textContent || '').replace(/\D/g, ''), 10);
    if ((sem === 8 || sem === 16 || sem === 24) && (j === 5 || j === 6) && !photosFaites()) {
      m.push({ id: 'ph-' + sem + '-' + k, t: '📸📏 Photos et mensurations de la semaine ' + sem,
        x: (j === 6 ? 'Dernier délai aujourd’hui. ' : 'À faire demain matin à jeun, après être passé aux toilettes, samedi au plus tard. ') + 'Ajoute ensuite tes photos dans l’onglet Photos.' });
    }
    if (j === 6) m.push({ id: 'bilan-' + k, t: '📝 C’est jour de bilan', x: 'Vérifie que tes journées de la semaine sont remplies, puis ouvre l’onglet Bilan.' });
    if (h >= 20) m.push({ id: 'soir-' + k, t: '🌙 Ton suivi du jour', x: 'Avant de dormir, pense à compléter ton alimentation, tes pas et ton biofeedback du jour.' });
    return m;
  }

  function badge() {
    var bt = document.querySelector('#tabs [data-t="messages"]'); if (!bt) return;
    var v = vus(), n = messages().filter(function (x) { return v.indexOf(x.id) < 0; }).length, b = bt.querySelector('.bulle');
    if (!n) { if (b) b.parentNode.removeChild(b); return; }
    if (!b) {
      b = document.createElement('span'); b.className = 'bulle';
      b.style.cssText = 'position:absolute;top:4px;right:4px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#e5484d;color:#fff;font:700 11px/18px sans-serif;text-align:center;box-sizing:border-box';
      bt.style.position = 'relative'; bt.appendChild(b);
    }
    b.textContent = n;
  }

  window.rendreMessagerie = function (v, api, esc) {
    var ms = messages(), h = '<h1>💬 Messages</h1>';
    h += ms.length ? '<h2>Aujourd’hui</h2>' + ms.map(function (x) { return '<div class="card" style="margin-bottom:10px"><b>' + esc(x.t) + '</b><p class="notes" style="margin:6px 0 0">' + esc(x.x) + '</p></div>'; }).join('') : '<p class="notes">Aucun nouveau message.</p>';
    h += '<h2 style="margin-top:18px">Rappels essentiels</h2>';
    RAPPELS.forEach(function (r) {
      h += '<details class="card" style="margin-bottom:10px"><summary style="font-weight:700;font-size:16px">' + r[0] + ' ' + esc(r[1]) + '</summary><ul style="margin:10px 0 0;padding-left:20px">' +
        r[2].map(function (t) { return '<li style="margin:6px 0">' + esc(t) + '</li>'; }).join('') + '</ul></details>';
    });
    v.innerHTML = h;
    try { var u = vus(); ms.forEach(function (x) { if (u.indexOf(x.id) < 0) u.push(x.id); }); localStorage.setItem(CLE, JSON.stringify(u.slice(-60))); } catch (e) {}
    badge();
  };

  setTimeout(badge, 1500);
  setInterval(badge, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) badge(); });
})();
