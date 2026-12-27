/* Onglet « Corrections » : liste des vidéos envoyées depuis le logbook et lecture des corrections du coach (actions API media_liste, media_suppr, correction_morceau, correction_vue).
   L'envoi lui-même est dans envoi.js. */
(function () {
  'use strict';
  var MAX = 120 * 1024 * 1024;
  var M = { liste: null, charge: false, fichier: null, titre: '', msg: '', ko: false, pct: null, occupe: false, conf: null };

  var st = document.createElement('style');
  st.textContent =
    '.md-ligne{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:52px;padding:10px 0;border-bottom:1px solid var(--line)}' +
    '.md-ligne:last-child{border-bottom:0}.md-nom{overflow-wrap:anywhere}' +
    '.md-x{flex:none;width:44px;height:44px;background:none;border:0;border-radius:12px;color:var(--mut);font:700 20px var(--font)}' +
    '.md-barre{height:10px;margin:12px 0 4px;background:var(--card2);border-radius:6px;overflow:hidden}.md-barre i{display:block;height:100%;width:0;background:var(--acc);transition:width .2s}' +
    '.md-champ{width:100%;box-sizing:border-box;padding:10px 12px;min-height:48px;margin:6px 0 10px}' +
    '.md-ligne{flex-wrap:wrap}.md-bas{flex:0 0 100%;display:flex;align-items:center;gap:10px}.md-attente{color:var(--mut);font-size:13px}.md-corr{width:100%;min-height:52px;border:0;border-radius:12px;color:#fff;font:700 16px var(--font);background:#E8731A}.md-corr.vue{background:#2E9E5B}.md-lec{position:fixed;inset:0;z-index:20;background:#000;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}.md-lecture{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding-bottom:calc(16px + env(safe-area-inset-bottom))}.md-lec video{display:block;width:100%;height:min(56dvh,620px);background:#000}.md-lec video::cue{color:#f8fbff;background-color:rgba(15,23,36,.88);font-family:system-ui,sans-serif;font-weight:600;text-shadow:0 1px 3px #000}.md-lec .md-haut{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;color:#fff}.md-lec .md-etat{padding:18px;color:var(--mut);text-align:center}' +
    '.md-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.md-ko{color:#ff6b6b}' +
    '.md-pts{flex:0 0 100%;box-sizing:border-box;margin:8px 0;padding:10px 12px;border-radius:12px;background:var(--card2);font-size:14px;line-height:1.45;white-space:pre-line}.md-pts ol{list-style:none;padding:0;margin:8px 0 0;white-space:normal;display:grid;gap:6px}.md-pts li{display:flex;align-items:flex-start;gap:9px;padding:7px 9px;border:1px solid var(--line);border-radius:11px;background:var(--card)}.md-pts li span:first-child{flex:none}.md-pts b{color:var(--acc2)}' +
    '.md-lecture>.md-pts,.md-transcription{margin:10px 14px}.md-transcription h2{margin:0 0 10px}.md-transcription-lignes{list-style:none;margin:0;padding:0}.md-transcription-lignes li{display:grid;grid-template-columns:max-content minmax(0,1fr);align-items:start;gap:10px;padding:8px 0;border-bottom:1px solid var(--line);font-size:14px}.md-transcription-lignes button{min-height:32px;font-variant-numeric:tabular-nums}' +
    '.md-image-correction{position:relative;overflow:hidden}.md-sous-titre{position:absolute;inset:auto 7% 48px;text-align:center;pointer-events:none;overflow:hidden}.md-sous-titre[hidden],.md-transcription header button[hidden]{display:none}.md-sous-titre span{display:-webkit-inline-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;max-width:100%;max-height:2.6em;overflow:hidden;overflow-wrap:anywhere;box-sizing:content-box;padding:0 10px;border-radius:8px;color:#f8fbff;background:rgba(15,23,36,.9);font:600 clamp(14px,3.8vw,20px)/1.3 system-ui,sans-serif}.md-transcription header{display:flex;align-items:center;justify-content:space-between;gap:12px}.md-transcription header h2{margin:0}.md-transcription header button[aria-pressed="true"]{border-color:var(--acc2)}.md-transcription-lignes span{overflow-wrap:anywhere}' +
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
    if (p.length) h += '<div class="md-pts"><b>Axes à améliorer</b><ol role="list">' + p.slice(0, 3).map(function (t, i) {
      return '<li><span aria-hidden="true">' + ['1️⃣', '2️⃣', '3️⃣'][i] + '</span><span>' + esc(t) + '</span></li>';
    }).join('') + '</ol></div>';
    if (x.rem) h += '<div class="md-pts"><b>Remarque du coach</b><br>' + esc(x.rem) + '</div>';
    return h;
  }
  function metaVideo(x){
    var parties=String(x.nom||'').split(' · '), sm=/^S(?:emaine\s*)?(\d+)$/i.exec(parties[0]||'');
    var semaine=Number(x.sem||x.semaine)||Number(sm?.[1])||0;
    var seance=x.seance|| (sm?parties[1]:'')||'';
    var exo=x.exo||(sm?parties[2]:'')||'';
    var serie=x.serie|| (/série\s*(\d+)/i.exec(parties[3]||'')||[])[1]||'';
    return {semaine:semaine,seance:seance,exo:exo,serie:serie,lie:window.NK_CORR_EXERCICE?.(semaine,seance,exo)};
  }
  function hydraterMiniatures(v){
    v.querySelectorAll('[data-md-thumb]').forEach(function(img){
      var x=(M.liste||[]).find(x=>String(x.id)===img.dataset.mdThumb), m=x&&metaVideo(x);
      if(img.hidden&&m?.lie)m.lie.source().then(function(src){if(src&&img.isConnected){img.onload=()=>{img.hidden=false;img.previousElementSibling.hidden=true;};img.onerror=()=>{img.hidden=true;img.previousElementSibling.hidden=false;};img.decoding='async';img.src=src;if(img.complete&&img.naturalWidth)img.onload();}}).catch(function(){});
    });
  }
  window.NK_CORR_MINIATURES=hydraterMiniatures;
  function dessiner(v, esc, api) {
    if (!actif()) return;
    var h = '<h1>Corrections</h1>';
    var consignes = v.querySelector('#md-consignes');
    h += '<details class="card nk-video-alerte" id="md-consignes"' + (consignes && consignes.open ? ' open' : '') + '><summary>⚠️ Consignes vidéo · 1080p ⚠️</summary>' +
      '<div class="lib">Pour envoyer une série à ton coach, utilise le bouton « Envoyer une vidéo à mon coach » dans ton logbook. Tes vidéos envoyées et les corrections de ton coach apparaissent ici.</div>' +
      (window.NK_VIDEO_GUIDE?.html() || '<p>Filme en 1080p à 30 i/s.</p>') +
      '<div class="lib" style="margin-top:8px"><b>Placement du téléphone.</b> Dans la mesure du possible, place ton téléphone à hauteur de ton nombril (pas posé au sol) et garde-le fixe.</div>' +
      '<div class="lib" style="margin-top:8px">Les vidéos corrigées restent consultables pendant 7 jours après la correction. Enregistre une copie dans tes fichiers si tu veux la garder.</div></details>';
    if (M.msg) h += '<div class="' + (M.ko ? 'md-ko ' : '') + 'lib" style="margin-top:6px">' + esc(M.msg) + '</div>';

    h += '<h2 class="md-titre">🎥 Mes vidéos envoyées</h2><div class="card md-corrections">';
    if (M.liste == null) h += '<div class="lib">' + (M.charge ? 'Chargement…' : 'Liste indisponible hors ligne.') + '</div>';
    else if (!M.liste.length) h += '<div class="nk-etat-vide">Aucune vidéo envoyée pour le moment.</div>';
    else h += M.liste.filter(function (x) { return !x.exp || x.exp > Date.now(); }).map(function (x) {
      var conf = M.conf === x.id;
      var bas = x.corr ? '<div class="md-bas"><button class="md-corr' + (x.vue ? ' vue' : '') + '" data-corr="' + esc(x.corr) + '" data-src="' + esc(x.id) + '">' + (x.vue ? '✓ ' : '') + 'Consulter la correction</button></div>'
        : '<div class="md-bas md-attente">En attente de la correction de ton coach</div>';
      var m=metaVideo(x);
      return '<div class="md-ligne"><div class="md-nom"><b>'+ (m.semaine?'Semaine '+m.semaine:'Vidéo envoyée')+'</b>'+
        (m.seance?'<span>'+esc((m.lie?.seance?m.lie.seance+' ':'')+m.seance)+'</span>':'')+
        '<span>'+esc((m.lie?.exercice?m.lie.exercice+'. ':'')+(m.exo||'Exercice non renseigné'))+'</span>'+
        (m.serie?'<span class="md-serie">Série '+esc(m.serie)+'</span>':'')+'</div>'+
        '<div class="md-mini"><span class="md-mini-absente">Image indisponible</span><img hidden alt="Illustration de l’exercice" data-md-thumb="'+esc(x.id)+'"></div>'+
        (conf ? '<span class="md-act"><button class="s" data-non="1">Annuler</button><button class="p" data-oui="' + esc(x.id) + '">Retirer</button></span>'
          : '<button class="md-x" data-x="' + esc(x.id) + '" aria-label="Retirer cette vidéo" title="Retirer cette vidéo">✕</button>') + bas + (x.corr ? blocHtml(x, esc) : '') + '</div>';
    }).join('');
    h += '</div>';
    var tel=consignes?.querySelector('[data-video-phone]')?.value;
    v.innerHTML = h;
    window.NK_VIDEO_GUIDE?.brancher(v,esc);
    var select=v.querySelector('[data-video-phone]');if(select&&tel){select.value=tel;select.onchange();}

    hydraterMiniatures(v);
    v.querySelectorAll('[data-corr]').forEach(function (b) { b.onclick = function () { lire(b.dataset.corr, b.dataset.src, v, esc, api); }; });
    v.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { M.conf = b.dataset.x; dessiner(v, esc, api); }; });
    v.querySelectorAll('[data-non]').forEach(function (b) { b.onclick = function () { M.conf = null; dessiner(v, esc, api); }; });
    v.querySelectorAll('[data-oui]').forEach(function (b) {
      b.onclick = function () {
        var id = b.dataset.oui; M.conf = null;
        api({ a: 'media_suppr', id: id }).then(function () {
          var fiche = (M.liste || []).find(function (x) { return x.id === id; });
          if (fiche?.corr) {
            var cle = cleCorrection(fiche.corr), t = transfertsCorrections.get(cle);
            if (t) t.retire = true;
            if (t?.url) URL.revokeObjectURL(t.url);
            transfertsCorrections.delete(cle);
            cacheCorrection({cle:cle,corr:fiche.corr}, null, true);
          }
          M.liste = (M.liste || []).filter(function (x) { return x.id !== id; });
          dessiner(v, esc, api);
        })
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
    pompeHaute: [186,42,173,57,131,75,180,69,186,83,170,70,176,83,103,88,77,105,108,90,84,105],
    pompeBasse: [194,62,179,73,135,84,166,78,186,83,164,75,176,83,105,91,77,105,110,93,84,105],
    sautMonte: [145,34,144,53,144,76,125,48,116,32,163,48,172,32,128,87,120,98,160,87,168,98],
    sautOuvert: [145,41,144,60,144,82,132,44,138,27,157,44,152,27,124,94,113,105,163,94,175,105],
    sautFerme: [145,42,144,61,144,84,134,72,132,84,154,72,156,84,139,96,135,105,149,96,153,105],
    squatBas: [156,60,150,76,130,91,157,76,174,71,146,77,165,73,150,91,143,105,143,92,153,105],
    squatHaut: [145,42,144,61,144,84,151,64,173,64,142,66,164,66,138,96,143,105,150,96,153,105],
    tractionBas: [150,52,150,65,150,85,136,49,133,33,164,49,167,33,143,95,147,101,156,95,153,103],
    tractionHaut: [150,25,150,41,151,63,131,48,133,33,169,48,167,33,145,76,150,84,156,76,153,86],
    ecouter: [116,42,114,61,114,84,104,72,102,84,124,72,126,84,108,96,106,105,119,96,122,105],
    parler: [117,42,114,61,114,84,105,73,102,84,130,71,144,60,108,96,106,105,119,96,122,105],
    chatDebout: [114,42,113,61,113,84,102,72,101,84,125,72,129,84,107,96,106,105,118,96,122,105],
    chatAccroupi: [135,66,129,80,113,93,122,87,135,90,144,86,158,89,126,91,133,105,107,99,112,105],
    chatCaresse: [137,65,130,79,113,93,122,87,135,90,148,82,169,90,126,91,133,105,107,99,112,105]
  };
  // Les scènes se terminent peu après le dernier geste. Pompes et sauts gardent deux séries.
  var scenesFacteur = [
    { duree: 4000, periode: 4000, sons: [[100,'Pas'],[500,'Pas'],[1000,'Pas'],[1500,'Pas'],[2240,'Lettre'],[2500,'Pas'],[3000,'Pas'],[3500,'Pas']] },
    { duree: 2050, poses: [[0,'squatHaut'],[850,'squatBas'],[1650,'squatHaut']],
      sons: [[320,'Flexion'],[1480,'Souffle']] },
    { decor: 'tractions', duree: 6200, poses: [[0,'tractionBas'],[850,'tractionHaut'],[1850,'tractionBas'],[2800,'tractionHaut'],[3850,'tractionBas'],[4850,'tractionHaut'],[5900,'tractionBas']],
      sons: [[110,'Structure'],[705,'Souffle'],[1820,'Structure'],[2660,'Souffle'],[3810,'Structure'],[4720,'Souffle'],[5880,'Structure']] },
    { decor: 'banc', duree: 6400, periode: 3200, poses: [[0,'pompeHaute'],[850,'pompeBasse'],[1500,'pompeHaute'],[2350,'pompeBasse'],[3000,'pompeHaute']],
      sons: [[200,'Banc'],[850,'Flexion'],[1470,'Souffle'],[2350,'Flexion'],[2970,'Souffle']] },
    { duree: 6200, periode: 3100, poses: [[0,'sautFerme'],[360,'sautMonte'],[720,'sautOuvert'],[1080,'sautMonte'],[1440,'sautFerme'],[1800,'sautMonte'],[2160,'sautOuvert'],[2520,'sautMonte'],[2880,'sautFerme']],
      sons: [[340,'Envol'],[720,'Reception'],[1060,'Envol'],[1440,'Reception'],[1780,'Envol'],[2160,'Reception'],[2500,'Envol'],[2880,'Reception']] },
    { decor: 'salle', duree: 3150, poses: [[0,'ecouter'],[520,'parler'],[1400,'ecouter']],
      sons: [[540,'Parole'],[1920,'Reponse']] },
    { decor: 'chat', duree: 3650, poses: [[0,'chatDebout'],[950,'chatAccroupi'],[1400,'chatCaresse'],[2200,'chatAccroupi'],[3400,'chatDebout']],
      sons: [[420,'Miaou'],[1270,'Caresse'],[1440,'Ronron'],[2450,'MiaouDoux'],[3360,'Pas']] }
  ];
  var dureeFacteur = scenesFacteur.reduce(function (debut, scene) {
    scene.debut = debut;
    return debut + scene.duree;
  }, 0);

  var parcFacteur = '<g fill="#203932"><path d="M37 108v-15m8 15v-22m-4 22v-11m215 11V94m-7 14V88m-9 20v-9" stroke="#38594a" stroke-width="2"/><circle cx="48" cy="68" r="13"/><circle cx="35" cy="77" r="10"/><path d="M45 77h4v30h-4z"/></g>';
  var decorsFacteur = {
    banc: '<g transform="translate(167 84)" stroke-linecap="round"><path d="M6 2v20m34-20v20" stroke="#4b5563" stroke-width="5"/><path d="M0 0h46" stroke="#798797" stroke-width="5"/></g>',
    tractions: parcFacteur + '<g stroke-linecap="round" fill="none"><path d="M114 105V32h73v73" stroke="#405666" stroke-width="5"/><path d="M114 33h73" stroke="#a9bbcc" stroke-width="4"/><path d="M106 106h16m57 0h16" stroke="#657a8b" stroke-width="4"/></g>',
    salle: '<g fill="none" stroke="#32424c" stroke-width="3"><path d="M50 106V32h200v74M50 41h200M70 52h160"/><path d="M54 86h46m-37-4v8m5-9v10m19-9v8m5-10v12M225 85h21m-17-5v10m13-10v10"/></g>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M189 84l-4 12-1 9m7-21 7 11 1 10" stroke="#627086" stroke-width="7"/><path d="M190 61v23" stroke="#a46fe4" stroke-width="15"/><path d="M197 62l7 12-2 10" stroke="#c99373" stroke-width="5"/><path class="md-bras-dialogue" d="M184 62l-8 10-2 12" stroke="#e1ae8d" stroke-width="5"/><path d="M180 106h9m6 0h9" stroke="#c3d6e8" stroke-width="4"/></g>' +
      '<circle cx="190" cy="42" r="8" fill="#e1ae8d"/><path d="M181 40a9 9 0 0 1 18 2v12l-6-4V39q-5 5-12 3z" fill="#59394a"/><circle cx="185" cy="43" r="1" fill="#51392d"/>' +
      '<g class="md-bulle-dialogue" fill="#d8e6f4"><rect width="29" height="14" rx="7"/><path d="M8 11l-2 7 9-6z"/><path d="M8 7h1m5 0h1m5 0h1" stroke="#546577" stroke-width="2" stroke-linecap="round"/></g>',
    chat: parcFacteur + '<g fill="#db9756"><path class="md-queue-chat" d="M182 99q15-1 15-15" fill="none" stroke="#db9756" stroke-width="4" stroke-linecap="round"/><ellipse cx="176" cy="99" rx="14" ry="7"/><path d="M155 96v-9l5 4 5-4v9z"/><circle cx="160" cy="97" r="7"/><path d="M162 101h5v6h-5zm17 0h5v6h-5z"/></g><path d="M157 97h1m4 0h1" stroke="#372822" stroke-linecap="round"/>'
  };

  function dessinerFacteur(scene, phase) {
    var svg = scene.querySelector('svg');
    if (!phase.poses) {
      svg.outerHTML = sceneSvg(300);
      return null;
    }
    svg.innerHTML = '<path d="M0 108h300" stroke="#2a2f35" stroke-width="2"/>' +
      (decorsFacteur[phase.decor] || '') +
      '<g class="md-corps" fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#354250" stroke-width="7"/><path stroke="#d7a984" stroke-width="5"/><path stroke="#536478" stroke-width="7"/><path stroke="#0770F9" stroke-width="15"/><path stroke="#f1c9a5" stroke-width="5"/><path stroke="#c3d6e8" stroke-width="4"/></g>' +
      '<g class="md-tete"><circle r="8" fill="#f1c9a5"/><path d="M-9-2a9 9 0 0 1 18 0h3v2H-9z" fill="#0770F9"/><circle cx="4" cy="2" r="1" fill="#51392d"/></g>';
    var traits = svg.querySelectorAll('.md-corps path');
    var tete = svg.querySelector('.md-tete');
    var bulle = svg.querySelector('.md-bulle-dialogue'), brasDialogue = svg.querySelector('.md-bras-dialogue');
    var queueChat = svg.querySelector('.md-queue-chat');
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
      if (bulle) {
        var ilParle = temps >= 520 && temps < 1400;
        var elleParle = temps >= 1900 && temps < 2950;
        bulle.setAttribute('opacity', ilParle || elleParle ? '1' : '0');
        bulle.setAttribute('transform', 'translate(' + (ilParle ? 129 : 152) + ' 22)');
        var mainY = elleParle ? 60 + Math.sin(temps / 140) * 3 : 84;
        brasDialogue.setAttribute('d', 'M184 62l-8 10L ' + (elleParle ? 166 : 174) + ' ' + mainY);
      }
      if (queueChat) queueChat.setAttribute('d', 'M182 99q15-1 ' + (15 + Math.sin(temps / 330) * 5) + '-15');
    };
  }

  function ambianceFacteur(scene) {
    var debut = null, precedent = -1, phase, tour, dessin, trace = -Infinity;
    var image = requestAnimationFrame(avancer);
    function avancer(instant) {
      if (debut === null) debut = instant;
      var temps = instant - debut, cycle = Math.floor(temps / dureeFacteur), position = temps % dureeFacteur;
      var suivante = scenesFacteur.find(function (s) { return position < s.debut + s.duree; });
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
      var geste = local % (phase.periode || phase.duree);
      if (dessin && temps - trace >= 32) { dessin(geste); trace = temps; }
      var debutGeste = temps - geste, son = window.NK_SON;
      if (son && son.jouerSiActif) {
        phase.sons.forEach(function (repere) {
          var moment = debutGeste + repere[0];
          if (precedent < moment && moment <= temps && temps - moment <= 160) son.jouerSiActif('facteur' + repere[1]);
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
  function compte() { var n = (M.liste || []).filter(function (x) { return x.corr && !x.vue && (!x.exp || x.exp > Date.now()); }).length; window.NK_CORR_N = n; try { window.dispatchEvent(new CustomEvent('nk-corr', { detail: { n: n } })); } catch (e) {} return n; }
  // Le transfert appartient à l'application, même quand son lecteur est fermé.
  var transfertsCorrections = new Map(), ouvertureCache;
  function baseCorrections() {
    if (!ouvertureCache) ouvertureCache = new Promise(function (ok, ko) {
      var req = indexedDB.open('neykra-corrections', 1);
      req.onupgradeneeded = function () {
        req.result.createObjectStore('videos').createIndex('expiration', 'exp');
      };
      req.onsuccess = function () { ok(req.result); };
      req.onerror = req.onblocked = function () { ko(); };
    }).catch(function () { ouvertureCache = null; return null; });
    return ouvertureCache;
  }

  async function cacheCorrection(t, blob, retirer) {
    try {
      if (!window.indexedDB || !window.crypto?.subtle) return null;
      var empreinte = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t.cle));
      var cle = Array.from(new Uint8Array(empreinte), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
      var db = await baseCorrections();
      if (!db || cleCorrection(t.corr) !== t.cle) return null;
      return await new Promise(function (ok) {
        var transaction = db.transaction('videos', 'readwrite'), store = transaction.objectStore('videos');
        var valeur = null, ancien = store.index('expiration').openCursor(IDBKeyRange.upperBound(Date.now()));
        ancien.onsuccess = function () {
          var curseur = ancien.result;
          if (curseur) { curseur.delete(); curseur.continue(); }
        };
        if (retirer) { store.delete(cle); }
        else if (blob && t.exp > Date.now()) {
          store.put({ blob:blob, exp:t.exp }, cle);
          valeur = true;
        } else if (!blob) {
          var lecture = store.get(cle);
          lecture.onsuccess = function () {
            if (lecture.result?.exp > Date.now()) valeur = lecture.result;
          };
        }
        transaction.oncomplete = function () { ok(valeur); };
        transaction.onabort = transaction.onerror = function () { ok(null); };
      });
    } catch (e) { return null; }
  }

  function correctionPrete(t, blob) {
    t.blob = blob;
    t.url = URL.createObjectURL(blob);
    t.etat = 'pret';
  }

  function cleCorrection(corr) {
    var compte = '';
    try { compte = localStorage.getItem('nk_token') || ''; } catch (e) {}
    return compte + ':' + corr;
  }

  function suivreCorrection(corr, api) {
    var cle = cleCorrection(corr), transfert = transfertsCorrections.get(cle);
    if (transfert?.exp && transfert.exp <= Date.now()) {
      if (transfert.url) URL.revokeObjectURL(transfert.url);
      transfertsCorrections.delete(cle);
      transfert = null;
    }
    if (!transfert) {
      transfert = { cle: cle, corr: corr, api: api, ecoutes: new Set(), parties: [], suivants: new Map(),
        fait: 0, total: 0, bloc: 0, mime: 'video/mp4', parallele: true, etat: 'chargement', enCours: false };
      transfertsCorrections.set(cle, transfert);
    }
    return transfert;
  }

  function signalerTransfert(t) {
    t.ecoutes.forEach(function (ecoute) { ecoute(t); });
  }

  async function prendreMorceau(t, o) {
    for (var essai = 0; ; essai++) {
      if (t.retire || cleCorrection(t.corr) !== t.cle) throw new Error('Correction indisponible');
      try {
        var r = await t.api({ a: 'correction_morceau', id: t.corr, o: o }, 35000);
        var taille = Number(r.n), total = Number(r.total), bytes = octets(r.d);
        if (!Number.isSafeInteger(taille) || !Number.isSafeInteger(total) || taille <= 0 ||
            o + taille > total || bytes.length !== taille || (t.total && t.total !== total)) throw new Error('Morceau invalide');
        return { bytes: bytes, total: total, mime: r.mime, exp: Number(r.exp) || 0 };
      } catch (e) {
        if (essai >= 2 || navigator.onLine === false || (e && /^(ACCES|CONFIG|INTROUVABLE|EXPIREE)$/.test(e.err))) throw e;
        await new Promise(function (ok) { setTimeout(ok, (essai + 1) * 650); });
      }
    }
  }

  function ajouterMorceau(t, morceau) {
    t.parties.push(morceau.bytes);
    t.fait += morceau.bytes.length;
    signalerTransfert(t);
  }

  async function chargerMorceauxEnContinu(t) {
    var prochain = t.fait, erreur, echec = false;
    async function lireMorceaux() {
      while (prochain < t.total && t.parallele && !echec) {
        var offset = prochain;
        prochain += t.bloc;
        if (offset < t.fait || t.suivants.has(offset)) continue;
        var morceau;
        try { morceau = await prendreMorceau(t, offset); }
        catch (e) { erreur = e; echec = true; return; }
        if (!t.parallele) return;
        if (morceau.bytes.length !== Math.min(t.bloc, t.total - offset)) {
          t.parallele = false;
          t.suivants.clear();
          return;
        }
        t.suivants.set(offset, morceau);
        while (t.suivants.has(t.fait)) {
          var suivant = t.suivants.get(t.fait);
          t.suivants.delete(t.fait);
          ajouterMorceau(t, suivant);
        }
      }
    }
    await Promise.all([lireMorceaux(), lireMorceaux(), lireMorceaux()]);
    if (t.parallele && echec) throw erreur;
  }

  async function chargerCorrection(t) {
    if (t.retire || t.enCours || t.etat === 'pret' || cleCorrection(t.corr) !== t.cle) return;
    t.enCours = true;
    t.etat = 'chargement';
    signalerTransfert(t);
    try {
      if (t.fait === 0) {
        var local = await cacheCorrection(t);
        if (cleCorrection(t.corr) !== t.cle) return;
        if (local) {
          t.exp = local.exp;
          t.relecture = true;
          correctionPrete(t, local.blob);
          return;
        }
      }
      if (navigator.onLine === false) { t.etat = 'pause'; return; }
      t.reseau = true;
      signalerTransfert(t);
      if (!t.total) {
        var premier = await prendreMorceau(t, 0);
        t.total = premier.total;
        t.bloc = premier.bytes.length;
        t.mime = premier.mime || t.mime;
        t.exp = premier.exp || t.exp;
        ajouterMorceau(t, premier);
      }
      if (t.parallele && t.fait < t.total) await chargerMorceauxEnContinu(t);
      while (!t.parallele && t.fait < t.total) ajouterMorceau(t, await prendreMorceau(t, t.fait));
      if (t.retire || cleCorrection(t.corr) !== t.cle) return;
      var blob = new Blob(t.parties, { type: t.mime });
      t.parties = [];
      if (t.exp && t.exp <= Date.now()) { t.etat = 'expiree'; return; }
      if (t.exp) await cacheCorrection(t, blob);
      if (cleCorrection(t.corr) !== t.cle) return;
      correctionPrete(t, blob);
    } catch (e) {
      t.etat = e?.err === 'EXPIREE' ? 'expiree' : navigator.onLine === false ? 'pause' : 'erreur';
    } finally {
      t.enCours = false;
      t.reseau = false;
      signalerTransfert(t);
    }
  }

  function reprendreCorrections() {
    transfertsCorrections.forEach(function (t) {
      if (t.exp && t.exp <= Date.now()) {
        if (t.url) URL.revokeObjectURL(t.url);
        transfertsCorrections.delete(t.cle);
        cacheCorrection(t);
      } else if (t.etat === 'pause' || t.etat === 'erreur') chargerCorrection(t);
    });
  }
  window.addEventListener('online', reprendreCorrections);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') reprendreCorrections();
  });

  function tempsSousTitre(temps, court) {
    var ms = Math.round(Math.max(0, temps) * 1000), sec = Math.floor(ms / 1000);
    var deux = function (n) { return String(n).padStart(2, '0'); };
    var horloge = deux(Math.floor(sec / 60) % 60) + ':' + deux(sec % 60);
    if (!court || sec >= 3600) horloge = deux(Math.floor(sec / 3600)) + ':' + horloge;
    return court ? horloge : horloge + '.' + String(ms % 1000).padStart(3, '0');
  }

  function blocTranscription(parent, video, transfert, api) {
    var bloc = document.createElement('section');
    bloc.className = 'card md-transcription';
    bloc.innerHTML = '<header><h2>Transcription</h2><button class="s" type="button" aria-pressed="true" hidden>Sous-titres</button></header>' +
      '<p class="lib" role="status">Chargement des sous-titres…</p>';
    parent.appendChild(bloc);
    var etat = bloc.querySelector('[role="status"]'), bouton = bloc.querySelector('button');
    var adresseSousTitres = '', retirerEcoutes;
    function afficher(resultat) {
      if (!bloc.isConnected) return;
      var filtre = window.NK_SOUS_TITRES.filtrer(resultat.segments), segments = filtre.segments;
      if (!segments.length) {
        etat.textContent = 'Aucun sous-titre fiable disponible pour cette correction.';
        return;
      }
      etat.textContent = (resultat.modele === 'scribe_v3' ? 'ElevenLabs · Scribe v3' : 'Source de la transcription non identifiée') +
        (filtre.partielle || resultat.partielle ? ' · passages incertains masqués' : '');
      var lignes = document.createElement('ol');
      lignes.className = 'md-transcription-lignes';
      var vtt = 'WEBVTT\n\n';
      segments.forEach(function (segment) {
        var ligne = document.createElement('li'), aller = document.createElement('button');
        aller.type = 'button'; aller.className = 's'; aller.textContent = tempsSousTitre(segment.debut, true);
        aller.setAttribute('aria-label', 'Aller à ' + aller.textContent);
        aller.onclick = function () { video.currentTime = segment.debut; };
        var texte = document.createElement('span'); texte.textContent = segment.texte;
        ligne.append(aller, texte); lignes.appendChild(ligne);
        var cue = segment.texte.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        vtt += tempsSousTitre(segment.debut) + ' --> ' + tempsSousTitre(segment.fin) + ' line:83% size:86% align:center\n' + cue + '\n\n';
      });
      bloc.appendChild(lignes);
      var incrustation = document.createElement('div'), texteActif = document.createElement('span');
      incrustation.className = 'md-sous-titre';
      incrustation.setAttribute('aria-hidden', 'true');
      incrustation.hidden = true;
      incrustation.appendChild(texteActif);
      video.parentElement.appendChild(incrustation);

      // La piste native prend le relais quand le système ouvre la vidéo hors du lecteur.
      var piste = document.createElement('track');
      piste.kind = 'subtitles'; piste.srclang = 'fr'; piste.label = 'Français';
      adresseSousTitres = URL.createObjectURL(new Blob([vtt], { type: 'text/vtt;charset=utf-8' }));
      piste.src = adresseSousTitres;
      video.appendChild(piste);
      var actif = true, externe = false;
      function actualiser() {
        var t = video.currentTime, bas = 0, haut = segments.length;
        while (bas < haut) {
          var milieu = (bas + haut) >>> 1;
          if (segments[milieu].fin <= t) bas = milieu + 1;
          else haut = milieu;
        }
        var visible = actif && !externe && bas < segments.length && t >= segments[bas].debut;
        incrustation.hidden = !visible;
        texteActif.textContent = visible ? segments[bas].texte : '';
      }
      function modeExterne(change) {
        externe = change;
        piste.track.mode = actif && externe ? 'showing' : 'disabled';
        actualiser();
      }
      function ouvrirExterne() { modeExterne(true); }
      function fermerExterne() { modeExterne(false); }
      function pleinEcran() { modeExterne(document.fullscreenElement === video || video.webkitDisplayingFullscreen === true); }
      bouton.hidden = false;
      bouton.onclick = function () {
        actif = !actif;
        bouton.setAttribute('aria-pressed', String(actif));
        modeExterne(externe);
      };
      var ecoutes = {timeupdate:actualiser, seeking:actualiser, ended:actualiser,
        webkitbeginfullscreen:ouvrirExterne, webkitendfullscreen:fermerExterne,
        enterpictureinpicture:ouvrirExterne, leavepictureinpicture:fermerExterne};
      Object.keys(ecoutes).forEach(function (nom) { video.addEventListener(nom, ecoutes[nom]); });
      document.addEventListener('fullscreenchange', pleinEcran);
      retirerEcoutes = function () {
        Object.keys(ecoutes).forEach(function (nom) { video.removeEventListener(nom, ecoutes[nom]); });
        document.removeEventListener('fullscreenchange', pleinEcran);
      };
      actualiser();
    }
    api({ a: 'correction_transcription', id: transfert.corr }).then(function (r) {
      var resultat = r.transcription;
      if (!bloc.isConnected) return;
      if (resultat) afficher(resultat);
      else etat.textContent = 'Cette correction n’a pas de transcription.';
    }).catch(function () {
      if (bloc.isConnected) etat.textContent = 'Les sous-titres n’ont pas pu être chargés.';
    });
    return function () {
      if (retirerEcoutes) retirerEcoutes();
      if (adresseSousTitres) URL.revokeObjectURL(adresseSousTitres);
    };
  }

  /* Lecteur de correction : la vidéo arrive par morceaux via l'API (jeton du client), jamais par un lien partageable. */
  function lire(corr, src, v, esc, api) {
    window.NK_SON?.preparer?.();
    var ov = document.createElement('div');
    ov.className = 'md-lec';
    ov.innerHTML = '<div class="md-haut"><b>Correction de ton coach</b><button class="s" id="md-fermer">Fermer</button></div><div class="md-sc" id="md-sc">' + sceneSvg(300) + '<div class="md-pb"><i id="md-pi"></i></div><div class="md-etat" id="md-etat">Ta correction arrive…</div></div>';
    document.body.appendChild(ov);
    var vivant = true, etat = ov.querySelector('#md-etat'), arreterFacteur;
    var transfert = suivreCorrection(corr, api), fermerTranscription, minuteurExpiration;
    var ficheCourante = (M.liste || []).find(function (x) { return x.id === src && x.corr === corr; });
    if (ficheCourante?.exp) transfert.exp = ficheCourante.exp;
    function stopperFacteur() { if (arreterFacteur) { arreterFacteur(); arreterFacteur = null; } }
    ov.querySelector('#md-fermer').onclick = function () { vivant = false; clearTimeout(minuteurExpiration); transfert.ecoutes.delete(actualiserTransfert); stopperFacteur(); if (fermerTranscription) fermerTranscription(); var vd = ov.querySelector('video'); if (vd) vd.pause(); ov.remove(); };
    function montrer(url, blob) {
      if (!vivant) return;
      var sc0 = ov.querySelector('#md-sc'); if (sc0) sc0.remove();
      var vd = document.createElement('video');
      vd.controls = true; vd.playsInline = true; vd.setAttribute('playsinline', ''); vd.src = url;
      window.NK4?.view(vd,corr,ficheCourante?metaVideo(ficheCourante).exo:'');
      vd.addEventListener('play', function marquer() {
        vd.removeEventListener('play', marquer);
        api({ a: 'correction_vue', id: src }).catch(function () {});
        (M.liste || []).forEach(function (x) { if (x.id === src) x.vue = true; });
        compte();
        if (v && actif()) dessiner(v, esc, api);
      });
      var lecture = document.createElement('div'); lecture.className = 'md-lecture';
      ov.appendChild(lecture);
      var image = document.createElement('div');
      image.className = 'md-image-correction';
      image.appendChild(vd);
      lecture.appendChild(image);
      var vit = 1; try { vit = Number(localStorage.getItem((window.NK_PRIVATE?.key('nk_corr_vit')||'nk_corr_vit'))) || 1; } catch (x) {}
      var barV = document.createElement('div'); barV.className = 'md-vit';
      barV.innerHTML = '<span>Vitesse</span>' + [0.75, 1, 1.25, 1.5].map(function (q) { return '<button type="button" data-vit="' + q + '">' + String(q).replace('.', ',') + '×</button>'; }).join('');
      function setV(q) { vit = q; vd.playbackRate = q; try { localStorage.setItem((window.NK_PRIVATE?.key('nk_corr_vit')||'nk_corr_vit'), String(q)); } catch (x) {} barV.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.vit) === q); }); }
      barV.querySelectorAll('button').forEach(function (b) { b.onclick = function () { setV(Number(b.dataset.vit)); }; });
      ['loadedmetadata', 'play'].forEach(function (n) { vd.addEventListener(n, function () { if (vd.playbackRate !== vit) vd.playbackRate = vit; }); });
      setV(vit);
      lecture.appendChild(barV);
      var dl = document.createElement('button'); dl.className = 's'; dl.textContent = 'Enregistrer une copie'; dl.style.cssText = 'margin:10px 14px';
      dl.onclick = function () {
        var ext = /webm/i.test(blob.type) ? 'webm' : /quicktime/i.test(blob.type) ? 'mov' : 'mp4';
        var nom = 'NEYKRA - Correction.' + ext;
        var fichier;
        try { fichier = new File([blob], nom, { type: blob.type }); } catch (e) {}
        if (fichier && navigator.canShare && navigator.canShare({ files: [fichier] })) {
          navigator.share({ files: [fichier] }).catch(function (e) { if (!e || e.name !== 'AbortError') enregistrer(); });
          return;
        }
        enregistrer();
        function enregistrer() {
          var a = document.createElement('a'); a.href = url; a.download = nom; document.body.appendChild(a); a.click(); a.remove();
        }
      };
      lecture.appendChild(dl);
      var fiche = (M.liste || []).find(function (x) { return x.id === src && x.corr === corr; });
      if (fiche) lecture.insertAdjacentHTML('beforeend', blocHtml(fiche, esc));
      fermerTranscription = blocTranscription(lecture, vd, transfert, api);
      if (transfert.exp) minuteurExpiration = setTimeout(function () {
        vd.pause();
        fermerTranscription();
        fermerTranscription = null;
        lecture.remove();
        URL.revokeObjectURL(url);
        transfertsCorrections.delete(transfert.cle);
        cacheCorrection(transfert, null, true);
        var avertissement = document.createElement('p');
        avertissement.className = 'lib';
        avertissement.textContent = 'Cette correction a expiré après 7 jours.';
        ov.appendChild(avertissement);
      }, Math.max(0, transfert.exp - Date.now()));
    }
    function actualiserTransfert(t) {
      if (!vivant) return;
      var pi = ov.querySelector('#md-pi'), relance = ov.querySelector('#md-reessayer');
      var pc = t.total ? Math.floor(t.fait * 100 / t.total) : 0;
      if (pi) pi.style.width = pc + '%';
      if (t.etat === 'pret') {
        transfert.ecoutes.delete(actualiserTransfert);
        stopperFacteur();
        if (!t.relecture && window.NK_SON && window.NK_SON.jouerSiActif) window.NK_SON.jouerSiActif('facteurArrivee');
        montrer(t.url, t.blob);
        return;
      }
      if (t.etat === 'chargement') {
        if (relance) relance.remove();
        etat.textContent = 'Ta correction arrive…' + (t.total ? ' ' + pc + ' %' : '');
        if (t.reseau && !arreterFacteur) {
          ov.querySelector('#md-sc').classList.remove('md-arret');
          arreterFacteur = ambianceFacteur(ov.querySelector('#md-sc'));
        }
        return;
      }
      stopperFacteur();
      if (t.etat === 'expiree') {
        if (relance) relance.remove();
        etat.textContent = 'Cette correction a expiré après 7 jours.';
        return;
      }
      etat.textContent = (t.etat === 'pause' ? 'En attente de connexion.' : 'Chargement interrompu.') +
        (pc > 0 ? ' Progression conservée (' + pc + ' %).' : '');
      if (!relance) {
        relance = document.createElement('button');
        relance.id = 'md-reessayer'; relance.type = 'button'; relance.className = 's';
        relance.textContent = 'Reprendre le téléchargement';
        relance.onclick = function () { window.NK_SON?.preparer?.(); chargerCorrection(t); };
        etat.after(relance);
      }
    }
    if (transfert.etat === 'pret' && (!transfert.exp || transfert.exp > Date.now())) return montrer(transfert.url, transfert.blob);
    transfert.ecoutes.add(actualiserTransfert);
    if (transfert.exp && transfert.exp <= Date.now()) {
      transfert.etat = 'expiree';
      actualiserTransfert(transfert);
    } else if (transfert.enCours) actualiserTransfert(transfert);
    else chargerCorrection(transfert);
  }

  function charger(v, esc, api) {
    M.charge = true;
    api({ a: 'media_liste' }).then(function (r) { M.charge = false; M.liste = r.videos || []; window.NK4?.review(M.liste); if (!M.occupe) dessiner(v, esc, api); })
      .catch(function () { M.charge = false; if (!M.occupe) dessiner(v, esc, api); });
  }

  /* Utilisé par le logbook : liste des vidéos (avec corrections et points clés), lecture d'une correction, bloc de points. */
  window.NK_CORR = {
    liste: function (api) { return api({ a: 'media_liste' }).then(function (r) { M.liste = r.videos || []; window.NK4?.review(M.liste); compte(); return M.liste; }); },
    lire: function (corr, src, esc, api) { lire(corr, src, null, esc, api); },
    blocHtml: blocHtml,
    sceneSvg: sceneSvg,
    compte: compte
  };

  window.rendreMedias = function (v, api, esc) {
    M.conf = null;
    cacheCorrection({ cle:cleCorrection(''), corr:'' });
    dessiner(v, esc, api);
    if (!M.occupe) charger(v, esc, api);
  };
})();
