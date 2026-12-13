(function () {
  'use strict';
  var db;
  function ouvrir() {
    if (!db) db = new Promise(function (ok, ko) {
      var req = indexedDB.open('neykra-corrections', 2);
      req.onupgradeneeded = function (ev) {
        if (ev.oldVersion < 1) {
          req.result.createObjectStore('prises');
          req.result.createObjectStore('morceaux');
        }
        req.result.createObjectStore('envois');
      };
      req.onsuccess = function () {
        req.result.onversionchange = function () { req.result.close(); db = null; };
        ok(req.result);
      };
      req.onblocked = function () { ko(new Error('Ferme les anciens onglets NEYKRA')); };
      req.onerror = function () { ko(req.error); };
    }).catch(function (e) { db = null; throw e; });
    return db;
  }
  async function transaction(noms, mode, action) {
    var base = await ouvrir();
    return new Promise(function (ok, ko) {
      var t = base.transaction(noms, mode);
      var r = action(t);
      t.oncomplete = function () { ok(r && r.result); };
      t.onabort = function () { ko(t.error || new Error('Stockage local indisponible')); };
      t.onerror = function () { ko(t.error); };
    });
  }
  function bornes(id) { return IDBKeyRange.bound([id, 0], [id, Number.MAX_SAFE_INTEGER]); }
  function supprimer(id) {
    return transaction(['prises', 'morceaux'], 'readwrite', function (t) {
      t.objectStore('prises').delete(id);
      t.objectStore('morceaux').delete(bornes(id));
    });
  }
  function debut(id, type) {
    return transaction(['prises', 'morceaux'], 'readwrite', function (t) {
      t.objectStore('morceaux').delete(bornes(id));
      t.objectStore('prises').put({ type: type, fini: false }, id);
    });
  }
  function morceau(id, n, blob) {
    return transaction(['morceaux'], 'readwrite', function (t) {
      return t.objectStore('morceaux').put(blob, [id, n]);
    });
  }
  function fin(id, type, fini, secondes) {
    return transaction(['prises'], 'readwrite', function (t) {
      return t.objectStore('prises').put({ type: type, fini: fini, secondes: secondes }, id);
    });
  }
  async function lire(id) {
    var m = await transaction(['prises'], 'readonly', function (t) { return t.objectStore('prises').get(id); });
    if (!m) return null;
    var parts = await transaction(['morceaux'], 'readonly', function (t) { return t.objectStore('morceaux').getAll(bornes(id)); });
    if (!parts.length) return null;
    return { blob: new Blob(parts, { type: m.type }), fini: m.fini, secondes: m.secondes || 0 };
  }

  function requete(url, type, plage, blob, progress) {
    return new Promise(function (ok, ko) {
      var x = new XMLHttpRequest();
      x.open('PUT', url);
      x.timeout = plage ? 90000 : 300000;
      if (plage) x.setRequestHeader('Content-Range', plage);
      if (blob) x.setRequestHeader('Content-Type', type);
      if (progress) x.upload.onprogress = function (ev) { if (ev.lengthComputable) progress(ev.loaded); };
      x.onload = function () {
        var id = '';
        if (x.status === 200 || x.status === 201) {
          try { id = JSON.parse(x.responseText).id || ''; } catch (e) {}
        }
        var range = /bytes=0-(\d+)/i.exec(x.getResponseHeader('Range') || '');
        ok({ statut: x.status, id: id, prochain: range ? Number(range[1]) + 1 : 0 });
      };
      x.onerror = x.ontimeout = function () { ko(new Error('Connexion interrompue')); };
      x.send(blob || null);
    });
  }
  async function transferer(url, blob, type, prog, debut) {
    var total = blob.size, pos = debut || 0, incidents = 0, taille = 4 * 1024 * 1024;
    while (pos < total) {
      var jusqua = Math.min(pos + taille, total), r;
      try {
        r = await requete(url, type, 'bytes ' + pos + '-' + (jusqua - 1) + '/' + total, blob.slice(pos, jusqua), function (n) {
          prog(Math.min(99, Math.floor((pos + n) * 100 / total)));
        });
        if (r.id) { prog(100); return r.id; }
        if (r.statut === 308 && r.prochain > pos && r.prochain < total) { pos = r.prochain; incidents = 0; continue; }
        if (pos === 0 && ((r.statut === 308 && !r.prochain) || [400, 405, 501].indexOf(r.statut) >= 0)) {
          throw Object.assign(new Error('Reprise non prise en charge'), { definitif: true, modeSimple: true });
        }
        if ([400, 401, 403, 404, 410].indexOf(r.statut) >= 0) throw Object.assign(new Error('Transfert refusé (' + r.statut + ')'), { definitif: true, session: [404, 410].indexOf(r.statut) >= 0 });
        throw new Error('Morceau non confirmé');
      } catch (e) {
        if (e.definitif || ++incidents > 4) throw e;
        await new Promise(function (ok) { setTimeout(ok, 500 * incidents); });
        try {
          r = await requete(url, type, 'bytes */' + total);
          if (r.id) { prog(100); return r.id; }
          if (r.statut === 308 && r.prochain > pos && r.prochain < total) { pos = r.prochain; incidents = 0; }
          else if ([401, 403, 404, 410].indexOf(r.statut) >= 0) throw Object.assign(new Error('Session d’envoi expirée'), { definitif: true, session: [404, 410].indexOf(r.statut) >= 0 });
        } catch (sonde) { if (sonde.definitif) throw sonde; }
      }
    }
    throw new Error('Fichier non confirmé par Google Drive');
  }

  async function transfererSimple(url, blob, type, prog) {
    var r = await requete(url, type, null, blob, function (n) {
      prog(Math.min(99, Math.floor(n * 100 / blob.size)));
    });
    if (!r.id) throw new Error('Fichier non confirmé par Google Drive');
    prog(100);
    return r.id;
  }

  function prises() {
    return transaction(['prises'], 'readonly', function (t) { return t.objectStore('prises').getAllKeys(); });
  }

  function portee(role, compte) {
    if (!compte) return Promise.reject(new Error('Compte indisponible'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(role + ':' + compte)).then(function (h) {
      return Array.from(new Uint8Array(h), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  var memoire = new Map(), actifs = new Map();
  function cle(envoi) { return [envoi.portee, envoi.id]; }
  function cleTexte(envoi) { return cle(envoi).join(':'); }
  async function garder(envoi, champs) {
    Object.assign(envoi, champs);
    memoire.set(cleTexte(envoi), envoi);
    try {
      await transaction(['envois'], 'readwrite', function (t) { return t.objectStore('envois').put(envoi, cle(envoi)); });
      envoi.local = true;
    } catch (e) { envoi.local = false; }
    return envoi;
  }
  async function listeEnvois(portee) {
    var liste = await transaction(['envois'], 'readonly', function (t) {
      return t.objectStore('envois').getAll(IDBKeyRange.bound([portee, ''], [portee, '\uffff']));
    }).catch(function () { return []; });
    var resultat = new Map(liste.map(function (e) { e.local = true; return [e.id, e]; }));
    memoire.forEach(function (e) { if (e.portee === portee) resultat.set(e.id, e); });
    return Array.from(resultat.values());
  }
  async function retirerEnvoi(envoi) {
    if (actifs.has(cleTexte(envoi))) throw new Error('Envoi en cours');
    await transaction(['envois'], 'readwrite', function (t) { return t.objectStore('envois').delete(cle(envoi)); })
      .catch(function (e) { if (envoi.local) throw e; });
    memoire.delete(cleTexte(envoi));
  }
  function erreurSession() {
    return Object.assign(new Error('La session Drive a expiré'), { err: 'SESSION' });
  }
  async function envoyer(envoi, fonctions, prog) {
    var nom = cleTexte(envoi);
    if (actifs.has(nom)) return actifs.get(nom);
    async function transfert() {
      // Relire sous verrou afin qu’un autre onglet ne puisse pas créer une deuxième session.
      var memorise = await transaction(['envois'], 'readonly', function (t) { return t.objectStore('envois').get(cle(envoi)); }).catch(function () {});
      if (!memorise && envoi.local && !memoire.has(nom)) return;
      if (memorise && envoi.local !== false) Object.assign(envoi, memorise);
      if (envoi.etat === 'recu') return;
      await garder(envoi, { etat: 'envoi' });
      prog(0, envoi);
      try {
        if (!envoi.fichier) {
          var blob = envoi.blob, pos = 0, nouvelEnvoi = !envoi.url;
          if (!blob) throw new Error('Fichier local absent');
          if (nouvelEnvoi) {
            var init = await fonctions.init(envoi);
            if (!init.url) throw new Error('Session non créée');
            await garder(envoi, { url: init.url, nom: init.nom || envoi.nom });
          } else {
            var sonde = await requete(envoi.url, envoi.type, 'bytes */' + blob.size);
            if (sonde.id) await garder(envoi, { fichier: sonde.id, blob: null, url: '' });
            else if ([404, 410].indexOf(sonde.statut) >= 0) throw erreurSession();
            else if (sonde.statut !== 308) throw new Error('Session non confirmée');
            else pos = sonde.prochain;
          }
          if (!envoi.fichier) {
            var signaler = function (p) { prog(Math.min(99, p), envoi); };
            var id;
            try {
              id = envoi.simple && !pos ? await transfererSimple(envoi.url, blob, envoi.type, signaler)
                : await transferer(envoi.url, blob, envoi.type, signaler, pos);
            } catch (e) {
              if (e.session) throw erreurSession();
              if (!e.modeSimple || pos || envoi.simple) throw e;
              var verification = await requete(envoi.url, envoi.type, 'bytes */' + blob.size);
              if (verification.id) id = verification.id;
              else if (verification.statut === 308 && !verification.prochain) {
                await garder(envoi, { simple: true });
                id = await transfererSimple(envoi.url, blob, envoi.type, signaler);
              } else throw e;
            }
            await garder(envoi, { fichier: id, blob: null, url: '' });
          }
        }
        prog(99, envoi);
        await fonctions.fin(envoi);
        await garder(envoi, { etat: 'recu' });
        prog(100, envoi);
      } catch (e) {
        await garder(envoi, { etat: 'echec', erreur: e && e.err || 'ENVOI' });
        throw e;
      }
    }
    var travail = navigator.locks ? navigator.locks.request('neykra-video:' + nom, transfert) : transfert();
    var promesse = travail.finally(function () { actifs.delete(nom); });
    actifs.set(nom, promesse);
    return promesse;
  }

  window.NK_ENVOIS = { portee: portee, garder: garder, liste: listeEnvois, retirer: retirerEnvoi, envoyer: envoyer,
    actif: function (e) { return actifs.has(cleTexte(e)); } };

  window.neykraVideoCoach = { prises: prises, transfererSimple: transfererSimple, debut: debut, morceau: morceau, fin: fin, lire: lire, supprimer: supprimer, transferer: transferer };
}());
