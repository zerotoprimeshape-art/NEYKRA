/* Calendrier de suivi et comparateur privé. Les fichiers restent en mémoire, dans leur dossier. */
(function (root) {
  'use strict';
  const poses = [['face','Face'], ['dos','Dos'], ['profil','Profil'], ['bras','Profil bras tendu']];
  const date = new Intl.DateTimeFormat('fr-FR', { timeZone:'UTC', dateStyle:'short' });
  const nombre = new Intl.NumberFormat('fr-FR', { maximumFractionDigits:2 });
  const dateTexte = d => date.format(new Date(d));
  const valideDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  const semaineValide = n => Number.isInteger(n) && n >= 0 && n <= 26;

  function aTraiter(j) {
    return j.due === true && valideDate(j.date) && (j.posesManquantes?.length || j.mesuresManquantes?.length);
  }

  function manquants(j) {
    const photos = (j.posesManquantes || []).map(p => poses.find(([k]) => k === p)?.[1]).filter(Boolean);
    return [
      photos.length ? 'Photos à recevoir · ' + photos.join(', ') : '',
      j.mesuresManquantes?.length ? 'Mensurations à recevoir · ' + j.mesuresManquantes.join(', ') : ''
    ].filter(Boolean);
  }

  function actions(client, jalons) {
    return jalons.filter(aTraiter).map(j => ({
      ref:client.ref, nom:client.nom, semaine:j.semaine, id:JSON.stringify([client.ref,j.semaine]),
      echeance:j.date, action:'Photos et mensurations · S' + j.semaine, statut:'À recevoir',
      contexte:manquants(j).join('. ')
    }));
  }

  function photosSemaine(photos, n, jalon) {
    const dateSuivi = valideDate(jalon?.date) ? jalon.date : '';
    return (photos || []).filter(p => p.id && valideDate(p.date) &&
      (dateSuivi ? p.date === dateSuivi : p.jalon != null && Number(p.jalon) === n))
      .sort((a,b) => b.date.localeCompare(a.date));
  }

  function semaines(photos, mesures, suivi) {
    const jalons = suivi?.jalons || [];
    const liste = new Set(jalons.map(j => j.semaine).filter(semaineValide));
    (photos || []).forEach(p => {
      if (p.jalon != null && semaineValide(Number(p.jalon)) &&
          !jalons.some(j => valideDate(j.date) && j.date === p.date)) liste.add(Number(p.jalon));
    });
    (mesures?.jalons || []).forEach((n, i) => {
      if (semaineValide(n) && mesures.lignes?.some(l => chiffre(l.v?.[i]))) liste.add(n);
    });
    return [...liste].sort((a,b) => a-b).map(n => ({
      n, jalon:jalons.find(j => j.semaine === n),
      photos:photosSemaine(photos,n,jalons.find(j => j.semaine === n))
    }));
  }

  const chiffre = n => Number.isFinite(n) && n > 0;
  function tableau(mesures, a, b, esc) {
    if (!Array.isArray(mesures?.lignes) || !mesures.lignes.length) return '<p class="lib">Mensurations indisponibles.</p>';
    const ia = mesures.jalons.indexOf(a), ib = mesures.jalons.indexOf(b);
    const cellule = (n, unite) => chiffre(n) ? esc(nombre.format(n) + ' ' + unite) : '<span class="lib">Non renseignée</span>';
    return '<table aria-label="Mensurations comparées"><thead><tr><th scope="col">Mesure</th><th scope="col">S' + a +
      '</th><th scope="col">S' + b + '</th><th scope="col">Écart B − A</th></tr></thead><tbody>' +
      mesures.lignes.map(l => {
        const x = l.v?.[ia], y = l.v?.[ib], u = /^poids/i.test(l.l) ? 'kg' : 'cm';
        const d = chiffre(x) && chiffre(y) ? Math.round((y-x)*100)/100 : null;
        return '<tr><th scope="row">' + esc(l.l) + '</th><td>' + cellule(x,u) + '</td><td>' + cellule(y,u) +
          '</td><td>' + (d === null ? '—' : esc((d>0?'+':'') + nombre.format(d) + ' ' + u)) + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  function calendrier(suivi, erreur, esc) {
    if (!suivi) return '<p class="lib" role="status">' + (erreur ? 'Calendrier indisponible.' : 'Chargement du calendrier…') + '</p>';
    if (!suivi.jalons.length) return '<p class="lib">Aucune échéance prévue dans ce dossier.</p>';
    return '<ul class="nk-photos-echeances">' + suivi.jalons.map(j => {
      const elements = aTraiter(j) ? manquants(j).join('. ') :
        j.due && j.posesManquantes && (j.mesuresManquantes || j.mesuresInactives) ? 'Reçu' :
        j.due ? 'Statut incomplet' : j.date ? 'À venir ou en attente d’ouverture' : 'Date indisponible';
      return '<li><strong>S' + esc(j.semaine) + (valideDate(j.date) ? ' · ' + esc(dateTexte(j.date)) : '') +
        '</strong><span>' + esc(elements) + '</span></li>';
    }).join('') + '</ul>';
  }

  function lier(zone, S, cible, esc, charger, actualiser) {
    let revision = 0;
    function afficher() {
      if (!zone.isConnected) return;
      const version = ++revision;
      const liste = semaines(S.liste,S.mes,S.suivi);
      const selection = liste.find(w => w.n === cible);
      const avecDonnees = liste.filter(w => !w.jalon || w.jalon.due || w.photos.length);
      const apres = selection?.n ?? (avecDonnees.length >= 2 ? avecDonnees.at(-1)?.n : liste.at(-1)?.n);
      const avant = (avecDonnees.filter(w => w.n < apres).at(-1) || liste.find(w => w.n !== apres))?.n;
      if (!liste.some(w => w.n === S.apresPhoto)) S.apresPhoto = apres;
      if (!liste.some(w => w.n === S.avantPhoto)) S.avantPhoto = avant;
      if (!poses.some(([p]) => p === S.posePhoto)) S.posePhoto = 'face';
      const [a,b] = [S.avantPhoto,S.apresPhoto].map(n => liste.find(w => w.n === n));
      const choix = (lib, val, opts) => '<label>' + lib + '<select>' + opts.map(([k,t]) =>
        '<option value="' + esc(k) + '"' + (k === val ? ' selected' : '') + '>' + esc(t) + '</option>').join('') + '</select></label>';
      const options = [['','Choisir une semaine'],...liste.map(w => [w.n,'S' + w.n +
        (valideDate(w.jalon?.date) ? ' · ' + dateTexte(w.jalon.date) : '')])];
      const comparables = a && b && a.n !== b.n;
      zone.innerHTML = '<header><h2>Comparer photos et mensurations</h2><button class="s" type="button" data-photos-actualiser>Actualiser</button></header>' +
        calendrier(S.suivi,S.suiviErreur,esc) +
        (liste.length ? '<div class="nk-photos-choix">' + choix('Semaine A',a?.n ?? '',options) +
         choix('Semaine B',b?.n ?? '',options) + choix('Pose',S.posePhoto,poses) + '</div>' : '') +
        (!comparables ? '<p class="lib" role="status">' + (S.charge ? 'Chargement des photos…' :
          S.err ? 'Photos indisponibles. Actualise pour réessayer.' :
          'Choisis deux semaines différentes pour les comparer.') + '</p>' :
          '<div class="nk-photos-resultats"><div class="nk-photos-paire"></div><div class="nk-photos-mesures">' +
          tableau(S.mes,a.n,b.n,esc) + '</div></div>');
      zone.querySelector('[data-photos-actualiser]').onclick = actualiser;
      zone.querySelectorAll('select').forEach((select, i) => {
        select.onchange = () => {
          S[['avantPhoto','apresPhoto','posePhoto'][i]] = i===2 ? select.value : select.value === '' ? undefined : Number(select.value);
          afficher();
          zone.querySelectorAll('select')[i]?.focus({ preventScroll:true });
        };
      });
      if (!comparables) return;
      const paire = zone.querySelector('.nk-photos-paire');
      [a,b].forEach(w => {
        const p = w.photos.find(p => p.pose === S.posePhoto);
        const figure = document.createElement('figure');
        const titre = poses.find(([k])=>k===S.posePhoto)[1] + ' · S' + w.n;
        figure.innerHTML = '<figcaption>' + esc(titre) +
          (valideDate(p?.datePrise) ? '<small>Prise le ' + esc(dateTexte(p.datePrise)) + '</small>' : '') +
          '</figcaption><div class="nk-photos-cadre">' + (p ? '<span role="status">Chargement…</span>' :
            '<span>' + (S.err ? 'Photos indisponibles' : S.charge ? 'Chargement…' : 'Pose non reçue') + '</span>') + '</div>';
        paire.appendChild(figure);
        if (!p) return;
        const cadre = figure.querySelector('.nk-photos-cadre');
        const img = document.createElement('img');
        img.alt = titre;
        const courant = () => zone.isConnected && cadre.isConnected && revision === version;
        const erreur = () => { if (courant()) cadre.textContent = 'Photo indisponible'; };
        img.onload = () => { if (courant()) cadre.replaceChildren(img); };
        img.onerror = erreur;
        charger(p.id).then(src => {
          if (!courant()) return;
          if (!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(src || '')) return erreur();
          img.src = src;
        }).catch(erreur);
      });
    }
    afficher();
  }

  root.NK_COACH_PHOTOS = { actions, semaines, lier };
})(typeof window === 'object' ? window : globalThis);
