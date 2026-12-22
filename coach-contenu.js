/* Coach V4 — studio Instagram : semaine éditoriale, modèles de story, idées de Reels.
   La trame vient de « ZTPS SIMPLE › CAL/ÉDITORIAL » et « SUJETS REELS ». L’avancement est enregistré avec la gestion coach (clé « contenu »). */
(function () {
  'use strict';
  const G = () => window.neykraGestionCoach, V = () => window.NK_V4, W = 1080, H = 1920;
  const JOURS = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
  const plus = (iso,n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0,10); };
  const jourSem = iso => new Date(iso + 'T12:00:00Z').getUTCDay();
  const num = iso => Math.floor(Date.parse(iso + 'T12:00:00Z') / 864e5);

  const TYPES = {
    perso:['🙂','Story perso'], bilan:['📋','Coulisses des bilans'], sondage:['📊','Sondage'], quiz:['❓','Quiz'], valeur:['💡','Conseil utile'], mindset:['🧠','Phrase mindset'],
    preuve:['💬','Avis client'], avap:['📸','Avant / après'], contexte:['📖','Contexte de la transformation'], cta:['👉','Appel à l’action'], entrainement:['🏋️','Story entraînement'], opinion:['🎙️','Story opinion'], repost:['🔁','Repost client ou Reel']
  };
  const TRAME = {
    1:{ e:['perso','sondage','preuve'], c:['perso','sondage','preuve','entrainement','repost'], reel:'Reel face caméra' },
    2:{ e:['avap','contexte','cta'], c:['perso','avap','contexte','cta','entrainement','repost'], reel:'Reel face caméra' },
    3:{ e:['valeur','quiz','opinion'], c:['perso','valeur','quiz','preuve','opinion','repost'], reel:'Vocal client ou capture WhatsApp' },
    4:{ e:['perso','quiz','entrainement'], c:['perso','avap','contexte','cta','sondage','repost'], reel:'Reel viral' },
    5:{ e:['valeur','mindset','preuve'], c:['perso','valeur','mindset','preuve','opinion','repost'], reel:'Reel avant / après' },
    6:{ e:['perso','avap','sondage'], c:['perso','avap','contexte','cta','sondage','repost'], reel:'Reel viral' },
    0:{ e:['bilan','quiz','cta'], c:['bilan','avap','contexte','cta','sondage','repost'], reel:'Reel inspirant : transformation' }
  };
  const FILMER = {
    perso:['Ton café avant de partir et ta priorité du jour.','Ton sac de sport prêt, et pourquoi tu le prépares la veille.','Un repas simple de ta journée, sans mise en scène.','Ta marche du jour et ton nombre de pas.','Un moment avec tes proches : la vie à côté du sport.','Ce que tu as appris cette semaine, en une phrase.','Ton bureau pendant que tu travailles sur NEYKRA.'],
    bilan:['Ton écran flouté pendant les bilans, et ce que tu regardes en premier.','Une victoire de client de la semaine, sans donner son nom.','L’erreur que tu as vue le plus souvent dans les bilans de la semaine.'],
    entrainement:['Un réglage de machine que peu de gens connaissent.','Ta meilleure série du jour, avec le RIR annoncé.','Avant / après d’une correction technique sur toi.','Comment caler ses pieds sur un RDL sans décoller les talons.','Le bloc de yoga au hack squat quand on manque de mobilité.','Ton échauffement en 20 secondes.'],
    repost:['Repartage la story d’un client qui t’a identifié, avec un mot personnel.','Repartage ton dernier Reel avec une question en texte.','Repartage un ancien carrousel et dis pour qui il est utile.']
  };
  const OPINION = ['Changer de programme souvent, bonne ou mauvaise idée ?','Pourquoi tu cherches toujours à recommencer de zéro ?','Motivation et discipline : la différence.','Ton coach doit-il avoir un physique de bodybuilder ?','Pourquoi tu dramatises chaque écart ?','Pourquoi l’adhérence à un programme est la vraie clé ?','Pourquoi tu paniques quand ton poids monte ?','Pourquoi choisir un coach qui t’éduque ?'];
  const SONDAGES = [
    ['Ce qui te freine le plus en ce moment ?','Le temps','La motivation'],['Tu te pèses…','Tous les jours','Jamais'],['Ton moment préféré pour t’entraîner ?','Le matin','Le soir'],['Tu notes tes charges à la salle ?','Oui, toujours','Non, de tête'],
    ['Le plus dur à tenir ?','Les repas','Les séances'],['Au restaurant en plein déficit…','Je profite','Je calcule'],['Tu dors combien d’heures ?','Moins de 7 h','7 h ou plus'],['Tu bois assez d’eau ?','Oui','J’oublie'],
    ['Le week-end, ton alimentation…','Reste stable','Part en vrille'],['Haltères ou machines ?','Haltères','Machines'],['Tu fais tes 10 000 pas ?','Presque toujours','Rarement'],['Prochain sujet que tu veux en story ?','Nutrition','Entraînement']
  ];
  const CTAS = [
    ['Tu veux savoir par où commencer ?','Réponds « NEYKRA » à cette story. Je te pose trois questions et je te dis ce que je changerais en premier.'],
    ['Tu as déjà tout essayé ?','Envoie-moi « BILAN » en message privé. On regarde ensemble ce qui bloque vraiment.'],
    ['Tu t’entraînes sans progresser ?','Envoie-moi « SÉANCE ». Je te dis ce que je vérifierais en premier dans ton programme.']
  ];
  const REELS = [
    ['Entraînement',['Les bases de la musculation','Haltères, machine ou poulie : que choisir ?','Combien de temps de repos prendre ?','Faut-il changer de programme souvent ?','Quel volume d’entraînement choisir ?','Comment standardiser ses répétitions, et pourquoi ?','Pourquoi noter tes réglages sur une machine','Comment utiliser ton logbook pour progresser','Comment se placer sur une machine','Quel exercice pour le grand dorsal ?','Comment rattraper un retard de pectoraux ?','Pourquoi l’échauffement n’est pas une perte de temps','Pourquoi te filmer pendant tes séances','Adapter ta séance quand tu manques de temps','Pourquoi la montée en gamme ne devrait pas dépasser 15 répétitions','Pourquoi utiliser des sangles de tirage','Pourquoi utiliser une cuff','S’entraîner avec des courbatures ?','Est-ce dangereux de soulever lourd ?','Les 10 règles en salle de musculation','Reprendre après une longue pause','Marche inclinée : pourquoi ne pas te tenir','Top 5 des accessoires']],
    ['Nutrition',['Combien de protéines dois-je manger ?','Comment créer un déficit ?','Les glucides font-ils grossir ?','Des glucides le soir : à éviter ?','Pourquoi peser tes aliments ?','Manger sain ne veut pas dire perdre du poids','Combien de repas par jour ?','Dois-je couper le sucre ?','Régime rime-t-il avec privation ?','Comment faire au restaurant ?','Calories : raisonner par jour ou par semaine ?','La thermogenèse des protéines','L’alcool et ton physique : que faire ?','S’hydrater quand on n’a pas soif','Comment prendre du poids facilement ?','Le jaune d’œuf et le cholestérol','Les aliments les plus riches en calories','Faim ou envie de manger ?']],
    ['Suivi du corps',['Combien de fois se peser ?','Comment suivre mon évolution ?','Comment standardiser tes photos','Qu’est-ce qu’une courbe de tendance ?','Mon métabolisme est-il lent ?','Perd-on du muscle en déficit ?','Peut-on perdre du gras localement ?','Quel résultat espérer en un an ?','Faut-il faire des abdos pour voir ses abdos ?','Je fais tout à la lettre et je ne perds pas de poids']],
    ['Sommeil et santé',['Comment mieux dormir ?','Le sommeil et la prise de muscle','La lumière bleue et ta récupération','L’impact de la caféine sur tes performances','Pourquoi muscler ton cœur']],
    ['Mindset',['Motivation et discipline : la différence','Pourquoi tu n’arrives pas à te tenir à ton plan','Pourquoi tu recommences toujours de zéro','La loi de Pareto appliquée à ta diète','Pourquoi arrêter d’attendre d’avoir envie','Pourquoi garder tes objectifs pour toi','Pourquoi célébrer tes victoires','Le regard des autres à la salle','Pourquoi tu paniques quand ton poids monte','Pourquoi tu manges quand tu es fatigué','Combien de temps pour créer une habitude ?','Trouver un équilibre sans devenir extrême','Préparer ta tenue et ton sac la veille','La comparaison est un piège']],
    ['Coaching',['Pourquoi te faire coacher','À quoi sert un coaching en ligne ?','Pourquoi le coaching ne sert à rien sans engagement','Pourquoi tu as besoin de retours réguliers','Pourquoi choisir un coach qui t’éduque']]
  ];

  const S = { onglet:'semaine', jour:'', lib:null, tri:null, attente:false, msg:'' };
  let ctx = null, file = Promise.resolve();

  /* ---------- Données ---------- */
  const etat = () => ({ rythme:'essentiel', fait:{}, vus:{}, reels:{}, ...(G().etatComplet()?.contenu || {}) });
  function noter(fn) {
    if (!G().etatComplet()) { V().toast('Le suivi se charge encore.'); return Promise.resolve(false); }
    // Les écritures se suivent une par une : le serveur refuse deux révisions simultanées.
    const p = file.then(() => G().modifierEtat(e => {
      const c = e.contenu = { rythme:'essentiel', fait:{}, vus:{}, reels:{}, ...(e.contenu || {}) };
      fn(c); const limite = plus(G().aujourdRappels(),-120);
      Object.keys(c.fait).forEach(k => { if (k < limite) delete c.fait[k]; });
    })).then(() => true).catch(e => { V().toast(e.message); return false; });
    file = p.then(() => {}); return p.then(ok => { ctx?.redessiner?.(); return ok; });
  }
  function bibliotheque(api) {
    if (S.lib || S.attente) return; S.attente = true;
    Promise.all([fetch('connaissances.json?v=4').then(r => r.json()),api ? api({ a:'coach_kn_get' }).then(r => r.d || {}).catch(() => ({})) : {}]).then(([l,t]) => {
      // Fiches corrigées par le coach, sans la corbeille. Dès qu’il en a publié assez, seules les publiées servent.
      const x = l.filter(f => !['s','d'].includes(t[f.id]?.st)).map(f => ({ ...f, ...(t[f.id]?.ed || {}), ok2:t[f.id]?.st === 'g' }));
      S.lib = { fiches:x.filter(f => f.type === 'article' && f.t && (f.p || []).length) }; ['quiz','astuce','citation'].forEach(k => { const tous = x.filter(f => f.type === k), v = tous.filter(f => f.ok2); S.lib[k] = v.length >= 10 ? v : tous; });
    }).catch(() => { S.lib = { quiz:[], astuce:[], citation:[], fiches:[] }; S.msg = 'Bibliothèque indisponible.'; }).finally(() => { S.attente = false; ctx?.redessiner?.(); });
  }
  const liste = type => ({ quiz:S.lib?.quiz, valeur:S.lib?.astuce, mindset:S.lib?.citation, sondage:SONDAGES, cta:CTAS, opinion:OPINION })[type] || FILMER[type] || [];
  // Choix stable pour un jour donné, en commençant par ce qui n’a pas encore servi.
  function proposer(type, iso, decalage) {
    const l = liste(type); if (!l.length) return null;
    const vus = etat().vus, frais = l.filter(x => !x.id || !vus[x.id] || vus[x.id] === iso), b = frais.length ? frais : l;
    return b[(num(iso) * 7 + (decalage || 0)) % b.length];
  }
  const prog = iso => TRAME[jourSem(iso)], etapes = iso => prog(iso)[etat().rythme === 'complet' ? 'c' : 'e'];
  const debut = iso => plus(iso,-jourSem(iso));
  const phrase = t => { const p = String(t || '').trim(); if (p.length <= 230) return p; const c = p.slice(0,230), i = Math.max(c.lastIndexOf('. '),c.lastIndexOf(' ? '),c.lastIndexOf(' ! ')); return i > 90 ? c.slice(0,i + 1) : c.slice(0,c.lastIndexOf(' ')) + '…'; };

  function brouillon(type, iso, d) {
    const x = proposer(type,iso,d), base = { type, fond:{ quiz:'cosmos', sondage:'bleu', valeur:'emeraude', mindset:'violet', cta:'ambre', preuve:'rose', contexte:'rose' }[type] || 'cosmos', id:x?.id };
    if (type === 'quiz') return { ...base, titre:x?.q || '', options:x?.o.slice() || ['','','',''], bon:x?.ok || 0, texte:x?.e || '' };
    if (type === 'sondage') return { ...base, titre:x[0], options:[x[1],x[2]] };
    if (type === 'valeur') return { ...base, titre:x?.t || '', texte:phrase((x?.p || []).join(' ').split('À appliquer :').reverse()[0]) };
    if (type === 'mindset') return { ...base, titre:x?.p?.[0] || '' };
    if (type === 'cta') return { ...base, titre:x[0], texte:x[1] };
    if (type === 'preuve') return { ...base, titre:'', texte:'' };
    if (type === 'contexte') return { ...base, titre:'Son point de départ', texte:'' };
    return base;
  }

  /* ---------- Dessin des visuels : charte commune, voir coach-modeles.js ---------- */
  const M = () => window.NK_MODELES;
  const ETIQ = { quiz:'Quiz', sondage:'Sondage', valeur:'À retenir', mindset:'Mindset', cta:'À toi', preuve:'Avis client', contexte:'Son histoire' };
  function enPage(b, page) {
    if (b.type === 'quiz') return page ? { k:'reponse', t:b.titre, r:b.options[b.bon] || '', x:b.texte } : { k:'quiz', t:b.titre, i:b.options, sticker:b.sticker };
    if (b.type === 'sondage') return { k:'s', t:b.titre, i:b.options };
    if (b.type === 'mindset') return { k:'citation', t:b.titre };
    if (b.type === 'preuve') return { k:'avis', t:b.titre, x:b.texte };
    return { k:b.type === 'cta' ? 'cta' : 't', t:b.titre, x:b.texte };
  }
  function peindre(cv, b, page, apercu) { M().dessiner(cv,{ id:b.type, cat:'transfo', etiquette:b.type === 'quiz' && page ? 'Réponse' : ETIQ[b.type], theme:b.fond, format:'story', apercu, photo:b.photo, pages:[enPage(b,page)] },0); }
  const pages = b => b.type === 'quiz' ? 2 : 1;
  const enFichier = (b,p,nom) => new Promise(ok => { const c = document.createElement('canvas'); peindre(c,b,p); c.toBlob(x => ok(new File([x],nom + (pages(b) > 1 ? '-' + (p + 1) : '') + '.jpg',{ type:'image/jpeg' })),'image/jpeg',.93); });
  const polices = () => M().polices();

  async function partager(fichiers) {
    try { if (navigator.canShare?.({ files:fichiers })) { await navigator.share({ files:fichiers }); return true; } }
    catch (e) { if (e?.name === 'AbortError') return false; }
    fichiers.forEach((f,i) => setTimeout(() => { const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u),30000); },i * 300));
    V().toast(fichiers.length > 1 ? 'Visuels téléchargés.' : 'Fichier téléchargé.');
    return true;
  }

  /* ---------- Éditeur ---------- */
  function editer(type, iso, index) {
    let d = 0, b = brouillon(type,iso,0), page = 0, prets = [], tour = 0, tempo;
    const esc = V().esc, dlg = document.createElement('dialog');
    dlg.className = 'v4-feuille v4-editeur'; dlg.dataset.famille = 'contenu'; dlg.setAttribute('aria-label','Créer : ' + TYPES[type][1]);
    dlg.innerHTML = '<form><header><div><h2>' + TYPES[type][1] + '</h2></div><button type="button" class="v4-x" aria-label="Fermer">✕</button></header><div class="v4-apercu"><canvas></canvas></div><div class="v4-ed-barre" data-pages></div><div class="v4-f-corps" data-champs></div><p class="v4-erreur" role="alert"></p><button type="button" class="v4-b plein" data-partager>Partager</button><button type="button" class="v4-lien" data-fait>Marquer comme publiée</button></form>';
    const $ = s => dlg.querySelector(s), cv = $('canvas');
    function rendre() {
      if (!dlg.isConnected) return;
      peindre(cv,b,page,true);
      // Les fichiers sont prêts avant le toucher : iOS refuse le partage si l’image se calcule après.
      const t = ++tour; clearTimeout(tempo); prets = []; tempo = setTimeout(async () => { const l = []; for (let p = 0; p < pages(b); p++) l.push(await enFichier(b,p,'neykra-' + type)); if (t === tour) prets = l; },150);
    }
    function champs() {
      const c = [], zone = (k,l,n) => '<label>' + l + '<textarea data-k="' + k + '" rows="' + n + '" maxlength="600">' + esc(b[k]) + '</textarea></label>';
      if (liste(type).length > 1) c.push('<button type="button" class="v4-ajout" data-autre>Proposer autre chose</button>');
      c.push(type === 'preuve' ? zone('texte','Message du client, mot pour mot',4) + '<label>Prénom (avec son accord)<input data-k="titre" maxlength="60" value="' + esc(b.titre) + '"></label>' : zone('titre',type === 'quiz' || type === 'sondage' ? 'Question' : type === 'mindset' ? 'Phrase' : 'Titre',2));
      if (type === 'quiz') c.push('<fieldset class="v4-reponses"><legend>Réponses, coche la bonne</legend>' + b.options.map((o,i) => '<div><input type="radio" name="bon" value="' + i + '" aria-label="Bonne réponse"' + (i === b.bon ? ' checked' : '') + '><input data-o="' + i + '" maxlength="120" value="' + esc(o) + '" aria-label="Réponse ' + (i + 1) + '"></div>').join('') + '</fieldset>' + zone('texte','Explication (2e story)',3) + '<label class="v4-case"><input type="checkbox" data-sticker' + (b.sticker ? ' checked' : '') + '><span>Laisser la place au sticker Quiz d’Instagram</span></label>');
      if (type === 'sondage') c.push('<p class="v4-note">Réponses à taper dans le sticker : <b>' + esc(b.options.join(' / ')) + '</b></p>');
      if (type === 'valeur' || type === 'cta' || type === 'contexte') c.push(zone('texte','Texte',4));
      c.push('<fieldset class="v4-fonds"><legend>Fond</legend>' + Object.entries(M().THEMES).map(([k,f]) => '<button type="button" data-fond="' + k + '" aria-label="' + f[0] + '" aria-pressed="' + (!b.photo && b.fond === k) + '" style="background:radial-gradient(circle at 70% 25%,' + f[1] + ',' + f[2] + ' 45%,#050b20)"></button>').join('') + '<button type="button" data-photo aria-pressed="' + !!b.photo + '">Photo</button><input type="file" accept="image/*" hidden></fieldset>');
      $('[data-champs]').innerHTML = c.join('');
      $('[data-pages]').innerHTML = pages(b) > 1 ? '<div class="v4-seg">' + ['Question','Réponse'].map((t,i) => '<button type="button" data-p="' + i + '" aria-pressed="' + (i === page) + '">' + t + '</button>').join('') + '</div>' : '';
      dlg.querySelectorAll('[data-p]').forEach(x => { x.onclick = () => { page = Number(x.dataset.p); champs(); rendre(); }; });
      dlg.querySelectorAll('[data-k]').forEach(x => { x.oninput = () => { b[x.dataset.k] = x.value; rendre(); }; });
      dlg.querySelectorAll('[data-o]').forEach(x => { x.oninput = () => { b.options[Number(x.dataset.o)] = x.value; rendre(); }; });
      dlg.querySelectorAll('[name=bon]').forEach(x => { x.onchange = () => { b.bon = Number(x.value); rendre(); }; });
      dlg.querySelectorAll('[data-fond]').forEach(x => { x.onclick = () => { b.fond = x.dataset.fond; b.photo = null; champs(); rendre(); }; });
      if ($('[data-sticker]')) $('[data-sticker]').onchange = e => { b.sticker = e.target.checked; page = 0; champs(); rendre(); };
      if ($('[data-autre]')) $('[data-autre]').onclick = () => { const { fond:f, photo, sticker } = b; d++; b = { ...brouillon(type,iso,d), fond:f, photo, sticker }; page = 0; champs(); rendre(); };
      const fi = $('.v4-fonds input'); $('[data-photo]').onclick = () => fi.click();
      fi.onchange = () => { const x = fi.files[0]; if (!x) return; const i = new Image(), u = URL.createObjectURL(x); i.onload = () => { b.photo = i; URL.revokeObjectURL(u); champs(); rendre(); }; i.onerror = () => { $('.v4-erreur').textContent = 'Photo illisible.'; }; i.src = u; };
    }
    const fait = () => { if (index != null) marquer(iso,index,true,b.id); else if (b.id) noter(c => { c.vus[b.id] = G().aujourdRappels(); }); dlg.close(); };
    $('.v4-x').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); }; $('form').onsubmit = e => e.preventDefault();
    $('[data-partager]').onclick = async () => {
      const v = type === 'preuve' ? !b.texte.trim() : !b.titre.trim();
      if (v) { $('.v4-erreur').textContent = type === 'preuve' ? 'Colle d’abord le vrai message du client.' : 'Le texte est vide.'; return; }
      if (!prets.length) { $('.v4-erreur').textContent = 'Image en préparation, touche encore.'; return; }
      $('.v4-erreur').textContent = ''; await partager(prets);
    };
    $('[data-fait]').onclick = fait; dlg.addEventListener('close',() => { clearTimeout(tempo); dlg.remove(); },{ once:true });
    document.body.append(dlg); dlg.showModal(); champs(); rendre(); polices().then(rendre);
  }
  const marquer = (iso,i,oui,id) => { if (oui) window.NK_AMBIANCE?.jouer('story'); return noter(c => { const j = c.fait[iso] ||= []; const p = j.indexOf(i); if (oui && p < 0) j.push(i); if (!oui && p >= 0) j.splice(p,1); if (!j.length) delete c.fait[iso]; if (id && oui) c.vus[id] = iso; }); };
  const FABRIQUE = ['quiz','sondage','valeur','mindset','cta','preuve','contexte'];
  function ouvrir(type, iso, i) {
    if (type === 'avap') return ctx.photos();
    if (FABRIQUE.includes(type)) return editer(type,iso,i);
    const t = String(proposer(type,iso,0));
    V().feuille({ titre:TYPES[type][1], sous:type === 'opinion' ? 'Sujet proposé' : 'Idée du jour', famille:'contenu', action:'C’est publié',
      corps:'<p class="v4-idee">' + V().esc(t) + '</p>' + (type === 'opinion' ? '<ol class="v4-etapes"><li>Filme 3 minutes maximum, en laissant de la place en haut.</li><li>CapCut : vitesse x1,1, coupe les blancs, légende automatique sous le menton, musique très basse.</li><li>Découpe en 3 ou 4 stories de 15 à 25 secondes.</li><li>Ajoute une accroche en haut de chaque story.</li></ol>' : ''),
      valider:() => marquer(iso,i,true) });
  }

  /* ---------- Scripts de Reels : textes dans reels-instagram.js ---------- */
  const NU = t => String(t).replace(/\*/g,''), ETATS = { '':'À faire', t:'Tourné', p:'Publié' };
  const couleur = (t,esc) => esc(t).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
  const finReel = r => 'Commente « ' + r.mot + ' » et je t’envoie la méthode en message privé.';
  const secondes = r => Math.round((NU(r.h[0]) + ' ' + r.d.map(x => NU(x[0])).join(' ') + ' ' + finReel(r)).split(/\s+/).length / 2.7 / 5) * 5;
  const texteReel = (r,a) => [NU(r.h[a]),...r.d.map(x => NU(x[0])),finReel(r)].join('\n\n');
  const legendeReel = (r,a) => NU(r.h[a]) + '\n\nCommente « ' + r.mot + ' » : je t’envoie la méthode en message privé 📩\nEnregistre cette vidéo pour y revenir 📌\n\n' + window.NK_MODELES_DATA.categories[r.cat].tags;
  function lireReel(r) {
    const esc = V().esc; let a = 0;
    V().feuille({ titre:r.t, sous:window.NK_MODELES_DATA.categories[r.cat].nom + ' · environ ' + secondes(r) + ' secondes', famille:'contenu',
      corps:'<fieldset class="v6-accroches"><legend>Ton accroche (3 premières secondes)</legend>' + r.h.map((h,i) => '<label><input type="radio" name="accroche" value="' + i + '"' + (i ? '' : ' checked') + '><span>' + couleur(h,esc) + '</span></label>').join('') + '</fieldset><ol class="v6-script">' + r.d.map(x => '<li><p>' + esc(NU(x[0])) + '</p><small>À l’écran : ' + couleur(x[1],esc) + '</small></li>').join('') + '<li><p>' + esc(finReel(r)) + '</p><small>À l’écran : <mark>' + esc(r.mot) + '</mark></small></li></ol>' +
        '<div class="v4-actions"><button type="button" class="v4-b plein" data-rl="script">Copier le script</button><button type="button" class="v4-b" data-rl="legende">Copier la légende</button></div>' +
        '<details class="v4-tuile" data-famille="contenu"><summary><span><b>Réponse à envoyer en privé</b><small>À ceux qui commentent « ' + esc(r.mot) + ' »</small></span></summary><div><div class="v5-script">' + esc(r.r).replace(/\n/g,'<br>') + '</div><button type="button" data-rl="reponse"><span><b>Copier la réponse</b></span></button></div></details>' +
        '<div class="v4-seg" role="group" aria-label="Avancement">' + Object.entries(ETATS).map(([k,n]) => '<button type="button" data-rs="' + k + '" aria-pressed="' + ((etat().reels[r.id] || '') === k) + '">' + n + '</button>').join('') + '</div><p class="v4-note">Source : ' + esc(r.s) + '</p>',
      ouvert:() => {
        const d = document.querySelector('dialog.v4-feuille'), copie = { script:() => [texteReel(r,a),'Script copié.'], legende:() => [legendeReel(r,a),'Légende copiée.'], reponse:() => [r.r,'Réponse copiée. Colle-la en message privé.'] };
        d.querySelectorAll('[name=accroche]').forEach(x => { x.onchange = () => { a = Number(x.value); }; });
        d.querySelectorAll('[data-rl]').forEach(b => { b.onclick = () => M().copier(...copie[b.dataset.rl]()); });
        d.querySelectorAll('[data-rs]').forEach(b => { b.onclick = async () => { const s = b.dataset.rs; if (await noter(c => { if (s) c.reels[r.id] = s; else delete c.reels[r.id]; })) d.querySelectorAll('[data-rs]').forEach(x => x.setAttribute('aria-pressed',x === b)); }; });
      } });
  }

  /* ---------- Écran ---------- */
  function ligne(type, iso, i, esc) {
    const f = (etat().fait[iso] || []).includes(i), x = proposer(type,iso,0);
    const a = type === 'avap' ? 'Choisir un client et aligner les photos' : type === 'preuve' ? 'Coller un vrai message reçu' : type === 'contexte' ? 'D’où il ou elle est parti' : type === 'quiz' ? x?.q : type === 'valeur' ? x?.t : type === 'mindset' ? x?.p?.[0] : Array.isArray(x) ? x[0] : x;
    return '<li class="' + (f ? 'fait' : '') + '"><button type="button" class="v4-coche" data-ct-fait="' + iso + '|' + i + '" aria-pressed="' + f + '" aria-label="' + (f ? 'Publiée, annuler' : 'Marquer comme publiée') + '">' + (f ? '✓' : '') + '</button><button type="button" class="v4-nom" data-ct-ouvrir="' + type + '|' + iso + '|' + i + '"><b>' + TYPES[type][0] + ' ' + TYPES[type][1] + '</b><small>' + esc(a || (S.attente ? 'Chargement…' : '')) + '</small></button></li>';
  }
  function resume(esc) {
    const j = G().aujourdRappels(), l = etapes(j), n = (etat().fait[j] || []).length;
    return '<button type="button" class="v4-carte" data-famille="contenu" data-ct-resume><i aria-hidden="true">📱</i><span><b>' + (n >= l.length ? 'Stories du jour publiées' : l.map(t => TYPES[t][1]).join(', ')) + '</b><small>' + n + ' sur ' + l.length + ' · ' + esc(prog(j).reel) + '</small></span></button>';
  }
  const lierResume = (vue,go) => { const b = vue.querySelector('[data-ct-resume]'); if (b) b.onclick = () => { S.jour = ''; S.onglet = 'semaine'; go(); }; };
  function afficher(esc) {
    const jour = G().aujourdRappels(), sel = S.jour || jour, c = etat();
    if (!G().etatComplet()) return '<h1>Contenu</h1><p class="v4-vide">' + esc(G().erreurSuivi() || 'Chargement…') + '</p>';
    let h = '<div class="v4-tete"><h1>Mes stories</h1></div><div class="v4-seg grand" role="group">' + [['semaine','Ma semaine'],['modeles','Modèles'],['reels','Idées Reels']].map(x => '<button type="button" data-ct-onglet="' + x[0] + '" aria-pressed="' + (S.onglet === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
    if (S.msg) h += '<p class="v4-note">' + esc(S.msg) + '</p>';
    if (S.onglet === 'semaine') {
      const d = debut(sel), j7 = [0,1,2,3,4,5,6].map(i => plus(d,i)), l = etapes(sel), auto = l.filter(t => ['quiz','sondage','valeur','mindset','cta'].includes(t));
      h += '<div class="v4-semaine"><button type="button" data-ct-sem="-7" aria-label="Semaine précédente">‹</button><div>' + j7.map(i => { const n = (c.fait[i] || []).filter(k => k !== 'reel').length, t = etapes(i).length; return '<button type="button" data-ct-jour="' + i + '" aria-pressed="' + (i === sel) + '" class="' + (i === jour ? 'auj' : '') + '"><b>' + JOURS[jourSem(i)] + '</b><span>' + Number(i.slice(8)) + '</span><em style="--p:' + Math.min(100,Math.round(n / t * 100)) + '%"></em></button>'; }).join('') + '</div><button type="button" data-ct-sem="7" aria-label="Semaine suivante">›</button></div>';
      h += '<section class="v4-bloc"><header><h2>Stories</h2><div class="v4-seg mini">' + [['essentiel','3 par jour'],['complet','Complet']].map(x => '<button type="button" data-ct-rythme="' + x[0] + '" aria-pressed="' + (c.rythme === x[0]) + '">' + x[1] + '</button>').join('') + '</div></header><ul class="v4-liste">' + l.map((t,i) => ligne(t,sel,i,esc)).join('') + '</ul>' + (auto.length && S.lib ? '<button type="button" class="v4-b plein" data-ct-pack>Enregistrer les visuels du jour</button>' : '') + '</section>';
      const rf = (c.fait[sel] || []).includes('reel');
      h += '<section class="v4-bloc"><header><h2>Reel</h2></header><ul class="v4-liste"><li class="' + (rf ? 'fait' : '') + '"><button type="button" class="v4-coche" data-ct-fait="' + sel + '|reel" aria-pressed="' + rf + '" aria-label="Marquer le Reel comme publié">' + (rf ? '✓' : '') + '</button><button type="button" class="v4-nom" data-ct-onglet="reels"><b>🎬 ' + esc(prog(sel).reel) + '</b><small>Choisir un sujet</small></button></li></ul></section>';
    } else if (S.onglet === 'modeles') {
      h += '<details class="v4-tuile" data-famille="contenu"' + (S.vierges ? ' open' : '') + ' data-ct-vierges><summary><i aria-hidden="true">✍️</i><span><b>À remplir moi-même</b><small>Quiz, sondage, avis client, avant / après…</small></span></summary><div>';
      h += '<div class="v4-grille">' + ['quiz','sondage','valeur','mindset','avap','preuve','contexte','cta'].map(t => '<button type="button" data-ct-modele="' + t + '"><i aria-hidden="true">' + TYPES[t][0] + '</i><b>' + TYPES[t][1] + '</b><small>' + ({ quiz:(S.lib?.quiz.length || 0) + ' quiz prêts', valeur:(S.lib?.astuce.length || 0) + ' conseils prêts', mindset:(S.lib?.citation.length || 0) + ' phrases prêtes', sondage:SONDAGES.length + ' sondages prêts', avap:'Balayage, transparence, vidéo', preuve:'Message client mis en forme', contexte:'À glisser après un avant / après', cta:CTAS.length + ' textes prêts' })[t] + '</small></button>').join('') + '</div><p class="v4-note">Le bouton Partager ouvre le menu de ton téléphone : choisis Instagram, puis ajoute le sticker Quiz ou Sondage. Instagram ne laisse pas une appli le poser à ta place.</p>';
      h += '</div></details>' + M().afficher(esc);
    } else {
      const prets = window.NK_MODELES_DATA.carrousels, scripts = window.NK_REELS || [], K = window.NK_MODELES_DATA.categories, rang = { '':0, t:1, p:2 };
      h += '<section class="v4-bloc"><header><h2>Scripts à filmer</h2></header><p class="v4-note">Une idée par vidéo, 40 à 50 secondes. Choisis ton accroche, filme, puis envoie la réponse à ceux qui commentent.</p>' + Object.entries(K).map(([k,x]) => { const l = scripts.filter(r => r.cat === k).sort((a,b) => rang[c.reels[a.id] || ''] - rang[c.reels[b.id] || '']); return '<details class="v4-tuile" data-famille="contenu"' + ((S['s' + k] ?? k === 'gras') ? ' open' : '') + ' data-ct-sc="' + k + '"><summary><i aria-hidden="true">' + x.ic + '</i><span><b>' + esc(x.nom) + '</b></span><em>' + l.filter(r => !c.reels[r.id]).length + '</em></summary><div>' + l.map(r => { const s = c.reels[r.id] || ''; return '<button type="button" data-ct-lire="' + r.id + '"><span><b>' + esc(r.t) + '</b><small>' + esc(NU(r.h[0])) + '</small></span><em class="v4-pastille' + (s === 'p' ? ' ok' : '') + '">' + ETATS[s] + '</em></button>'; }).join('') + '</div></details>'; }).join('') + '</section>';
      h += '<details class="v4-tuile" data-famille="contenu"' + (S.prets ? ' open' : '') + ' data-ct-prets><summary><i aria-hidden="true">🎬</i><span><b>Version Reel des carrousels</b><small>Plus long, plus détaillé</small></span><em>' + prets.length + '</em></summary><div>' + prets.map((x,i) => '<button type="button" data-ct-script="' + i + '"><span><b>' + esc(x.t.replace(/\*/g,'')) + '</b><small>' + esc(window.NK_MODELES_DATA.categories[x.cat].nom) + '</small></span></button>').join('') + '</div></details>';
      const tous = REELS.flatMap(([cat,l]) => l.map(t => ({ cat, t, st:c.reels[t] || '' }))), n = s => tous.filter(x => x.st === s).length;
      h += '<p class="v4-note">Touche un sujet pour le faire avancer : à faire, tourné, publié. ' + 'Tournés : ' + n('t') + '. Publiés : ' + n('p') + '. Total : ' + tous.length + '.</p>' + REELS.map(([cat,l],k) => '<details class="v4-tuile" data-famille="contenu"' + (S['r' + k] ? ' open' : '') + ' data-ct-cat="' + k + '"><summary><span><b>' + cat + '</b></span><em>' + l.filter(t => !c.reels[t]).length + '</em></summary><div>' + l.map(t => { const s = c.reels[t]; return '<button type="button" data-ct-reel="' + esc(t) + '"><span><b>' + esc(t) + '</b></span><em class="v4-pastille' + (s === 'p' ? ' ok' : '') + '">' + ({ t:'Tourné', p:'Publié' }[s] || 'À faire') + '</em></button>'; }).join('') + '</div></details>').join('');
    }
    return h;
  }
  function lier(vue, o) {
    ctx = o; bibliotheque(o.api);
    if (!S.logo && !S.logoReq) { S.logoReq = true; const i = new Image(); i.onload = () => { S.logo = i; }; i.src = 'neykra-blanc.png'; }
    const tous = (s,fn) => vue.querySelectorAll(s).forEach(b => { b.onclick = () => fn(b); });
    if (S.onglet === 'modeles') M().lier(vue,o);
    [['vierges','[data-ct-vierges]'],['prets','[data-ct-prets]']].forEach(([k,q]) => { const d = vue.querySelector(q); if (d) d.ontoggle = () => { S[k] = d.open; }; });
    vue.querySelectorAll('[data-ct-sc]').forEach(d => { d.ontoggle = () => { S['s' + d.dataset.ctSc] = d.open; }; });
    tous('[data-ct-lire]',b => lireReel(window.NK_REELS.find(r => r.id === b.dataset.ctLire)));
    tous('[data-ct-script]',b => M().lireScript(M().duCarrousel(window.NK_MODELES_DATA.carrousels[Number(b.dataset.ctScript)])));
    tous('[data-ct-onglet]',b => { S.onglet = b.dataset.ctOnglet; o.redessiner(); });
    tous('[data-ct-jour]',b => { S.jour = b.dataset.ctJour; o.redessiner(); });
    tous('[data-ct-sem]',b => { S.jour = plus(S.jour || G().aujourdRappels(),Number(b.dataset.ctSem)); o.redessiner(); });
    tous('[data-ct-rythme]',b => noter(c => { c.rythme = b.dataset.ctRythme; }));
    tous('[data-ct-fait]',b => { const [iso,i] = b.dataset.ctFait.split('|'); marquer(iso,i === 'reel' ? i : Number(i),b.getAttribute('aria-pressed') !== 'true'); });
    tous('[data-ct-ouvrir]',b => { const [t,iso,i] = b.dataset.ctOuvrir.split('|'); ouvrir(t,iso,Number(i)); });
    tous('[data-ct-modele]',b => { const t = b.dataset.ctModele; if (t === 'avap') o.photos(); else editer(t,G().aujourdRappels()); });
    vue.querySelectorAll('[data-ct-cat]').forEach(d => { d.ontoggle = () => { S['r' + d.dataset.ctCat] = d.open; }; });
    tous('[data-ct-reel]',b => noter(c => { const t = b.dataset.ctReel, s = { '':'t', t:'p', p:'' }[c.reels[t] || '']; if (s) c.reels[t] = s; else delete c.reels[t]; }));
    tous('[data-ct-pack]',async b => {
      const iso = S.jour || G().aujourdRappels(); b.disabled = true; b.textContent = 'Préparation…'; await polices();
      const f = []; for (const [i,t] of etapes(iso).entries()) if (['quiz','sondage','valeur','mindset','cta'].includes(t)) { const x = brouillon(t,iso,0); for (let p = 0; p < pages(x); p++) f.push(await enFichier(x,p,'neykra-' + iso + '-' + (i + 1) + '-' + t)); }
      b.disabled = false; b.textContent = 'Enregistrer les visuels du jour';
      V().feuille({ titre:f.length + (f.length > 1 ? ' visuels prêts' : ' visuel prêt'), sous:'Choisis « Enregistrer les images » pour les retrouver dans ta pellicule.', famille:'contenu', liste:[{ nom:'Enregistrer ou partager', faire:() => partager(f) }] });
    });
  }
  window.NK_V4.partager = partager;
  window.NK_CONTENU = { etat, noter, fiches:() => S.lib?.fiches, afficher, lier, resume, lierResume, TRAME, _peindre:peindre, _brouillon:brouillon };
})();
