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
  const vault=()=>window.NK_COACH_VAULT;
  const context=(store,key)=>'idb:'+store+':'+JSON.stringify(key);
  function guard(){if(vault()?.required()&&!vault().ready())throw Error('Coffre verrouillé');}
  async function pack(store,key,value){guard();return vault()?.required()?vault().seal(value,context(store,key)):value;}
  async function unpack(store,key,value){guard();return vault()?.encrypted(value)?vault().unseal(value,context(store,key)):value;}
  async function put(store,key,value){const data=await pack(store,key,value);guard();return transaction([store],'readwrite',t=>t.objectStore(store).put(data,key));}
  async function get(store,key){guard();const r=await transaction([store],'readonly',t=>t.objectStore(store).get(key));return unpack(store,key,r);}
  async function migrerChiffrement(){
    guard();if(!vault()?.required())return;
    for(const store of ['prises','morceaux','saisies','fichiers']){
      const keys=await transaction([store],'readonly',t=>t.objectStore(store).getAllKeys());
      for(const k of keys){
        const value=await transaction([store],'readonly',t=>t.objectStore(store).get(k));
        if(value===undefined||vault().encrypted(value))continue;
        const sealed=await pack(store,k,value);
        await vault().unseal(sealed,context(store,k)); // verify AEAD before replacing original
        await transaction([store],'readwrite',t=>t.objectStore(store).put(sealed,k));
      }
    }
  }
  function supprimer(id) {
    guard();return transaction(['prises', 'morceaux'], 'readwrite', function (t) {
      t.objectStore('prises').delete(id);t.objectStore('morceaux').delete(bornes(id));
    });
  }
  async function debut(id,type){
    const data=await pack('prises',id,{type,fini:false});guard();
    return transaction(['prises','morceaux'],'readwrite',t=>{t.objectStore('morceaux').delete(bornes(id));t.objectStore('prises').put(data,id);});
  }
  function morceau(id,n,blob){return put('morceaux',[id,n],blob);}
  function fin(id,type,fini,secondes){return put('prises',id,{type,fini,secondes});}
  async function lire(id){
    const m=await get('prises',id);if(!m)return null;
    const keys=await transaction(['morceaux'],'readonly',t=>t.objectStore('morceaux').getAllKeys(bornes(id)));
    const parts=await Promise.all(keys.map(k=>get('morceaux',k)));
    if(!parts.length)return null;return {blob:new Blob(parts,{type:m.type}),fini:m.fini,secondes:m.secondes||0};
  }
  function sauvegarderSaisie(id,points){
    guard();const vide=!points?.p?.some(x=>x.trim())&&!points?.r?.trim();
    return vide?transaction(['saisies'],'readwrite',t=>t.objectStore('saisies').delete(id)):put('saisies',id,points);
  }
  function sauvegarderFichier(id,fichier){return put('fichiers',id,fichier);}
  function effacerSaisie(id){guard();return transaction(['saisies','fichiers'],'readwrite',t=>{t.objectStore('saisies').delete(id);t.objectStore('fichiers').delete(id);});}
  async function lireSaisie(id){const [points,fichier]=await Promise.all([get('saisies',id),get('fichiers',id)]);return points||fichier?{points,fichier}:undefined;}
  async function brouillons(){
    guard();
    const [prises,saisies,fichiers]=await Promise.all([
      transaction(['morceaux'],'readonly',t=>t.objectStore('morceaux').getAllKeys()),
      transaction(['saisies'],'readonly',t=>t.objectStore('saisies').getAllKeys()),
      transaction(['fichiers'],'readonly',t=>t.objectStore('fichiers').getAllKeys())
    ]);return new Set([...prises.map(k=>k[0]),...saisies,...fichiers]);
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

  window.neykraVideoCoach = { migrerChiffrement, sauvegarderSaisie, sauvegarderFichier, effacerSaisie, lireSaisie, brouillons, transfererSimple: transfererSimple, debut: debut, morceau: morceau, fin: fin, lire: lire, supprimer: supprimer, transferer: transferer };
}());
