/* NEYKRA — lexique de l'entraînement : tout est écrit sur une seule page, en petit, avec − / + pour grossir. */
(function () {
  'use strict';
  var L = [
    ['Le mouvement', [
      ['Concentrique', 'Phase où le muscle se raccourcit sous la charge : la montée d’un curl.'],
      ['Excentrique', 'Phase où le muscle s’allonge en freinant la charge : la descente d’un curl. Elle se contrôle.'],
      ['Isométrie', 'Le muscle force sans changer de longueur : un gainage, une pause tenue en bas d’un mouvement.'],
      ['Tempo', 'Durée de chaque phase. « 3-1-1 » = 3 s de descente, 1 s de pause, 1 s de montée.'],
      ['Grind', 'Répétition très lente, arrachée, proche de l’échec. La vitesse chute mais la technique doit rester propre.'],
      ['Étirement-raccourcissement', 'Une descente enchaînée vite avec la montée restitue de l’élasticité (comme avant un saut). Une pause en bas réduit cet effet.'],
      ['Technique', 'Amplitude maîtrisée, appuis stables, même trajectoire à chaque répétition. Elle permet de comparer tes performances et limite les compensations.']
    ]],
    ['L’effort', [
      ['Série et répétition', 'Une répétition = un aller-retour. Une série = plusieurs répétitions d’affilée.'],
      ['Fourchette de répétitions', 'Objectif entre deux bornes (8-12). En haut de la fourchette avec une bonne technique : tu montes la charge.'],
      ['Échec', 'Impossible de faire une répétition propre de plus.'],
      ['RIR', 'Répétitions « en réserve » avant l’échec. RIR 2 = tu aurais pu en faire encore deux.'],
      ['Intensité (proximité de l’échec)', 'Ici : à quel point la série approche de l’échec. En force, le mot désigne aussi le pourcentage de la charge maximale.'],
      ['Répétitions « effectives »', 'Idée répandue : les 5 dernières avant l’échec stimuleraient le plus. C’est un modèle pratique, pas un fait démontré. Ce qui est solide : finir assez près de l’échec compte.'],
      ['Temps de repos', 'Pause entre deux séries. Souvent 2 à 3 min sur les gros mouvements, 1 à 2 min en isolation. Repose assez pour refaire une bonne série.']
    ]],
    ['L’échauffement', [
      ['Pourquoi s’échauffer', 'Monter la température, mobiliser les articulations, répéter le geste : on performe mieux et on se prépare à la charge.'],
      ['Échauffement général', 'Quelques minutes d’effort facile (vélo, marche) et de mobilité.'],
      ['Échauffement spécifique', 'Le mouvement du jour, avec une charge légère.'],
      ['Montée en gamme', 'Séries de plus en plus lourdes et courtes avant la série de travail. Elles ne fatiguent pas.']
    ]],
    ['Le matériel', [
      ['Plate loaded', 'Machine que l’on charge avec des disques.'],
      ['Pin loaded', 'Machine à pile de plaques : on choisit la charge avec une goupille.'],
      ['Plate', 'Un disque de fonte (« une plate » = souvent 20 kg par côté dans le langage de salle).'],
      ['Smith machine', 'Barre guidée sur des rails. Très stable, trajectoire imposée.'],
      ['Poulie 1:1', 'La charge affichée est celle que tu tires (aux frottements près).'],
      ['Poulie 2:1', 'La charge est divisée par deux et le câble parcourt deux fois plus de longueur. Ne compare pas deux poulies différentes.'],
      ['Sangles de tirage', 'Elles relient les mains à la barre quand la prise lâche avant le dos ou les fessiers.'],
      ['Cuff', 'Manchette au poignet ou à la cheville, reliée à la poulie : on travaille sans serrer de poignée.']
    ]],
    ['Muscle et positions', [
      ['Hypertrophie', 'Augmentation de la taille du muscle. Elle demande une tension suffisante, de l’effort, de la récupération et des apports adaptés.'],
      ['Muscle étiré / raccourci', 'Étiré : ses deux attaches sont éloignées. Raccourci : elles sont rapprochées.'],
      ['Position anatomique étirée', 'La position des bras ou des jambes allonge le muscle. Curl incliné, coude derrière le buste : biceps plus étiré.'],
      ['Position anatomique raccourcie', 'La position rapproche les attaches. Curl avec le bras levé devant toi, coude à hauteur d’épaule : biceps plus raccourci.'],
      ['Forte tension en étirement', 'L’exercice est le plus dur quand le muscle est long : curl pupitre à la barre, soulevé de terre jambes tendues.'],
      ['Forte tension à mi-course', 'Le plus dur est au milieu : curl debout à la barre, avant-bras à l’horizontale.'],
      ['Forte tension en contraction', 'Le plus dur est muscle raccourci : leg extension lourd en haut selon la machine, élévation latérale aux haltères en haut.'],
      ['Position ≠ tension', 'La position du corps fixe la longueur du muscle ; la machine, la poulie ou le poids libre décide où c’est le plus dur.'],
      ['Stabilité et force', 'Plus tu es stable (dossier, appuis, guidage), plus tu peux pousser fort avec le muscle visé au lieu de chercher l’équilibre.']
    ]],
    ['Ta morphologie', [
      ['Morpho-anatomie', 'La longueur de tes os et la forme de tes muscles changent tes sensations et tes exercices les plus adaptés.'],
      ['Os long / os court', 'Il n’y a pas d’os « moyen » dans l’absolu : on compare des rapports (clavicules et largeur du bassin, fémur et buste). Un fémur long fait pencher davantage le buste au squat.'],
      ['Insertion longue', 'Le muscle descend loin vers son attache : au biceps, il remplit le bras près du coude, avec un pic souvent moins marqué.'],
      ['Insertion courte', 'Le muscle s’arrête plus haut, avec un espace près du coude : le pic du biceps paraît souvent plus marqué. C’est génétique, l’entraînement ne la déplace pas.'],
      ['Body fat', 'Part de masse grasse dans le poids. Toutes les méthodes de mesure sont des estimations : suis surtout l’évolution.']
    ]],
    ['Activité et cardio', [
      ['MET', 'Intensité d’une activité comparée au repos (1 MET). En première approche : kcal = MET × poids (kg) × durée (h), repos compris. L’application compte le MET net (MET − 1), sans le repos. C’est une estimation.'],
      ['Cardio zone 2', 'Effort où tu peux encore parler en phrases. Développe l’endurance avec peu de fatigue et soutient la santé du cœur.'],
      ['Zones 3 et 4', 'Effort soutenu à dur, où parler devient difficile. En petite dose, elles entretiennent ton souffle et ton cœur.']
    ]]
  ];
  var TAILLES = [12, 13, 15, 17, 20, 24], CLE = (window.NK_PRIVATE?.key('nk_lex_taille')||'nk_lex_taille');
  function taille() { try { var n = +localStorage.getItem(CLE); return TAILLES.indexOf(n) >= 0 ? n : 13; } catch (e) { return 13; } }
  function ouvrir() {
    if (document.getElementById('nk-lex')) return;
    var d = document.createElement('dialog'), t = taille();
    d.id = 'nk-lex'; d.setAttribute('aria-labelledby', 'nk-lex-titre');
    d.innerHTML = '<div class="lx-barre"><h2 id="nk-lex-titre">📖 Lexique</h2><button type="button" data-lx="-1" aria-label="Écrire plus petit">−</button><button type="button" data-lx="1" aria-label="Écrire plus grand">+</button><button type="button" data-lx="x" aria-label="Fermer">✕</button></div><div class="lx-corps" tabindex="0">' +
      L.map(function (g) { return '<h3>' + g[0] + '</h3>' + g[1].map(function (x) { return '<p><b>' + x[0] + '</b> · ' + x[1] + '</p>'; }).join(''); }).join('') + '</div>';
    var corps = d.querySelector('.lx-corps');
    function poser() { corps.style.fontSize = t + 'px'; d.querySelector('[data-lx="-1"]').disabled = t === TAILLES[0]; d.querySelector('[data-lx="1"]').disabled = t === TAILLES[TAILLES.length - 1]; }
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-lx]'); if (!b) return;
      if (b.dataset.lx === 'x') { d.close(); return; }
      /* On reste au même endroit de la lecture quand la taille change. */
      var part = corps.scrollTop / (corps.scrollHeight || 1);
      t = TAILLES[Math.max(0, Math.min(TAILLES.length - 1, TAILLES.indexOf(t) + +b.dataset.lx))];
      try { localStorage.setItem(CLE, t); } catch (err) {}
      poser(); corps.scrollTop = part * corps.scrollHeight;
    });
    // Le Lexique recouvre le Logbook. Le fermer conserve la position de la liste.
    var debut = null;
    corps.addEventListener('touchstart', function (e) {
      var p = e.touches[0];
      debut = e.touches.length === 1 ? { x:p.clientX, y:p.clientY, id:p.identifier, top:corps.scrollTop } : null;
    }, { passive:true });
    corps.addEventListener('touchmove', function (e) {
      if (debut && (e.touches.length !== 1 || Math.abs(e.touches[0].clientY - debut.y) > 42)) debut = null;
    }, { passive:true });
    corps.addEventListener('touchcancel', function () { debut = null; });
    corps.addEventListener('touchend', function (e) {
      var a = debut, p = e.changedTouches[0]; debut = null;
      if (!a || !p || p.identifier !== a.id || e.touches.length || Math.abs(corps.scrollTop - a.top) > 6) return;
      var dx = p.clientX - a.x, dy = Math.abs(p.clientY - a.y);
      if (dx >= 65 && dx > 2 * dy && !window.getSelection()?.toString()) d.close();
    }, { passive:true });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); poser(); d.showModal(); corps.focus({ preventScroll: true });
  }
  var st = document.createElement('style');
  st.textContent = '#nk-lex{box-sizing:border-box;width:min(100vw - 12px,620px);max-width:none;--lx-haut:max(4dvh,calc(env(safe-area-inset-top,0px) + 14px));--lx-bas:max(4dvh,env(safe-area-inset-bottom,0px));position:fixed;inset:var(--lx-haut) 0 auto;margin:0 auto;height:calc(100dvh - var(--lx-haut) - var(--lx-bas));max-height:none;padding:0;border:1px solid #2a4d7a;border-radius:16px;background:#0b0c0e;color:#e8edf5;font-family:inherit;overflow:hidden}' +
    '#nk-lex[open]{display:flex;flex-direction:column}#nk-lex::backdrop{background:rgba(0,0,0,.75)}' +
    '#nk-lex .lx-barre{flex:none;background:#141518;display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid #22303f}#nk-lex h2{flex:1;margin:0;font-size:17px;color:#5aa2ff}' +
    '#nk-lex .lx-barre button{width:44px;height:44px;border-radius:12px;border:1px solid #2a2f36;background:#1b1e22;color:#fff;font-size:20px;font-weight:700;font-family:inherit}#nk-lex .lx-barre button:disabled{opacity:.35}' +
    '#nk-lex .lx-corps{flex:1;touch-action:pan-y pinch-zoom;overflow-y:auto;overscroll-behavior:contain;padding:4px 12px 24px;line-height:1.4}' +
    '#nk-lex h3{margin:1.1em 0 .3em;font-size:1.05em;color:#5aa2ff;border-bottom:1px solid #22303f;padding-bottom:3px}#nk-lex p{margin:0 0 .45em}#nk-lex p b{color:#fff}';
  document.head.appendChild(st);
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-lexique]')) ouvrir(); });
  window.NK_LEXIQUE = { ouvrir: ouvrir, contenu: L };
})();
