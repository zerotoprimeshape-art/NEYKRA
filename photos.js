/* Onglet « Photos » : photos de suivi (4 poses), comparaison avant/après et visuels Instagram (carrousel 4:5 et story 9:16). */
(function () {
  'use strict';
  var POSES = [['face', 'Face'], ['dos', 'Dos'], ['profil', 'Profil'], ['bras', 'Profil bras tendu']];
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var FONT = '"Barlow Condensed","Arial Narrow","Roboto Condensed",Impact,sans-serif';
  var CLE = 'nk_ph', CLE_T = 'nk_ph_titre';
  var P = { liste: null, prenom: '', f: null, a: '', b: '', titre: '', fmt: 'carrousel', cadre: 'remplir', vis: [], occupe: false, msg: '' };
  var R = { v: null, api: null, esc: null };
  var st = document.createElement('style');
  st.textContent =
    '.ph-gt{display:flex;justify-content:space-between;align-items:baseline;margin:0 0 8px}.ph-gt span{color:var(--mut);font-weight:600;font-size:14px}' +
    '.ph-g{padding:10px 0;border-top:1px solid var(--line)}.ph-g:first-of-type{border-top:0}' +
    '.ph-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.ph-grid figure{margin:0;position:relative}' +
    '.ph-th{display:block;width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;background:var(--card2)}' +
    '.ph-vide{aspect-ratio:3/4;border-radius:8px;border:1px dashed var(--line);display:grid;place-items:center;color:var(--mut);font-size:12px}' +
    '.ph-grid figcaption{font-size:11px;color:var(--mut);text-align:center;margin-top:3px;line-height:1.2}' +
    '.ph-x{position:absolute;top:3px;right:3px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.7);color:#fff;font-size:16px;line-height:1;padding:0}' +
    '.ph-msg{min-height:20px;font-size:14px;color:var(--acc2);margin:10px 0 0}' +
    '.ph-vis{margin:14px 0 0}.ph-vis img{width:100%;display:block;border-radius:12px;border:1px solid var(--line)}' +
    '.ph-dl{display:grid;place-items:center;min-height:48px;border-radius:12px;background:var(--card2);border:1px solid var(--line);color:var(--txt);font:700 16px var(--font);text-decoration:none;padding:0 18px;margin-top:8px}' +
    '.ph-sel{width:100%;min-width:0;min-height:44px;padding:8px 12px;color:var(--txt);background:var(--card2);border:1px solid var(--line);border-radius:12px;font:600 16px var(--font);color-scheme:dark}';
  document.head.appendChild(st);
  try { var c0 = JSON.parse(localStorage.getItem(CLE) || 'null'); if (c0) { P.liste = c0.liste; P.prenom = c0.prenom || ''; } } catch (e) {}
  try { P.titre = JSON.parse(localStorage.getItem(CLE_T) || '""') || ''; } catch (e) {}

  /* ---------- Outils ---------- */
  function auj() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dateCourte(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + MOIS[Number(p[1]) - 1] + ' ' + p[0]; }
  function kg(p) { return (Math.round(p * 10) / 10).toFixed(1).replace('.', ','); }
  function semaines(a, b) { return Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 6048e5)); }
  function sousTitre(av, ap) {
    var s = semaines(av.date, ap.date), dur = s + (s > 1 ? ' semaines' : ' semaine');
    if (av.poids == null || ap.poids == null) return 'En ' + dur;
    var d = Math.round((ap.poids - av.poids) * 10) / 10, sg = d < 0 ? '- ' : d > 0 ? '+ ' : '';
    return sg + Math.abs(d).toFixed(1).replace('.', ',') + ' kg en ' + dur;
  }
  function groupes() {
    var g = {};
    (P.liste || []).forEach(function (p) {
      var o = g[p.date] || (g[p.date] = { date: p.date, poses: {}, poids: null });
      o.poses[p.pose] = p;
      if (p.poids != null && o.poids == null) o.poids = p.poids;
    });
    return Object.keys(g).sort().map(function (k) { return g[k]; });
  }
  function groupe(date) { return groupes().filter(function (g) { return g.date === date; })[0]; }
  function msg(t) { P.msg = t; var e = R.v && R.v.querySelector('.ph-msg'); if (e) e.textContent = t; }
  function actif() { var b = document.querySelector('#tabs button.on'); return b && b.dataset.t === 'photos'; }

  /* ---------- Mémoire locale des images (IndexedDB) ---------- */
  function bd() {
    if (!bd.p) bd.p = new Promise(function (ok, ko) {
      try { var r = indexedDB.open('nk_photos', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p'); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { ko(r.error); }; } catch (e) { ko(e); }
    });
    return bd.p;
  }
  function bdLire(k) { return bd().then(function (d) { return new Promise(function (ok) { var q = d.transaction('p').objectStore('p').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function bdEcrire(k, v) { return bd().then(function (d) { return new Promise(function (ok) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').put(v, k); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }
  function bdSuppr(k) { return bd().then(function (d) { return new Promise(function (ok) { var t = d.transaction('p', 'readwrite'); t.objectStore('p').delete(k); t.oncomplete = ok; t.onerror = ok; }); }).catch(function () {}); }

  var file = Promise.resolve();
  function donnee(id) {
    return bdLire(id).then(function (d) {
      if (d) return d;
      var p = file.then(function () { return R.api({ a: 'photo_donnee', id: id }); }).then(function (r) { bdEcrire(id, r.data); return r.data; });
      file = p.catch(function () {});
      return p;
    });
  }
  function image(src) { return new Promise(function (ok, ko) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ko(new Error('image')); }; i.src = src; }); }
  function miniature(id) {
    return bdLire(id + 't').then(function (m) {
      if (m) return m;
      return donnee(id).then(image).then(function (i) {
        var k = 320 / Math.max(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        var s = c.toDataURL('image/jpeg', 0.75); bdEcrire(id + 't', s); return s;
      });
    });
  }
  function reduire(f) {
    return new Promise(function (ok, ko) {
      var u = URL.createObjectURL(f), i = new Image();
      i.onload = function () {
        var k = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
        c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85));
      };
      i.onerror = function () { URL.revokeObjectURL(u); ko(new Error('format')); };
      i.src = u;
    });
  }

  /* ---------- Visuels (canvas) ---------- */
  function polices() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('italic 800 100px "Barlow Condensed"', 'ÉÔÈéèô0123456789 kgJ'),
      document.fonts.load('italic 500 40px "Barlow Condensed"', 'ÉÔÈéèô0123456789 .jan')
    ]).catch(function () {});
  }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function couvrir(x, img, a, b, w, h, haut) {
    var k = Math.max(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
    x.drawImage(img, a + (w - dw) / 2, b + (h - dh) * haut, dw, dh);
  }
  // Flou obtenu par réduction puis agrandissement (le filtre canvas n'existe pas partout sur iPhone).
  function flou(img, w, h) {
    var c = document.createElement('canvas'); c.width = Math.max(8, Math.round(w / 16)); c.height = Math.max(8, Math.round(h / 16));
    var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; couvrir(x, img, 0, 0, c.width, c.height, 0.3); return c;
  }
  function fond(x, W, H, img) {
    x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H);
    if (img) { x.imageSmoothingQuality = 'high'; x.drawImage(flou(img, W, H), 0, 0, W, H); }
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(12,12,12,.80)'); g.addColorStop(0.5, 'rgba(18,18,18,.66)'); g.addColorStop(1, 'rgba(8,8,8,.88)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function cadre(x, img, a, b, w, h, mode, couleur) {
    x.save(); rr(x, a, b, w, h, 10); x.clip();
    x.fillStyle = '#111'; x.fillRect(a, b, w, h);
    if (mode === 'entier') {
      x.imageSmoothingQuality = 'high'; x.drawImage(flou(img, w, h), a, b, w, h);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(a, b, w, h);
      var k = Math.min(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
      x.drawImage(img, a + (w - dw) / 2, b + (h - dh) / 2, dw, dh);
    } else couvrir(x, img, a, b, w, h, 0.25);
    x.restore();
    x.lineWidth = 4; x.strokeStyle = couleur; rr(x, a + 2, b + 2, w - 4, h - 4, 9); x.stroke();
  }
  function texte(x, t, cx, y, taille, poids, couleur, maxL) {
    var s = taille; x.font = 'italic ' + poids + ' ' + s + 'px ' + FONT;
    if (maxL) while (x.measureText(t).width > maxL && s > 40) { s -= 4; x.font = 'italic ' + poids + ' ' + s + 'px ' + FONT; }
    x.fillStyle = typeof couleur === 'function' ? couleur(s) : couleur; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText(t, cx, y);
  }
  // Logotype NEYKRA tracé en vectoriel (E en trois barres, R ouvert, A sans barre).
  function marque(x, cx, cy, L, couleur) {
    var w = L * 0.083, p = L * 0.1834, h = L * 0.075, x0 = cx - L / 2, y0 = cy - h / 2;
    x.save(); x.strokeStyle = couleur; x.lineWidth = Math.max(2, h * 0.17); x.lineCap = 'butt'; x.lineJoin = 'miter';
    function l(pts, a) { x.beginPath(); pts.forEach(function (q, i) { x[i ? 'lineTo' : 'moveTo'](a + q[0] * w, y0 + q[1] * h); }); x.stroke(); }
    l([[0, 1], [0, 0], [1, 1], [1, 0]], x0);
    l([[0, 0], [1, 0]], x0 + p); l([[0, 0.5], [1, 0.5]], x0 + p); l([[0, 1], [1, 1]], x0 + p);
    l([[0, 0], [0.5, 0.55], [1, 0]], x0 + 2 * p); l([[0.5, 0.55], [0.5, 1]], x0 + 2 * p);
    l([[0, 0], [0, 1]], x0 + 3 * p); l([[1, 0], [0, 0.58], [1, 1]], x0 + 3 * p);
    l([[0, 1], [0, 0], [1, 0], [1, 0.5], [0, 0.5]], x0 + 4 * p); l([[0.45, 0.5], [1, 1]], x0 + 4 * p);
    l([[0, 1], [0.5, 0], [1, 1]], x0 + 5 * p);
    x.restore();
  }
  // o : { fmt, titre, sous, av:{img,date,poids}, ap:{img,date,poids}, cadre }
  function visuel(o) {
    var S = o.fmt === 'story', W = 1080, H = S ? 1920 : 1350, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    fond(x, W, H, o.ap.img);
    var ty = S ? 372 : 203, ts = S ? 150 : 140;
    texte(x, String(o.titre || '').toUpperCase(), W / 2, ty, ts, 800, function (s) { var g = x.createLinearGradient(0, ty - s * 0.72, 0, ty); g.addColorStop(0, '#2b8bff'); g.addColorStop(1, '#0a56d8'); return g; }, 900);
    texte(x, o.sous, W / 2, S ? 448 : 247, S ? 52 : 48, 800, '#ffffff', 960);
    var fw = S ? 482 : 473, fh = S ? 857 : 841, fy = S ? 540 : 283, gap = S ? 36 : 46, ax = Math.round((W - 2 * fw - gap) / 2), bx = ax + fw + gap;
    cadre(x, o.av.img, ax, fy, fw, fh, o.cadre, '#ffffff');
    cadre(x, o.ap.img, bx, fy, fw, fh, o.cadre, '#0770f9');
    var yd = fy + fh + 40, yp = fy + fh + 82;
    texte(x, dateCourte(o.av.date).toUpperCase(), ax + fw / 2, yd, 40, 500, '#ffffff');
    texte(x, dateCourte(o.ap.date).toUpperCase(), bx + fw / 2, yd, 40, 500, '#ffffff');
    if (o.av.poids != null) texte(x, kg(o.av.poids) + ' kg', ax + fw / 2, yp, 40, 800, '#ffffff');
    if (o.ap.poids != null) texte(x, kg(o.ap.poids) + ' kg', bx + fw / 2, yp, 40, 800, '#0770f9');
    marque(x, W / 2, S ? 1585 : 1312, 272, '#ffffff');
    return c;
  }
  function pageFin() {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
    var x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1080, 1350);
    marque(x, 540, 628, 567, '#ffffff');
    texte(x, 'La précision au service de ta transformation.', 540, 716, 32, 500, '#d8d8d8', 900);
    return c;
  }
  window.visuelsPhotos = { visuel: visuel, pageFin: pageFin, polices: polices };
  function blob(c) { return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', 0.92); }); }

  /* ---------- Actions ---------- */
  function rafraichir() {
    return R.api({ a: 'photo_liste' }).then(function (r) {
      P.liste = r.photos || []; P.prenom = r.prenom || P.prenom;
      try { localStorage.setItem(CLE, JSON.stringify({ liste: P.liste, prenom: P.prenom })); } catch (e) {}
      if (actif()) dessiner();
    });
  }
  function envoyer(f) {
    var pose = P.f.pose, date = P.f.date, ps = String(P.f.poids || '').replace(',', '.').trim(), poids = ps === '' ? '' : Number(ps);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return msg('Choisis une date.');
    if (poids !== '' && !(poids >= 25 && poids <= 400)) return msg('Poids : entre 25 et 400 kg.');
    P.occupe = true; msg('Envoi de la photo…');
    reduire(f).then(function (d) { return R.api({ a: 'photo_ajout', pose: pose, date: date, poids: poids, data: d }); })
      .then(function () {
        var i = POSES.map(function (p) { return p[0]; }).indexOf(pose);
        P.f.pose = POSES[(i + 1) % POSES.length][0]; P.msg = 'Photo enregistrée ✓ — passe à la pose suivante.';
        return rafraichir();
      })
      .catch(function (e) { P.msg = 'Envoi impossible' + (e && e.err ? ' (' + e.err + ')' : '') + '. Réessaie.'; })
      .then(function () { P.occupe = false; if (actif()) dessiner(); });
  }
  function supprimer(id) {
    if (!window.confirm('Supprimer cette photo ?')) return;
    msg('Suppression…');
    R.api({ a: 'photo_suppr', id: id }).then(function () { bdSuppr(id); bdSuppr(id + 't'); P.msg = ''; return rafraichir(); })
      .catch(function () { msg('Suppression impossible.'); });
  }
  function generer() {
    var ga = groupe(P.a), gb = groupe(P.b);
    if (!ga || !gb || ga.date === gb.date) return msg('Choisis deux dates différentes.');
    if (ga.date > gb.date) { var t = ga; ga = gb; gb = t; }
    var poses = POSES.filter(function (p) { return ga.poses[p[0]] && gb.poses[p[0]]; });
    if (!poses.length) return msg('Aucune pose en commun entre ces deux dates.');
    var titre = (P.titre || P.prenom || '').trim();
    if (!titre) return msg('Indique le titre (prénom).');
    try { localStorage.setItem(CLE_T, JSON.stringify(P.titre)); } catch (e) {}
    P.occupe = true; P.vis.forEach(function (o) { URL.revokeObjectURL(o.url); }); P.vis = []; msg('Création des visuels…');
    polices().then(function () {
      return Promise.all(poses.map(function (p) {
        return Promise.all([donnee(ga.poses[p[0]].id), donnee(gb.poses[p[0]].id)]).then(function (d) { return Promise.all([image(d[0]), image(d[1])]); })
          .then(function (im) { return { nom: p[1], c: visuel({ fmt: P.fmt, titre: titre, sous: sousTitre(ga, gb), av: { img: im[0], date: ga.date, poids: ga.poids }, ap: { img: im[1], date: gb.date, poids: gb.poids }, cadre: P.cadre }) }; });
      }));
    }).then(function (liste) {
      if (P.fmt === 'carrousel') liste.push({ nom: 'Page finale', c: pageFin() });
      return Promise.all(liste.map(function (o, i) {
        return blob(o.c).then(function (b) {
          var nom = 'neykra-' + P.fmt + '-' + (i + 1) + '.jpg';
          return { nom: o.nom, fichier: new File([b], nom, { type: 'image/jpeg' }), url: URL.createObjectURL(b), dl: nom };
        });
      }));
    }).then(function (vis) { P.vis = vis; P.msg = vis.length + ' visuel' + (vis.length > 1 ? 's' : '') + ' prêt' + (vis.length > 1 ? 's' : '') + '.'; })
      .catch(function (e) { P.msg = 'Création impossible' + (e && e.err ? ' (' + e.err + ')' : '') + '. Vérifie la connexion.'; })
      .then(function () { P.occupe = false; if (actif()) dessiner(); });
  }
  function partager() {
    var fs = P.vis.map(function (o) { return o.fichier; });
    if (navigator.canShare && navigator.canShare({ files: fs })) {
      navigator.share({ files: fs, title: 'NEYKRA' }).catch(function (e) { if (!e || e.name !== 'AbortError') msg('Partage impossible : utilise « Enregistrer » sous chaque image.'); });
    } else msg('Partage indisponible ici : utilise « Enregistrer » sous chaque image.');
  }
  function miniatures() {
    var imgs = R.v.querySelectorAll('img[data-id]');
    var charge = function (img) { miniature(img.dataset.id).then(function (s) { img.src = s; }).catch(function () {}); };
    if (!('IntersectionObserver' in window)) { imgs.forEach(charge); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); charge(e.target); } }); }, { rootMargin: '200px' });
    imgs.forEach(function (i) { io.observe(i); });
  }

  /* ---------- Affichage ---------- */
  function dessiner() {
    var v = R.v, esc = R.esc, G = groupes(), d = G.slice().reverse();
    if (!P.f) P.f = { pose: 'face', date: auj(), poids: '' };
    if (G.length >= 2) {
      if (!groupe(P.a)) P.a = G[0].date;
      if (!groupe(P.b)) P.b = G[G.length - 1].date;
    }
    var h = '<h1>Photos</h1><p class="notes">Quatre poses : face, dos, profil et profil bras tendu. Même lieu, même lumière, même distance à chaque fois, pour que la comparaison reste honnête.</p>';
    h += '<div class="card"><h2>Ajouter une photo</h2>' +
      '<label class="log-choix"><span>Pose</span><select id="ph-pose">' + POSES.map(function (p) { return '<option value="' + p[0] + '"' + (P.f.pose === p[0] ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="row"><label class="f grow"><span>Date</span><input type="date" id="ph-date" value="' + esc(P.f.date) + '"></label>' +
      '<label class="f grow"><span>Poids (kg)</span><input id="ph-poids" inputmode="decimal" placeholder="ex. 72,8" value="' + esc(P.f.poids) + '"></label></div>' +
      '<button class="p" id="ph-ajout" style="width:100%;margin-top:12px"' + (P.occupe ? ' disabled' : '') + '>Choisir ou prendre une photo</button>' +
      '<input type="file" id="ph-fichier" accept="image/*" hidden><div class="ph-msg">' + esc(P.msg) + '</div></div>';
    h += '<div class="card"><h2>Mes photos</h2>';
    if (!d.length) h += '<p class="notes">Aucune photo pour l’instant.</p>';
    d.forEach(function (g) {
      h += '<div class="ph-g"><div class="ph-gt"><b>' + esc(dateCourte(g.date)) + '</b><span>' + (g.poids != null ? esc(kg(g.poids)) + ' kg' : '') + '</span></div><div class="ph-grid">';
      POSES.forEach(function (p) {
        var ph = g.poses[p[0]];
        h += '<figure>' + (ph ? '<img class="ph-th" data-id="' + esc(ph.id) + '" alt="' + esc(p[1]) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="><button class="ph-x" data-x="' + esc(ph.id) + '" aria-label="Supprimer">×</button>' : '<div class="ph-vide">—</div>') + '<figcaption>' + esc(p[1]) + '</figcaption></figure>';
      });
      h += '</div></div>';
    });
    h += '</div>';
    if (G.length >= 2) {
      var opt = function (sel) { return G.map(function (g) { return '<option value="' + g.date + '"' + (sel === g.date ? ' selected' : '') + '>' + esc(dateCourte(g.date)) + (g.poids != null ? ' · ' + esc(kg(g.poids)) + ' kg' : '') + '</option>'; }).join(''); };
      h += '<div class="card"><h2>Comparer et partager</h2>' +
        '<label class="log-choix"><span>Avant</span><select id="ph-a">' + opt(P.a) + '</select></label>' +
        '<label class="log-choix"><span>Après</span><select id="ph-b">' + opt(P.b) + '</select></label>' +
        '<label class="f" style="margin-bottom:10px"><span>Titre (prénom)</span><input id="ph-titre" value="' + esc(P.titre || P.prenom) + '"></label>' +
        '<label class="log-choix"><span>Format</span><select id="ph-fmt"><option value="carrousel"' + (P.fmt === 'carrousel' ? ' selected' : '') + '>Carrousel Instagram (4:5)</option><option value="story"' + (P.fmt === 'story' ? ' selected' : '') + '>Story (9:16)</option></select></label>' +
        '<label class="log-choix"><span>Cadrage des photos</span><select id="ph-cadre"><option value="remplir"' + (P.cadre === 'remplir' ? ' selected' : '') + '>Remplir le cadre (recadre les côtés)</option><option value="entier"' + (P.cadre === 'entier' ? ' selected' : '') + '>Photo entière (bords floutés)</option></select></label>' +
        '<button class="p" id="ph-go" style="width:100%"' + (P.occupe ? ' disabled' : '') + '>Créer les visuels</button>';
      if (P.vis.length) {
        h += P.vis.map(function (o) { return '<div class="ph-vis"><img src="' + o.url + '" alt="' + esc(o.nom) + '"><a class="ph-dl" href="' + o.url + '" download="' + esc(o.dl) + '">Enregistrer · ' + esc(o.nom) + '</a></div>'; }).join('');
        h += '<button class="p" id="ph-share" style="width:100%;margin-top:14px">Partager tout</button>';
      }
      h += '</div>';
    } else if (G.length === 1) h += '<p class="notes">Ajoute des photos à une seconde date pour les comparer.</p>';
    v.innerHTML = h;
    var $ = function (s) { return v.querySelector(s); };
    $('#ph-pose').onchange = function () { P.f.pose = this.value; };
    $('#ph-date').oninput = function () { P.f.date = this.value; };
    $('#ph-poids').oninput = function () { P.f.poids = this.value; };
    $('#ph-ajout').onclick = function () { $('#ph-fichier').click(); };
    $('#ph-fichier').onchange = function () { var f = this.files && this.files[0]; this.value = ''; if (f) envoyer(f); };
    v.querySelectorAll('[data-x]').forEach(function (b) { b.onclick = function () { supprimer(b.dataset.x); }; });
    if ($('#ph-a')) {
      $('#ph-a').onchange = function () { P.a = this.value; };
      $('#ph-b').onchange = function () { P.b = this.value; };
      $('#ph-titre').oninput = function () { P.titre = this.value; };
      $('#ph-fmt').onchange = function () { P.fmt = this.value; };
      $('#ph-cadre').onchange = function () { P.cadre = this.value; };
      $('#ph-go').onclick = generer;
      if ($('#ph-share')) $('#ph-share').onclick = partager;
    }
    miniatures();
  }

  window.rendrePhotos = function (v, api, esc) {
    R.v = v; R.api = api; R.esc = esc;
    dessiner();
    rafraichir().catch(function () { if (!P.liste) msg('Photos indisponibles hors ligne.'); });
  };
})();
