/* Comparaison en lecture seule, limitée au dossier qui ouvre le dialogue. */
(function (root) {
  'use strict';
  const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits:2 });
  const date = new Intl.DateTimeFormat('fr-FR', { dateStyle:'short', timeZone:'UTC' });
  const libSemaine = w => 'S' + w.n + (w.etat === 'archive' ? ' · Archivée' : ' · En cours');
  const absent = '<span class="lib nk-sem-absent">Indisponible</span>';
  let dialogue;

  function ecart(a, b, semaineA, semaineB) {
    if (!Number.isFinite(a?.n) || !Number.isFinite(b?.n) || a.unite !== b.unite ||
        a.echelle !== b.echelle || a.couvertureInconnue || b.couvertureInconnue || semaineA.n === semaineB.n ||
        semaineA.partielle !== false || semaineB.partielle !== false ||
        semaineA.etat !== 'archive' || semaineB.etat !== 'archive' ||
        JSON.stringify(a.jours) !== JSON.stringify(b.jours)) return null;
    return Math.round((b.n - a.n) * 100) / 100;
  }

  function lien(texte, url, esc) {
    if (!/^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\/edit#gid=\d+&range=[A-Z0-9:]+$/.test(url || '')) return esc(texte);
    return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(texte) + '</a>';
  }

  function valeur(m, esc) {
    if (!Number.isFinite(m?.n)) return absent;
    return lien(nombre.format(m.n) + (m.unite ? ' ' + m.unite : ''), m.url, esc) +
      (m.jours ? '<small>' + m.jours.length + '/7 j avec une mesure</small>' :
        m.couvertureInconnue ? '<small>Nombre de pesées inconnu</small>' : '');
  }

  function bulletin(w, esc) {
    const b = w.bilan;
    if (!b) return absent;
    if (!b.recu) return lien('À recevoir', b.url, esc);
    const r = b.reponses || [];
    return lien('Reçu', b.url, esc) + (r.length ?
      '<details><summary>' + r.length + ' réponse(s)</summary><dl>' + r.map(x =>
        '<dt>' + lien(x.question, x.url, esc) + '</dt><dd>' + esc(x.texte) + '</dd>').join('') + '</dl></details>' : '');
  }

  function evenements(w, esc) {
    const module = root.NK_BILAN_EVENEMENTS;
    const r = w.bilan?.reponses || [];
    const x = r.find(x => module.index([x.question]) === 0 || /^Événements : /.test(x.texte));
    if (!x) return absent;
    const evt = module.lire(x.texte);
    const lib = evt.choix.join(', ') || evt.detail;
    return '<small>Prévu pour S' + (w.n + 1) + '</small>' + lien(lib, x.url, esc) +
      (evt.choix.length && evt.detail ? '<small>' + esc(evt.detail) + '</small>' : '');
  }

  function tableau(semaines, esc) {
    const [a, b] = semaines;
    function tete(w) {
      return '<th scope="col">' + (w ? esc(libSemaine(w)) + '<small>' +
        (w.debut && w.fin ? esc(date.format(new Date(w.debut)) + ' – ' + date.format(new Date(w.fin))) : 'Dates indisponibles') +
        (w.partielle ? ' · semaine partielle' : '') + '</small>' : 'Choisir une semaine') + '</th>';
    }
    function ligne(titre, valeurs, delta, donnees) {
      return '<tr data-sem-ligne="' + esc(titre) + '"><th scope="row">' + esc(titre) + '</th><td>' + valeurs[0] +
        '</td><td>' + valeurs[1] + '</td><td>' + (delta === null ?
          '<span aria-label="Écart indisponible">—</span>' :
          esc((delta > 0 ? '+' : '') + nombre.format(delta) + (donnees?.unite ? ' ' + donnees.unite : ''))) + '</td></tr>';
    }
    function mesure(titre, ma, mb) {
      return ligne(titre, [valeur(ma, esc), valeur(mb, esc)], a && b ? ecart(ma, mb, a, b) : null, mb);
    }
    const bio = new Map();
    semaines.forEach((w, index) => (w?.bio || []).forEach(c => {
      const cle = c.cle + ':' + c.nom;
      if (!bio.has(cle)) bio.set(cle, { nom:c.nom, m:[] });
      bio.get(cle).m[index] = c.mesure;
    }));
    return '<div class="nk-sem-table"><table aria-label="Indicateurs par semaine"><thead><tr><th scope="col">Indicateur</th>' +
      tete(a) + tete(b) + '<th scope="col">Écart B − A</th></tr></thead><tbody>' +
      mesure('Poids moyen', a?.poids, b?.poids) +
      mesure('Séances renseignées', a?.seances, b?.seances) +
      mesure('Jours avec saisie Tracking', a?.tracking, b?.tracking) +
      mesure('Jours de repas validés', a?.repas, b?.repas) +
      ligne('Bilan', [a ? bulletin(a, esc) : absent, b ? bulletin(b, esc) : absent], null) +
      ligne('Événements annoncés', [a ? evenements(a, esc) : absent, b ? evenements(b, esc) : absent], null) +
      (bio.size ? [...bio.values()].map(({ nom, m }) => mesure(nom + ' · biofeedback', m[0], m[1])).join('') :
        mesure('Biofeedback', null, null)) + '</tbody></table></div>' +
      '<p class="lib nk-sem-note">Les valeurs soulignées ouvrent Google Sheets. Les écarts exigent deux semaines archivées, avec les mêmes unités, échelles et jours de mesure lorsque ces critères s’appliquent.</p>';
  }

  function fermer() {
    dialogue?.close();
    dialogue?.remove();
    dialogue = null;
  }

  function ouvrir(client, semaine, api, esc, bouton) {
    fermer();
    const boite = document.createElement('dialog');
    boite.className = 'card nk-sem';
    boite.setAttribute('aria-labelledby', 'nk-sem-titre');
    boite.innerHTML = '<header><div><h2 id="nk-sem-titre">Comparer les semaines</h2><p class="lib">' +
      esc(client.nom) + '</p></div><button class="s" type="button" data-sem-fermer autofocus>Fermer</button></header>' +
      '<div data-sem-choix></div><p class="lib" data-sem-statut role="status"></p><div data-sem-resultat></div>';
    const choix = boite.querySelector('[data-sem-choix]');
    const statut = boite.querySelector('[data-sem-statut]');
    const sortie = boite.querySelector('[data-sem-resultat]');
    const demander = selection => api({ a:'coach_semaines', ref:client.ref, ...(selection && { semaines:selection }) });
    let numero = 0;
    const ouvert = () => dialogue === boite && boite.open;
    function echec(reessayer) {
      statut.textContent = 'Données indisponibles.';
      sortie.innerHTML = '<button class="s" type="button" data-sem-reessayer>Réessayer</button>';
      sortie.querySelector('button').onclick = reessayer;
    }

    async function comparer() {
      const id = ++numero;
      const selection = Array.from(choix.querySelectorAll('select'), s => Number(s.value));
      const uniques = [...new Set(selection.filter(Boolean))];
      statut.textContent = 'Chargement des semaines…';
      sortie.replaceChildren();
      try {
        const r = await demander(uniques);
        if (!ouvert() || id !== numero) return;
        const semaines = selection.map(n => r.semaines.find(w => w.n === n));
        statut.textContent = selection[0] === selection[1] ? 'Choisis deux semaines différentes pour calculer un écart.' : '';
        sortie.innerHTML = tableau(semaines, esc);
      } catch (_) {
        if (ouvert() && id === numero) echec(comparer);
      }
    }

    async function lister() {
      statut.textContent = 'Chargement des semaines disponibles…';
      sortie.replaceChildren();
      try {
        const r = await demander();
        if (!ouvert()) return;
        if (!r.choix.length) {
          statut.textContent = 'Aucune semaine disponible pour ce client.';
          return;
        }
        const recente = r.choix.find(w => w.n === semaine) || r.choix[0];
        const precedente = r.choix.find(w => w.n < recente.n) || r.choix.find(w => w !== recente);
        choix.innerHTML = [precedente, recente].map((w, i) => '<label>Semaine ' + (i ? 'B' : 'A') +
          '<select data-sem-selection><option value="" disabled' + (!w ? ' selected' : '') + '>Choisir une semaine</option>' +
          r.choix.map(c => '<option value="' + esc(c.n) + '"' + (c === w ? ' selected' : '') + '>' +
            esc(libSemaine(c)) + '</option>').join('') + '</select></label>').join('');
        choix.querySelectorAll('select').forEach(el => { el.onchange = comparer; });
        await comparer();
      } catch (_) {
        if (ouvert()) echec(lister);
      }
    }

    document.body.appendChild(boite);
    dialogue = boite;
    boite.querySelector('[data-sem-fermer]').onclick = fermer;
    boite.addEventListener('close', () => {
      if (dialogue === boite) fermer();
      if (bouton.isConnected) bouton.focus({ preventScroll:true });
      else document.querySelector('[data-dossier-route="semaines"]')?.focus({ preventScroll:true });
    });
    boite.showModal();
    lister();
  }

  root.NK_COACH_SEMAINES = { ouvrir, fermer, ecart, tableau };
})(typeof window === 'object' ? window : globalThis);
