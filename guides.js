/* NEYKRA — guides par onglet : un petit guide pour chaque écran, ouvert la première fois puis à la demande (bouton ?).
   L'état (guides déjà vus, option « ne plus afficher à l'ouverture ») est conservé côté serveur, par client : action guide_etat.
   Le parcours d’essai conserve ses propres guides sur l’appareil. */
(function () {
  'use strict';
  if (window.NK_GUIDES) return;
  window.NK_GUIDES = true;

  var G = {
    aujourdhui: { i: '🏠', t: 'Remplir ta semaine', p: [
      'Tes séances : à chaque entraînement, ouvre Training, note chaque série (répétitions et charge), puis touche « Terminer ma séance ».',
      'Ton tracking, chaque jour : poids, sommeil, pas, ressentis. Puis coche « J’ai fini mon tracking ».',
      'Tes repas, chaque jour : ajoute tes aliments et leurs quantités, puis coche « Valider mes repas ».',
      'Ton bilan, le samedi : réponds au questionnaire et envoie-le.',
      'Semaines 8, 16 et 24 : photos et mensurations le vendredi, au plus tard le samedi. Le matin, à jeun, après les toilettes. Même endroit, même distance, même lumière, téléphone à hauteur du nombril.',
      'Mensurations : contracte les bras, les cuisses et les mollets. Le reste se mesure décontracté, sans forcer : nombril en respirant normalement, hanches / fesses au point le plus large, épaules, pectoraux.',
      'Ta semaine est remplie. Ton coach fait ton bilan : tu trouveras tes objectifs de la semaine suivante dans son retour.'] },
    logbook: { i: '🏋️', t: 'Ton logbook', p: [
      'Le bouton « Consulter le tutoriel » est au-dessus du compteur des séances restantes. Choisis ta séance ; la loupe à droite affiche ses exercices et permet d’en ouvrir un directement.',
      'Les boutons d’échauffement haut et bas ouvrent les vidéos disponibles. Coche la case à droite de la zone réellement échauffée.',
      'Sous la photo, ouvre la vidéo d’exécution si elle est disponible. Les consignes d’exécution expliquent le mouvement. Consigne tes repères dans « Mes réglages personnels » et tes observations dans « Remarques pour ton coach ».',
      'Ouvre une série, saisis tes répétitions et ta charge, puis touche « Série terminée ». Respecte les répétitions cibles, le RIR (répétitions encore possibles) et le repos prévus. Le chrono se lance entre les séries si un repos est prévu, sauf après la dernière série du dernier exercice. ⏱ permet d’ajuster la durée ou d’ajouter 15 s.',
      'L’historique S−1 et la phrase Prochaine fois indiquent comment progresser. Si le champ de charge est vide, une charge calculée depuis S−1 peut être proposée sans écraser une programmation. Elle reste modifiable.',
      'La montée en gamme et le calculateur de chargement apparaissent pour les exercices concernés. Tu peux envoyer une vidéo à ton coach depuis une série. Retrouve sa réponse dans Corrections et tes performances par exercice dans Évolution.',
      'Touche « Terminer ma séance » pour découvrir les accomplissements et les points. Les quatre principaux sont animés ; le détail permet de voir tous les insignes en grand et de glisser entre eux.',
      'Tu peux passer les animations, y compris les changements de rang, sans perdre les points. Rejoue-les dans Mes récompenses → Mes fins de séance.'] },
    seance: { i: '🏆', t: 'Ta fin de séance', p: ['Si des séries manquent, reprends la séance ou clôture-la partiellement. Les performances réellement renseignées restent enregistrées.', 'Après synchronisation, les accomplissements et points de grade Training sont calculés. Tous les insignes sont visibles dans le détail ; touche-les pour zoomer et glisse pour passer au suivant.', 'Tu peux passer les animations sans perdre de points, partager ta séance ou la rejouer depuis le Logbook ou Mes récompenses.'] },
    evolution: { i: '📈', t: 'Ton évolution', p: [
      'Suis l’évolution de tes charges et de tes performances dans le temps.',
      'Compare tes séances pour voir où tu progresses.'] },
    medias: { i: '🎥', t: 'Tes corrections', p: [
      'Retrouve les vidéos envoyées et les corrections du coach, généralement dans les 24–48 h selon les jours. Elles sont consultables 7 jours après disponibilité. Filme de préférence en Full HD 1080p à 30 images/seconde ; le menu des téléphones explique où régler ce format.',
      'Regarde-les avant ta prochaine séance sur l’exercice concerné. Les corrections consultées à 80 % minimum peuvent contribuer aux accomplissements Longue-vue.'] },
    repas: { i: '🍽️', t: 'Tes repas', p: [
      'Le contour vert clair signale aujourd’hui ; le fond vert, le jour sélectionné. Choisis ton jour, puis touche « Insérer un aliment ». Les récents sont affichés à l’ouverture. Tu peux aussi chercher par nom ou ouvrir tes Favoris.',
      'Mes recettes : choisis Déjeuner / dîner ou Petit-déj / collation, retrouve tes favoris et ouvre une fiche illustrée avec ses apports, ses ingrédients et sa préparation. Ajuste les quantités si la fiche est modifiable.' ,
      'En Mode cuisine, règle les portions, coche les ingrédients et suis les étapes. Lance jusqu’à cinq minuteurs, accessibles en bas. Les trois dernières secondes sont signalées par un décompte sonore lorsque le son est actif.' ,
      'La liste de courses est disponible depuis Plan. Photo du plat propose des estimations à vérifier. Copier des repas ne remplit que les repas vides.',
      'Tes apports et les moyennes de la semaine se calculent automatiquement.',
      'Quand tu as fini, coche « Valider mes repas ».'] },
    plan: { i: '🗓️', t: 'Ton plan', p: [
      'C’est le plan alimentaire préparé par ton coach pour toi. Le contour vert clair signale aujourd’hui ; le fond vert, le jour sélectionné.',
      'Jour affiche les repas prévus et leurs apports ; Compléments affiche les informations prévues par ton coach. La liste de courses est également accessible ici.',
      'Ton coach le modifie selon tes résultats et ton ressenti.'] },
    tracking: { i: '📊', t: 'Ton tracking', p: [
      'Choisis le jour avec les pastilles en haut, puis renseigne tes données : poids, sommeil, ressentis, pas…',
      'Après chaque indicateur essentiel ou note de ressenti renseigné, le champ suivant est mis en évidence sans zoom. Le parcours Ressenti suit Énergie, Motivation, Faim, Difficulté, Sommeil et Stress. Les valeurs déjà saisies restent modifiables.',
      'Renseigne tes heures au format XX:XX ; en hydratation, une case représente un demi-litre réellement bu. Les champs calculés ne sont pas à saisir. Coche « J’ai fini mon tracking » quand tu as terminé. Tu peux décocher pour corriger.'] },
    roadmap: { i: '🧭', t: 'Ta roadmap', p: [
      'Ta roadmap réunit les objectifs du programme, la progression du poids, la nutrition, l’activité et les semaines réalisées. Les récapitulatifs sont disponibles par blocs de quatre semaines terminées.',
      'Ouvre le calendrier pour revoir les séances terminées ou partielles et les jours de repos estimé. Les tendances de récupération et le calculateur d’activité sont accessibles lorsque disponibles.'] },
    photos: { i: '📸', t: 'Tes photos', p: [
      'Prends tes photos de suivi dans les mêmes conditions : même lieu, même lumière, mêmes poses.',
      'Renseigne tes mensurations de semaine 0 lorsqu’elles sont demandées. Dans « Comparer mon évolution », sélectionne les dates et la même pose. Choisis Côte à côte, Balayage ou Superposition ; le curseur de transparence règle la visibilité des photos.' ,
      'Si les cadrages diffèrent, touche « Aligner les photos » puis indique le sommet de la tête et le milieu entre les chevilles sur chaque photo. L’alignement ne modifie pas les photos originales ; tu peux le réinitialiser.'] },
    bilan: { i: '📝', t: 'Ton bilan', p: [
      'Chaque samedi, remplis ton bilan de la semaine.',
      'Réponds honnêtement. Le bilan permet de communiquer ton ressenti, tes difficultés et tes progrès. Vérifie les informations puis valide et transmets-le selon les indications affichées.',
      'Ton coach prépare ensuite ta semaine suivante.'] },
    messages: { i: '💬', t: 'Tes messages', p: [
      'Retrouve ici les messages du jour et les rappels, par exemple pour ton bilan.',
      'Pour écrire à ton coach, utilise WhatsApp.'] },
    communaute: { i: '👥', t: 'Ma communauté', p: [
      'Choisis un pseudo : il remplace ton nom pour les autres membres.',
      '« Mon score et mon rang » ouvre tes récompenses : 30 rangs classés par niveau. Ton score n’est partagé avec les membres que si tu le choisis.',
      'Tu peux ajouter une présentation et un album de 3 photos.',
      'Tu décides de ce que tu partages.'] },
    organisation: { i: '📋', t: 'Ton organisation', p: [
      'Deux espaces : Organisation (tâches, notes, Ma liste d’achat) et Compétition (préparation, à emporter, inscriptions, dépenses, échéances, notes).',
      'Choisis une rubrique, ajoute un élément avec le bouton prévu, puis coche-le quand c’est fait.',
      'Touche Actualiser pour recharger.'] },
    progression: { i: '📈', t: 'Ta progression', p: ['Ouvre Roadmap pour consulter tes objectifs et le calendrier, Photos pour comparer tes visuels (côte à côte, balayage, superposition avec transparence et alignement) et Bilan pour transmettre ton suivi hebdomadaire.'] },
    chimie: { i: '🧪', t: 'Tes outils de suivi', p: ['Les rubriques disponibles dépendent de ton accompagnement : Physio, Protocole et Outils. Renseigne seulement les informations demandées et signale toute anomalie à un professionnel de santé.'] },
    protocole: { i: '📋', t: 'Ton journal de protocole', p: ['Consulte les semaines et renseigne les éléments déclaratifs demandés. Le journal ne remplace pas un suivi médical et ne constitue pas une prescription.'] },
    sante: { i: '🩺', t: 'Tes bilans de santé', p: ['Consulte tes résultats et importe un bilan si la fonction est disponible. Vérifie les valeurs, unités et dates avant de confirmer. Demande à un professionnel de santé d’interpréter les résultats.'] },
    outils: { i: '🧰', t: 'Tes outils', p: ['Retrouve les fiches de référence et les calculateurs disponibles dans ton accompagnement. Les résultats sont des repères, pas des prescriptions.'] },
    physio: { i: '🩺', t: 'Ta physio', p: [
      'Renseigne tes mesures du jour, puis coche « J’ai fini ma physio ».',
      'Ce suivi est déclaratif : il garde une trace de ce que tu notes.',
      'Une valeur qui t’inquiète : parles-en à un professionnel de santé.'] }
  };

  var etat = null;          /* { off: bool, vus: {cle:true} } — chargé depuis le serveur */
  var chargement = false, essais = 0, cleActive = '', ouvert = false, timer = 0, tSave = 0;
  var btn = null, feuille = null;

  var css = document.createElement('style');
  css.textContent =
    '#nk-gb{position:fixed;z-index:9990;width:38px;height:38px;border-radius:50%;border:1px solid #2a2f35;background:rgba(11,12,13,.88);color:#8fbdff;font:800 17px Manrope,system-ui,sans-serif;display:none;align-items:center;justify-content:center;padding:0;-webkit-tap-highlight-color:transparent}' +
    '#nk-gb.on{display:flex}' +
    '';
  css.textContent += '#vue .log-tutoriel{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;margin:12px 0 0;padding:10px 12px;border:1px solid #516b89;border-radius:12px;background:#1d2938;color:#b9d5fa;text-align:left;font-size:14px;font-weight:700}#vue .log-tutoriel small{margin-left:auto;white-space:nowrap;color:#a8b8cd;font-size:12px;font-weight:600}#vue .log-tutoriel:focus-visible{outline:2px solid #8fbdff;outline-offset:3px}';
  document.head.appendChild(css);

  function api(corps) { return window.nkApi ? window.nkApi(corps) : Promise.reject({ err: 'API' }); }

  function cleCourante() {
    var v = document.getElementById('vue');
    if(v && G[v.dataset.tab])return v.dataset.tab;
    var b = document.querySelector('#tabs button.on');
    return b && b.dataset ? String(b.dataset.t || '') : '';
  }

  var accueilPresente=false, locaux=new Set();
  function noter(cle){
    var choix=etatActuel();
    if(!choix){locaux.add(cle);return;}
    if(!choix.vus[cle]){choix.vus[cle]=true;sauver(choix);}
  }
  const principaux=['aujourdhui','logbook','repas','tracking','progression','roadmap'];
  window.nkListeGuides=()=>principaux.concat(Object.keys(G).filter(k=>!principaux.includes(k))).map(k=>[k,({logbook:'Training',repas:'Repas',tracking:'Tracking',aujourdhui:'Accueil',progression:'Progression'})[k]||G[k].t]);
  window.addEventListener('nk-bienvenue-fin',function(e){
    accueilPresente=cleCourante()==='aujourdhui';
    if(accueilPresente)noter('aujourdhui');
    majBouton();
    if(G[e.detail])ouvrirDirect(e.detail);
    else autoOuvrir();
  });
  function etatActuel() { return window.NK_AVENTURE?.guides() || etat; }

  function sauver(choix) {
    if (choix !== etat) {
      if (choix === window.NK_AVENTURE?.guides()) window.NK_AVENTURE.sauver();
      return;
    }
    clearTimeout(tSave);
    tSave = setTimeout(function () {
      if (!etat) return;
      api({ a: 'guide_etat', op: 'sauver', etat: { off: etat.off === true, vus: etat.vus || {} } }).catch(function () {});
    }, 500);
  }

  function charger() {
    if (etat || chargement || !window.nkApi) return;
    chargement = true;
    api({ a: 'guide_etat', op: 'lire' }).then(function (j) {
      chargement = false;
      var e = j && j.etat;
      etat = { off: !!(e && e.off === true), vus: (e && e.vus && typeof e.vus === 'object') ? e.vus : {} };
      locaux.forEach(noter);locaux.clear();majBouton(); autoOuvrir();
    }).catch(function () {
      chargement = false;
      if (++essais < 4) setTimeout(charger, 4000 * essais);
    });
  }

  function placerBouton() {
    if (!btn) return;
    var s = document.getElementById('nk-snd'), r = s ? s.getBoundingClientRect() : null;
    if (r && r.width) { btn.style.right = Math.max(8, innerWidth - r.right) + 'px'; btn.style.bottom = Math.max(8, innerHeight - r.top + 8) + 'px'; btn.style.left = 'auto'; btn.style.top = 'auto'; }
    else { btn.style.right = '12px'; btn.style.bottom = '150px'; }
  }

  function guideMasque(cle){
    return ['chimie','physio','protocole','outils'].includes(cle)&&window.nkGuideChimieMasque?.();
  }
  function majBouton() {
    if (!btn) {
      btn = document.createElement('button'); btn.id = 'nk-gb'; btn.type = 'button'; btn.textContent = '?'; btn.setAttribute('aria-label', 'Guide de cet écran');
      btn.addEventListener('click', function () { ouvrirDirect(cleCourante()); });
      document.body.appendChild(btn);
    }
    var occupe = !!(document.querySelector('dialog[open]') || document.getElementById('nk-splash') || document.getElementById('nk-tuto') || document.getElementById('nk-easter') || document.getElementById('nk-guide-training'));
    btn.classList.toggle('on', !guideMasque(cleActive) && !!G[cleActive] && (cleActive!=='aujourdhui'||window.NK_SUCCES?.pseudoConfirme?.()) && !occupe && !ouvert);
    placerBouton();window.nkGuidePrefs?.();
  }

  // Un geste explicite lance immédiatement la narration (y compris sur Safari iOS).
  function ouvrirRepas(cle){
    if(!['repas','plan'].includes(cle)||!window.NK_GUIDE_REPAS)return false;
    if(ouvert||document.querySelector('dialog[open]'))return true;
    clearTimeout(timer);noter(cle);
    window.NK_GUIDE_REPAS.ouvrir();majBouton();return true;
  }
  // Le tutoriel Tracking utilise les modules réels dans une page de démonstration isolée.
  // Aucun accès à nkApi ni aux données du client ; le clic de lancement débloque la voix sur iOS.
  function ouvrirTracking(cle) {
    if(cle !== 'tracking')return false;
    if(ouvert||document.querySelector('dialog[open]')||document.getElementById('nk-guide-tracking'))return true;
    clearTimeout(timer);
    noter(cle);
    var origin=document.activeElement;var dlg=document.createElement('dialog');dlg.id='nk-guide-tracking';dlg.setAttribute('aria-label','Guide interactif Tracking');
    dlg.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#141516;overflow:hidden';
    var frame=document.createElement('iframe');frame.title='Guide interactif Tracking';frame.src='qa/guide-tracking.html?v=premiumv3-harmonie3';frame.allow='autoplay';frame.style.cssText='display:block;width:100%;height:100%;border:0';
    dlg.append(frame);document.body.appendChild(dlg);
    function dispose(){window.removeEventListener('message',onMessage);dlg.remove();if(origin?.isConnected)origin.focus({preventScroll:true});majBouton();autoOuvrir();}
    function onMessage(e){if(e.source===frame.contentWindow&&e.origin===location.origin&&e.data?.type==='neykra:tracking-guide:close')dlg.close();}
    dlg.addEventListener('close',dispose,{once:true});window.addEventListener('message',onMessage);
    dlg.showModal();majBouton();return true;
  }
  function ouvrirTraining(cle) {
    var g = window.NK_GUIDE_TRAINING;
    if (!['logbook','seance','medias'].includes(cle) || !g?.ouvrirExpress) return false;
    if (ouvert || document.querySelector('dialog[open]') || document.getElementById('nk-guide-training') || document.getElementById('nk-splash') || document.getElementById('nk-tuto') || document.getElementById('nk-easter')) return true;
    clearTimeout(timer);
    noter(cle);
    // Depuis le carnet : guide complet. Depuis Corrections ou fin de séance : chapitre concerné.
    g.ouvrirExpress(cle === 'medias' ? 'corrections' : cle === 'seance' ? 'finish' : undefined);
    majBouton();
    return true;
  }

  // Guides écrits : on avance en touchant, comme le guide de démarrage. Rien ne défile tout seul.
  function ouvrir(cle) {
    var g=G[cle];if(!g||ouvert||document.querySelector('dialog[open]'))return;
    clearTimeout(timer);ouvert=true;noter(cle);
    var origin=document.activeElement,dlg=document.createElement('dialog');feuille=dlg;dlg.id='nk-guide-ecrit';
    dlg.setAttribute('aria-label',g.t);dlg.innerHTML='<header><img src="neykra-blanc.png" alt="NEYKRA"></header><section class="nk-ge-head"><div class="nk-ge-meta"><b></b><span></span></div><progress aria-label="Progression du guide"></progress></section><div class="nk-ge-scene"><div aria-live="polite"><h2></h2><p></p></div></div><footer class="nk-guide-footer"><button class="p nk-ge-suite" type="button">Suivant</button><button class="s nk-ge-retour" type="button">← Retour</button><button class="s nk-guide-skip" type="button">Passer le guide</button></footer>';
    var q=x=>dlg.querySelector(x),progress=q('progress'),suite=q('.nk-ge-suite'),retour=q('.nk-ge-retour'),index=0;
    progress.max=g.p.length;q('.nk-ge-meta b').textContent=g.t;q('h2').textContent=g.i+' '+g.t;
    function render(){var fin=index===g.p.length-1;q('.nk-ge-meta span').textContent=(index+1)+' / '+g.p.length;q('.nk-ge-scene p').textContent=g.p[index];q('.nk-ge-scene').scrollTop=0;progress.value=index+1;suite.textContent=fin?'Terminer':'Suivant';retour.hidden=!index;}
    function avancer(){if(index>=g.p.length-1){dlg.close();return;}index++;render();}
    suite.onclick=avancer;q('.nk-ge-scene').onclick=avancer;retour.onclick=()=>{if(index){index--;render();}};q('.nk-guide-skip').onclick=()=>dlg.close();
    dlg.addEventListener('close',()=>{dlg.remove();feuille=null;ouvert=false;if(origin?.isConnected)origin.focus({preventScroll:true});majBouton();autoOuvrir();},{once:true});
    document.body.append(dlg);dlg.showModal();render();majBouton();
  }
  function autoOuvrir() {
    clearTimeout(timer);
    var choix = etatActuel();
    if (!window.NK_SUCCES?.pseudoConfirme?.() || !choix || choix.off || ouvert || window.nkBienvenueEnAttente?.() || !window.NK_ACCESS_READY?.() || document.hidden) return;
    var cle = cleActive;
    if (guideMasque(cle) || !G[cle] || cle === 'seance' || (cle==='aujourdhui' && accueilPresente) || choix.vus[cle] === true) return;
    timer = setTimeout(function () {
      var courant = etatActuel();
      if (document.hidden || !window.NK_SUCCES?.pseudoConfirme?.() || window.nkBienvenueEnAttente?.() || cle !== cleCourante() || ouvert || !courant || courant.off || courant.vus[cle] === true) return;
      if (document.querySelector('dialog[open]') || document.getElementById('nk-splash') || document.getElementById('nk-tuto') || document.getElementById('nk-easter') || document.getElementById('nk-guide-training')) { autoOuvrir(); return; }
      ouvrirDirect(cle);
    }, 900);
  }

  function changement() {
    var c = cleCourante();
    if (c === cleActive) { majBouton(); return; }
    cleActive = c; fermerSansSon(); majBouton(); autoOuvrir();
  }
  function fermerSansSon() { document.querySelectorAll('#nk-guide-chimie[open],#nk-guide-ecrit[open],#nk-guide-training[open],#nk-guide-repas[open],#nk-guide-tracking[open],#nk-tuto-video[open]').forEach(d=>d.close()); }

  function init() {
    var nav = document.getElementById('tabs');
    if (!nav) { setTimeout(init, 500); return; }
    var vue=document.getElementById('vue');if(vue)new MutationObserver(changement).observe(vue,{attributes:true,attributeFilter:['data-tab']});
    window.addEventListener('nk-guide-chimie-close',function(){majBouton();autoOuvrir();});
    window.addEventListener('nk-guide-repas-close',function(){majBouton();autoOuvrir();});
    window.addEventListener('nk-guide-training-close',function(){majBouton();autoOuvrir();});
    new MutationObserver(changement).observe(nav, { attributes: true, subtree: true, attributeFilter: ['class'] });
    nav.addEventListener('click', function () { setTimeout(changement, 50); });
    window.addEventListener('resize', placerBouton);
    window.addEventListener('nk-aventure', function () { accueilPresente=false;fermerSansSon(); majBouton(); autoOuvrir(); });
    var pied=document.querySelector('footer.signature-client');
    if(pied){var pref=document.createElement('label');pref.className='nk-guide-preference';pref.innerHTML='<input type="checkbox"> Désactiver le lancement automatique des guides';pref.hidden=true;pied.append(pref);var ck=pref.querySelector('input');ck.onchange=()=>{var choix=etatActuel();if(choix){choix.off=ck.checked;sauver(choix);if(!choix.off)autoOuvrir();}};window.nkGuidePrefs=()=>{var choix=etatActuel();pref.hidden=!choix;if(choix)ck.checked=!!choix.off;};}
    cleActive = cleCourante();
    majBouton(); charger();
    window.addEventListener('online',function(){essais=0;});
    setInterval(function () { if (!etat && !essais) charger(); if(window.NK_ACCESS_READY?.()===false)fermerSansSon(); majBouton(); if (etatActuel()) autoOuvrir(); }, 2500);
  }
  function ouvrirDirect(cle){
    if(guideMasque(cle))return;
    if(cle==='aujourdhui'&&!window.NK_SUCCES?.pseudoConfirme?.())return;
    if(!G[cle]||document.querySelector('dialog[open]')||ouvert)return;
    cleActive=cleCourante();
    const groupe=['chimie','physio','protocole','outils'];
    if(groupe.includes(cle)&&window.NK_GUIDE_CHIMIE){
      clearTimeout(timer);
      window.NK_GUIDE_CHIMIE.ouvrir();
      groupe.forEach(noter);
      majBouton();return;
    }
    if(cle==='aujourdhui' && window.NK_TUTORIEL_ACCUEIL?.ouvrir?.(document.activeElement)){clearTimeout(timer);noter(cle);majBouton();return;}
    if(cle==='bilan' && window.NK_TUTORIEL_BILAN?.ouvrir?.(document.activeElement)){noter(cle);return;}
    if(!ouvrirTracking(cle)&&!ouvrirRepas(cle)&&!ouvrirTraining(cle))ouvrir(cle,false);
  }
  window.nkGuideOuvrir = function () { ouvrirDirect(cleCourante()); };
  document.addEventListener('click',e=>{var b=e.target.closest('button[data-nk-guide]');if(b)ouvrirDirect(b.dataset.nkGuide);});
  window.nkGuideTrainingOuvrir = function () { if (!ouvrirTraining('logbook')) ouvrir('logbook', false); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();



