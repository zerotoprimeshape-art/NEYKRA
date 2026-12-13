/* Accueil client, construit à partir des états réels du suivi. */
(function () {
  'use strict';
  var dateParis = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'long', day: 'numeric', month: 'long' });
  var heureParis = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', hourCycle: 'h23' });
  var JALONS = [8, 16, 24];
  var montage = 0;

  function semaine(value) {
    var m = /^(?:S(?:emaine)?\s*)?(\d+)$/i.exec(String(value ?? '').trim());
    return m ? Number(m[1]) : 0;
  }

  function calendrier(maintenant) {
    var parts = dateParis.formatToParts(maintenant);
    return {
      nom: parts.find(function (p) { return p.type === 'weekday'; }).value,
      date: dateParis.format(maintenant),
      jour: Number(parts.find(function (p) { return p.type === 'day'; }).value),
      heure: Number(heureParis.formatToParts(maintenant).find(function (p) { return p.type === 'hour'; }).value)
    };
  }

  function indiceJour(jours, jour) {
    if (!Array.isArray(jours)) return -1;
    return jours.findIndex(function (j) {
      if (String(j.nom || '').trim().toLowerCase().split(/\s/)[0] !== jour.nom) return false;
      var date = /^(\d{1,2})[/.,-]/.exec(String(j.date || '').trim());
      if (date) return Number(date[1]) === jour.jour;
      var iso = /^\d{4}-\d{2}-(\d{2})/.exec(String(j.date || '').trim());
      return !iso || Number(iso[1]) === jour.jour;
    });
  }

  function etatRepas(d, jour, sem) {
    if (!d || semaine(d.semaine) !== sem) return null;
    var j = indiceJour(d.jours, jour);
    if (j < 0 || !Array.isArray(d.validations) || typeof d.validations[j] !== 'boolean') return null;
    return { valide: d.validations[j] };
  }

  function etatTracking(d, jour, sem) {
    if (!d || d.pause || semaine(d.sem) !== sem || !window.etatJourTracking) return null;
    var j = indiceJour(d.jours, jour);
    return j < 0 ? null : window.etatJourTracking(d, j);
  }

  function etatJalon(b, photos, sem) {
    var physique = b && semaine(b.semaine) === sem && b.physique;
    var mesures = physique && Array.isArray(physique.champs) && physique.champs.length
      ? physique.champs.filter(function (c) { return !(Number(c.valeur) > 0); }).length : null;
    var modules = window.visuelsPhotos;
    var poses = photos && Array.isArray(photos.photos) && modules
      ? 4 - Object.keys(modules.photosJalon(photos.photos, sem)).length : null;
    return { mesures: mesures, poses: poses };
  }

  function calculer(jour, suivi, lectures) {
    var actions = [], indisponible = false, chargement = false;
    var sem = semaine(suivi.semaine);
    var photoRequise = JALONS.includes(sem);
    function etat(nom) {
      if (!lectures[nom]) { chargement = true; return null; }
      if (lectures[nom].erreur) {
        if (nom !== 'bilan' || !['BILAN_INDISPONIBLE', 'SEMAINE'].includes(lectures[nom].erreur)) indisponible = true;
        return null;
      }
      return lectures[nom].donnees;
    }
    function ajouter(id, titre, detail, priorite) {
      actions.push({ id: id, titre: titre, detail: detail, priorite: priorite });
    }

    var b = etat('bilan');
    if (b && (!sem || semaine(b.semaine) === sem) && b.valide === false) {
      var draft = Array.isArray(b.reponses) && b.reponses.some(function (r) { return String(r ?? '').trim(); });
      var du = jour.nom === 'samedi' || !sem;
      if (du || draft) ajouter('bilan', 'Faire mon bilan', draft ? 'Reprendre ton brouillon' : 'Questionnaire de la semaine', du ? 2 : 5);
    }
    if (b && sem && semaine(b.semaine) !== sem) indisponible = true;

    if (photoRequise) {
      var photos = etat('photo_liste');
      var jalon = etatJalon(b, photos, sem);
      if ((lectures.photo_liste && jalon.poses === null) || (lectures.bilan && jalon.mesures === null)) indisponible = true;
      if (jalon.poses > 0 || jalon.mesures > 0) {
        var reste = [];
        if (jalon.poses > 0) reste.push((4 - jalon.poses) + ' poses sur 4');
        if (jalon.mesures > 0) reste.push(jalon.mesures + ' mensuration' + (jalon.mesures === 1 ? '' : 's') + ' à renseigner');
        var titre = jalon.poses > 0 && jalon.mesures > 0 ? 'Ajouter mes photos et mensurations'
          : jalon.poses > 0 ? 'Ajouter mes photos' : 'Renseigner mes mensurations';
        ajouter(jalon.mesures > 0 ? 'mesures' : 'photos', titre, reste.join(' · '), 0);
      }
    }

    if (sem) {
      if (suivi.seance) ajouter('seance', 'Reprendre ma séance', suivi.seance.titre, 1);
      var repas = etatRepas(etat('repas'), jour, sem);
      if (repas && !repas.valide) ajouter('repas', 'Compléter mes repas', 'Saisie du jour', jour.heure >= 20 ? 3 : 4);
      if (!repas && lectures.repas) indisponible = true;
      var tracking = etatTracking(etat('tracking'), jour, sem);
      if (tracking && tracking.nombre) {
        var detail = tracking.doublon ? 'Vérifier mes pas et mes activités' :
          tracking.nombre + ' champ' + (tracking.nombre === 1 ? ' à renseigner' : 's à renseigner');
        ajouter('tracking', 'Renseigner mon Tracking', detail, tracking.doublon ? 2 : jour.heure >= 20 ? 4 : 3);
      }
      if (!tracking && lectures.tracking) indisponible = true;
    }

    actions.sort(function (a, b) { return a.priorite - b.priorite; });
    return { actions: actions.slice(0, 4), indisponible: indisponible, chargement: chargement };
  }

  function ouvrir(v, lire, esc, contexte) {
    var rendu = ++montage, jour = calendrier(new Date()), lectures = {};
    var suivi = contexte.suivi();
    var sources = ['bilan'];
    if (semaine(suivi.semaine)) sources.push('repas', 'tracking');
    if (JALONS.includes(semaine(suivi.semaine))) sources.push('photo_liste');

    v.innerHTML = '<header class="aj-entete"><h1>Aujourd’hui</h1><p>' + esc(jour.date) +
      (semaine(suivi.semaine) ? ' · Semaine ' + semaine(suivi.semaine) : '') +
      '</p></header><div id="aj-actions"></div><div id="aj-etat" role="status"></div>';

    var liste = v.querySelector('#aj-actions'), statut = v.querySelector('#aj-etat');
    function rendre() {
      if (rendu !== montage || !liste.isConnected || v.dataset.tab !== 'aujourdhui') return;
      var etat = calculer(jour, contexte.suivi(), lectures);
      var icones = { seance: '🏋️', repas: '🍽️', tracking: '📊', bilan: '📝', mesures: '📏', photos: '📸' };
      var focus = liste.contains(document.activeElement) ? document.activeElement.dataset.aj : '';
      liste.innerHTML = etat.actions.map(function (action) {
        return '<button type="button" class="aj-action" data-aj="' + action.id + '"><span aria-hidden="true">' +
          icones[action.id] + '</span><span><strong>' + esc(action.titre) + '</strong><small>' + esc(action.detail) +
          '</small></span><span aria-hidden="true">›</span></button>';
      }).join('');
      liste.querySelectorAll('[data-aj]').forEach(function (b) {
        b.onclick = function () {
          var source = b.dataset.aj === 'repas' || b.dataset.aj === 'tracking' ? lectures[b.dataset.aj] : null;
          contexte.naviguer(b.dataset.aj, jour, source && source.donnees);
        };
      });
      if (focus) {
        var cible = liste.querySelector('[data-aj="' + focus + '"]');
        if (cible) cible.focus({ preventScroll: true });
      }
      statut.innerHTML = etat.chargement ? '<p class="notes">Vérification de ton suivi…</p>' :
        etat.indisponible ? '<p class="notes">Une partie de ton suivi est indisponible.</p><button class="s" id="aj-reessayer" type="button">Actualiser</button>' :
        !etat.actions.length ? '<div class="card aj-termine"><strong>' + (semaine(contexte.suivi().semaine)
          ? '✓ Tout est à jour' : 'Semaine clôturée') + '</strong><p class="notes">' + (semaine(contexte.suivi().semaine)
            ? 'Tu as terminé les actions attendues aujourd’hui.' : 'Les saisies quotidiennes reprendront à l’ouverture de la prochaine semaine.') +
          '</p></div>' : '';
      var reessayer = statut.querySelector('#aj-reessayer');
      if (reessayer) reessayer.onclick = contexte.actualiser;
    }
    rendre();
    Promise.all(sources.map(function (a) {
      return lire({ a: a }).then(function (donnees) { lectures[a] = { donnees: donnees }; })
        .catch(function (e) { lectures[a] = { erreur: e && e.err || 'RESEAU' }; }).finally(rendre);
    })).then(function () {
      if (rendu === montage && liste.isConnected && contexte.notifier) contexte.notifier(suivi, lectures, jour);
    });
  }

  window.NK_AUJOURDHUI = { ouvrir: ouvrir, calendrier: calendrier, semaine: semaine, indiceJour: indiceJour,
    etatRepas: etatRepas, etatTracking: etatTracking, etatJalon: etatJalon };
})();
