/* Envoi d'une vidéo au coach : choix (caméra ou galerie), rognage début/fin, ré-encodage de l'extrait, envoi vers Drive (dossier privé du client).
   Utilisé par le logbook (bouton « Filmer cette série ») et par l'onglet Vidéos. */
(function () {
  'use strict';
  var MAX = 300 * 1024 * 1024;
  var MIMES = ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];

  var st = document.createElement('style');
  st.textContent =
    '.ev{position:fixed;inset:0;z-index:40;background:#0b0c0d;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);overflow:auto}' +
    '.ev-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;color:#fff;flex:none}' +
    '.ev-zone{flex:none;height:42vh;min-height:190px;position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:center;background:#000}' +
    '.ev-zone video{max-width:100%;max-height:100%;background:#000}' +
    '.ev-bas{flex:none;padding:10px 14px 14px;display:grid;gap:10px}' +
    '.ev-ligne{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}' +
    '.ev button{min-height:46px;font:700 15px var(--font);border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--txt);padding:0 14px}' +
    '.ev button.p{background:var(--btn);border-color:var(--btn);color:#fff;min-height:52px;font-size:16px}.ev button:disabled{opacity:.45}' +
    '.ev input[type=range]{width:100%;min-height:36px;padding:0;background:none;border:0}' +
    '.ev input[type=number]{padding:8px 12px;min-height:46px;font-size:16px;width:100%}' +
    '.ev label.cm{display:grid;gap:4px;flex:1;color:var(--mut);font-size:13px}' +
    '.ev-piste{height:16px;background:#2a2d31;border-radius:6px;position:relative;overflow:hidden}.ev-piste i{position:absolute;top:0;bottom:0;background:rgba(255,255,255,.28);border-left:5px solid #2fbf6b;border-right:5px solid #ff5a3c;box-sizing:border-box}.ev button.bd{background:#1f9d55;border-color:#2fbf6b;color:#fff}.ev button.bf{background:#d9482b;border-color:#ff5a3c;color:#fff}.ev input[type=range]{accent-color:#fff}.cd{color:#2fbf6b}.cf{color:#ff5a3c}' +
    '.ev-plage{font-variant-numeric:tabular-nums;color:var(--acc2);font-weight:700;text-align:center;flex:1}' +
    '.ev-barre{height:10px;background:var(--card2);border-radius:6px;overflow:hidden}.ev-barre i{display:block;height:100%;width:0;background:var(--acc)}' +
    '.ev .ko{color:#ff6b6b}';
  document.head.appendChild(st);

  var ERREURS = {
    TYPE: 'Ce fichier n’est pas reconnu comme une vidéo.',
    TAILLE: 'Vidéo trop lourde (300 Mo maximum). Rogne-la davantage pour l’alléger.',
    DRIVE: 'Le stockage est momentanément indisponible. Réessaie dans quelques minutes.',
    ENVOI: 'Envoi interrompu. Reste sur cette page avec l’écran allumé, vérifie ta connexion et réessaie.',
    ACCES: 'Accès refusé : ouvre l’application avec ton lien personnel.'
  };
  function fmt(s) { s = Math.max(0, s || 0); var m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (r < 10 ? '0' : '') + r.toFixed(1); }
  function choisirMime() {
    if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null;
    for (var i = 0; i < MIMES.length; i++) { try { if (MediaRecorder.isTypeSupported(MIMES[i])) return MIMES[i]; } catch (e) {} }
    return '';
  }

  /* Ré-encodage de l'extrait [deb, fin] (lecture en temps réel dans un canvas, enregistrée par MediaRecorder). */
  function reencoder(url, deb, fin, prog) {
    return new Promise(function (ok, ko) {
      var mime = choisirMime();
      if (mime === null) return ko({ err: 'ENC' });
      var v = document.createElement('video'), c = document.createElement('canvas'), ctx = c.getContext('2d'), rec = null, chunks = [], fini = false, minuteur = 0, raf = 0;
      var ac = null, dest = null;
      v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      /* Son d'origine conservé : l'audio de la vidéo est envoyé vers l'enregistreur sans passer par les haut-parleurs. */
      try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) { ac = new AC(); dest = ac.createMediaStreamDestination(); ac.createMediaElementSource(v).connect(dest); } } catch (e) { ac = null; dest = null; }
      v.muted = !dest;
      v.style.cssText = 'position:fixed;width:2px;height:2px;opacity:.01;pointer-events:none;left:0;top:0';
      document.body.appendChild(v);
      function nettoyer() { try { if (ac) ac.close(); } catch (e) {} fini = true; cancelAnimationFrame(raf); clearTimeout(minuteur); try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} v.remove(); }
      function echec() { if (fini) return; try { if (rec && rec.state !== 'inactive') { rec.onstop = null; rec.stop(); } } catch (e) {} nettoyer(); ko({ err: 'ENC' }); }
      function lancer() {
        if (fini || rec) return;
        var flux = c.captureStream(30);
        if (dest) { try { if (ac.state === 'suspended') ac.resume(); dest.stream.getAudioTracks().forEach(function (t) { flux.addTrack(t); }); } catch (e) {} }
        try { rec = new MediaRecorder(flux, mime ? { mimeType: mime, videoBitsPerSecond: 4000000 } : { videoBitsPerSecond: 4000000 }); }
        catch (e) { try { rec = new MediaRecorder(flux); } catch (e2) { return echec(); } }
        rec.onerror = echec;
        rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
        rec.onstop = function () {
          var type = (rec.mimeType || mime || 'video/mp4');
          nettoyer();
          var b = new Blob(chunks, { type: type });
          if (!b.size) return ko({ err: 'ENC' });
          ok({ blob: b, type: type.split(';')[0] });
        };
        rec.start();
        var t0 = Date.now();
        v.play().catch(function () { v.muted = true; v.play().catch(echec); });
        (function boucle() {
          if (fini) return;
          try { ctx.drawImage(v, 0, 0, c.width, c.height); } catch (e) {}
          var p = Math.min(1, Math.max(0, (v.currentTime - deb) / Math.max(0.1, fin - deb)));
          prog(Math.round(p * 100));
          if ((Date.now() - t0) / 1000 > (fin - deb) * 2.5 + 8) return echec();
          if (v.currentTime >= fin - 0.03 || v.ended) { try { v.pause(); } catch (e) {} setTimeout(function () { try { rec.stop(); } catch (e) { echec(); } }, 150); return; }
          raf = requestAnimationFrame(boucle);
        })();
      }
      v.addEventListener('error', echec);
      v.addEventListener('loadedmetadata', function () {
        var vw = v.videoWidth || 720, vh = v.videoHeight || 1280, s = Math.min(1, 1920 / Math.max(vw, vh));
        c.width = Math.max(2, Math.round(vw * s / 2) * 2); c.height = Math.max(2, Math.round(vh * s / 2) * 2);
        var depart = false;
        function go() { if (depart) return; depart = true; setTimeout(lancer, 120); }
        v.addEventListener('seeked', go, { once: true });
        try { v.currentTime = deb > 0.05 ? deb : 0.001; } catch (e) { go(); }
        setTimeout(go, 2000);
      });
      minuteur = setTimeout(echec, ((fin - deb) * 3 + 40) * 1000);
      v.src = url;
    });
  }

  function reprendre(envoi, api, prog) {
    return window.NK_ENVOIS.envoyer(envoi, {
      init: function (e) { return api({ a: 'media_init', info: e.info, type: e.type, taille: e.taille, ext: e.ext }); },
      fin: function (e) { return api({ a: 'media_fin', id: e.fichier }); }
    }, prog);
  }
  window.NK_VIDEO_CLIENT = { reprendre: reprendre };

  window.envoyerVideo = function (o) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'video/*'; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.onchange = function () { var f = inp.files && inp.files[0]; inp.remove(); if (f) rogner(f, o); };
    inp.addEventListener('cancel', function () { inp.remove(); });
    inp.click();
  };

  function rogner(f, o) {
    var inf0 = (o.info && o.info()) || {};
    var avecSerie = !!inf0.serie;
    var url = URL.createObjectURL(f);
    var D = { dur: 0, deb: 0, fin: 0, occupe: false, entier: false, boucle: 0 };
    var ov = document.createElement('div');
    ov.className = 'ev';
    ov.innerHTML =
      '<div class="ev-haut"><button id="ev-x">Annuler</button><b>Rogne ta vidéo</b><span style="width:70px"></span></div>' +
      '<div class="ev-zone"><video id="ev-v" playsinline preload="auto"></video></div>' +
      '<div class="ev-bas">' +
        '<div class="lib">Avance jusqu’au début de ton exécution, appuie sur « Début ici », puis fais pareil pour la fin avec « Fin ici ». Ton coach ne verra que l’extrait.</div>' +
        '<input type="range" id="ev-pos" min="0" max="1000" value="0">' +
        '<div class="ev-piste"><i id="ev-sel"></i></div>' +
        '<div class="ev-ligne"><button id="ev-deb" class="bd">▶| Début ici</button><span class="ev-plage" id="ev-plage"></span><button id="ev-fin" class="bf">Fin ici |■</button></div>' +
        '<div class="ev-ligne"><button id="ev-lire" style="flex:1">▶ Voir l’extrait</button></div>' +
        (avecSerie ? '<div class="ev-ligne"><label class="cm">Répétitions<input id="ev-reps" type="number" inputmode="numeric" min="0" max="200" value="' + (inf0.reps == null ? '' : inf0.reps) + '"></label><label class="cm">Charge (kg)<input id="ev-kg" type="number" inputmode="decimal" step="0.25" min="0" value="' + (inf0.kg == null ? '' : inf0.kg) + '"></label></div>' : '') +
        '<div class="lib" id="ev-msg" role="status"></div>' +
        '<div class="ev-barre" id="ev-barre" hidden><i id="ev-bi"></i></div>' +
        '<button class="s" id="ev-entier" hidden>Envoyer la vidéo entière</button>' +
        '<button class="p" id="ev-envoi">Envoyer à mon coach</button>' +
        '<button id="ev-dl">Télécharger la vidéo</button>' +
        '<button class="p" id="ev-save" hidden>Enregistrer la vidéo prête</button>' +
        '<div class="lib">Télécharger te permet de garder la vidéo ou de la publier toi-même. Sur iPhone, choisis « Enregistrer la vidéo » dans le menu qui s’ouvre pour la retrouver dans ta galerie.</div>' +
      '</div>';
    document.body.appendChild(ov);
    var $ = function (s) { return ov.querySelector(s); };
    var vd = $('#ev-v');
    vd.muted = true; vd.setAttribute('muted', ''); vd.src = url + '#t=0.001';
    var tPeint = 0;
    function peindre() { clearTimeout(tPeint); tPeint = setTimeout(function () { if (D.boucle) return; var p; try { p = vd.play(); } catch (e) {} if (p && p.then) p.then(function () { vd.pause(); }).catch(function () {}); }, 150); }

    function msg(t, ko) { var m = $('#ev-msg'); m.textContent = t || ''; m.className = ko ? 'ko' : 'lib'; }
    function maj() {
      var d = D.dur || 0;
      $('#ev-plage').innerHTML = d ? '<span class="cd">' + fmt(D.deb) + '</span> → <span class="cf">' + fmt(D.fin) + '</span> (' + fmt(D.fin - D.deb) + ')' : 'Chargement…';
      var sv = $('#ev-save'); if (sv) sv.hidden = true;
      var s = $('#ev-sel'); if (d) { s.style.left = (D.deb / d * 100) + '%'; s.style.width = ((D.fin - D.deb) / d * 100) + '%'; }
    }
    vd.addEventListener('loadedmetadata', function () {
      D.dur = isFinite(vd.duration) ? vd.duration : 0; D.fin = D.dur; maj();
      try { vd.currentTime = 0.001; } catch (e) {}
      peindre();
      if (!D.dur) msg('Durée de la vidéo illisible : elle sera envoyée en entier.', true);
      else if (f.size > MAX) msg('Fichier de plus de 300 Mo. NEYKRA le compressera à l’envoi. Tu peux aussi garder seulement ta série pour accélérer la préparation.', false);
      else if (Math.max(vd.videoWidth, vd.videoHeight) > 1920) msg('Vidéo 4K prête. Envoie-la entière pour conserver la définition d’origine, ou rogne-la pour un envoi en 1080p.', false);
    });
    vd.addEventListener('error', function () { msg('Impossible de lire cette vidéo sur cet appareil. Choisis-en une autre.', true); $('#ev-envoi').disabled = true; });
    vd.addEventListener('timeupdate', function () { if (D.dur && document.activeElement !== $('#ev-pos')) $('#ev-pos').value = Math.round(vd.currentTime / D.dur * 1000); });
    var enSaut = false, saut = null, tSaut = 0;
    function aller(t) { if (enSaut) { saut = t; return; } enSaut = true; clearTimeout(tSaut); tSaut = setTimeout(function () { enSaut = false; }, 900); try { vd.currentTime = t; } catch (e) { enSaut = false; } }
    vd.addEventListener('seeked', function () { enSaut = false; clearTimeout(tSaut); if (saut != null) { var p = saut; saut = null; aller(p); } });
    $('#ev-pos').oninput = function () { if (D.dur) { vd.pause(); aller(this.value / 1000 * D.dur); peindre(); } };
    $('#ev-deb').onclick = function () {
      if (!D.dur) return;
      var t = vd.currentTime;
      if (t > D.fin - 0.5) { if (t < D.dur - 0.5) { D.fin = D.dur; } else { msg('Tu es à ' + fmt(t) + ', trop près de la fin de la vidéo : recule avec la barre, puis appuie sur « Début ici ».', true); return; } }
      D.deb = Math.max(0, t); msg('Début placé à ' + fmt(D.deb) + '.'); maj();
    };
    $('#ev-fin').onclick = function () {
      if (!D.dur) return;
      var t = vd.currentTime;
      if (t < D.deb + 0.5) { msg('Tu es à ' + fmt(t) + ', le début est déjà à ' + fmt(D.deb) + ' : avance avec la barre jusqu’à la fin de ton exécution, puis appuie sur « Fin ici ».', true); return; }
      D.fin = Math.min(D.dur, t); msg('Fin placée à ' + fmt(D.fin) + '.'); maj();
    };
    function arreterLecture() { clearInterval(D.boucle); D.boucle = 0; vd.pause(); $('#ev-lire').textContent = '▶ Voir l’extrait'; }
    $('#ev-lire').onclick = function () {
      if (!D.dur) return;
      if (D.boucle) return arreterLecture();
      vd.currentTime = D.deb; vd.play().catch(function () {});
      $('#ev-lire').textContent = '❚❚ Arrêter';
      D.boucle = setInterval(function () { if (vd.currentTime >= D.fin - 0.03) { vd.currentTime = D.deb; } }, 40);
    };

    function fermer() { clearInterval(D.boucle); try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch (e) {} URL.revokeObjectURL(url); ov.remove(); }
    $('#ev-x').onclick = function () { if (D.occupe || (D.envoi && !D.envoi.local && !window.confirm('Le stockage local est indisponible. Fermer fera perdre cette reprise. Fermer quand même ?'))) return; fermer(); };

    function bloquer(oui) {
      ['#ev-envoi', '#ev-dl', '#ev-save', '#ev-x', '#ev-deb', '#ev-fin', '#ev-lire', '#ev-entier'].forEach(function (s) { var b = $(s); if (b) b.disabled = oui; });
      $('#ev-pos').disabled = oui;
    }
    function estEntier() { return D.entier || !D.dur || (D.deb < 0.2 && D.fin > D.dur - 0.2); }
    /* Fichier à envoyer ou à télécharger : la vidéo d'origine, ou l'extrait rogné (ré-encodé une seule fois par plage). */
    function preparer(pourEnvoi) {
      var ext0 = (f.name.match(/\.([A-Za-z0-9]{2,5})$/) || [])[1] || 'mp4';
      var lourd = pourEnvoi && f.size > MAX && D.dur;
      if (estEntier() && !lourd) return Promise.resolve({ blob: f, type: (f.type && f.type.indexOf('video/') === 0) ? f.type : 'video/mp4', ext: ext0, entier: true });
      var deb = estEntier() ? 0 : D.deb, fin = estEntier() ? D.dur : D.fin, cle = deb + '-' + fin;
      if (D.cache && D.cache.cle === cle) return Promise.resolve(D.cache.res);
      msg((estEntier() ? 'Compression de ta vidéo (fichier lourd)' : 'Préparation de ton extrait') + '… (' + fmt(fin - deb) + ', laisse l’écran allumé)');
      return reencoder(url, deb, fin, function (p) { $('#ev-bi').style.width = p + '%'; }).then(function (r) {
        var res = { blob: r.blob, type: r.type, ext: /webm/.test(r.type) ? 'webm' : 'mp4' };
        D.cache = { cle: cle, res: res };
        return res;
      });
    }
    function nomFichier(ext) {
      var inf = (o.info && o.info()) || {};
      var b = ['NEYKRA', inf.exo, inf.serie ? 'serie ' + inf.serie : ''].filter(Boolean).join(' - ').replace(/[^\wÀ-ɏ .-]/g, '').trim().slice(0, 80);
      return (b || 'NEYKRA video') + '.' + ext;
    }
    function lienTelechargement(blob, nom) {
      var u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
      msg('Vidéo téléchargée.');
    }
    /* Menu de partage du téléphone (« Enregistrer la vidéo », Instagram…) si disponible, sinon téléchargement classique. */
    function donner(r) {
      var nom = nomFichier(r.ext), fic = null;
      try { fic = new File([r.blob], nom, { type: r.type }); } catch (e) {}
      if (fic && navigator.share && navigator.canShare && navigator.canShare({ files: [fic] })) {
        navigator.share({ files: [fic] }).then(function () { msg('Vidéo prête : si tu l’as enregistrée, elle est dans ta galerie.'); })
          .catch(function (e) { if (!e || e.name !== 'AbortError') lienTelechargement(r.blob, nom); });
      } else lienTelechargement(r.blob, nom);
    }
    function telecharger() {
      if (D.occupe) return;
      if (estEntier()) { preparer().then(donner); return; }
      D.occupe = true; arreterLecture(); bloquer(true);
      $('#ev-barre').hidden = false; $('#ev-bi').style.width = '0%';
      preparer().then(function () {
        D.occupe = false; bloquer(false); $('#ev-barre').hidden = true;
        msg('Ton extrait est prêt : appuie sur « Enregistrer la vidéo prête ».');
        var sv = $('#ev-save'); sv.hidden = false;
      }).catch(function () {
        D.occupe = false; bloquer(false); $('#ev-barre').hidden = true;
        msg('Impossible de préparer l’extrait sur cet appareil. Tu peux télécharger la vidéo entière en remettant le début et la fin aux extrémités.', true);
      });
    }

    function envoyer() {
      if (D.occupe) return;
      D.occupe = true; arreterLecture();
      bloquer(true); $('#ev-entier').hidden = true;
      var bar = $('#ev-barre'); bar.hidden = false; $('#ev-bi').style.width = '0%';
      var reps = $('#ev-reps') ? $('#ev-reps').value : '', kg = $('#ev-kg') ? $('#ev-kg').value : '';
      var pret = D.envoi ? Promise.resolve(D.envoi) : preparer(true).then(async function (r) {
        if (r.blob.size > MAX) throw { err: 'TAILLE' };
        var inf = (o.info && o.info()) || {};
        if (avecSerie) { inf.reps = reps; inf.kg = kg; }
        var portee = await window.NK_ENVOIS.portee('client', o.compte);
        var id = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
        D.envoi = await window.NK_ENVOIS.garder({ id: id, portee: portee }, {
          info: inf, ext: r.ext, type: r.type, blob: r.blob, taille: r.blob.size, date: new Date().toISOString(),
          nom: nomFichier(r.ext), etat: 'echec'
        });
        return D.envoi;
      });
      pret.then(function (e) {
        return reprendre(e, o.api, function (p) {
          $('#ev-bi').style.width = p + '%';
          msg(p === 99 ? 'Vérification de la réception…' : 'Envoi en cours · ' + p + ' %' +
            (e.local ? '' : ' · Garde cette page ouverte, stockage local indisponible.'));
        }).then(function () {
          if (avecSerie && o.maj) o.maj(e.info.kg, e.info.reps);
        });
      }).then(function () {
        fermer(); if (o.fin) o.fin();
      }).catch(function (er) {
        D.occupe = false;
        bloquer(false); $('#ev-barre').hidden = true;
        if (D.envoi) {
          $('#ev-envoi').textContent = 'Réessayer';
          ['#ev-deb', '#ev-fin', '#ev-pos', '#ev-reps', '#ev-kg'].forEach(function (sel) { if ($(sel)) $(sel).disabled = true; });
          if (D.envoi.erreur === 'SESSION') {
            $('#ev-envoi').disabled = true;
            msg('La session a expiré. Vérifie dans Corrections si la vidéo est arrivée avant de créer un nouvel envoi.', true);
            return;
          }
        }
        if (er && er.err === 'ENC') {
          if (f.size > MAX) msg('La préparation a échoué. Sélectionne un extrait plus court ou compresse la vidéo sur ton téléphone avant de réessayer.', true);
          else { msg('Impossible de rogner sur cet appareil. Tu peux envoyer la vidéo entière : ton coach avancera lui-même au bon moment.', true); var be = $('#ev-entier'); be.hidden = false; be.disabled = false; }
        }
        else msg((ERREURS[er && er.err] || 'Envoi échoué. Vérifie ta connexion et réessaie.') +
          (D.envoi ? (D.envoi.local ? ' Tu peux reprendre depuis Corrections après fermeture.' : ' Garde cette page ouverte pour reprendre.') : ''), true);
      });
    }
    $('#ev-envoi').onclick = envoyer;
    $('#ev-dl').onclick = telecharger;
    $('#ev-save').onclick = function () { if (D.cache) donner(D.cache.res); };
    $('#ev-entier').onclick = function () { D.entier = true; envoyer(); };
    maj();
  }
})();
