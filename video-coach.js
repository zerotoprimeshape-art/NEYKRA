(function () {
  'use strict';
  var db;
  function ouvrir() {
    if (!db) db = new Promise(function (ok, ko) {
      var req = indexedDB.open('neykra-corrections', 2);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains('prises')) req.result.createObjectStore('prises');
        if (!req.result.objectStoreNames.contains('morceaux')) req.result.createObjectStore('morceaux');
        req.result.createObjectStore('saisies');
        req.result.createObjectStore('fichiers');
      };
      req.onsuccess = function () {
        req.result.onversionchange = function () { req.result.close(); db = null; };
        ok(req.result);
      };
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

  function sauvegarderSaisie(id, points) {
    return transaction(['saisies'], 'readwrite', t => {
      const store=t.objectStore('saisies'), vide=!points?.p?.some(x=>x.trim()) && !points?.r?.trim();
      return vide ? store.delete(id) : store.put(points,id);
    });
  }
  function sauvegarderFichier(id, fichier) {
    return transaction(['fichiers'], 'readwrite', t => t.objectStore('fichiers').put(fichier,id));
  }
  function effacerSaisie(id) {
    return transaction(['saisies','fichiers'], 'readwrite', t => {
      t.objectStore('saisies').delete(id);
      t.objectStore('fichiers').delete(id);
    });
  }
  async function lireSaisie(id) {
    const [points,fichier] = await Promise.all([
      transaction(['saisies'],'readonly',t=>t.objectStore('saisies').get(id)),
      transaction(['fichiers'],'readonly',t=>t.objectStore('fichiers').get(id))
    ]);
    return points || fichier ? {points,fichier} : undefined;
  }
  async function brouillons() {
    const [prises,saisies,fichiers] = await Promise.all([
      transaction(['morceaux'],'readonly',t=>t.objectStore('morceaux').getAllKeys()),
      transaction(['saisies'],'readonly',t=>t.objectStore('saisies').getAllKeys()),
      transaction(['fichiers'],'readonly',t=>t.objectStore('fichiers').getAllKeys())
    ]);
    return new Set([...prises.map(k=>k[0]),...saisies,...fichiers]);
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
  async function transferer(url, blob, type, prog) {
    var total = blob.size, pos = 0, incidents = 0, taille = 4 * 1024 * 1024;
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
        if ([400, 401, 403, 404, 410].indexOf(r.statut) >= 0) throw Object.assign(new Error('Transfert refusé (' + r.statut + ')'), { definitif: true });
        throw new Error('Morceau non confirmé');
      } catch (e) {
        if (e.definitif || ++incidents > 4) throw e;
        await new Promise(function (ok) { setTimeout(ok, 500 * incidents); });
        try {
          r = await requete(url, type, 'bytes */' + total);
          if (r.id) { prog(100); return r.id; }
          if (r.statut === 308 && r.prochain > pos && r.prochain < total) { pos = r.prochain; incidents = 0; }
          else if ([401, 403, 404, 410].indexOf(r.statut) >= 0) throw Object.assign(new Error('Session d’envoi expirée'), { definitif: true });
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

  window.neykraVideoCoach = { sauvegarderSaisie, sauvegarderFichier, effacerSaisie, lireSaisie, brouillons, transfererSimple: transfererSimple, debut: debut, morceau: morceau, fin: fin, lire: lire, supprimer: supprimer, transferer: transferer };
}());
