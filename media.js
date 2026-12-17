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
    var consignes = v.querySelector('#md-consignes');
    h += '<details class="card" id="md-consignes"' + (consignes && consignes.open ? ' open' : '') + '><summary>Consignes pour envoyer tes vidéos à ton coach</summary>' +
      '<div class="lib">Pour envoyer une série à ton coach, utilise le bouton « Envoyer une vidéo à mon coach » dans ton logbook. Tes vidéos envoyées et les corrections de ton coach apparaissent ici.</div>' +
      '<div class="lib" style="margin-top:8px"><b>Format vidéo.</b> Filme-toi en 1080p à 30 i/s (pas en 4K ni en 60 i/s). Sur iPhone : Réglages › Caméra › Enregistrer une vidéo, puis choisis « 1080p HD à 30 i/s ».</div>' +
      '<div class="lib" style="margin-top:8px"><b>Placement du téléphone.</b> Dans la mesure du possible, place ton téléphone à hauteur de ton nombril (pas posé au sol) et garde-le fixe.</div>' +
      '<div class="lib" style="margin-top:8px">Les vidéos et leurs corrections sont supprimées automatiquement 14 jours après la correction. Télécharge la tienne avant si tu veux la garder.</div></details>';
    if (M.msg) h += '<div class="' + (M.ko ? 'md-ko ' : '') + 'lib" style="margin-top:6px">' + esc(M.msg) + '</div>';

    h += '<h2>🎥 Mes vidéos envoyées</h2><div class="card">';
    if (M.liste == null) h += '<div class="lib">' + (M.charge ? 'Chargement…' : 'Liste indisponible hors ligne.') + '</div>';
    else if (!M.liste.length) h += '<div class="nk-etat-vide">Aucune vidéo envoyée pour le moment.</div>';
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
  /* Animation d'attente : le facteur du coach porte la lettre jusqu'à ta boîte aux lettres. */
  var stC = document.createElement('style');
  stC.textContent = '.md-sc{display:grid;justify-items:center;gap:14px;padding:34px 16px;color:var(--mut)}.md-pb{width:min(280px,80%);height:8px;border-radius:5px;background:var(--card2);overflow:hidden}.md-pb i{display:block;height:100%;width:0;background:#0770F9;transition:width .3s}' +
    '@keyframes mdFac{0%{transform:translateX(0)}42%{transform:translateX(160px)}58%{transform:translateX(160px)}100%{transform:translateX(0)}}@keyframes mdBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}' +
    '@keyframes mdLet{0%,42%{opacity:1;transform:none}56%{opacity:1;transform:translate(34px,-30px) scale(.3)}57%,99%{opacity:0;transform:none}100%{opacity:1;transform:none}}' +
    '.md-fac{animation:mdFac 4s ease-in-out infinite}.md-bob{animation:mdBob .5s ease-in-out infinite}.md-let{transform-box:fill-box;transform-origin:center;animation:mdLet 4s ease-in-out infinite}' +
    '.md-sc.md-arret .md-fac,.md-sc.md-arret .md-bob,.md-sc.md-arret .md-let{animation-play-state:paused}' +
    '.md-vit{display:flex;gap:8px;align-items:center;justify-content:center;padding:10px 14px;color:var(--mut);font-size:13px}.md-vit button{min-height:40px;min-width:58px;padding:0 10px;font:700 14px var(--font);border-radius:10px;border:1px solid var(--line);background:var(--card2);color:#fff}.md-vit button.on{background:#0770F9;border-color:#0770F9}';
  document.head.appendChild(stC);
  function sceneSvg(w) {
    var bt = function (x, c, t) { return '<rect x="' + (x + 16) + '" y="62" width="6" height="46" fill="#2a2f35"/><rect x="' + x + '" y="38" width="38" height="26" rx="13" fill="#1d2228" stroke="' + c + '" stroke-width="2"/><rect x="' + (x + 10) + '" y="48" width="18" height="3" rx="1.5" fill="#0770F9"/><text x="' + (x + 19) + '" y="30" font-size="9" font-weight="800" fill="#9aa0a6" text-anchor="middle" font-family="sans-serif">' + t + '</text>'; };
    return '<svg viewBox="0 0 300 120" width="' + w + '" height="' + Math.round(w * 0.4) + '" aria-hidden="true" style="max-width:100%"><rect x="0" y="108" width="300" height="2" fill="#2a2f35"/>' + bt(12, '#5a6068', 'COACH') + bt(250, '#0770F9', 'TOI') +
      '<g class="md-fac"><g class="md-bob"><circle cx="66" cy="62" r="7" fill="#f1c9a5"/><path d="M58 60a8 8 0 0 1 16 0z" fill="#0770F9"/><rect x="58" y="59" width="18" height="2.5" fill="#0a4fb0"/><rect x="59" y="70" width="14" height="22" rx="4" fill="#0770F9"/><rect x="61" y="92" width="4" height="16" fill="#1d2228"/><rect x="67" y="92" width="4" height="16" fill="#1d2228"/><rect x="52" y="74" width="9" height="12" rx="2" fill="#2a2f35"/></g>' +
      '<rect class="md-let" x="72" y="76" width="14" height="10" rx="1.5" fill="#fff"/><path class="md-let" d="M72 76l7 5 7-5" stroke="#0770F9" fill="none" stroke-width="1.2"/></g></svg>';
  }
  // Chaque pose décrit la tête, les épaules, les hanches, puis les articulations des bras et des jambes.
  var posesFacteur = {
    debout: [145,42,144,61,144,84,133,72,132,84,154,72,156,84,138,96,136,105,149,96,152,105],
    lacets: [159,62,149,74,130,89,153,86,163,99,141,86,158,99,146,91,165,105,124,99,132,105],
    noeud: [161,63,149,74,130,89,156,86,171,96,144,86,156,96,146,91,165,105,124,99,132,105],
    assis: [143,42,140,61,134,83,151,72,159,79,141,73,150,82,158,87,164,105,150,89,151,105],
    boire: [145,41,141,61,134,83,155,66,156,48,141,73,150,82,158,87,164,105,150,89,151,105],
    serviette: [145,42,144,61,144,84,158,63,152,46,136,70,133,83,138,96,136,105,149,96,152,105],
    front: [145,42,144,61,144,84,161,53,146,37,136,70,133,83,138,96,136,105,149,96,152,105],
    pompeHaute: [186,42,173,57,131,75,180,69,186,83,170,70,176,83,103,88,77,105,108,90,84,105],
    pompeBasse: [194,62,179,73,135,84,166,78,186,83,164,75,176,83,105,91,77,105,110,93,84,105],
    sautMonte: [145,34,144,53,144,76,125,48,116,32,163,48,172,32,128,87,120,98,160,87,168,98],
    sautOuvert: [145,41,144,60,144,82,132,44,138,27,157,44,152,27,124,94,113,105,163,94,175,105],
    sautFerme: [145,42,144,61,144,84,134,72,132,84,154,72,156,84,139,96,135,105,149,96,153,105],
    montre: [148,46,144,61,144,84,145,73,158,65,155,69,163,63,138,96,136,105,149,96,152,105]
  };
  // Les temps des gestes et de leurs sons sont relatifs au début de la scène.
  var scenesFacteur = [
    { debut: 0, periode: 4000, sons: [[500,'Pas'],[1000,'Pas'],[1500,'Pas'],[2240,'Lettre'],[2500,'Pas'],[3000,'Pas'],[3500,'Pas']] },
    { debut: 15000, periode: 6000, accessoire: 'lacets', poses: [[0,'debout'],[600,'lacets'],[1000,'noeud'],[1450,'lacets'],[1800,'noeud'],[2200,'lacets'],[3250,'lacets'],[4000,'debout']],
      sons: [[500,'Flexion'],[1000,'Lacet'],[1800,'Lacet'],[2200,'Noeud'],[3950,'Pas']] },
    { debut: 27000, periode: 7200, banc: true, accessoire: 'gourde', poses: [[0,'debout'],[650,'assis'],[1800,'assis'],[2400,'boire'],[4000,'boire'],[4550,'assis'],[6350,'assis'],[7100,'debout']],
      sons: [[650,'Banc'],[1300,'Bouchon'],[2520,'Gorgee'],[3260,'Gorgee'],[4140,'Souffle'],[4780,'Bouchon'],[7050,'Pas']] },
    { debut: 42000, periode: 6000, accessoire: 'serviette', poses: [[0,'debout'],[650,'serviette'],[1150,'front'],[1700,'serviette'],[2200,'front'],[2800,'serviette'],[3300,'debout']],
      sons: [[500,'Tissu'],[1130,'Front'],[2150,'Front'],[3120,'Souffle']] },
    { debut: 57000, periode: 5700, banc: true, poses: [[0,'pompeHaute'],[850,'pompeBasse'],[1500,'pompeHaute'],[2350,'pompeBasse'],[3000,'pompeHaute'],[3850,'pompeBasse'],[4500,'pompeHaute']],
      sons: [[200,'Banc'],[850,'Flexion'],[1470,'Souffle'],[2350,'Flexion'],[2970,'Souffle'],[3850,'Flexion'],[4470,'Souffle']] },
    { debut: 72000, periode: 4400, poses: [[0,'sautFerme'],[360,'sautMonte'],[720,'sautOuvert'],[1080,'sautMonte'],[1440,'sautFerme'],[1800,'sautMonte'],[2160,'sautOuvert'],[2520,'sautMonte'],[2880,'sautFerme']],
      sons: [[340,'Envol'],[720,'Reception'],[1060,'Envol'],[1440,'Reception'],[1780,'Envol'],[2160,'Reception'],[2500,'Envol'],[2880,'Reception']] },
    { debut: 83500, periode: 3500, accessoire: 'montre', poses: [[0,'debout'],[550,'montre'],[2250,'montre'],[3200,'debout']],
      sons: [[510,'Tissu'],[900,'Montre'],[1870,'Montre'],[3150,'Pas']] }
  ];
  var dureeFacteur = 87000;

  function dessinerFacteur(scene, phase) {
    var svg = scene.querySelector('svg');
    if (!phase.poses) {
      svg.outerHTML = sceneSvg(300);
      return null;
    }
    var bancX = phase.debut === 57000 ? 167 : 105;
    svg.innerHTML = '<path d="M0 108h300" stroke="#2a2f35" stroke-width="2"/>' +
      (phase.banc ? '<g transform="translate(' + bancX + ' 84)" stroke-linecap="round"><path d="M6 2v20m34-20v20" stroke="#4b5563" stroke-width="5"/><path d="M0 0h46" stroke="#798797" stroke-width="5"/></g>' : '') +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#354250" stroke-width="7"/><path stroke="#d7a984" stroke-width="5"/><path stroke="#536478" stroke-width="7"/><path stroke="#0770F9" stroke-width="15"/><path stroke="#f1c9a5" stroke-width="5"/><path stroke="#c3d6e8" stroke-width="4"/></g>' +
      '<g class="md-tete"><circle r="8" fill="#f1c9a5"/><path d="M-9-2a9 9 0 0 1 18 0h3v2H-9z" fill="#0770F9"/><circle cx="4" cy="2" r="1" fill="#51392d"/></g>' +
      '<g class="md-accessoire">' + ({
        lacets: '<path d="M-2 2q-8-13 3-7q7-8 9-3M1-5l-3 9m3-9 5 8" fill="none" stroke="#f8fafc" stroke-width="1.5"/>',
        gourde: '<rect x="-4" y="-10" width="8" height="15" rx="3" fill="#55c9ef"/><path d="M-3-10v-4h6v4" fill="#e1f8ff"/><path d="M-2-2h4" stroke="#effbff"/>',
        serviette: '<path d="M-8-6q8-2 15 0v12q-7-2-15 0z" fill="#e6effc"/><path d="M-5-5v10" stroke="#70a9d8"/>',
        montre: '<rect x="-5" y="-5" width="10" height="10" rx="3" fill="#202c39" stroke="#7edaff"/><path d="M0-3v3h3" stroke="#fff"/>'
      }[phase.accessoire] || '') + '</g>';
    var traits = svg.querySelectorAll('g[fill="none"] path');
    var tete = svg.querySelector('.md-tete'), objet = svg.querySelector('.md-accessoire');
    function ligne(p, points) {
      return points.map(function (i, rang) { return (rang ? 'L' : 'M') + p[i] + ' ' + p[i + 1]; }).join('');
    }
    return function (temps) {
      var index = phase.poses.findIndex(function (pose) { return pose[0] > temps; });
      var fin = index < 0 ? phase.poses[phase.poses.length - 1] : phase.poses[index];
      var debut = index < 0 ? fin : phase.poses[index - 1];
      var part = debut === fin ? 0 : (temps - debut[0]) / (fin[0] - debut[0]);
      part = part * part * (3 - 2 * part);
      var p = posesFacteur[debut[1]].map(function (valeur, i) {
        return Math.round((valeur + (posesFacteur[fin[1]][i] - valeur) * part) * 10) / 10;
      });
      [[4,18,20],[2,10,12],[4,14,16],[2,4],[2,6,8]].forEach(function (points, i) {
        traits[i].setAttribute('d', ligne(p, points));
      });
      traits[5].setAttribute('d', 'M' + (p[16] - 3) + ' ' + p[17] + 'h9M' + (p[20] - 3) + ' ' + p[21] + 'h9');
      tete.setAttribute('transform', 'translate(' + p[0] + ' ' + p[1] + ')');
      objet.setAttribute('transform', 'translate(' + p[8] + ' ' + p[9] + ')' +
        (phase.accessoire === 'gourde' && p[9] < 62 ? ' rotate(-65)' : ''));
    };
  }

  function ambianceFacteur(scene) {
    var debut = null, precedent = -1, phase, tour, dessin, trace = -Infinity;
    var image = requestAnimationFrame(avancer);
    function avancer(instant) {
      if (debut === null) debut = instant;
      var temps = instant - debut, cycle = Math.floor(temps / dureeFacteur), position = temps % dureeFacteur;
      var suivante = scenesFacteur.find(function (_, i) {
        return !scenesFacteur[i + 1] || position < scenesFacteur[i + 1].debut;
      });
      var local = position - suivante.debut;
      if (suivante !== phase || cycle !== tour) {
        phase = suivante;
        tour = cycle;
        dessin = dessinerFacteur(scene, phase);
        trace = -Infinity;
        if (!dessin && local > 0) scene.querySelectorAll('.md-fac,.md-bob,.md-let').forEach(function (element) {
          element.style.animationDelay = '-' + local + 'ms';
        });
      }
      var geste = local % phase.periode;
      if (dessin && temps - trace >= 32) { dessin(geste); trace = temps; }
      var debutGeste = temps - geste, son = window.NK_SON;
      if (son && son.jouerSiActif && temps - precedent <= 120) {
        phase.sons.forEach(function (repere) {
          var moment = debutGeste + repere[0];
          if (precedent < moment && moment <= temps) son.jouerSiActif('facteur' + repere[1]);
        });
      }
      precedent = temps;
      image = requestAnimationFrame(avancer);
    }
    return function () {
      cancelAnimationFrame(image);
      scene.classList.add('md-arret');
    };
  }
  function compte() { var n = (M.liste || []).filter(function (x) { return x.corr && !x.vue; }).length; window.NK_CORR_N = n; try { window.dispatchEvent(new CustomEvent('nk-corr', { detail: { n: n } })); } catch (e) {} return n; }
  /* Lecteur de correction : la vidéo arrive par morceaux via l'API (jeton du client), jamais par un lien partageable. */
  function lire(corr, src, v, esc, api) {
    var ov = document.createElement('div');
    ov.className = 'md-lec';
    ov.innerHTML = '<div class="md-haut"><b>Correction de ton coach</b><button class="s" id="md-fermer">Fermer</button></div><div class="md-sc" id="md-sc">' + sceneSvg(300) + '<div class="md-pb"><i id="md-pi"></i></div><div class="md-etat" id="md-etat">Ta correction arrive…</div></div>';
    document.body.appendChild(ov);
    var vivant = true, etat = ov.querySelector('#md-etat'), arreterFacteur;
    function stopperFacteur() { if (arreterFacteur) { arreterFacteur(); arreterFacteur = null; } }
    ov.querySelector('#md-fermer').onclick = function () { vivant = false; stopperFacteur(); var vd = ov.querySelector('video'); if (vd) vd.pause(); ov.remove(); };
    function montrer(url) {
      if (!vivant) return;
      var sc0 = ov.querySelector('#md-sc'); if (sc0) sc0.remove();
      var vd = document.createElement('video');
      vd.controls = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.src = url;
      vd.addEventListener('play', function marquer() {
        vd.removeEventListener('play', marquer);
        api({ a: 'correction_vue', id: src }).catch(function () {});
        (M.liste || []).forEach(function (x) { if (x.id === src) x.vue = true; });
        compte();
        if (actif()) dessiner(v, esc, api);
      });
      ov.appendChild(vd);
      var vit = 1; try { vit = Number(localStorage.getItem('nk_corr_vit')) || 1; } catch (x) {}
      var barV = document.createElement('div'); barV.className = 'md-vit';
      barV.innerHTML = '<span>Vitesse</span>' + [0.75, 1, 1.25, 1.5].map(function (q) { return '<button type="button" data-vit="' + q + '">' + String(q).replace('.', ',') + '×</button>'; }).join('');
      function setV(q) { vit = q; vd.playbackRate = q; try { localStorage.setItem('nk_corr_vit', String(q)); } catch (x) {} barV.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.vit) === q); }); }
      barV.querySelectorAll('button').forEach(function (b) { b.onclick = function () { setV(Number(b.dataset.vit)); }; });
      ['loadedmetadata', 'play'].forEach(function (n) { vd.addEventListener(n, function () { if (vd.playbackRate !== vit) vd.playbackRate = vit; }); });
      setV(vit);
      ov.appendChild(barV);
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
    arreterFacteur = ambianceFacteur(ov.querySelector('#md-sc'));
    var parts = [], mime = 'video/mp4';
    (function suite(o) {
      if (!vivant) return;
      api({ a: 'correction_morceau', id: corr, o: o }).then(function (r) {
        if (!vivant) return;
        parts.push(octets(r.d)); mime = r.mime || mime;
        var fait = o + r.n;
        if (fait < r.total) { var pc = Math.round(fait * 100 / r.total); etat.textContent = 'Ta correction arrive… ' + pc + ' %'; var pi = ov.querySelector('#md-pi'); if (pi) pi.style.width = pc + '%'; suite(fait); }
        else { M.cache[corr] = URL.createObjectURL(new Blob(parts, { type: mime })); var pi2 = ov.querySelector('#md-pi'); if (pi2) pi2.style.width = '100%'; etat.textContent = 'Ta correction est arrivée ✓'; stopperFacteur(); if (window.NK_SON && window.NK_SON.jouerSiActif) window.NK_SON.jouerSiActif('facteurArrivee'); montrer(M.cache[corr]); }
      }).catch(function () {
        stopperFacteur();
        if (vivant) etat.textContent = 'Impossible de charger la correction pour le moment. Ferme et réessaie.';
      });
    })(0);
  }

  function charger(v, esc, api) {
    M.charge = true;
    api({ a: 'media_liste' }).then(function (r) { M.charge = false; M.liste = r.videos || []; if (!M.occupe) dessiner(v, esc, api); })
      .catch(function () { M.charge = false; if (!M.occupe) dessiner(v, esc, api); });
  }

  /* Utilisé par le logbook : liste des vidéos (avec corrections et points clés), lecture d'une correction, bloc de points. */
  window.NK_CORR = {
    liste: function (api) { return api({ a: 'media_liste' }).then(function (r) { M.liste = r.videos || []; compte(); return M.liste; }); },
    lire: function (corr, src, esc, api) { lire(corr, src, null, esc, api); },
    blocHtml: blocHtml,
    sceneSvg: sceneSvg,
    compte: compte
  };

  window.rendreMedias = function (v, api, esc) {
    M.conf = null;
    dessiner(v, esc, api);
    if (!M.occupe) charger(v, esc, api);
  };
})();
