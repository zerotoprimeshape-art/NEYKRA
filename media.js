/* Onglet « Vidéos » : envoi de vidéos d'exécution au coach (actions API media_init, media_liste, media_suppr).
   Le fichier part directement du téléphone vers Google Drive (session d'envoi ouverte par l'API), dans un dossier privé du client. */
(function () {
  'use strict';
  var MAX = 300 * 1024 * 1024;
  var M = { cache: {}, liste: null, charge: false, fichier: null, titre: '', msg: '', ko: false, pct: null, occupe: false, conf: null };

  var st = document.createElement('style');
  st.textContent =
    'nav#tabs:has([data-t="medias"]:not([hidden])){grid-template-columns:repeat(5,minmax(0,1fr))}' +
    'nav#tabs:has([data-t="medias"]:not([hidden])):has([data-t="bilan"]:not([hidden])){grid-template-columns:repeat(6,minmax(0,1fr))}' +
    '.md-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;padding:10px 0;border-bottom:1px solid var(--line)}' +
    '.md-ligne:last-child{border-bottom:0}.md-nom{overflow-wrap:anywhere}' +
    '.md-x{flex:none;width:44px;height:44px;background:none;border:0;border-radius:12px;color:var(--mut);font:700 20px var(--font)}' +
    '.md-barre{height:10px;margin:12px 0 4px;background:var(--card2);border-radius:6px;overflow:hidden}.md-barre i{display:block;height:100%;width:0;background:var(--acc);transition:width .2s}' +
    '.md-champ{width:100%;box-sizing:border-box;padding:10px 12px;min-height:48px;margin:6px 0 10px}' +
    '.md-ligne{flex-wrap:wrap}.md-bas{flex:0 0 100%;display:flex;align-items:center;gap:10px}.md-attente{color:var(--mut);font-size:13px}.md-corr{width:100%;min-height:52px;border:0;border-radius:12px;color:#fff;font:700 16px var(--font);background:#E8731A}.md-corr.vue{background:#2E9E5B}.md-lec{position:fixed;inset:0;z-index:20;background:#000;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}.md-lec video{flex:1;min-height:0;width:100%;background:#000}.md-lec .md-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;color:#fff}.md-lec .md-etat{padding:18px;color:var(--mut);text-align:center}' +
    '.md-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.md-ko{color:#ff6b6b}';
  document.head.appendChild(st);

  var ERREURS = {
    TYPE: 'Ce fichier n’est pas reconnu comme une vidéo.',
    TAILLE: 'Vidéo trop lourde (300 Mo maximum). Filme en 1080p ou raccourcis la vidéo.',
    DRIVE: 'Le stockage est momentanément indisponible. Réessaie dans quelques minutes.',
    ENVOI: 'Envoi interrompu. Reste sur cette page avec l’écran allumé, vérifie ta connexion et réessaie.',
    ACCES: 'Accès refusé : ouvre l’application avec ton lien personnel.'
  };

  function taille(n) {
    n = Number(n) || 0;
    return n >= 1048576 ? (n / 1048576).toFixed(n >= 10485760 ? 0 : 1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(n / 1024)) + ' Ko';
  }
  function quand(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' · ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  function actif() { var b = document.querySelector('#tabs button.on'); return !!b && b.dataset.t === 'medias'; }

  function dessiner(v, esc, api) {
    if (!actif()) return;
    var h = '<h1>Vidéos</h1>';
    h += '<div class="card"><div class="lib" style="margin-bottom:10px">Envoie une vidéo d’exécution à ton coach pour qu’il corrige ta technique. Elle reste privée : seuls toi et ton coach y avez accès.</div>' +
      '<label class="lib" for="md-titre">Exercice et série (facultatif)</label>' +
      '<input class="md-champ" id="md-titre" type="text" maxlength="80" placeholder="Ex. Squat, série 2" value="' + esc(M.titre) + '"' + (M.occupe ? ' disabled' : '') + '>' +
      '<input id="md-fic" type="file" accept="video/*" hidden>' +
      '<button class="s" id="md-choisir" style="width:100%"' + (M.occupe ? ' disabled' : '') + '>' + (M.fichier ? 'Choisir une autre vidéo' : 'Choisir ou filmer une vidéo') + '</button>';
    if (M.fichier) h += '<div class="md-nom" style="margin-top:10px">' + esc(M.fichier.name) + '<br><span class="lib">' + taille(M.fichier.size) + '</span></div>';
    if (M.pct != null) h += '<div class="md-barre"><i id="md-barre" style="width:' + M.pct + '%"></i></div><div class="lib" id="md-pct">Envoi en cours : ' + M.pct + ' % — garde l’écran allumé</div>';
    if (M.msg) h += '<div class="' + (M.ko ? 'md-ko ' : '') + 'lib" style="margin-top:10px">' + esc(M.msg) + '</div>';
    h += '<button class="p" id="md-envoyer" style="width:100%;margin-top:12px"' + (!M.fichier || M.occupe ? ' disabled' : '') + '>' + (M.occupe ? 'Envoi en cours…' : 'Envoyer à mon coach') + '</button></div>';

    h += '<h2>Mes vidéos envoyées</h2><div class="card">';
    if (M.liste == null) h += '<div class="lib">' + (M.charge ? 'Chargement…' : 'Liste indisponible hors ligne.') + '</div>';
    else if (!M.liste.length) h += '<div class="lib">Aucune vidéo envoyée pour le moment.</div>';
    else h += M.liste.map(function (x) {
      var conf = M.conf === x.id;
      var bas = x.corr ? '<div class="md-bas"><button class="md-corr' + (x.vue ? ' vue' : '') + '" data-corr="' + esc(x.corr) + '" data-src="' + esc(x.id) + '">' + (x.vue ? '✓ ' : '') + 'Consulter la correction</button></div>'
        : '<div class="md-bas md-attente">En attente de la correction de ton coach</div>';
      return '<div class="md-ligne"><span class="md-nom">' + esc(x.nom) + '<br><span class="lib">' + esc(quand(x.date)) + ' · ' + taille(x.taille) + '</span></span>' +
        (conf ? '<span class="md-act" style="margin:0;min-width:170px"><button class="s" data-non="1">Annuler</button><button class="p" data-oui="' + esc(x.id) + '">Retirer</button></span>'
          : '<button class="md-x" data-x="' + esc(x.id) + '" aria-label="Retirer cette vidéo" title="Retirer cette vidéo">✕</button>') + bas + '</div>';
    }).join('');
    h += '</div>';
    v.innerHTML = h;

    var t = v.querySelector('#md-titre');
    if (t) t.oninput = function () { M.titre = t.value; };
    var f = v.querySelector('#md-fic'), c = v.querySelector('#md-choisir');
    if (c) c.onclick = function () { f.click(); };
    if (f) f.onchange = function () {
      var x = f.files && f.files[0];
      if (!x) return;
      M.msg = ''; M.ko = false;
      if (x.type && x.type.indexOf('video/') !== 0) { M.fichier = null; M.msg = ERREURS.TYPE; M.ko = true; }
      else if (x.size > MAX) { M.fichier = null; M.msg = ERREURS.TAILLE; M.ko = true; }
      else M.fichier = x;
      dessiner(v, esc, api);
    };
    var e = v.querySelector('#md-envoyer');
    if (e) e.onclick = function () { envoyer(v, esc, api); };
    v.querySelectorAll('[data-corr]').forEach(function (b) { b.onclick = function () { lire(b.dataset.corr, b.dataset.src, v, esc, api); }; });
    v.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { M.conf = b.dataset.x; dessiner(v, esc, api); }; });
    v.querySelectorAll('[data-non]').forEach(function (b) { b.onclick = function () { M.conf = null; dessiner(v, esc, api); }; });
    v.querySelectorAll('[data-oui]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.oui; M.conf = null;
        api({ a: 'media_suppr', id: id }).then(function () { M.liste = (M.liste || []).filter(function (x) { return x.id !== id; }); dessiner(v, esc, api); })
          .catch(function () { M.msg = 'Impossible de retirer cette vidéo pour le moment.'; M.ko = true; dessiner(v, esc, api); });
      };
    });
  }

  function octets(b64) {
    var bin = atob(b64), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  /* Lecteur de correction : la vidéo arrive par morceaux via l'API (jeton du client), jamais par un lien partageable. */
  function lire(corr, src, v, esc, api) {
    var ov = document.createElement('div');
    ov.className = 'md-lec';
    ov.innerHTML = '<div class="md-haut"><b>Correction de ton coach</b><button class="s" id="md-fermer">Fermer</button></div><div class="md-etat" id="md-etat">Chargement de la correction…</div>';
    document.body.appendChild(ov);
    var vivant = true, etat = ov.querySelector('#md-etat');
    ov.querySelector('#md-fermer').onclick = function () { vivant = false; var vd = ov.querySelector('video'); if (vd) vd.pause(); ov.remove(); };
    function montrer(url) {
      if (!vivant) return;
      etat.remove();
      var vd = document.createElement('video');
      vd.controls = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.src = url;
      vd.addEventListener('play', function marquer() {
        vd.removeEventListener('play', marquer);
        api({ a: 'correction_vue', id: src }).catch(function () {});
        (M.liste || []).forEach(function (x) { if (x.id === src) x.vue = true; });
        if (actif()) dessiner(v, esc, api);
      });
      ov.appendChild(vd);
    }
    if (M.cache[corr]) return montrer(M.cache[corr]);
    var parts = [], mime = 'video/mp4';
    (function suite(o) {
      if (!vivant) return;
      api({ a: 'correction_morceau', id: corr, o: o }).then(function (r) {
        parts.push(octets(r.d)); mime = r.mime || mime;
        var fait = o + r.n;
        if (fait < r.total) { etat.textContent = 'Chargement de la correction… ' + Math.round(fait * 100 / r.total) + ' %'; suite(fait); }
        else { M.cache[corr] = URL.createObjectURL(new Blob(parts, { type: mime })); montrer(M.cache[corr]); }
      }).catch(function () { if (vivant) etat.textContent = 'Impossible de charger la correction pour le moment. Ferme et réessaie.'; });
    })(0);
  }

  function barre() {
    var b = document.getElementById('md-barre'), p = document.getElementById('md-pct');
    if (b) b.style.width = M.pct + '%';
    if (p) p.textContent = 'Envoi en cours : ' + M.pct + ' % — garde l’écran allumé';
  }

  function charger(v, esc, api) {
    M.charge = true;
    api({ a: 'media_liste' }).then(function (r) { M.charge = false; M.liste = r.videos || []; if (!M.occupe) dessiner(v, esc, api); })
      .catch(function () { M.charge = false; if (!M.occupe) dessiner(v, esc, api); });
  }

  function fin(v, esc, api, ok, msg) {
    M.occupe = false; M.pct = null; M.msg = msg; M.ko = !ok;
    if (ok) { M.fichier = null; M.titre = ''; }
    dessiner(v, esc, api);
    if (ok) charger(v, esc, api);
  }

  function envoyer(v, esc, api) {
    var f = M.fichier;
    if (!f || M.occupe) return;
    var t = v.querySelector('#md-titre'); if (t) M.titre = t.value;
    M.occupe = true; M.pct = 0; M.msg = ''; M.ko = false;
    dessiner(v, esc, api);
    var type = f.type || 'video/mp4', ext = (f.name.match(/\.([A-Za-z0-9]{2,5})$/) || [])[1] || 'mp4';
    api({ a: 'media_init', titre: M.titre, type: type, taille: f.size, ext: ext }).then(function (r) {
      return new Promise(function (ok, ko) {
        var x = new XMLHttpRequest();
        x.open('PUT', r.url);
        x.setRequestHeader('Content-Type', type);
        x.upload.onprogress = function (e) { if (e.lengthComputable) { M.pct = Math.round(e.loaded * 100 / e.total); barre(); } };
        x.onload = function () { if (x.status >= 200 && x.status < 300) { var id = ''; try { id = JSON.parse(x.responseText).id || ''; } catch (e) {} ok(id); } else ko({ err: 'ENVOI' }); };
        x.onerror = function () { ko({ err: 'ENVOI' }); };
        x.ontimeout = x.onerror;
        x.send(f);
      });
    }).then(function (id) {
      /* Prévient le coach (e-mail sans nom ni contenu). Si l'identifiant n'est pas lisible, on retrouve la vidéo la plus récente. */
      var fini = id ? api({ a: 'media_fin', id: id }) : api({ a: 'media_liste' }).then(function (r) { return r.videos && r.videos[0] ? api({ a: 'media_fin', id: r.videos[0].id }) : null; });
      return fini.catch(function () {}).then(function () { fin(v, esc, api, true, 'Vidéo envoyée à ton coach.'); });
    }).catch(function (er) {
      fin(v, esc, api, false, ERREURS[er && er.err] || 'Envoi impossible pour le moment. Vérifie ta connexion et réessaie.');
    });
  }

  window.rendreMedias = function (v, api, esc) {
    M.conf = null;
    dessiner(v, esc, api);
    if (!M.occupe) charger(v, esc, api);
  };
})();
