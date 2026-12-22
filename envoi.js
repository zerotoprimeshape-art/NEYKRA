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
    TAILLE: 'Vidéo trop lourde (300 Mo maximum). Rogne-la dans l’app Photos de ton téléphone.',
    DRIVE: 'Le stockage est momentanément indisponible. Réessaie dans quelques minutes.',
    RGPD_IMAGES: 'Vidéo non envoyée : ton accord pour les photos et vidéos est nécessaire.',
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
      var ac = null, dest = null, sonde = document.createElement('canvas'), sctx = null, derniere = null, derniereT = 0, dernierTest = 0, dernierKick = 0, prevT = 0, blocTotal = 0, kicks = 0;
      sonde.width = 16; sonde.height = 16; try { sctx = sonde.getContext('2d', { willReadFrequently: true }); } catch (e) {}
      v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto';
      /* Son d'origine conservé : l'audio de la vidéo est envoyé vers l'enregistreur sans passer par les haut-parleurs. */
      try { var AC = window.AudioContext || window.webkitAudioContext; if (AC) { ac = new AC(); dest = ac.createMediaStreamDestination(); ac.createMediaElementSource(v).connect(dest); } } catch (e) { ac = null; dest = null; }
      v.muted = !dest;
      /* Élément réellement « visible » pour le navigateur (sinon iPhone cesse de livrer les images après quelques secondes) ; il reste caché derrière l'écran d'envoi. */
      v.style.cssText = 'position:fixed;width:160px;height:90px;opacity:1;pointer-events:none;left:0;top:0;z-index:1';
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
        derniereT = prevT = Date.now();
        (function boucle() {
          if (fini) return;
          try { ctx.drawImage(v, 0, 0, c.width, c.height); } catch (e) {}
          /* Surveillance : si l'image ne change plus alors que la lecture avance (image figée), on relance la lecture ; si ça dure, on refuse ce fichier. */
          var maintenant = Date.now();
          if (sctx && maintenant - dernierTest >= 250) {
            dernierTest = maintenant;
            try {
              sctx.drawImage(c, 0, 0, 16, 16);
              var d = sctx.getImageData(0, 0, 16, 16).data, h = 0, k;
              for (k = 0; k < d.length; k += 4) h = (h * 31 + d[k] + d[k + 1] * 3 + d[k + 2] * 7) | 0;
              if (h !== derniere) { derniere = h; derniereT = maintenant; }
              else if (!v.paused && maintenant - derniereT > 1500) {
                blocTotal += maintenant - prevT;
                if (maintenant - dernierKick > 1500) { dernierKick = maintenant; kicks++; try { v.pause(); v.play().catch(function () {}); } catch (e) {} }
              }
            } catch (e) { sctx = null; }
          }
          prevT = maintenant;
          var p = Math.min(1, Math.max(0, (v.currentTime - deb) / Math.max(0.1, fin - deb)));
          prog(Math.round(p * 100));
          if ((Date.now() - t0) / 1000 > (fin - deb) * 2.5 + 8) return echec();
          if (v.currentTime >= fin - 0.03 || v.ended) {
            try { v.pause(); } catch (e) {}
            if (blocTotal > Math.max(3000, (fin - deb) * 250)) return echec();
            setTimeout(function () { try { rec.stop(); } catch (e) { echec(); } }, 150); return;
          }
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

  window.envoyerVideo = function (o) {
    var inp = document.createElement('input');
    inp.type = 'file'; inp.accept = 'video/*'; inp.style.display = 'none';
    document.body.appendChild(inp);
    inp.onchange = function () { var f = inp.files && inp.files[0]; inp.remove(); if (f) rogner(f, o); };
    inp.addEventListener('cancel', function () { inp.remove(); });
    inp.click();
  };

  function rogner(f, o) {
    var compteV4=window.NK4?.owner(); var inf0 = (o.info && o.info()) || {};
    var avecSerie = !!inf0.serie;
    var url = URL.createObjectURL(f);
    var D = { dur: 0, deb: 0, fin: 0, occupe: false, entier: false, boucle: 0 };
    var ov = document.createElement('div');
    ov.className = 'ev';
    ov.innerHTML =
      '<div class="ev-haut"><button id="ev-x">Annuler</button><b>Envoyer ta vidéo</b><span style="width:70px"></span></div>' +
      '<div class="ev-zone"><video id="ev-v" playsinline preload="auto"></video></div>' +
      '<div class="ev-bas">' +
        '<div class="lib">Rogne ta vidéo dans l’app Photos de ton téléphone avant de l’envoyer (3 minutes maximum). Elle est envoyée telle quelle, sans modification.</div>' +
        '<div hidden>' +
        '<input type="range" id="ev-pos" min="0" max="1000" value="0">' +
        '<div class="ev-piste"><i id="ev-sel"></i></div>' +
        '<div class="ev-ligne"><button id="ev-deb" class="bd">▶| Début ici</button><span class="ev-plage" id="ev-plage"></span><button id="ev-fin" class="bf">Fin ici |■</button></div>' +
        '<div class="ev-ligne"><button id="ev-lire" style="flex:1">▶ Voir l’extrait</button></div>' +
        '</div>' +
        (avecSerie ? '<div class="ev-ligne"><label class="cm">Répétitions<input id="ev-reps" type="number" inputmode="numeric" min="0" max="200" value="' + (inf0.reps == null ? '' : inf0.reps) + '"></label><label class="cm">Charge (kg)<input id="ev-kg" type="number" inputmode="decimal" step="0.25" min="0" value="' + (inf0.kg == null ? '' : inf0.kg) + '"></label></div>' : '') +
        '<div class="lib" id="ev-msg"></div>' +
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
      if (D.dur > 185 || f.size > MAX) { msg(D.dur > 185 ? 'Vidéo trop longue (3 minutes maximum) : rogne-la dans l’app Photos de ton téléphone, puis recommence.' : 'Vidéo trop lourde (300 Mo maximum) : rogne-la dans l’app Photos de ton téléphone, puis recommence.', true); $('#ev-envoi').disabled = true; var dl0 = $('#ev-dl'); if (dl0) dl0.disabled = true; }
      else if (!D.dur) msg('Durée de la vidéo illisible : elle sera envoyée en entier.', true);
      else if (f.size > MAX) msg('Fichier de plus de 300 Mo. NEYKRA le compressera à l’envoi. Tu peux aussi garder seulement ta série pour accélérer la préparation.', false);
      else if (Math.max(vd.videoWidth, vd.videoHeight) > 1920) msg('Vidéo 4K prête : elle sera envoyée telle quelle, en pleine définition.', false);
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
    $('#ev-x').onclick = function () { if (D.occupe) return; fermer(); };

    function finaliserEnvoi(id) {
      if (!id) throw { err:'CONFIRMATION' };
      D.envoiId = id;
      return o.api({ a:'media_fin', id:id }).then(function(r){if(compteV4&&compteV4===window.NK4?.owner())window.NK4.action('video',{id:String(id),exercice:window.NK4.norm(inf0.exo),envoyeeAuCoach:true},compteV4);return r;}).catch(function () { throw { err:'CONFIRMATION' }; });
    }
    function televerser(blob, type, ext, inf) {
      if (D.envoiId) return finaliserEnvoi(D.envoiId);
      return o.api({ a: 'media_init', info: inf, type: type, taille: blob.size, ext: ext }).then(function (r) {
        return new Promise(function (ok, ko) {
          var x = new XMLHttpRequest();
          x.open('PUT', r.url); x.setRequestHeader('Content-Type', type);
          x.upload.onprogress = function (e) { if (e.lengthComputable) { var p = Math.round(e.loaded * 100 / e.total); $('#ev-bi').style.width = p + '%'; msg('Envoi en cours : ' + p + ' % — garde l’écran allumé'); } };
          x.onload = function () { if (x.status >= 200 && x.status < 300) { var id = ''; try { id = JSON.parse(x.responseText).id || ''; } catch (e) {} ok(id); } else ko({ err: 'ENVOI' }); };
          x.onerror = function () { ko({ err: 'ENVOI' }); };
          x.send(blob);
        });
      }).then(function (id) {
        if (id) return finaliserEnvoi(id);
        return o.api({ a:'media_liste' }).then(function (r) { return finaliserEnvoi(r.videos?.[0]?.id); });
      });
    }

    /* Écran de réussite : coche verte animée, message et son. */
    function reussite() {
      clearInterval(D.boucle); try { vd.pause(); vd.removeAttribute('src'); vd.load(); } catch (e) {}
      var st2 = document.createElement('style');
      st2.textContent = '.ev-ok{margin:auto;text-align:center;padding:28px;color:#fff;max-width:420px;font-family:Manrope,system-ui,sans-serif}.ev-ok svg{width:132px;height:132px;display:block;margin:0 auto 18px}.ev-ok circle{fill:rgba(47,191,107,.12);stroke:#2fbf6b;stroke-width:4;stroke-dasharray:289;stroke-dashoffset:289;animation:evc .7s ease-out forwards}.ev-ok path{fill:none;stroke:#2fbf6b;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:70;stroke-dashoffset:70;animation:evc .5s .55s ease-out forwards}.ev-ok h2{margin:0 0 10px;font-size:24px;font-weight:800;opacity:0;animation:evt .5s 1s forwards}.ev-ok p{margin:0 0 22px;color:#c3cbd6;font-size:16px;line-height:1.5;opacity:0;animation:evt .5s 1.2s forwards}.ev-ok button{opacity:0;animation:evt .5s 1.5s forwards;width:100%}@keyframes evc{to{stroke-dashoffset:0}}@keyframes evt{to{opacity:1}}';
      ov.appendChild(st2);
      [].slice.call(ov.children).forEach(function (n) { if (n !== st2) n.remove(); });
      var w = document.createElement('div'); w.className = 'ev-ok';
      w.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><path d="M30 52 L45 67 L71 36"/></svg><h2>Vidéo envoyée ✓</h2><p>Ton coach a bien reçu ta vidéo. Ta correction te sera envoyée dans les plus brefs délais.</p><button class="p" id="ev-ok">Parfait</button>';
      ov.appendChild(w);
      if (window.NK_SON) window.NK_SON.jouer('envoye');
      $('#ev-ok').onclick = function () { URL.revokeObjectURL(url); ov.remove(); if (o.fin) o.fin(); };
    }
    /* Animation d'envoi : une lettre part vers une boîte aux lettres pendant le téléversement. */
    function scene() {
      var cache = [], bas = $('.ev-bas');
      [$('.ev-haut'), $('.ev-zone')].forEach(function (e) { if (e) { cache.push([e, e.style.display]); e.style.display = 'none'; } });
      [].slice.call(bas.children).forEach(function (e) { if (e.id !== 'ev-msg' && e.id !== 'ev-barre') { cache.push([e, e.style.display]); e.style.display = 'none'; } });
      var s3 = document.createElement('style');
      s3.textContent = '@keyframes evEnv{0%{transform:translate(-125px,34px) rotate(-14deg) scale(1);opacity:0}15%{opacity:1}68%{transform:translate(72px,-4px) rotate(0) scale(.92);opacity:1}86%{transform:translate(98px,-4px) rotate(0) scale(.5);opacity:0}100%{transform:translate(98px,-4px) scale(.5);opacity:0}}@keyframes evFlag{0%,66%{transform:rotate(0)}80%,100%{transform:rotate(-72deg)}}.ev-sc{margin:auto auto 0;text-align:center;padding:20px 20px 4px;color:#fff;font-family:Manrope,system-ui,sans-serif}.ev-sc .zn{position:relative;width:260px;height:150px;margin:0 auto 10px;overflow:hidden}.ev-sc .env{position:absolute;left:50%;top:50px;margin-left:-23px;width:46px;height:32px;animation:evEnv 2.3s ease-in-out infinite}.ev-sc .fl{transform-origin:236px 62px;animation:evFlag 2.3s ease-in-out infinite}.ev-sc h2{font-size:20px;margin:6px 0 2px}.ev-sc p{color:#aeb7c2;font-size:14px;margin:0}';
      var w = document.createElement('div'); w.className = 'ev-sc';
      w.innerHTML = '<div class="zn"><svg viewBox="0 0 260 150" width="260" height="150" aria-hidden="true"><rect x="206" y="92" width="8" height="58" fill="#2a2f35"/><rect x="170" y="48" width="80" height="46" rx="22" fill="#1d2228" stroke="#0770F9" stroke-width="2.5"/><rect x="186" y="66" width="46" height="5" rx="2.5" fill="#0770F9"/><g class="fl"><rect x="234" y="40" width="4" height="24" fill="#0770F9"/><rect x="226" y="40" width="12" height="9" rx="2" fill="#0770F9"/></g></svg><svg class="env" viewBox="0 0 46 32" aria-hidden="true"><rect x="1.5" y="1.5" width="43" height="29" rx="4" fill="#f4f7fb" stroke="#0770F9" stroke-width="2"/><path d="M3 5 L23 20 L43 5" fill="none" stroke="#0770F9" stroke-width="2" stroke-linejoin="round"/></svg></div><h2>Ta vidéo part chez ton coach…</h2><p>Garde l’écran allumé jusqu’à la fin.</p>';
      bas.parentNode.insertBefore(s3, bas); bas.parentNode.insertBefore(w, bas);
      var lettre = w.querySelector('.env'), minuteur;
      function bruitage() {
        window.NK_SON?.jouerSiActif?.('facteurEnvol');
        minuteur = setTimeout(function () { window.NK_SON?.jouerSiActif?.('facteurLettre'); }, 1820);
      }
      lettre.addEventListener('animationstart', bruitage);
      lettre.addEventListener('animationiteration', bruitage);
      return function () {
        clearTimeout(minuteur);
        lettre.removeEventListener('animationstart', bruitage);
        lettre.removeEventListener('animationiteration', bruitage);
        s3.remove(); w.remove(); cache.forEach(function (x) { x[0].style.display = x[1]; });
      };
    }
    function bloquer(oui) {
      ['#ev-envoi', '#ev-dl', '#ev-save', '#ev-x', '#ev-deb', '#ev-fin', '#ev-lire', '#ev-entier'].forEach(function (s) { var b = $(s); if (b) b.disabled = oui; });
      $('#ev-pos').disabled = oui;
    }
    function estEntier() { return true; }
    /* Fichier à envoyer ou à télécharger : la vidéo d'origine, ou l'extrait rogné (ré-encodé une seule fois par plage). */
    function preparer(pourEnvoi) {
      var ext0 = (f.name.match(/\.([A-Za-z0-9]{2,5})$/) || [])[1] || 'mp4';
      var lourd = false;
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
      window.NK_SON?.preparer?.();
      D.occupe = true; arreterLecture();
      bloquer(true); $('#ev-entier').hidden = true; var fs = scene();
      var bar = $('#ev-barre'); bar.hidden = false; $('#ev-bi').style.width = '0%';
      preparer(true).then(function (r) {
        if (r.blob.size > MAX) throw { err: 'TAILLE' };
        var inf = (o.info && o.info()) || {};
        var er = $('#ev-reps'), ek = $('#ev-kg'), reps = er ? er.value : '', kg = ek ? ek.value : '';
        if (er) { inf.reps = reps; inf.kg = kg; }
        $('#ev-bi').style.width = '0%'; msg('Envoi en cours…');
        return televerser(r.blob, r.type, r.ext, inf).then(function () { if (avecSerie && o.maj) o.maj(kg, reps); });
      }).then(function () {
        fs(); reussite();
      }).catch(function (er) {
        D.occupe = false; fs();
        bloquer(false); $('#ev-barre').hidden = true;
        if (er?.err === 'CONFIRMATION') {
          msg(D.envoiId ? 'Vidéo transférée. Réessaie pour confirmer sa réception.' : 'Réception à vérifier dans Corrections avant de renvoyer la vidéo.', true);
        } else if (er && er.err === 'ENC') {
          if (f.size > MAX) msg('La préparation a échoué. Sélectionne un extrait plus court ou compresse la vidéo sur ton téléphone avant de réessayer.', true);
          else { msg('Impossible de rogner sur cet appareil. Tu peux envoyer la vidéo entière : ton coach avancera lui-même au bon moment.', true); var be = $('#ev-entier'); be.hidden = false; be.disabled = false; }
        }
        else msg(ERREURS[er && er.err] || 'Envoi impossible pour le moment. Vérifie ta connexion et réessaie.', true);
      });
    }
    $('#ev-envoi').onclick = envoyer;
    $('#ev-dl').onclick = telecharger;
    $('#ev-save').onclick = function () { if (D.cache) donner(D.cache.res); };
    $('#ev-entier').onclick = function () { D.entier = true; envoyer(); };
    maj();
  }
})();
