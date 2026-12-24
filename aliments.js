function nkBm(on) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>'; }
(function () {
  'use strict';

  var profils = new WeakMap(), banques=new WeakMap();
  var triFrancais = new Intl.Collator('fr', { sensitivity: 'base', numeric: true });

  function filtrerNoms(noms, recherche) {
    var mots = normaliser(recherche).split(/\s+/);
    return noms.filter(function (nom) {
      var texte = normaliser(nom);
      return mots.every(function (mot) { return texte.includes(mot); });
    }).sort(triFrancais.compare);
  }
  var normaliser = function (valeur) {
    return valeur.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  };
  function memoriserUtilise(api, nom, terme) {
    var profil = profils.get(api);
    if (!profil) return;
    profil.utilises = [nom].concat(profil.utilises.filter(function (x) { return x !== nom; })).slice(0, 20);
    if (terme) profil.recherches = [terme].concat(profil.recherches.filter(function (x) { return x !== terme; })).slice(0, 20);
  }
  var erreurs = {
    DOUBLON: 'Un aliment portant ce nom existe déjà.',
    NOM: 'Indique un nom valide, de 2 à 120 caractères.',
    NUTRITION: 'Vérifie les valeurs nutritionnelles pour 100 g.',
    PLEIN: 'La liste des aliments ajoutés est pleine : préviens ton coach.'
  };
  var nutriments = {
    kcal: 'energy-kcal_100g', proteines: 'proteins_100g', glucides: 'carbohydrates_100g',
    lipides: 'fat_100g', fibres: 'fiber_100g'
  };
  var urlLecteur = new URL('vendor/lecture-code-barres.js?v=1', document.currentScript.src).href;

  function nombreSaisi(valeur) {
    var nombre = String(valeur ?? '').trim().replace(',', '.');
    return /^(?:\d+(?:\.\d+)?|\.\d+)$/.test(nombre) && Number.isFinite(Number(nombre)) ? nombre : '';
  }

  function codeValide(code) {
    if (!/^(?:\d{8}|\d{12,14})$/.test(code)) return false;
    var somme = 0;
    for (var i = code.length - 2, poids = 3; i >= 0; i--, poids = 4 - poids) somme += Number(code[i]) * poids;
    return (10 - somme % 10) % 10 === Number(code.slice(-1));
  }

  /* Valeurs pour 100 g proposées à partir d'Open Food Facts : on écarte les fiches incomplètes ou incohérentes. */
  /* Un plat préparé passe après l'aliment brut ; dans une recette, le cru ou nature passe en premier. */
  var PREPARE = /garni|cuisine|prepare|\bplat\b|sauce|poele|soupe|veloute|puree|salade|gratin|quiche|\btarte|pizza|sandwich|conserve|micro.?onde|\bcuite?s?\b|\bfacon\b|recette|\baux?\b|\ba l[a’' ]/;
  var CRU = /\bcrue?s?\b|\bnature\b|\bfraiche?s?\b|\bfrais\b/;
  function etatAliment(titre, nom) {
    var t = normaliser(titre), n = normaliser(nom), prep = t.match(new RegExp(PREPARE.source, 'g')) || [];
    return { prepare: prep.some(function (m) { return !n.includes(m.trim()); }), cru: CRU.test(t) };
  }
  function propositionsValeurs(nom, produits, recette) {
    var mots = normaliser(nom).split(/[^a-z0-9]+/).filter(function (m) { return m.length > 2 && ['des', 'aux'].indexOf(m) < 0; })
      .map(function (m) { return m.replace(/[sx]$/, ''); });
    var vus = {};
    var liste = (Array.isArray(produits) ? produits : []).map(function (produit) {
      var titre = String(produit.product_name_fr || produit.product_name || '').trim().slice(0, 80);
      if (!titre || produit.nutrition_data_per === '100ml') return null;
      var v = {};
      Object.keys(nutriments).forEach(function (champ) {
        var brut = produit.nutriments?.[nutriments[champ]];
        var n = brut === '' || brut == null ? NaN : Number(brut);
        v[champ] = Number.isFinite(n) && n >= 0 ? String(Math.round(n * 10) / 10) : '';
      });
      if (!v.kcal || !v.proteines || !v.glucides || !v.lipides) return null;
      var p = +v.proteines, g = +v.glucides, l = +v.lipides, k = +v.kcal;
      if (k <= 0 || p + g + l > 101 || k > 905 || Math.abs(k - (4 * p + 4 * g + 9 * l + 2 * (+v.fibres || 0))) > Math.max(25, k * 0.25)) return null;
      var texte = normaliser(titre);
      var cle = texte + '|' + v.kcal;
      if (vus[cle]) return null;
      vus[cle] = true;
      var communs = mots.filter(function (m) { return texte.includes(m); }).length;
      if (!communs) return null;
      var etat = etatAliment(titre, nom);
      return { prepare: etat.prepare, cru: etat.cru && !etat.prepare, nom: titre, marque: String(produit.brands || '').split(',')[0].trim().slice(0, 30), v: v, proche: communs === mots.length, communs: communs };
    }).filter(Boolean);
    var cible = normaliser(nom).replace(/\s+/g, ' ');
    liste.forEach(function (x) { x.exact = normaliser(x.nom).replace(/\s+/g, ' ') === cible; });
    var exacts = liste.filter(function (x) { return x.exact; });
    var kcals = (exacts.length ? exacts : liste.filter(function (x) { return x.proche; })).map(function (x) { return +x.v.kcal; }).sort(function (a, b) { return a - b; });
    var mediane = kcals[Math.floor(kcals.length / 2)] || 0;
    return liste.sort(function (a, b) {
      return b.communs - a.communs || a.prepare - b.prepare || (recette ? b.cru - a.cru : 0) || b.exact - a.exact || Math.abs(+a.v.kcal - mediane) - Math.abs(+b.v.kcal - mediane);
    }).slice(0, 4);
  }

  function lirePhoto(fichier) {
    return import(urlLecteur).then(async function (zxing) {
      var formats = [zxing.BarcodeFormat.EAN_13, zxing.BarcodeFormat.EAN_8, zxing.BarcodeFormat.UPC_A];
      var options = new Map([
        [zxing.DecodeHintType.POSSIBLE_FORMATS, formats],
        [zxing.DecodeHintType.TRY_HARDER, true]
      ]);
      var lecteur = new zxing.MultiFormatUPCEANReader(options);
      function decoder(image) {
        var niveaux = new Uint8ClampedArray(image.width * image.height);
        for (var i = 0, pixel = 0; i < niveaux.length; i++, pixel += 4) {
          niveaux[i] = (image.data[pixel] + 2 * image.data[pixel + 1] + image.data[pixel + 2]) / 4;
        }
        var luminance = new zxing.RGBLuminanceSource(niveaux, image.width, image.height);
        var pixels = new zxing.BinaryBitmap(new zxing.HybridBinarizer(luminance));
        try { return lecteur.decode(pixels, options).getText(); } catch (e) { return ''; }
      }

      var source = URL.createObjectURL(fichier);
      try {
        var image = new Image();
        image.src = source;
        await image.decode();
        var largeur = image.naturalWidth, hauteur = image.naturalHeight;
        var echelle = Math.min(1, 1800 / Math.max(largeur, hauteur));
        var support = document.createElement('canvas');
        support.width = Math.max(1, Math.round(largeur * echelle));
        support.height = Math.max(1, Math.round(hauteur * echelle));
        var contexte = support.getContext('2d', { willReadFrequently: true });
        contexte.drawImage(image, 0, 0, support.width, support.height);
        var code = decoder(contexte.getImageData(0, 0, support.width, support.height));
        if (code) return code;
        var inverse = document.createElement('canvas');
        inverse.width = support.height;
        inverse.height = support.width;
        var rotation = inverse.getContext('2d', { willReadFrequently: true });
        rotation.translate(inverse.width, 0);
        rotation.rotate(Math.PI / 2);
        rotation.drawImage(support, 0, 0);
        return decoder(rotation.getImageData(0, 0, inverse.width, inverse.height));
      } finally {
        URL.revokeObjectURL(source);
      }
    });
  }

  function ouvrir(config) {
    var focusPrecedent = document.activeElement;
    var dialogue = document.createElement('dialog');
    var repas = config.saisieRepas;
    var ancre = repas || config.annuler;
    var titreListe = repas ? repas.label : 'Choisir un aliment';
    dialogue.className = 'nk-aliments' + (ancre ? ' nk-aliments-ancre' : '') + (repas ? ' nk-aliments-repas' : '');
    dialogue.setAttribute('aria-label', titreListe);
    var favorisHtml = '<button class="s" data-filtre="favoris" type="button" aria-pressed="false">Favoris</button>';
    var recentsHtml = '<button class="s" data-filtre="recents" type="button" aria-pressed="false">Récents</button>';
    var boutonCreer = '<button class="s" data-creer type="button">' + (repas ? 'Ajouter un aliment' : '＋ Créer un aliment') + '</button>';
    var recherche = '<input aria-label="Rechercher un aliment" placeholder="' + (repas ? 'Ex. pâte' : 'Ex. pomme, poulet, autoroute') +
      '" data-recherche maxlength="100" type="search" autocomplete="off">';
    dialogue.innerHTML =
      '<div class="nk-aliments-entete"><h2></h2>' +
      '<button class="s" data-fermer type="button"' + (ancre ? ' autofocus' : '') + '>Fermer</button></div>' +
      '<div data-liste>' + (repas ?
        '<div class="nk-repas-grille">' +
          '<label class="nk-repas-recherche" for="nk-repas-recherche">Rechercher un aliment <span aria-hidden="true">↓</span></label>' + boutonCreer +
          recherche + favorisHtml +
          '<input aria-label="Quantité (g ou ml)" placeholder="Quantité (g / ml)" data-quantite inputmode="decimal" type="text">' + recentsHtml + '</div>' +
        '<p class="lib" data-portion-habituelle role="status" hidden></p><div data-resultats></div>' +
        '<div class="nk-repas-pied">' +
          '<details class="nk-repas-note"><summary>Note</summary><input aria-label="Note" data-note type="text" maxlength="80"></details>' +
          '<div class="nk-repas-actions"><button class="s" data-fermer type="button">Annuler</button>' +
          '<button class="p" data-enregistrer type="button">Enregistrer</button>' +
          '<button class="s" data-autre type="button">Enregistrer et ajouter un autre</button></div></div>' :
        '<div class="nk-aliments-modes" aria-label="Accès rapides">' + favorisHtml + recentsHtml + '</div>' +
        '<label>Rechercher un aliment' + recherche + '</label>' + boutonCreer + '<div data-resultats></div>') + '</div>' +
      '<form hidden><div class="nk-aliments-modes">' +
      '<button class="s" data-mode="manuel" type="button" aria-pressed="true">Saisir les valeurs</button>' +
      '<button class="s" data-mode="scan" type="button" aria-pressed="false">Scanner le code-barres</button></div>' +
      '<div data-scan hidden><input type="file" accept="image/*" capture="environment" data-photo hidden>' +
      '<button class="s" data-photographier type="button">Photographier le code-barres</button>' +
      '<label>Code-barres<input data-code inputmode="numeric" autocomplete="off" maxlength="24"></label>' +
      '<button class="s" data-trouver type="button">Rechercher le produit</button>' +
      '<p class="lib" data-scan-message role="status"></p></div>' +
      '<label>Nom de l’aliment<input name="nom" required minlength="2" maxlength="120"></label>' +
      '<div data-propositions hidden><p class="lib" data-prop-message role="status"></p><div data-prop-liste></div>' +
      '<button class="s" data-prop-relancer type="button">Chercher les valeurs avec ce nom</button></div>' +
      '<p class="lib">Valeurs nutritionnelles pour <strong>100 g</strong></p>' +
      '<div class="nk-aliments-champs"><label class="nt-kcal">Calories (kcal)<input name="kcal" inputmode="decimal" required></label>' +
      '<label class="nt-p">Protéines (g)<input name="proteines" inputmode="decimal" required></label>' +
      '<label class="nt-g">Glucides (g)<input name="glucides" inputmode="decimal" required></label>' +
      '<label class="nt-l">Lipides (g)<input name="lipides" inputmode="decimal" required></label>' +
      '<label class="nt-f">Fibres (g)<input name="fibres" inputmode="decimal"></label></div>' +
      '<div class="nk-aliments-entete"><button class="s" data-retour type="button">Retour</button>' +
      '<button class="p" type="submit">Ajouter à la banque d’aliments et insérer</button></div></form>' +
      '<p class="lib" data-message role="status"></p>';
    document.body.append(dialogue);

    var input = dialogue.querySelector('[data-recherche]');
    var quantite = dialogue.querySelector('[data-quantite]');
    var note = dialogue.querySelector('[data-note]');
    var choisi = null, valide = false, portionSuggeree = false;
    var infoPortion = dialogue.querySelector('[data-portion-habituelle]');
    function retirerSuggestion(){if(portionSuggeree && quantite)quantite.value='';portionSuggeree=false;if(infoPortion){infoPortion.hidden=true;infoPortion.textContent='';}}
    if (repas) input.id = 'nk-repas-recherche';
    var filtres = dialogue.querySelectorAll('[data-filtre]');
    var mode = config.accueil || 'tous';
    var liste = dialogue.querySelector('[data-liste]');
    var resultats = dialogue.querySelector('[data-resultats]');
    var message = dialogue.querySelector('[data-message]');
    var formulaire = dialogue.querySelector('form');
    var titre = dialogue.querySelector('h2');
    titre.textContent = titreListe;
    var saisie = formulaire.elements;
    var scan = formulaire.querySelector('[data-scan]');
    var codeBarres = scan.querySelector('[data-code]');
    var photo = scan.querySelector('[data-photo]');
    var scanMessage = scan.querySelector('[data-scan-message]');
    var bouton = formulaire.querySelector('[type=submit]');
    let banque=banques.get(config.api);
    if(!banque||!config.scope||banque.scope!==config.scope){
      banque={scope:config.scope,lus:new Map(),generation:0};
      banques.set(config.api,banque);profils.delete(config.api);
    }
    var memorise = profils.get(config.api);
    var profil = memorise || { favoris: [], utilises: [], recherches: [] };
    var pret = !!memorise, chargement = false, minuterie, revision = 0, enregistrement = false, lectureProfil;
    var lecture = 0, rechercheProduit, rechercheValeurs;
    var zoneProp = formulaire.querySelector('[data-propositions]');
    var messageProp = zoneProp.querySelector('[data-prop-message]');
    var listeProp = zoneProp.querySelector('[data-prop-liste]');
    var api = function (operation, parametres) {
      return config.api(Object.assign({ a: 'aliments_perso', operation: operation }, parametres));
    };

    function basculerFormulaire(ouvrirFormulaire) {
      liste.hidden = ouvrirFormulaire;
      formulaire.hidden = !ouvrirFormulaire;
      titre.textContent = ouvrirFormulaire ? 'Créer un aliment' : titreListe;
      dialogue.setAttribute('aria-label', titre.textContent);
      if (ouvrirFormulaire) {
        retirerSuggestion();
        clearTimeout(minuterie);
        revision++;
        formulaire.reset();
        saisie.nom.value = input.value.trim();
        changerMode(false);
        majValidation();
        saisie.nom.focus();
      } else {
        annulerLecture();
        actualiser();
        input.focus();
      }
      message.textContent = '';
    }

    function majValidation() {
      bouton.disabled = enregistrement || saisie.nom.value.trim().length < 2 ||
        Object.keys(nutriments).some(function (champ) {
          return (champ !== 'fibres' || saisie[champ].value.trim()) && !nombreSaisi(saisie[champ].value);
        });
    }

    function annulerLecture() {
      lecture++;
      rechercheProduit?.abort();
      rechercheProduit = null;
    }

    function changerMode(scanner) {
      annulerLecture();
      scan.hidden = !scanner;
      formulaire.querySelector('[data-mode=scan]').setAttribute('aria-pressed', String(scanner));
      formulaire.querySelector('[data-mode=manuel]').setAttribute('aria-pressed', String(!scanner));
      scanMessage.textContent = '';
    }

    function lectureActive(id) {
      return id === lecture && dialogue.open && !formulaire.hidden && !scan.hidden && !enregistrement;
    }

    function champsVides() {
      return Object.keys(nutriments).every(function (champ) { return !saisie[champ].value.trim(); });
    }
    function reprendre(p, boutonChoisi) {
      Object.keys(nutriments).forEach(function (champ) { saisie[champ].value = p.v[champ]; });
      listeProp.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === boutonChoisi)); });
      messageProp.textContent = 'Valeurs reprises de « ' + p.nom + ' » (Open Food Facts, base collaborative). Vérifie qu’il s’agit du bon état (cru ou cuit), corrige si besoin, puis ajoute.';
      majValidation();
    }
    async function chercherValeurs() {
      var nom = saisie.nom.value.trim();
      listeProp.replaceChildren();
      if (nom.length < 2) return;
      var requete = {};
      rechercheValeurs = requete;
      messageProp.textContent = 'Recherche des valeurs nutritionnelles…';
      try {
        var recette = !!config.creer?.recette;
        var demandes = [api('valeurs', { q: nom })];
        if (recette && !/\b(crue?s?|cuite?s?)\b/.test(normaliser(nom))) demandes.push(api('valeurs', { q: nom + ' cru' }).catch(function () { return null; }));
        var reponses = await Promise.all(demandes), data = reponses[0];
        if (rechercheValeurs !== requete || !dialogue.open || formulaire.hidden) return;
        if (!data || !data.ok) throw new Error('Recherche indisponible');
        var trouves = propositionsValeurs(nom, data.produits.concat(reponses[1]?.produits || []), recette);
        if (!trouves.length) {
          messageProp.textContent = 'Aucune valeur fiable trouvée. Recopie celles de l’étiquette ou scanne le code-barres.';
          return;
        }
        var premier = null;
        trouves.forEach(function (p) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 's nk-prop';
          b.setAttribute('aria-pressed', 'false');
          b.textContent = (recette && p === trouves[0] && !p.prepare ? '★ Conseillé · ' : p.prepare ? 'Préparé · ' : '') + p.nom + (p.marque ? ' (' + p.marque + ')' : '') + ' · ' + p.v.kcal + ' kcal · P ' + p.v.proteines + ' · G ' + p.v.glucides + ' · L ' + p.v.lipides;
          b.onclick = function () { reprendre(p, b); };
          listeProp.append(b);
          if (!premier && p.proche && !p.prepare) premier = { p: p, b: b };
        });
        if (premier && champsVides()) reprendre(premier.p, premier.b);
        else messageProp.textContent = 'Touche le produit qui correspond, puis vérifie les valeurs.';
      } catch (e) {
        if (rechercheValeurs === requete && dialogue.open) messageProp.textContent = 'Recherche des valeurs indisponible. Recopie celles de l’étiquette ou réessaie.';
      }
    }
    zoneProp.querySelector('[data-prop-relancer]').onclick = function () {
      if (enregistrement) return;
      Object.keys(nutriments).forEach(function (champ) { saisie[champ].value = ''; });
      majValidation();
      chercherValeurs();
    };

    async function trouverProduit(code, id) {
      if (!codeValide(code)) {
        scanMessage.textContent = 'Vérifie les chiffres sous le code-barres.';
        return;
      }
      var requete = new AbortController();
      rechercheProduit = requete;
      var delai = setTimeout(function () { requete.abort(); }, 12000);
      scanMessage.textContent = 'Recherche du produit…';
      try {
        var url = 'https://world.openfoodfacts.org/api/v2/product/' + code +
          '?fields=product_name,product_name_fr,nutriments,nutrition_data_per,product_quantity_unit,serving_quantity_unit';
        var rep = await fetch(url, { signal: requete.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
        var data = rep.status === 404 ? {} : await rep.json();
        if (!lectureActive(id)) return;
        if (!rep.ok && rep.status !== 404) throw new Error('Recherche indisponible');
        if (!data.product) {
          scanMessage.textContent = 'Produit introuvable. Tu peux reprendre les valeurs de l’étiquette.';
          return;
        }
        var produit = data.product;
        var unites = [produit.product_quantity_unit, produit.serving_quantity_unit];
        if (produit.nutrition_data_per === '100ml' || unites.some(function (unite) { return /^[cdm]?l$/i.test(unite || ''); })) {
          scanMessage.textContent = 'Ce produit est référencé en volume. Saisis les valeurs pour 100 g si elles figurent sur l’étiquette.';
          return;
        }
        var nom = String(produit.product_name_fr || produit.product_name || '').trim().slice(0, 120);
        if (nom) saisie.nom.value = nom;
        Object.entries(nutriments).forEach(function (entree) {
          saisie[entree[0]].value = nombreSaisi(produit.nutriments?.[entree[1]]);
        });
        majValidation();
        scanMessage.textContent = 'Source Open Food Facts. Vérifie les valeurs pour 100 g sur l’étiquette et complète les champs vides.';
      } catch (e) {
        if (lectureActive(id)) scanMessage.textContent = 'Recherche indisponible. Tu peux saisir les valeurs de l’étiquette.';
      } finally {
        clearTimeout(delai);
        if (rechercheProduit === requete) rechercheProduit = null;
      }
    }

    function sauverBrouillonRepas(){if(repas?.brouillon&&!valide)repas.brouillon({query:input.value,choisi:choisi?{nom:choisi.nom,terme:choisi.terme}:null,q:quantite.value,note:note.value});}
    function choisir(nom, terme, depuisListe) {
      if (repas) {
        if (!formulaire.hidden) basculerFormulaire(false);
        choisi = { nom: nom, terme: terme };
        input.value = nom;
        clearTimeout(minuterie);
        revision++;
        resultats.replaceChildren();
        message.textContent = '';
        var proposition = repas.proposer?.(nom);
        var choix = window.NK_PORTIONS?.selection(quantite.value, portionSuggeree, proposition);
        retirerSuggestion();
        if (choix) {
          quantite.value = choix.value;
          portionSuggeree = choix.suggested;
          if (portionSuggeree) {
            var unite = /1 ?= ?1 ?[A-Za-zÀ-ÿ]/.test(nom) ? '' : ' g / ml';
            infoPortion.textContent = 'Portion habituelle : ' + Number(choix.value).toLocaleString('fr-FR') + unite + ' · Modifiable avant enregistrement';
            infoPortion.hidden = false;
          }
          sauverBrouillonRepas();if (depuisListe && choix.auto) enregistrerRepas(false, true);
          else quantite.focus();
        } else if (depuisListe) {sauverBrouillonRepas();enregistrerRepas(false, true);}
        else quantite.focus();
        return;
      }
      valide = true;
      dialogue.close();
      config.choisir(nom, terme);
      if (terme && !config.historiqueApresSaisie) api('recherche', { q: terme }).catch(function () {});
    }

    function afficher(noms, navigation, ajouter) {
      if (!ajouter) resultats.replaceChildren();
      if (repas && mode === 'favoris' && !noms.length) return;
      if (!noms.length && (!navigation || mode !== 'recents')) {
        var vide = document.createElement('p');
        vide.className = 'lib';
        vide.textContent = mode === 'favoris' ? 'Aucun favori enregistré.' : 'Aucun résultat.';
        resultats.append(vide);
        return;
      }
      noms.forEach(function (nom) {
        var ligne = document.createElement('div');
        ligne.className = 'nk-aliments-ligne';
        var bouton = document.createElement('button');
        bouton.type = 'button';
        bouton.textContent = nom;
        if (repas) bouton.title = nom;
        bouton.onclick = function () {
          if (!navigation) { choisir(nom, mode === 'tous' ? input.value.trim() : '', true); return; }
          choisi = null;
          mode = 'tous';
          input.value = nom;
          actualiser();
        };
        ligne.append(bouton);
        if (!navigation) {
          var coeur = document.createElement('button');
          coeur.type = 'button';
          coeur.className = 'nk-aliments-coeur';
          function peindre() {
            var estFavori = profil.favoris.includes(nom);
            coeur.innerHTML = nkBm(estFavori);
            coeur.setAttribute('aria-pressed', String(estFavori));
            coeur.setAttribute('aria-label', (estFavori ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + nom);
          }
          peindre();
          coeur.disabled = !pret;
          coeur.onclick = async function () {
            if (chargement) return;
            chargement = true;
            coeur.disabled = true;
            var actif = !profil.favoris.includes(nom);
            try {
              profil.favoris = (await api('favori', { aliment: nom, actif: actif })).profil.favoris;
              message.textContent = '';
              if (mode === 'favoris') actualiser();
              else peindre();
            } catch (e) {
              message.textContent = 'Le favori n’a pas pu être enregistré.';
            } finally { chargement = false; coeur.disabled = false; }
          };
          ligne.append(coeur);
        }
        resultats.append(ligne);
      });
    }

    function afficherRaccourcis() {
      resultats.replaceChildren();
      if (!pret) return;
      var recherche = repas ? input.value.trim() : '';
      if (mode === 'favoris') {
        afficher(repas ? filtrerNoms(profil.favoris, recherche) : profil.favoris, false);
        return;
      }
      var utilises = repas ? filtrerNoms(profil.utilises, recherche) : profil.utilises.slice(0, 6);
      if (utilises.length) afficher(utilises, false);
      var recherches = profil.recherches.filter(function (q) {
        return !utilises.some(function (nom) { return normaliser(nom) === normaliser(q); });
      });
      recherches = repas ? filtrerNoms(recherches, recherche) : recherches.slice(0, 4);
      if (recherches.length) {
        var titre = document.createElement('p');
        titre.className = 'lib';
        titre.textContent = 'Recherches récentes';
        resultats.append(titre);
        afficher(recherches, true, true);
      }
      if (!utilises.length && !recherches.length) message.textContent = recherche ? 'Aucun résultat dans les récents.' : 'Aucun aliment ni recherche récente.';
    }

    function actualiser() {
      clearTimeout(minuterie);
      var courant = ++revision;
      var q = input.value.trim(), terme = normaliser(q);
      filtres.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filtre === mode)); });
      message.textContent = '';
      resultats.replaceChildren();
      if (repas && choisi) return;
      if (mode !== 'tous' || (repas && !terme)) {
        afficherRaccourcis();
        chargerProfil();
        return;
      }
      if (!/[a-z0-9]/.test(terme)) return;
      const cle=q.toLowerCase(),generation=banque.generation;
      const chaud=banque.lus.get(cle);
      if(chaud&&Date.now()-chaud.date<60000&&window.NK_ACCESS_READY?.()!==false){
        afficher(chaud.noms,false);
        if(chaud.plus)message.textContent='Affine ta recherche pour voir d’autres résultats.';
        chargerProfil();return;
      }
      let locaux=[];
      if(config.scope&&banques.get(config.api)===banque&&window.NK_ACCESS_READY?.()!==false){
        let historique=profil;
        if(!pret)try{historique=JSON.parse(localStorage.getItem('nk_aliments_profil:'+config.scope))||profil;}catch(_){}
        const candidats=new Set();
        for(const liste of [historique.utilises,historique.favoris,window.NK_APPORTS?.noms?.(config.scope)]){
          if(Array.isArray(liste))for(const n of liste)if(typeof n==='string')candidats.add(n);
        }
        for(const r of banque.lus.values()){
          if(Date.now()-r.date>=60000)continue;
          for(const n of r.noms){if(candidats.size>=500)break;candidats.add(n);}
        }
        locaux=filtrerNoms([...candidats],terme).slice(0,12);
        if(locaux.length)afficher(locaux,false);
      }else if(pret&&!config.scope)afficher(filtrerNoms([...new Set([...profil.utilises,...profil.favoris])],terme).slice(0,12),false);
      minuterie = setTimeout(async function () {
        try {
          var r = await api('chercher', { q: q });
          if (courant !== revision || !dialogue.open) return;
          var noms = r.res || [];
          if(r.horsLigne&&locaux.length)noms=[...new Set([...locaux,...noms])];
          if (terme.length === 1) noms = noms.filter(function (nom) { return normaliser(nom).includes(terme); });
          if(repas)noms=noms.slice().sort(triFrancais.compare);
          if(generation===banque.generation&&!r.horsLigne&&noms.length){
            banque.lus.set(cle,{date:Date.now(),noms,plus:r.plus});
            if(banque.lus.size>40)banque.lus.delete(banque.lus.keys().next().value);
          }
          afficher(noms, false);
          if (r.plus) message.textContent = 'Affine ta recherche pour voir d’autres résultats.';
          chargerProfil();
        } catch (e) {
          if (courant === revision && dialogue.open) message.textContent = 'Recherche indisponible. Réessaie dans un instant.';
        }
      }, 200);
    }

    function enregistrerRepas(suite, depuisListe) {
      if (valide) return;
      if (!choisi) {
        message.textContent = 'Choisis un aliment dans la liste.';
        input.focus();
        return;
      }
      var q = nombreSaisi(quantite.value);
      if (!(q > 0) || q > 5000) {
        if (!depuisListe || quantite.value.trim()) message.textContent = 'Indique une quantité valide (g ou ml).';
        quantite.focus();
        return;
      }
      valide = true;
      dialogue.close();
      repas.enregistrer(choisi.nom, q, note.value, suite, choisi.terme);
    }
    if (repas) {
      dialogue.querySelector('[data-enregistrer]').onclick = function () { enregistrerRepas(false); };
      dialogue.querySelector('[data-autre]').onclick = function () { enregistrerRepas(true); };
      quantite.oninput = function(){portionSuggeree=false;infoPortion.hidden=true;infoPortion.textContent='';sauverBrouillonRepas();};

      note.addEventListener('input',sauverBrouillonRepas);
      if(repas.initial){var d=repas.initial;input.value=d.query||'';quantite.value=d.q||'';note.value=d.note||'';if(d.choisi?.nom)choisi={nom:d.choisi.nom,terme:d.choisi.terme||''};}

      quantite.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); enregistrerRepas(false); } };
    }
    dialogue.querySelectorAll('[data-fermer]').forEach(function (b) {
      b.onclick = function () { if (!enregistrement) dialogue.close(); };
    });
    dialogue.querySelector('[data-creer]').onclick = function () { basculerFormulaire(true); };
    dialogue.querySelector('[data-retour]').onclick = function () { if (!enregistrement) basculerFormulaire(false); };
    dialogue.addEventListener('cancel', function (e) { if (enregistrement) e.preventDefault(); });
    var viewport = ancre && window.visualViewport;
    function suivreClavier() {
      if (!viewport) return;
      dialogue.style.setProperty('--nk-clavier', Math.max(0, Math.round(document.documentElement.clientHeight - viewport.height - viewport.offsetTop)) + 'px');
      dialogue.style.setProperty('--nk-zone', Math.round(viewport.height) + 'px');
    }
    dialogue.addEventListener('close', function () {
      if (viewport) viewport.removeEventListener('resize', suivreClavier);
      clearTimeout(minuterie);
      annulerLecture();
      rechercheValeurs = null;
      dialogue.remove();
      if (ancre) {
        if (!valide) (repas ? repas.annuler : config.annuler)();
        return;
      }
      if (focusPrecedent && document.contains(focusPrecedent) && !document.activeElement?.matches('input')) focusPrecedent.focus();
    });
    input.oninput = function () {
      retirerSuggestion();
      choisi = null;
      if (!repas) mode = input.value.trim() ? 'tous' : (config.accueil || 'tous');
      actualiser();sauverBrouillonRepas();
    };
    filtres.forEach(function (b) {
      b.onclick = function () {
        mode = repas && mode === b.dataset.filtre ? 'tous' : b.dataset.filtre;
        if (!repas) input.value = '';
        else if (choisi) { retirerSuggestion(); input.value = ''; choisi = null; }
        actualiser();
      };
    });
    formulaire.querySelectorAll('[data-mode]').forEach(function (mode) {
      mode.onclick = function () { if (!enregistrement) changerMode(mode.dataset.mode === 'scan'); };
    });
    scan.querySelector('[data-photographier]').onclick = function () {
      if (enregistrement) return;
      photo.value = '';
      photo.click();
    };
    photo.onchange = async function () {
      var fichier = photo.files?.[0];
      if (!fichier || enregistrement) return;
      annulerLecture();
      var id = lecture;
      scanMessage.textContent = 'Lecture du code-barres…';
      try {
        var code = await lirePhoto(fichier);
        if (!lectureActive(id)) return;
        if (!code) throw new Error('Code illisible');
        codeBarres.value = code;
        await trouverProduit(code, id);
      } catch (e) {
        if (lectureActive(id)) scanMessage.textContent = 'Code-barres illisible. Reprends une photo nette ou saisis les chiffres sous le code.';
      }
    };
    scan.querySelector('[data-trouver]').onclick = function () {
      if (enregistrement) return;
      annulerLecture();
      trouverProduit(codeBarres.value.replace(/\s/g, ''), lecture);
    };
    codeBarres.onkeydown = function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      scan.querySelector('[data-trouver]').click();
    };
    formulaire.oninput = function (e) {
      annulerLecture();
      scanMessage.textContent = '';
      majValidation();
    };
    formulaire.onsubmit = async function (e) {
      e.preventDefault();
      majValidation();
      if (bouton.disabled) return;
      var donnees = { nom: saisie.nom.value.trim(), reference: '100' };
      Object.keys(nutriments).forEach(function (champ) {
        donnees[champ] = nombreSaisi(saisie[champ].value);
      });
      enregistrement = true;
      annulerLecture();
      majValidation();
      message.textContent = 'Enregistrement…';
      try {
        var r = await api('creer', donnees);
        if(!r?.nom||r.ok===false||banques.get(config.api)!==banque)throw Error('ALIMENT');
        banque.generation++;banque.lus.clear();
        window.NK_APPORTS?.ajout(config.scope,r.nom,Object.keys(nutriments).map(k=>donnees[k]===''?null:Number(donnees[k])));
        choisir(r.nom);
        if(config.verifie)api('chercher',{q:r.nom}).then(a=>(a.res||[]).includes(r.nom),()=>false)
          .then(ok=>{if(banques.get(config.api)===banque)config.verifie(ok,r.nom);});
      } catch (err) {
        message.textContent = erreurs[String(err.err || err.message || err)] || 'Création impossible. Réessaie dans un instant.';
      } finally {
        enregistrement = false;
        majValidation();
      }
    };
    function chargerProfil() {
      if (pret || lectureProfil) return;
      lectureProfil = api('lire').then(function (r) {
        profil.favoris = r.profil.favoris;
        profil.utilises = r.profil.utilises;
        profil.recherches = r.profil.recherches;
        if(banques.get(config.api)===banque)profils.set(config.api, profil);
        pret = true;
        if (dialogue.open && !liste.hidden) {
          if (mode === 'tous' && (!repas || input.value.trim())) {
            resultats.querySelectorAll('.nk-aliments-coeur').forEach(function (coeur) {
              var nom = coeur.previousElementSibling.textContent;
              var estFavori = profil.favoris.includes(nom);
              coeur.innerHTML = nkBm(estFavori);
              coeur.setAttribute('aria-pressed', String(estFavori));
              coeur.setAttribute('aria-label', (estFavori ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + nom);
              coeur.disabled = false;
            });
          } else afficherRaccourcis();
        }
      }).catch(function () {
        if (dialogue.open && (mode !== 'tous' || (repas && !input.value.trim())) && !message.textContent) message.textContent = 'Favoris et historiques indisponibles pour le moment.';
      }).finally(function () { lectureProfil = null; });
    }
    if (viewport) viewport.addEventListener('resize', suivreClavier);
    dialogue.showModal();
    if (config.creer) {
      input.value = config.creer.nom;
      basculerFormulaire(true);
      saisie.nom.blur();
      zoneProp.hidden = false;
      chargerProfil();
      chercherValeurs();
      return;
    }
    if (!ancre && mode === 'tous') input.focus();
    actualiser();
  }

  var style = document.createElement('style');
  style.textContent =
    '.nk-aliments{box-sizing:border-box;width:min(100%,520px);max-width:100%;margin:auto auto 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:88dvh;background:var(--card);color:var(--txt);border:1px solid var(--line);border-radius:18px 18px 0 0;font:inherit}' +
    '.nk-aliments::backdrop{background:rgba(0,0,0,.68)}.nk-aliments [hidden]{display:none!important}.nk-aliments h2{margin:0;font-size:1.15rem}' +
    '.nk-aliments-entete{display:flex;align-items:center;justify-content:space-between;gap:12px}.nk-aliments label{display:block;margin:10px 0;font-size:.92em}' +
    '.nk-aliments label input,.nk-aliments label select{box-sizing:border-box;width:100%;min-height:44px;margin:4px 0 0;padding:8px 10px;background:var(--card2);border:1px solid var(--line);border-radius:10px;color:var(--txt);font:inherit;font-size:16px}' +
    '.nk-aliments-champs,.nk-aliments-modes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 12px}.nk-aliments [data-resultats]{margin-top:10px}' +
    '.nk-aliments .nk-aliments-champs label{margin:4px 0 6px;padding:8px;border:1px solid var(--line);border-top:2px solid var(--nt-accent);border-radius:8px;background:var(--card2);color:var(--nt-accent);font-weight:700}' +
    '.nk-aliments .nk-aliments-champs input{background:var(--card);border-radius:6px}' +
    '.nk-aliments-modes{margin:14px 0}.nk-aliments-modes [aria-pressed=true]{border-color:var(--blue,#91add0)}.nk-aliments [data-scan]{padding:12px;border:1px solid var(--line);border-radius:10px}.nk-aliments [data-scan-message]:empty{display:none}' +
    '.nk-aliments .nk-prop{display:block;width:100%;margin:0 0 6px;padding:10px;text-align:left;font-size:.88em;overflow-wrap:anywhere}.nk-aliments .nk-prop[aria-pressed=true]{border-color:var(--blue,#91add0);border-width:2px}' +
    '.nk-ajout-banque{width:100%;margin:0 0 6px;border:2px solid var(--blue,#0770f9)!important;animation:nk-clignote 1.2s ease-in-out infinite}' +
    '@keyframes nk-clignote{50%{opacity:.45}}@media (prefers-reduced-motion:reduce){.nk-ajout-banque{animation:none}}' +
    '.nk-aliments-ligne{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px;margin-bottom:6px}.nk-aliments-ligne button{padding:9px 10px;text-align:left;overflow-wrap:anywhere;min-height:44px;background:var(--card2);border:1px solid var(--line);border-radius:10px;color:var(--txt);font:inherit}' +
    '.nk-aliments-ligne .nk-aliments-coeur{min-width:44px;text-align:center;font-size:1.3em}.nk-aliments-coeur[aria-pressed=true]{color:#ff8792}.nk-aliments [data-message]:empty{display:none}' +
    '.nk-aliments-ancre{position:fixed;inset:auto 0 var(--nk-clavier,0px);margin:0 auto;height:88vh;height:min(88dvh,var(--nk-zone,100dvh));max-height:none}' +
    '.nk-aliments-repas{padding:11px 12px max(8px,env(safe-area-inset-bottom));overflow:hidden}' +
    '.nk-aliments-repas[open]{display:flex;flex-direction:column;gap:6px}.nk-aliments-repas h2{color:var(--txt);font-size:clamp(18px,5vw,22px);font-weight:750;line-height:1.12}' +
    '.nk-aliments-repas .nk-aliments-entete [data-fermer]{min-height:36px;padding:4px 10px;font-size:13px}' +
    '.nk-aliments-repas [data-liste]{display:flex;flex:1;min-height:0;flex-direction:column;gap:7px}' +
    '.nk-repas-grille{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(38px,auto);gap:5px 7px;flex-shrink:0;padding-bottom:7px;border-bottom:1px solid var(--line)}' +
    '.nk-aliments-repas .nk-repas-grille .nk-repas-recherche,.nk-aliments-repas .nk-repas-grille button{margin:0;padding:3px 6px;font-size:13px;font-weight:650;line-height:1.15}' +
    '.nk-aliments-repas .nk-repas-grille .nk-repas-recherche{display:flex;align-items:center;gap:4px;padding-left:0}.nk-repas-recherche span{flex:none;color:var(--acc2);font-size:16px}' +
    '.nk-aliments-repas .nk-repas-grille input{min-height:38px;min-width:0;width:100%;margin:0;padding:5px 8px;box-sizing:border-box;font-size:16px;background:var(--card2);color:var(--txt);border:1px solid var(--line);border-radius:8px}' +
    '.nk-aliments-repas .nk-repas-grille [data-creer]{border:1px solid #589df3;background:rgba(60,125,226,.2);color:var(--txt)}' +
    '.nk-aliments-repas .nk-repas-grille [data-filtre]{border:1px solid var(--filtre-bord);background:var(--filtre-fond);color:var(--filtre-texte)}' +
    '.nk-repas-grille [data-filtre=favoris]{--filtre-bord:#855464;--filtre-fond:#392832;--filtre-texte:#ffc3d1}' +
    '.nk-repas-grille [data-filtre=recents]{--filtre-bord:#47786d;--filtre-fond:#243732;--filtre-texte:#b7ead9}' +
    '.nk-aliments-repas .nk-repas-grille [aria-pressed=true]{border-color:var(--filtre-texte);box-shadow:inset 0 0 0 1px var(--filtre-texte)}' +
    '.nk-aliments-repas [data-resultats]{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;margin:0;padding:0 2px 3px 0}' +
    '.nk-aliments-repas .nk-aliments-ligne{gap:4px;margin-bottom:3px}.nk-aliments-repas .nk-aliments-ligne button{padding:4px 7px;min-height:32px;font-size:13px;line-height:1.15;border-radius:7px}' +
    '.nk-aliments-repas .nk-aliments-ligne .nk-aliments-coeur{min-width:34px;text-align:center}.nk-aliments-repas .nk-aliments-coeur svg{width:15px;height:15px}' +
    '.nk-aliments-repas [data-portion-habituelle]{margin:0;color:var(--acc2);font-size:12px;line-height:1.35}.nk-repas-pied{margin-top:auto}.nk-repas-note summary{font-size:12px;min-height:22px;cursor:pointer}.nk-repas-note input{box-sizing:border-box;width:100%;margin:0 0 3px;font-size:16px}' +
    '.nk-repas-actions{display:grid;grid-template-columns:1fr 1fr;gap:5px}.nk-aliments-repas .nk-repas-actions button{min-height:33px;padding:3px 6px;font-size:13px;line-height:1.1}' +
    '.nk-repas-actions [data-autre]{grid-column:1/-1}.nk-aliments-repas [data-message]{margin:0;font-size:12px}.nk-aliments-repas form{min-height:0;overflow:auto}';
  document.head.append(style);
  window.NK_ALIMENTS = { ouvrir: ouvrir, memoriserUtilise: memoriserUtilise };
})();
