/* Onglet « Corrections » : liste des vidéos envoyées depuis le logbook et lecture des corrections du coach (actions API media_liste, media_suppr, correction_morceau, correction_vue).
   L'envoi lui-même est dans envoi.js. */
(function () {
  'use strict';
  var MAX = 120 * 1024 * 1024;
  var M = { cache: {}, liste: null, charge: false, fichier: null, titre: '', msg: '', ko: false, pct: null, occupe: false, conf: null };

  var st = document.createElement('style');
  st.textContent =
    '.md-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;padding:10px 0;border-bottom:1px solid var(--line)}' +
    '.md-ligne:last-child{border-bottom:0}.md-nom{overflow-wrap:anywhere}' +
    '.md-x{flex:none;width:44px;height:44px;background:none;border:0;border-radius:12px;color:var(--mut);font:700 20px var(--font)}' +
    '.md-barre{height:10px;margin:12px 0 4px;background:var(--card2);border-radius:6px;overflow:hidden}.md-barre i{display:block;height:100%;width:0;background:var(--acc);transition:width .2s}' +
    '.md-champ{width:100%;box-sizing:border-box;padding:10px 12px;min-height:48px;margin:6px 0 10px}' +
    '.md-ligne{flex-wrap:wrap}.md-bas{flex:0 0 100%;display:flex;align-items:center;gap:10px}.md-attente{color:var(--mut);font-size:13px}.md-corr{width:100%;min-height:52px;border:0;border-radius:12px;color:#fff;font:700 16px var(--font);background:#E8731A}.md-corr.vue{background:#2E9E5B}.md-lec{position:fixed;inset:0;z-index:20;background:#000;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}.md-lec video{flex:1;min-height:0;width:100%;background:#000}.md-lec .md-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;color:#fff}.md-lec .md-etat{padding:18px;color:var(--mut);text-align:center}' +
    '.md-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.md-ko{color:#ff6b6b}' +
    '.md-pts{flex:0 0 100%;box-sizing:border-box;margin:8px 0;padding:8px 12px;border-radius:10px;background:var(--card2);font-size:14px;line-height:1.4;white-space:pre-line}.md-pts ol{margin:4px 0 0 18px;padding:0;white-space:normal}.md-pts b{color:var(--acc2)}' +
    '.corr-new{background:#E8731A;color:#fff;border-radius:99px;padding:1px 8px;font-size:11px;font-weight:700;margin-left:6px}';
  document.head.appendChild(st);

  var ERREURS = {
    TYPE: 'Ce fichier n’est pas reconnu comme une vidéo.',
    TAILLE: 'Vidéo trop lourde (120 Mo maximum). Rogne-la d’abord dans ta galerie (Photos › Modifier) pour ne garder que ton exécution. Filme en 1080p à 30 images/s (iPhone : Réglages › Caméra › Enregistrer une vidéo), pas en 4K ni en 60 i/s, et garde chaque vidéo à environ 1 minute.',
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

  /* Points clés (3 max) et remarque du coach, rédigés côté coach. */
  function blocHtml(x, esc) {
    var p = (x.pts || []).filter(String), h = '';
    if (p.length) h += '<div class="md-pts"><b>À retenir</b><ol>' + p.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></div>';
    if (x.rem) h += '<div class="md-pts"><b>Remarque du coach</b><br>' + esc(x.rem) + '</div>';
    return h;
  }
  function dessiner(v, esc, api) {
    if (!actif()) return;
    var h = '<h1>Corrections</h1>';
    h += '<div class="card"><div class="lib">Pour envoyer une série à ton coach, utilise le bouton « Envoyer une vidéo à mon coach » dans ton logbook. Tes vidéos envoyées et les corrections de ton coach apparaissent ici.</div><div class="lib" style="margin-top:8px"><b>Consignes pour tes vidéos</b></div><div class="lib" style="margin-top:6px"><b>Consigne 1 :</b> filme-toi en 1080p à 30 i/s (pas en 4K ni en 60 i/s). Sur iPhone : Réglages › Caméra › Enregistrer une vidéo, puis choisis « 1080p HD à 30 i/s ».</div><div class="lib" style="margin-top:6px"><b>Consigne 2 :</b> avant l’envoi, ouvre ta vidéo dans ta galerie (Photos), touche Modifier, puis raccourcis le début et la fin pour ne garder que ton exécution. Elle sera plus légère et plus rapide à envoyer.</div><div class="lib" style="margin-top:6px"><b>Consigne 3 :</b> dans la mesure du possible, place ton téléphone à hauteur de ton nombril (pas posé au sol) et garde-le fixe.</div><div class="lib" style="margin-top:6px">Ainsi l’envoi est rapide et la correction de ton coach est fluide.</div><div class="lib" style="margin-top:8px">Les vidéos et leurs corrections sont supprimées automatiquement 14 jours après la correction. Télécharge la tienne avant si tu veux la garder.</div>';
    if (M.msg) h += '<div class="' + (M.ko ? 'md-ko ' : '') + 'lib" style="margin-top:6px">' + esc(M.msg) + '</div>';
    h += '</div>';

    h += '<h2>🎥 Mes vidéos envoyées</h2><div class="card">';
    if (M.liste == null) h += '<div class="lib">' + (M.charge ? 'Chargement…' : 'Liste indisponible hors ligne.') + '</div>';
    else if (!M.liste.length) h += '<div class="lib">Aucune vidéo envoyée pour le moment.</div>';
    else h += M.liste.map(function (x) {
      var conf = M.conf === x.id;
      var bas = x.corr ? '<div class="md-bas"><button class="md-corr' + (x.vue ? ' vue' : '') + '" data-corr="' + esc(x.corr) + '" data-src="' + esc(x.id) + '">' + (x.vue ? '✓ ' : '') + 'Consulter la correction</button></div>'
        : '<div class="md-bas md-attente">En attente de la correction de ton coach</div>';
      return '<div class="md-ligne"><span class="md-nom">' + esc(x.nom) + '<br><span class="lib">' + esc(quand(x.date)) + ' · ' + taille(x.taille) + '</span></span>' +
        (conf ? '<span class="md-act" style="margin:0;min-width:170px"><button class="s" data-non="1">Annuler</button><button class="p" data-oui="' + esc(x.id) + '">Retirer</button></span>'
          : '<button class="md-x" data-x="' + esc(x.id) + '" aria-label="Retirer cette vidéo" title="Retirer cette vidéo">✕</button>') + bas + (x.corr ? blocHtml(x, esc) : '') + '</div>';
    }).join('');
    h += '</div>';
    v.innerHTML = h;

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
      var dl = document.createElement('button'); dl.className = 's'; dl.textContent = 'Télécharger la correction'; dl.style.cssText = 'margin:10px 14px';
      dl.onclick = function () {
        fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
          var f = null; try { f = new File([b], 'NEYKRA - Correction.mp4', { type: b.type || 'video/mp4' }); } catch (x) {}
          if (f && navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f] }).catch(function () {});
          var a = document.createElement('a'); a.href = url; a.download = 'NEYKRA - Correction.mp4'; document.body.appendChild(a); a.click(); a.remove();
        });
      };
      ov.appendChild(dl);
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

  function charger(v, esc, api) {
    M.charge = true;
    api({ a: 'media_liste' }).then(function (r) { M.charge = false; M.liste = r.videos || []; if (!M.occupe) dessiner(v, esc, api); })
      .catch(function () { M.charge = false; if (!M.occupe) dessiner(v, esc, api); });
  }

  /* Utilisé par le logbook : liste des vidéos (avec corrections et points clés), lecture d'une correction, bloc de points. */
  window.NK_CORR = {
    liste: function (api) { return api({ a: 'media_liste' }).then(function (r) { M.liste = r.videos || []; return M.liste; }); },
    lire: function (corr, src, esc, api) { lire(corr, src, null, esc, api); },
    blocHtml: blocHtml
  };

  window.rendreMedias = function (v, api, esc) {
    M.conf = null;
    dessiner(v, esc, api);
    if (!M.occupe) charger(v, esc, api);
  };
})();
