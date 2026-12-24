/* Exercices de mindset : dix exercices à faire soi-même. Les réponses restent sur l'appareil. */
(function () {
  'use strict';
  var CLE = 'nk_mindset';
  function S(k, t, a, src) { return { k: k, t: t, a: a, src: src }; }
  var EX = [
    S('valeurs', 'Mes affirmations prouvées par mes actes', 'Une phrase n’aide que si tu peux la croire. Pars d’une valeur, puis d’un acte.', 'https://pubmed.ncbi.nlm.nih.gov/19493324/'),
    S('futur', 'Moi version 2.0, dans six mois', 'Décris une journée ordinaire, six mois après avoir tenu tes actions.', 'https://doi.org/10.1371/journal.pone.0222386'),
    S('bio', 'Ma biographie dans cinq ans', 'Écris au présent, comme si c’était fait, à 1 an, 3 ans et 5 ans.', 'https://doi.org/10.1371/journal.pone.0222386'),
    S('sialors', 'Mes plans « si… alors… »', 'Décide à l’avance quoi faire quand l’obstacle arrive.', 'https://doi.org/10.1016/S0065-2601(06)38002-1'),
    S('woop', 'Souhait, résultat, obstacle, plan', 'Rêver ne suffit pas : regarde aussi ce qui bloque.', 'https://doi.org/10.3389/fpsyg.2021.565202'),
    S('visu', 'Visualiser le chemin', 'Deux minutes chaque jour : imagine-toi en train de le faire, pas seulement d’avoir réussi.', 'https://doi.org/10.1177/0146167299025002010'),
    S('victoires', 'Mes trois victoires du jour', 'Les petites réussites comptent. Note-les le soir.', ''),
    S('gratitude', 'Trois choses qui vont bien', 'Une fois par semaine, note ce pour quoi tu es reconnaissant.', 'https://pubmed.ncbi.nlm.nih.gov/12585811/'),
    S('code', 'Mon code de conduite', 'Quelques règles simples que tu choisis, formulées en actions.', ''),
    S('ami', 'Me parler comme à un ami', 'Après un écart, répare au lieu de te punir.', 'https://pubmed.ncbi.nlm.nih.gov/22645164/')
  ];
  var CHAMPS = {
    valeurs: [['Une valeur importante pour moi', 'Ex. : la constance, ma famille'], ['Un acte récent qui la prouve', 'Ex. : je suis allé à la salle malgré la fatigue'], ['Mon affirmation', 'Je suis quelqu’un qui…'], ['Mon prochain acte', 'Demain, je…']],
    futur: [['Mon réveil et ma matinée', ''], ['Comment je m’entraîne et je mange', ''], ['Comment je me sens et ce que les autres remarquent', ''], ['La première action de cette semaine', '']],
    bio: [['Mon prénom', ''], ['Dans 1 an, je…', 'Ce que j’ai accompli, la vie que je mène'], ['Dans 3 ans, je…', ''], ['Dans 5 ans, je…', ''], ['Le premier pas, ce mois-ci', '']],
    sialors: [['Si…', 'Ex. : je rentre tard du travail'], ['Alors je…', 'Ex. : je fais 20 minutes de séance courte'], ['Si…', ''], ['Alors je…', '']],
    woop: [['Mon souhait pour les 4 prochaines semaines', ''], ['Le meilleur résultat, et ce que je ressentirai', ''], ['Mon principal obstacle, en moi', ''], ['Si cet obstacle arrive, alors je…', '']],
    visu: [['L’action que j’imagine', 'Ex. : ma séance de jeudi'], ['Où, quand, le premier geste', ''], ['La difficulté que je me vois dépasser', '']],
    victoires: [['Victoire 1', ''], ['Victoire 2', ''], ['Victoire 3', '']],
    gratitude: [['1', ''], ['2', ''], ['3', '']],
    code: [['Règle 1', 'Ex. : je ne saute pas deux séances de suite'], ['Règle 2', ''], ['Règle 3', ''], ['Règle 4', ''], ['Règle 5', '']],
    ami: [['Ce qui s’est passé, sans me juger', ''], ['Ce que je dirais à un ami', ''], ['Ce que je fais maintenant', '']]
  };
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  function ecrire(v) { try { localStorage.setItem(CLE, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function el(tag, classe, texte) { var x = document.createElement(tag); if (classe) x.className = classe; if (texte != null) x.textContent = texte; return x; }
  function bouton(classe, texte, action) { var b = el('button', classe, texte); b.type = 'button'; b.addEventListener('click', action); return b; }
  function dialogue(titre) {
    var d = el('dialog', 'nk-ms'), h = el('header'), c = el('div', 'nk-ms-c');
    d.setAttribute('aria-label', titre);
    h.append(el('h2', '', titre), bouton('nk-ms-x', '✕', function () { d.close(); }));
    h.lastChild.setAttribute('aria-label', 'Fermer');
    d.append(h, c); document.body.append(d);
    d.addEventListener('close', function () { d.remove(); });
    var debut = null;
    d.addEventListener('touchstart', function (e) {
      var p = e.touches[0];
      debut = e.touches.length === 1 && !e.target.closest('textarea,input,a,.nk-ms-x') ? { x:p.clientX, y:p.clientY, id:p.identifier, top:d.scrollTop } : null;
    }, { passive:true });
    d.addEventListener('touchmove', function (e) {
      if (debut && (e.touches.length !== 1 || Math.abs(e.touches[0].clientY - debut.y) > 42)) debut = null;
    }, { passive:true });
    d.addEventListener('touchcancel', function () { debut = null; });
    d.addEventListener('touchend', function (e) {
      var a = debut, p = e.changedTouches[0]; debut = null;
      if (!a || !p || p.identifier !== a.id || e.touches.length || Math.abs(d.scrollTop - a.top) > 6) return;
      var dx = p.clientX - a.x, dy = Math.abs(p.clientY - a.y);
      if (dx >= 65 && dx > 2 * dy && !window.getSelection()?.toString()) d.close();
    }, { passive:true });
    d.showModal();
    return { d: d, c: c, h: h.firstChild };
  }
  function liste(v) {
    v.h.textContent = 'Exercices de mindset';
    var faits = lire();
    v.c.replaceChildren(el('p', 'nk-ms-note', 'Choisis-en un seul et tiens-le une semaine. Tes réponses restent sur ce téléphone.'));
    EX.forEach(function (x, i) {
      var b = bouton('nk-ms-carte', '', function () { exercice(v, x); });
      var f = faits[x.k] && faits[x.k].some(function (t) { return t; });
      b.append(el('strong', '', (i + 1) + '. ' + x.t), el('small', '', (f ? '✓ commencé · ' : '') + x.a));
      v.c.append(b);
    });
    v.c.append(el('p', 'nk-ms-note', 'Ces exercices soutiennent la motivation, sans garantir un résultat. Si tu traverses une période difficile, parles-en à un professionnel de santé.'));
    v.d.scrollTop = 0;
  }
  function exercice(v, x) {
    v.h.textContent = x.t;
    var tout = lire(), val = tout[x.k] || [], etat = el('p', 'nk-ms-note');
    etat.setAttribute('role', 'status');
    v.c.replaceChildren(bouton('nk-ms-retour', '‹ Tous les exercices', function () { liste(v); }), el('p', 'nk-ms-intro', x.a));
    CHAMPS[x.k].forEach(function (c, i) {
      var l = el('label', '', c[0]), t = el('textarea');
      t.rows = 2; t.placeholder = c[1]; t.value = val[i] || ''; t.maxLength = 1000;
      t.addEventListener('input', function () {
        var a = lire(); a[x.k] = a[x.k] || []; a[x.k][i] = t.value;
        etat.textContent = ecrire(a) ? 'Enregistré sur ce téléphone.' : 'Impossible d’enregistrer sur ce téléphone : copie ton texte.';
      });
      l.append(t); v.c.append(l);
    });
    v.c.append(etat, bouton('nk-ms-retour', 'Effacer mes réponses', function () {
      if (!window.confirm('Effacer tes réponses à cet exercice ?')) return;
      var a = lire(); delete a[x.k]; ecrire(a); exercice(v, x);
    }));
    if (x.src) { var s = el('a', 'nk-ms-src', 'Consulter l’étude liée'); s.href = x.src; s.target = '_blank'; s.rel = 'noopener noreferrer'; v.c.append(s); }
    v.d.scrollTop = 0;
  }
  function ouvrir(retourMenu) {
    var v = dialogue('Exercices de mindset');
    liste(v);
    if (typeof retourMenu === 'function') v.d.querySelector('.nk-ms-x').addEventListener('click', retourMenu, {once:true});
  }
  /* Choix entre les deux modules de Connaissances. */
  function choisir(flux) {
    if (document.querySelector('dialog[open]')) return;
    var v = dialogue('Connaissances');
    var aide = el('p','nk-ms-note','← Vers le Flux · Glisse vers le bas depuis le titre pour fermer');
    v.c.append(aide);
    window.NK_DECOUVRIR?.preparer?.();
    function carte(titre, texte, action) { var b = bouton('nk-ms-carte nk-ms-grand', '', function () { if (action === flux) v.d.close(); action(); }); b.append(el('strong', '', titre), el('small', '', texte)); v.c.append(b); }
    carte('📚 Le Flux', 'Fiches, citations, astuces et quiz à faire défiler', flux);
    carte('🧠 Exercices de mindset', 'Dix exercices à faire à ton rythme', ouvrir);
  }
  var css = document.createElement('style');
  css.textContent = 'dialog.nk-ms{box-sizing:border-box;position:fixed;inset:0;width:100%;max-width:100%;height:100dvh;max-height:none;margin:0;padding:0;border:0;overflow-y:auto;overscroll-behavior:contain;color:#f4f7ff;background:#0b0a1a;font-family:inherit}' +
    '.nk-ms header{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 12px;background:#0b0a1a;border-bottom:1px solid #2c2a4a}.nk-ms h2{margin:0;font-size:20px;line-height:1.25;color:#fff}' +
    '.nk-ms button{font-family:inherit;color:#fff;cursor:pointer}.nk-ms-x{flex:none;width:44px;height:44px;border:0;border-radius:99px;background:rgba(255,255,255,.12);font-size:17px}' +
    '.nk-ms-carte,.nk-ms-note,.nk-ms-intro{touch-action:pan-y pinch-zoom}.nk-ms-c{box-sizing:border-box;max-width:560px;margin:0 auto;padding:14px 16px calc(30px + env(safe-area-inset-bottom))}' +
    '.nk-ms-carte{display:block;width:100%;margin:0 0 10px;padding:14px 16px;border:1px solid #c4b5fd66;border-radius:14px;background:#17142e;text-align:left}.nk-ms-carte strong{display:block;font-size:16px;line-height:1.35}.nk-ms-carte small{display:block;margin-top:4px;font-size:13.5px;line-height:1.45;color:#c9d4ea}.nk-ms-grand{padding:26px 18px}.nk-ms-grand strong{font-size:20px}' +
    '.nk-ms-intro{font-size:17px;line-height:1.5}.nk-ms-note{font-size:13.5px;line-height:1.5;color:#c9d4ea}' +
    '.nk-ms label{display:block;margin:14px 0 0;font-size:15px;font-weight:700;color:#c4b5fd}.nk-ms textarea{box-sizing:border-box;display:block;width:100%;margin-top:6px;padding:10px 12px;border:1px solid #4a4670;border-radius:12px;background:#12102a;color:#fff;font:inherit;font-size:16px;font-weight:400;resize:vertical}' +
    '.nk-ms-retour{min-height:44px;margin:6px 0;padding:0 16px;border:1px solid #4a4670;border-radius:99px;background:transparent}.nk-ms-src{display:block;margin-top:10px;min-height:44px;color:#a8d1ff;font-size:14px}';
  document.head.append(css);
  window.NK_MINDSET = { ouvrir: ouvrir, choisir: choisir, exercices: EX, champs: CHAMPS };
})();
