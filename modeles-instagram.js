/* Coach V5 — contenus Instagram prêts à publier. Le texte entre * * est mis en couleur.
   Pages : t = titre et texte, n = grand chiffre, l = liste, e = étapes, x = idée reçue / réalité, c = comparaison, o = question ouverte, s = sondage. */
window.NK_MODELES_DATA = {
  categories:{
    transfo:{ nom:'Transformation', ic:'🔥', theme:'rose', mot:'BILAN', cadeau:'mes 5 questions pour trouver ce qui te bloque', rep:'Réponds à ces 5 questions :\n1. Quel est ton objectif, en une phrase ?\n2. Depuis combien de temps tu essaies ?\n3. Combien de séances tu fais vraiment par semaine ?\n4. Combien d’heures tu dors ?\n5. Qu’est-ce qui te fait arrêter, en général ?\nJe te dis ce que je changerais en premier.', tags:'#transformationphysique #avantapres #coachingenligne #musculation #neykra' },
    gras:{ nom:'Perte de gras', ic:'⚖️', theme:'ambre', mot:'DÉFICIT', cadeau:'ma liste à vérifier avant de baisser tes calories', rep:'À vérifier avant de baisser tes calories :\n1. Ta moyenne de poids sur 2 à 3 semaines\n2. L’huile, les sauces, l’alcool, le week-end\n3. Tes pas par rapport au début\n4. Tes protéines à chaque repas\n5. Ton sommeil\nLequel est le plus bancal chez toi ?', tags:'#pertedegras #pertedepoids #deficitcalorique #nutritionsportive #neykra' },
    muscle:{ nom:'Prise de muscle', ic:'💪', theme:'bleu', mot:'MUSCLE', cadeau:'mes 5 contrôles quand tu stagnes', rep:'Mes 5 contrôles quand tu stagnes :\n1. Tu notes tes charges ?\n2. Tu finis tes séries à 1 à 3 répétitions de l’échec ?\n3. Tu gardes tes exercices au moins 8 semaines ?\n4. Ton poids monte un peu, si tu veux prendre du muscle ?\n5. Tu dors au moins 7 h ?\nDis-moi lequel te manque.', tags:'#prisedemuscle #hypertrophie #musculation #progression #neykra' },
    exos:{ nom:'Exercices', ic:'🏋️', theme:'emeraude', mot:'TECHNIQUE', cadeau:'comment te filmer pour que je te corrige', rep:'Pour que je regarde ton exécution :\n1. Téléphone à hauteur de hanche\n2. Tout ton corps dans le cadre\n3. De profil pour squat et RDL, de trois quarts pour développés et tirages\n4. Ta série la plus dure\nEnvoie-la-moi ici, avec l’endroit où tu sens l’exercice.', tags:'#exercicemusculation #techniquemusculation #execution #musculation #neykra' },
    mental:{ nom:'Développement personnel', ic:'🧠', theme:'violet', mot:'MINIMUM', cadeau:'mon plan minimum pour les semaines de fou', rep:'Ton plan minimum :\n1. 2 séances de 30 minutes\n2. Des protéines à chaque repas\n3. Une marche par jour\n4. Une heure de coucher fixe\nÉcris-le un jour calme. Le jour du chaos, tu l’appliques sans réfléchir.', tags:'#developpementpersonnel #discipline #mindset #habitudes #neykra' }
  },
  carrousels:[
    /* ---------- Nouveaux, sur la trame des Reels ---------- */
    { id:'c-g8', cat:'gras', t:'Ton métabolisme n’est pas *cassé*', s:'Ton carnet, peut-être.', p:[
      ['n','1 200 kcal','par jour, et le poids ne bouge plus. C’est ce que disaient dix personnes suivies par des chercheurs en 1992.'],
      ['x','Ce qu’on a trouvé','Un métabolisme en panne.','Un métabolisme normal, et presque deux fois plus de calories que ce qui était noté.'],
      ['t','Elles ne mentaient pas','Elles oubliaient. L’huile dans la poêle, la sauce, les bouchées debout, le samedi.'],
      ['l','Ce que tu oublies peut-être',['L’huile de cuisson','Les sauces et le fromage râpé','Ce que tu goûtes en cuisinant','L’alcool et les jus','Le week-end']],
      ['t','Ton test de *7 jours*','Note tout, sans rien changer. Tu ne corriges pas encore. Tu regardes.\nSource : Lichtman et al., 1992. Petit groupe, en obésité.']] },
    { id:'c-g9', cat:'gras', t:'Même régime. *Deux fois moins de gras perdu.*', s:'La différence ? L’heure du coucher.', p:[
      ['c','Mêmes calories, 14 jours',['8 h 30 au lit',['1,4 kg de gras perdu','1,5 kg de masse maigre']],['5 h 30 au lit',['0,6 kg de gras perdu','2,4 kg de masse maigre']]],
      ['t','La balance n’a *rien vu*','Environ 3 kg de moins dans les deux cas. Ce n’étaient pas les mêmes kilos.'],
      ['t','Et la faim monte','Avec des nuits courtes, les participants avaient aussi plus faim. Tenir devient plus dur.'],
      ['e','Ce soir',['Avance ton coucher de 30 minutes','Téléphone hors du lit','Même heure de lever demain']],
      ['t','À garder en tête','Étude courte, sur dix personnes en surpoids. La masse maigre comprend aussi de l’eau.\nSource : Nedeltcheva et al., 2010.']] },
    { id:'c-m8', cat:'muscle', t:'Tu te reposes *1 minute* ? Tu te freines.', s:'Transpirer plus ne veut pas dire construire plus.', p:[
      ['c','8 semaines, même programme',['1 minute',['Séries finies fatigué','Moins de gains']],['3 minutes',['Plus de force','Plus de muscle']]],
      ['t','Pourquoi ?','Tu recommences frais. Donc tu fais plus de répétitions avec la même charge.'],
      ['l','Combien de repos ?',['Squat, presse, développé : 2 à 3 min','Rowing, tirage, RDL : 2 à 3 min','Curls, élévations, mollets : 1 à 2 min']],
      ['t','Pas le temps ?','Alterne deux muscles opposés, dos et pecs par exemple. Tu gagnes des minutes sans perdre en qualité.'],
      ['t','La nuance','L’écart semble plus faible quand le travail total est le même. Le repos sert surtout à garder de bonnes séries.\nSource : Schoenfeld et al., 2016.']] },
    { id:'c-e8', cat:'exos', t:'300 kg à la presse. *Sur 10 centimètres.*', s:'Ta charge monte, ton exercice disparaît.', p:[
      ['t','Le piège','Tu ajoutes un disque. Tu descends un peu moins. Tu recommences. Sur ton carnet, tu progresses.'],
      ['t','Ce que tu viens de couper','Le bas du mouvement. Là où ton muscle est étiré et sous tension.'],
      ['e','Vérifie-le en vidéo',['Filme-toi de profil','Compare la première et la dernière répétition','Regarde le point bas']],
      ['t','Elles sont différentes ?','Retire 20 %. Descends jusqu’où tu contrôles, bassin collé. Reconstruis à partir de là.'],
      ['x','Change ta question','« Combien j’ai mis ? »','« Jusqu’où je suis descendu ? »']] },
    { id:'c-t7', cat:'transfo', t:'Maigrir, tu sais faire. *Tu l’as déjà fait.*', s:'C’est le lendemain qui casse tout.', p:[
      ['t','Le scénario','Tu serres les dents, tu atteins ton chiffre. Trois mois après, tout est revenu.'],
      ['x','Le vrai problème','« Je n’ai pas de volonté. »','Tu avais un plan pour descendre. Aucun pour rester.'],
      ['t','Ta vie d’avant','Elle fabriquait ton poids d’avant. Si tu y retournes, il revient.'],
      ['e','Ton plan de sortie',['Remonte tes calories sur 2 à 4 semaines','Garde tes protéines et tes pas','Continue ta moyenne sur 7 jours','Fixe une limite : 2 kg repris, tu réajustes']],
      ['t','La question à te poser *avant*','Est-ce que je peux encore vivre comme ça dans un an ?']] },
    { id:'c-d7', cat:'mental', t:'21 jours pour une habitude ? *Faux.*', s:'Tu abandonnes quand ça commence à marcher.', p:[
      ['n','66 jours','en moyenne, dans une étude menée à Londres. De 18 à plus de 250 jours selon les gens.'],
      ['t','Au jour 22','C’est encore dur, et tu te crois faible. Tu es seulement au premier tiers.'],
      ['t','Rater *un jour*','Dans cette étude, une fois ratée n’a presque rien changé. Ce qui compte, c’est de revenir.'],
      ['e','Écris ton contrat',['Choisis une seule habitude','Accroche-la à un geste que tu fais déjà','« Après mon café, je prépare mon sac »']],
      ['x','Ce que tu te dis','« J’ai raté hier, c’est fini. »','« J’ai raté hier. Aujourd’hui, je reviens. »']] },

    /* ---------- Transformation ---------- */
    { id:'c-t1', cat:'transfo', t:'Tu n’as pas *tout essayé*.', s:'Tu as essayé plein de choses, trop peu de temps. Voilà l’ordre.', p:[
      ['t','1. Mesure ton point de départ','Une semaine normale, sans rien changer. Tu notes ce que tu manges, tes pas, ton sommeil et ton poids. On ne corrige pas ce qu’on ne voit pas.'],
      ['t','2. Choisis *un seul* objectif','Perdre du gras ou prendre du muscle. Tu peux faire un peu des deux au début, mais ton plan doit avoir une priorité claire.'],
      ['t','3. Garde trois habitudes','Des protéines à chaque repas, un nombre de pas fixe, trois séances notées. Rien d’autre pendant quatre semaines.'],
      ['t','4. Ajuste avec tes chiffres','Pas avec ton humeur du lundi. Regarde tes moyennes toutes les deux semaines, puis change une seule chose.'],
      ['x','Le vrai blocage','« Il me faut un meilleur programme. »','Il te faut un plan simple, suivi assez longtemps pour savoir s’il marche.']] },
    { id:'c-t2', cat:'transfo', t:'Cette photo *te ment* un peu', s:'Ce qu’un avant / après ne te montre jamais.', p:[
      ['l','Ce qui change une photo en 5 minutes',['La lumière','La posture','La contraction','Le moment de la journée','Un repas salé la veille']],
      ['t','Les semaines sans résultat','Entre les deux photos, il y a presque toujours des semaines où rien ne bouge. Elles font partie du chemin.'],
      ['t','La vie autour','Un déménagement, une maladie, des vacances. Une transformation réelle avance par à-coups, pas en ligne droite.'],
      ['x','Comment regarder une transformation','« Il a fait ça en 12 semaines, je suis nul. »','Quelles habitudes a-t-il gardées pendant 12 semaines ?'],
      ['t','Compare-toi à *toi*','Même lumière, même pose, même heure, toutes les huit semaines. C’est la seule comparaison qui t’apprend quelque chose.']] },
    { id:'c-t3', cat:'transfo', t:'Au 4e mois, *tu vas vouloir arrêter*', s:'À quoi t’attendre pendant 6 mois, sans promesse magique.', p:[
      ['t','Mois 1 : tu poses les bases','Tu apprends les mouvements, tu trouves tes repas. Ton poids bouge beaucoup, surtout à cause de l’eau.'],
      ['t','Mois 2 et 3 : ça se voit un peu','Tes vêtements changent avant le miroir. Tes charges montent. Tes proches ne disent encore rien.'],
      ['t','Mois 4 : la zone molle','La nouveauté est passée, les résultats ralentissent. C’est ici que beaucoup abandonnent.'],
      ['t','Mois 5 et 6 : les autres le voient','Tu récoltes ce que tu as répété quand personne ne regardait.'],
      ['t','Le rythme dépend de *toi*','Ton point de départ, ton sommeil, ton stress et ton expérience changent la vitesse. Pas la méthode.']] },
    { id:'c-t4', cat:'transfo', t:'Ta balance *ne voit pas* ton muscle', s:'4 mesures qui racontent la vraie histoire.', p:[
      ['t','Ton tour de nombril','Mesure-le au réveil, ventre relâché, toujours au même endroit. S’il descend alors que ton poids stagne, tu progresses.'],
      ['t','Tes photos','Face, dos, profil. Même lumière, même distance. Toutes les huit semaines suffisent.'],
      ['t','Tes performances','Tu gardes ou tu augmentes tes charges pendant une perte de poids ? C’est bon signe pour ton muscle.'],
      ['t','Ton énergie','Sommeil, humeur, faim. Un plan qui te détruit ne tiendra pas six mois.'],
      ['l','À noter chaque semaine',['Poids moyen','Tour de nombril','Charges principales','Sommeil','Énergie sur 5']]] },
    { id:'c-t5', cat:'transfo', t:'Rate tes photos, *rate ton suivi*', s:'Le guide pour des photos comparables.', p:[
      ['e','Avant de prendre la photo',['Le matin, à jeun','Après être passé aux toilettes','Même tenue à chaque fois','Même pièce, même lumière']],
      ['t','Pose ton téléphone','À hauteur de nombril, à deux ou trois mètres. Utilise le retardateur. Un angle vers le haut ou vers le bas change tout.'],
      ['l','Les poses',['Face, bras le long du corps','Dos','Profil','Profil, bras tendu devant']],
      ['x','L’erreur classique','Contracter sur l’après, relâcher sur l’avant.','La même posture sur les deux. Sinon tu compares ta contraction.'],
      ['t','Tous les combien ?','Toutes les huit semaines. Avant, tu cherches un changement que ton œil ne peut pas encore voir.']] },
    { id:'c-t6', cat:'transfo', t:'Un PDF n’est pas *un coaching*', s:'À quoi sert vraiment un coach ? Et quand tu n’en as pas besoin.', p:[
      ['x','Un programme','Un document que tu suis tout seul, sans savoir quoi changer.','Un point de départ, ajusté chaque semaine avec tes résultats.'],
      ['t','Voir ce que tu ne vois plus','Tu as le nez dedans. Un regard extérieur repère vite le détail qui bloque.'],
      ['t','T’éviter les virages à 180°','Mauvaise semaine ? On ajuste. On ne jette pas tout pour repartir de zéro.'],
      ['t','T’apprendre à faire *sans lui*','Un bon suivi te rend autonome. Tu dois comprendre pourquoi tu fais les choses.'],
      ['l','Tu n’en as pas besoin si…',['Tu progresses déjà','Tu sais lire tes chiffres','Tu tiens ton plan sans aide']]] },

    /* ---------- Perte de gras ---------- */
    { id:'c-g1', cat:'gras', t:'Ne baisse pas *tes calories*. Pas encore.', s:'Ton poids ne bouge plus ? Vérifie d’abord ces 5 points.', p:[
      ['t','1. Regarde ta moyenne','Un chiffre isolé ne dit rien. Compare la moyenne de cette semaine à celle d’il y a deux ou trois semaines.'],
      ['l','2. Ce qu’on oublie de noter',['L’huile de cuisson','Les sauces','Ce qu’on grignote debout','L’alcool et les boissons sucrées','Le week-end']],
      ['t','3. Tes pas ont baissé','En déficit, on bouge souvent moins sans s’en rendre compte. Compare tes pas à ceux du début.'],
      ['t','4. Tu retiens peut-être de l’eau','Sel, stress, mauvaise nuit, grosse séance : l’eau peut masquer une perte de gras pendant plusieurs jours.'],
      ['t','5. Alors seulement, *ajuste*','Ta moyenne ne bouge pas depuis trois semaines, avec un suivi précis ? Baisse un peu les calories ou augmente tes pas. Une chose à la fois.']] },
    { id:'c-g2', cat:'gras', t:'Ce ne sont pas tes *pâtes du soir*', s:'Les glucides ne regardent pas l’heure. Voilà ce qui compte.', p:[
      ['x','L’idée reçue','« Après 18 h, les glucides se transforment en gras. »','Ton corps ne regarde pas l’heure. Il compte surtout le total de tes journées.'],
      ['t','Pourquoi ça semble marcher','Supprimer les pâtes du soir retire des calories. C’est la baisse du total qui fait maigrir, pas l’horaire.'],
      ['t','Et la balance du lendemain ?','Les glucides stockés retiennent de l’eau. Tu peux peser plus lourd le matin sans avoir pris de gras.'],
      ['t','Le soir peut même t’aider','Un dîner qui te cale et qui te plaît évite souvent le grignotage de 23 h.'],
      ['l','Ce qui compte vraiment',['Ton total sur la semaine','Tes protéines','Tes fibres','Un plan que tu peux tenir']]] },
    { id:'c-g3', cat:'gras', t:'Ton week-end *efface* ta semaine', s:'3 erreurs qui cassent ton déficit.', p:[
      ['t','1. Couper trop fort','Moins 1 000 kcal dès le lundi, frigo vidé le jeudi. Un déficit modéré, tenu longtemps, gagne presque toujours.'],
      ['t','2. Compter cinq jours sur sept','Un week-end libre peut effacer le déficit de toute la semaine. Ton corps ne fait pas de pause le samedi.'],
      ['t','3. Oublier les protéines','Tu as plus faim et tu protèges moins bien ton muscle. Commence chaque repas par ta source de protéines.'],
      ['c','La différence',['Régime',['Tout interdire','Tenir 2 semaines','Reprendre']],['Déficit',['Garder ce que tu aimes','Tenir 3 mois','Stabiliser']]]] },
    { id:'c-g4', cat:'gras', t:'Tu maigris… mais *de quoi* ?', s:'4 règles pour perdre du gras et garder ton muscle.', p:[
      ['t','Garde tes charges lourdes','Ton muscle a besoin d’une raison de rester. Ne remplace pas ta séance par des séries légères « pour sécher ».'],
      ['n','1,6 g/kg','de protéines par jour, c’est un bon repère minimum. Exemple : 128 g pour 80 kg.'],
      ['t','Ne descends pas trop vite','Une perte autour de 0,5 à 1 % de ton poids par semaine est un rythme raisonnable pour la plupart des gens.'],
      ['t','Dors','Mal dormir pendant un déficit augmente la faim et peut coûter du muscle. Le sommeil fait partie du plan.'],
      ['x','Le piège','« Je sèche, donc je fais des séries de 25. »','« Je sèche, donc je garde mes charges le plus longtemps possible. »']] },
    { id:'c-g5', cat:'gras', t:'Un resto *ne ruine pas* ta semaine', s:'Comment en profiter sans culpabiliser.', p:[
      ['t','Avant','Mange normalement dans la journée, avec des protéines et des légumes. Arriver affamé, c’est commander avec les yeux.'],
      ['t','Pendant','Choisis ce que tu veux vraiment : l’entrée, le dessert ou le vin. Pas forcément les trois.'],
      ['t','Après','Reprends ton plan au repas suivant. Pas lundi. Pas demain. Au repas suivant.'],
      ['n','1 repas','sur une vingtaine dans la semaine. Ce sont les autres qui font ton physique.'],
      ['x','Le lendemain','Sauter deux repas pour compenser.','Boire, marcher, manger comme d’habitude.']] },
    { id:'c-g6', cat:'gras', t:'+1,5 kg *en une nuit*', s:'Non, ce n’est pas du gras.', p:[
      ['n','10 000 kcal','et plus : l’ordre de grandeur du surplus nécessaire pour prendre 1,5 kg de graisse. Personne n’avale ça par accident un mardi soir.'],
      ['l','Ce qui a vraiment changé',['Un repas plus salé','Plus de glucides','Une grosse séance','Du stress ou une nuit courte','Un transit plus lent']],
      ['t','Ce que tu fais','Rien. Tu gardes ton plan et tu regardes la moyenne de ta semaine.'],
      ['x','La mauvaise réaction','Sauter des repas pour « rattraper ».','Attendre trois jours et regarder à nouveau.']] },
    { id:'c-g7', cat:'gras', t:'Arrête de courir pour *brûler ton dîner*', s:'Cardio ou alimentation : par quoi commencer ?', p:[
      ['c','Pour créer un déficit',['Alimentation',['Effet rapide','Demande de la précision','Peut donner faim']],['Activité',['Demande du temps','Bon pour ton cœur','Garde plus de marge à table']]],
      ['t','Commence par l’assiette','C’est souvent plus simple de ne pas manger 300 kcal que de les dépenser.'],
      ['t','Puis ajoute des pas','La marche fatigue peu et se place partout. Ajoute 2 000 pas par jour à ta moyenne actuelle.'],
      ['t','Le cardio, ensuite','Un bonus pour ton cœur et ton souffle. Pas une punition après un repas.']] },

    /* ---------- Prise de muscle ---------- */
    { id:'c-m1', cat:'muscle', t:'Tu t’entraînes dur. *Tu ne progresses pas.*', s:'5 raisons, de la plus fréquente à la plus rare.', p:[
      ['t','1. Tu ne notes rien','Impossible de battre une performance dont tu ne te souviens pas. Note charge, répétitions et ressenti.'],
      ['t','2. Tu t’arrêtes trop tôt','Beaucoup de séries se terminent avec cinq répétitions en réserve. Vise plutôt une à trois.'],
      ['t','3. Tu changes tout le temps','Garde tes exercices principaux assez longtemps pour progresser dessus. Deux mois, c’est un minimum.'],
      ['t','4. Tu manges trop peu','Ton poids ne bouge pas depuis trois mois ? Tu n’es probablement pas en surplus.'],
      ['t','5. Tu dors mal','Ta séance donne le signal. C’est ensuite, en récupérant, que tu construis.']] },
    { id:'c-m2', cat:'muscle', t:'25 séries de pecs ? *Probablement trop.*', s:'Combien de séries par muscle, et comment l’ajuster.', p:[
      ['n','10 séries','par muscle et par semaine : un bon point de départ pour la plupart des pratiquants.'],
      ['t','Répartis-les','Deux séances de cinq séries se récupèrent souvent mieux qu’une seule de dix.'],
      ['t','Compte les vraies','L’échauffement ne compte pas. Une série compte si elle se termine près de l’échec.'],
      ['c','Ajuste avec tes résultats',['Ajoute si…',['Tu récupères bien','Tu stagnes','Tu dors assez']],['Retire si…',['Tes charges baissent','Tes articulations tirent','Tu traînes ta fatigue']]],
      ['x','Le piège du volume','« 25 séries de pecs, sinon ça ne pousse pas. »','Le minimum qui te fait progresser. Le reste, c’est de la fatigue.']] },
    { id:'c-m3', cat:'muscle', t:'Tu crois être à l’échec. *Tu en es peut-être loin.*', s:'Faut-il y aller ? Non. Mais tu dois t’en approcher.', p:[
      ['t','C’est quoi, le RIR ?','Les répétitions qu’il te reste en réserve à la fin d’une série. RIR 2 : tu aurais pu en faire deux de plus.'],
      ['t','La bonne zone','Entre zéro et trois répétitions en réserve, tu stimules bien ton muscle. Plus loin, le signal baisse.'],
      ['c','Où pousser ?',['Garde de la marge',['Squat','Soulevé de terre','Développé lourd']],['Va plus près',['Élévations latérales','Curls','Machines guidées']]],
      ['t','Teste-toi','Une fois de temps en temps, va à l’échec sur une machine. Tu verras si ton « RIR 2 » était un vrai RIR 2.']] },
    { id:'c-m4', cat:'muscle', t:'Combien de *protéines* par jour ?', s:'Le chiffre utile, sans en faire une obsession.', p:[
      ['n','1,6 g/kg','par jour : au-delà, le gain moyen de muscle devient faible. Jusqu’à 2,2 g/kg, tu gardes une marge.'],
      ['l','Environ 30 g de protéines',['130 g de blanc de poulet cru','150 g de poisson blanc cru','300 g de skyr','Une dose et quart de whey','5 œufs moyens']],
      ['t','Répartis sans stress','Trois ou quatre prises dans la journée. Le total passe avant l’horaire.'],
      ['x','L’idée reçue','« Sans shaker dans les 30 minutes, ta séance est perdue. »','Un repas avant ou dans les heures qui suivent fait très bien le travail.']] },
    { id:'c-m5', cat:'muscle', t:'Même charge. *Et pourtant tu progresses.*', s:'6 façons de battre ta dernière séance.', p:[
      ['l','Tu as progressé si tu fais…',['Une répétition de plus','La même charge, plus propre','Plus d’amplitude','Une descente mieux contrôlée','Le même travail, moins fatigué','Une série de qualité en plus']],
      ['t','La double progression','Choisis une fourchette, par exemple 8 à 12. Quand tu fais 12 partout, tu montes la charge et tu repars à 8.'],
      ['t','Les petits muscles vont moins vite','Sur une élévation latérale, passer de 10 à 12 kg représente 20 % de plus. Gagne d’abord des répétitions.'],
      ['x','L’erreur','Monter la charge et raccourcir le mouvement.','Garder l’amplitude, puis monter la charge.']] },
    { id:'c-m6', cat:'muscle', t:'Ton muscle ne lit pas *la marque de la machine*', s:'Machines ou poids libres ? Fin du débat.', p:[
      ['t','Pour prendre du muscle','À effort égal, les deux donnent des résultats proches. Ton muscle sent une tension, pas une marque de machine.'],
      ['c','Ce que chacun apporte',['Machines',['Stables','Rapides à régler','Faciles à pousser loin']],['Poids libres',['Équilibre','Beaucoup de variantes','Tu les trouves partout']]],
      ['t','Le vrai critère','Tu sens le bon muscle, tu n’as pas mal, tu peux progresser. Alors garde cet exercice.'],
      ['x','À la salle','« Les machines, c’est pour les débutants. »','Les meilleurs utilisent les deux.']] },
    { id:'c-m7', cat:'muscle', t:'Prends du muscle, *pas du ventre*', s:'Régler son surplus sans se remplir pour rien.', p:[
      ['n','+200 à 300','kcal par jour au-dessus de ta maintenance. C’est un point de départ, pas une règle fixe.'],
      ['t','Surveille ta vitesse','Débutant : jusqu’à 1 % de ton poids par mois, parfois un peu plus. Avancé : bien moins.'],
      ['t','Tu montes trop vite ?','Le surplus en trop ne fabrique pas plus de muscle. Retire 100 à 150 kcal et regarde deux semaines.'],
      ['l','Des calories faciles à ajouter',['Huile d’olive','Riz ou pâtes','Fruits secs','Beurre de cacahuète','Lait']]] },

    /* ---------- Exercices ---------- */
    { id:'c-e1', cat:'exos', t:'Ce sont tes trapèzes *qui bossent*', s:'Élévations latérales : 4 réglages pour sentir tes épaules.', p:[
      ['t','1. Avance un peu les bras','Lève en diagonale, légèrement devant toi. C’est souvent plus confortable pour l’épaule.'],
      ['t','2. Pousse *loin*, pas haut','Imagine que tu veux toucher les murs. Tes trapèzes prendront moins le relais.'],
      ['t','3. Contrôle la descente','Si la charge retombe toute seule, elle est trop lourde.'],
      ['t','4. Essaie à la poulie','Le câble garde de la tension en bas, là où l’haltère ne pèse presque rien.'],
      ['x','L’erreur','20 kg avec un élan du dos.','10 kg que ton épaule lève seule.']] },
    { id:'c-e2', cat:'exos', t:'Ton RDL n’est pas *un exercice de dos*', s:'Tu le sens dans les lombaires ? 4 corrections.', p:[
      ['t','1. Recule les fesses','Ce n’est pas une flexion vers le bas. Imagine fermer une porte derrière toi avec tes hanches.'],
      ['t','2. Garde la barre collée','Elle glisse le long de tes cuisses. Dès qu’elle s’éloigne, ton dos travaille plus.'],
      ['t','3. Arrête-toi au bon endroit','Quand tes hanches ne reculent plus, remonte. Aller plus bas ne fait souvent qu’arrondir ton dos.'],
      ['t','4. Déverrouille les genoux','Légère flexion, qui ne change presque plus. Ce n’est ni un squat, ni jambes tendues.'],
      ['l','Ton contrôle',['Tu sens tes ischios s’étirer','Tes talons restent au sol','Ton dos ne bouge pas','La barre touche tes cuisses']]] },
    { id:'c-e3', cat:'exos', t:'Tes mains *volent* le travail de ton dos', s:'Tirage vertical : 4 réglages pour sentir tes dorsaux.', p:[
      ['t','1. Règle les cuissards','Tes hanches ne doivent pas décoller. Sans appui, tu tires avec tout ton corps.'],
      ['t','2. Pense à tes *coudes*','Descends-les vers tes poches. Tes mains ne sont que des crochets.'],
      ['t','3. Laisse remonter','Garde le contrôle en haut et laisse tes omoplates monter. L’amplitude fait partie du travail.'],
      ['t','4. Utilise des sangles','Si ta prise lâche avant ton dos, c’est ta prise que tu entraînes.'],
      ['x','L’erreur','Te pencher en arrière pour finir la répétition.','Baisser d’une plaque et finir sans élan.']] },
    { id:'c-e4', cat:'exos', t:'Hack squat : *où placer tes pieds* ?', s:'Quelques centimètres changent l’exercice.', p:[
      ['c','Sur le plateau',['Plus bas',['Genoux plus fléchis','Plus de quadriceps','Demande de la cheville']],['Plus haut',['Hanches plus fléchies','Plus de fessiers','Plus facile pour la cheville']]],
      ['t','Tes talons se décollent ?','Monte un peu les pieds, ou utilise une cale. Force moins sur ta mobilité du jour.'],
      ['t','Descends aussi bas que tu contrôles','Le bassin reste collé au dossier. S’il s’enroule, tu es allé trop loin.'],
      ['t','Pousse avec tout le pied','Talon, gros orteil, petit orteil. Trois points d’appui du début à la fin.']] },
    { id:'c-e5', cat:'exos', t:'Développé couché : *5 repères*', s:'Pour pousser fort et protéger tes épaules.', p:[
      ['e','Installe-toi',['Yeux sous la barre','Omoplates serrées et basses','Pieds ancrés au sol','Poignets au-dessus des coudes']],
      ['t','Le trajet','La barre descend vers le bas de tes pectoraux, puis remonte légèrement vers tes épaules.'],
      ['t','Tes coudes','Ni collés, ni à 90°. Entre les deux, là où ton épaule est à l’aise.'],
      ['t','Touche, sans rebondir','Un contact léger et contrôlé. Le rebond triche et secoue tes épaules.'],
      ['l','Pour ta sécurité',['Barres de sécurité réglées','Un partenaire si tu charges lourd','Pas de prise pouces dehors']]] },
    { id:'c-e6', cat:'exos', t:'Tes 15 minutes d’étirements *ne servent pas à ça*', s:'L’échauffement qui prépare vraiment ta séance, en 5 minutes.', p:[
      ['e','La recette',['2 minutes pour monter en température','1 mouvement de mobilité utile à ta séance','2 à 4 séries de montée en charge']],
      ['t','La montée en charge','Exemple pour 100 kg : 40 kg × 8, 60 kg × 5, 80 kg × 3, puis ta première vraie série.'],
      ['t','Ne te fatigue pas','Tu prépares, tu ne performes pas. Aucune série d’échauffement ne doit être difficile.'],
      ['x','À oublier','15 minutes d’étirements longs avant de soulever lourd.','Le mouvement que tu vas faire, en plus léger.']] },
    { id:'c-e7', cat:'exos', t:'*Filme-toi.* Vraiment.', s:'Ton ressenti te ment plus que ta caméra.', p:[
      ['t','Pourquoi','Tu crois descendre à la parallèle. La vidéo dit autre chose. Tout le monde y passe.'],
      ['c','Quel angle ?',['De profil',['Squat','RDL','Rowing']],['De trois quarts',['Développés','Élévations','Tirages']]],
      ['e','La bonne vidéo',['Téléphone à hauteur de hanche','Tout le corps dans le cadre','Ta série la plus dure','Une seule série suffit']],
      ['t','Quoi regarder','L’amplitude de la première et de la dernière répétition. Si elles sont différentes, ta charge décide à ta place.']] },

    /* ---------- Développement personnel ---------- */
    { id:'c-d1', cat:'mental', t:'Tu n’as pas un problème de *motivation*', s:'Tu as un problème d’organisation.', p:[
      ['t','La motivation va et vient','Personne n’a envie tous les jours. Ceux qui tiennent ont préparé les jours sans.'],
      ['t','Enlève une décision','Sac prêt la veille. Séance déjà écrite. Repas déjà choisi. Moins tu décides, plus tu fais.'],
      ['t','Fixe un horaire','« Je m’entraîne lundi à 18 h » tient mieux que « je vais essayer d’y aller cette semaine ».'],
      ['t','Prévois ton jour pourri','La version courte de ta séance : deux exercices, vingt minutes. Elle compte.'],
      ['x','Change ta question','« Comment rester motivé ? »','« Comment rendre ça facile à faire quand je ne le suis pas ? »']] },
    { id:'c-d2', cat:'mental', t:'Arrête de recommencer *tous les lundis*', s:'Tu ne repars jamais de zéro.', p:[
      ['t','Le scénario','Un écart le jeudi. « C’est foutu, je reprends lundi. » Quatre jours perdus pour un repas.'],
      ['t','Le vrai coût','Ce n’est pas l’écart qui te freine. C’est tout ce que tu arrêtes à cause de lui.'],
      ['t','La règle du suivant','Prochain repas, prochaine séance, prochaine nuit. Tu reprends là, sans rattraper.'],
      ['n','80 %','de ton plan tenu pendant un an bat 100 % tenu pendant trois semaines.'],
      ['x','Ce que tu te dis','« J’ai tout gâché. »','« J’ai eu un repas différent. »']] },
    { id:'c-d3', cat:'mental', t:'Semaine de fou ? *Ton plan minimum*', s:'Pour ne pas tout lâcher quand la vie déborde.', p:[
      ['l','Le plan minimum',['2 séances de 30 minutes','Des protéines à chaque repas','Une marche par jour','Une heure de coucher fixe']],
      ['t','Pourquoi ça marche','Tu gardes l’habitude et presque toute ta force. Maintenir demande beaucoup moins que progresser.'],
      ['t','Décide-le à l’avance','Écris ton plan minimum un jour calme. Le jour du chaos, tu l’appliques sans réfléchir.'],
      ['x','L’erreur','« Si je ne peux pas tout faire, je ne fais rien. »','« Cette semaine, je maintiens. La prochaine, j’avance. »']] },
    { id:'c-d4', cat:'mental', t:'La comparaison *te vole tes progrès*', s:'Surtout sur Instagram.', p:[
      ['t','Tu compares ton lundi à leur samedi','Tu vois la meilleure lumière, le meilleur angle, le meilleur jour. Pas les dix ans derrière.'],
      ['t','Pose-toi trois questions','Depuis quand s’entraîne-t-il ? Avec quelle aide ? Est-ce que j’ai envie de sa vie, ou seulement de sa photo ?'],
      ['t','Fais le tri','Un compte te donne de l’énergie ou te rabaisse. Garde les premiers, masque les autres.'],
      ['e','Ton exercice de ce soir',['Ouvre ton carnet d’il y a trois mois','Note une charge qui a monté','Note une habitude que tu as gardée']]] },
    { id:'c-d5', cat:'mental', t:'La discipline, *ce n’est pas souffrir*', s:'C’est rendre les choses normales.', p:[
      ['x','L’image','Se lever à 5 h, manger du riz sec, ne jamais craquer.','Faire ce qui était prévu, la plupart du temps, sans en faire un drame.'],
      ['t','Commence ridiculement petit','Dix minutes de marche après le déjeuner. Quand c’est automatique, tu ajoutes.'],
      ['t','Accroche-la à une habitude','Après mon café, je prépare mon sac. L’ancienne habitude lance la nouvelle.'],
      ['n','2 mois','environ, en moyenne, pour qu’une habitude devienne automatique. Parfois beaucoup plus. Ne t’inquiète pas si c’est long.'],
      ['t','Et si tu rates un jour ?','Un jour raté ne change presque rien. Évite surtout d’en rater deux de suite.']] },
    { id:'c-d6', cat:'mental', t:'Personne ne te regarde *à la salle*', s:'Et si c’est le cas, voilà pourquoi.', p:[
      ['t','La peur du regard','Presque tout le monde l’a eue. Même les plus costauds se souviennent de leur première séance.'],
      ['t','Ce que les gens regardent','Leur téléphone, leur série, leur reflet. Rarement toi.'],
      ['e','Ta première semaine',['Viens à une heure calme','Arrive avec ta séance écrite','Choisis trois machines','Demande un réglage au coach']],
      ['t','Dans trois mois','Tu donneras un conseil à quelqu’un qui débute. C’est comme ça que ça se passe.']] }
  ],
  stories:[
    /* Transformation */
    ['transfo','t','Tu veux un avant / après *dans 6 mois* ?','Il commence par une photo que tu n’as pas envie de prendre aujourd’hui. Prends-la quand même.'],
    ['transfo','x','Ta transformation','Tout changer lundi.','Changer une chose, puis la garder.'],
    ['transfo','n','8 semaines','C’est le bon écart entre deux photos. Avant, ton œil ne voit pas encore ce qui change.'],
    ['transfo','l','Tu progresses si…',['Tes vêtements tombent mieux','Tes charges montent','Tu récupères plus vite','Tu dors mieux','Tu ne te poses plus la question']],
    ['transfo','s','Qu’est-ce qui te motiverait *le plus* ?',['Mes photos','Mes charges']],
    ['transfo','o','Quelle est la chose que tu as *déjà changée* cette année ?','Même une petite. Je lis tout.'],
    ['transfo','t','Ton corps change *avant* ton miroir','Demande à ta ceinture. Elle est plus honnête.'],
    ['transfo','c','Une transformation qui dure',['Oublie',['Le régime de 3 semaines','La perfection']],['Garde',['Un plan simple','Des ajustements']]],
    /* Perte de gras */
    ['gras','t','Tu manges « sainement » *et tu ne maigris pas* ?','Avocat, amandes, huile d’olive : excellents, et très caloriques. Sain ne veut pas dire léger.'],
    ['gras','x','Le ventre','Faire 200 abdos pour perdre du ventre.','Créer un déficit. Le corps choisit où il puise.'],
    ['gras','n','10 g d’huile','Environ 90 kcal. Une cuillère à soupe versée « à l’œil », et ton déficit fond.'],
    ['gras','l','5 aliments qui calent *vraiment*',['Pommes de terre','Fromage blanc','Légumes','Œufs','Fruits entiers']],
    ['gras','s','Le plus dur en déficit ?',['La faim du soir','Le week-end']],
    ['gras','c','Même calories, pas la même faim',['200 kcal',['Un petit croissant','Avalé en 2 minutes']],['200 kcal',['400 g de fromage blanc 0 %','Tu cales une soirée']]],
    ['gras','t','La faim n’est pas *une urgence*','Bois un verre d’eau, attends quinze minutes. Si elle est toujours là, mange quelque chose qui cale.'],
    ['gras','o','Quel aliment tu refuses *d’abandonner* ?','Je te dis comment le garder dans ton déficit.'],
    ['gras','x','Le lendemain d’un excès','Sauter des repas.','Reprendre au repas suivant.'],
    /* Prise de muscle */
    ['muscle','t','Tu fais 12 répétitions. *Tu aurais pu en faire 20.*','Alors ta série n’a pas vraiment commencé.'],
    ['muscle','n','3 minutes','de repos sur tes gros exercices. Tu perds du temps, tu gagnes des répétitions utiles.'],
    ['muscle','x','Les courbatures','« Pas de courbatures, donc pas de résultat. »','Elles montrent la nouveauté, pas le progrès.'],
    ['muscle','l','Ta séance en *5 lignes*',['Exercice','Charge','Répétitions','RIR','Réglage de la machine']],
    ['muscle','s','Tu connais ta charge de *la semaine dernière* ?',['Oui, notée','Euh…']],
    ['muscle','c','Tu veux prendre du muscle ?',['Tu collectionnes',['Les exercices','Les techniques']],['Tu répètes',['Les bases','Avec un peu plus chaque mois']]],
    ['muscle','t','Ton programme est *probablement bon*','C’est ton effort et ton suivi qui ne le sont pas encore.'],
    ['muscle','o','Quel muscle tu n’arrives *pas à développer* ?','Je réponds avec une piste concrète.'],
    ['muscle','n','7 h','de sommeil, c’est un minimum pour la plupart des adultes. Aucun booster ne remplace ça.'],
    /* Exercices */
    ['exos','l','Avant chaque série',['Réglages vérifiés','Pieds ancrés','Gainage','Première répétition propre']],
    ['exos','x','Curl biceps','Balancer tout le buste.','Coudes fixes, descente contrôlée.'],
    ['exos','t','Ta dernière répétition doit *ressembler* à la première','Même amplitude, plus lente. Si elle change de forme, ta série est finie.'],
    ['exos','c','Où ça doit travailler ?',['Rowing',['Milieu du dos','Coudes vers l’arrière']],['Tirage',['Grand dorsal','Coudes vers les poches']]],
    ['exos','s','Tu te filmes à la salle ?',['Oui','Jamais osé']],
    ['exos','n','Cran n° 4','Note le réglage de ta machine. Un siège différent, c’est presque un autre exercice.'],
    ['exos','o','Quel exercice tu ne *sens pas* ?','Envoie-le-moi, je te donne un réglage à tester.'],
    ['exos','x','Presse à cuisses','300 kg sur 10 centimètres.','150 kg, jusqu’en bas, bassin collé.'],
    ['exos','t','Tes sangles ne sont pas *de la triche*','Si tes mains lâchent avant ton dos, ton dos ne travaille pas assez.'],
    /* Développement personnel */
    ['mental','t','Tu n’as pas besoin d’être *prêt*','Tu as besoin de commencer. Tu deviendras prêt en chemin.'],
    ['mental','x','Un écart','« J’ai tout gâché. »','« Prochain repas, je reprends. »'],
    ['mental','l','Ta soirée *gagnante*',['Sac prêt','Repas de demain choisi','Téléphone loin du lit','Réveil fixe']],
    ['mental','n','1 %','Tu ne le vois pas aujourd’hui. Répété toute l’année, tu ne reconnais plus ton point de départ.'],
    ['mental','s','Ce qui te fait *tenir* ?',['La routine','Les résultats']],
    ['mental','t','Ce que tu tolères *devient ta norme*','Alors choisis une chose que tu n’acceptes plus cette semaine.'],
    ['mental','o','Qu’est-ce que tu te dis quand *tu n’as pas envie* ?','Je partage les meilleures réponses.'],
    ['mental','c','Deux façons de penser',['Fixe',['« Je suis comme ça »','« Je n’ai pas la génétique »']],['En progrès',['« Je n’y arrive pas encore »','« Qu’est-ce que je change ? »']]],
    ['mental','t','Personne ne viendra faire *ta séance*','Bonne nouvelle : personne ne pourra te la reprendre.']
  ],
  sequences:[
    { id:'q-1', cat:'gras', t:'Le week-end qui efface tout', p:[['t','Du lundi au vendredi, *parfait*','Et pourtant, la balance ne bouge pas.'],['n','−2 000 kcal','économisées en cinq jours. Un samedi et un dimanche sans repère peuvent suffire à tout reprendre.'],['s','Ton week-end, honnêtement…',['Je gère','Ça dérape']],['cta','On règle ça *ensemble* ?','Envoie-moi « WEEK-END » en message privé. Je te donne ma méthode pour en profiter sans tout effacer.']] },
    { id:'q-2', cat:'muscle', t:'Tes séries comptent-elles ?', p:[['t','Et si la moitié de tes séries *ne servait à rien* ?','Beaucoup s’arrêtent trop tôt sans le savoir.'],['l','Une série utile, c’est…',['Une amplitude complète','1 à 3 répétitions en réserve','Une charge notée','Un vrai repos avant la suivante']],['s','À la fin d’une série, tu pourrais en faire…',['1 à 3 de plus','5 ou plus']],['cta','Je regarde ta *prochaine série*','Envoie-moi « SÉRIE » avec ta vidéo. Je te dis ce que je corrigerais en premier.']] },
    { id:'q-3', cat:'transfo', t:'Tu as déjà tout essayé', p:[['t','Tu as déjà *tout essayé* ?','Keto, jeûne, salle, applis. Et tu es revenu au même point.'],['x','Ce qui manquait','Une nouvelle méthode.','Quelqu’un pour ajuster la même méthode, semaine après semaine.'],['s','Combien de fois tu as recommencé ?',['1 à 3 fois','J’ai arrêté de compter']],['cta','Et si c’était *la dernière* ?','Envoie-moi « BILAN ». On regarde ensemble ce qui bloque vraiment. Sans engagement.']] },
    { id:'q-4', cat:'mental', t:'Pas envie aujourd’hui', p:[['t','Je n’avais *pas envie* aujourd’hui','Comme toi, sûrement. Voilà ce que je fais dans ces cas-là.'],['e','Ma règle des 10 minutes',['Je mets ma tenue','Je fais 10 minutes','J’ai le droit d’arrêter']],['s','Tu arrêtes au bout de 10 minutes ?',['Presque jamais','Parfois']],['cta','Tu veux un plan pour *les jours sans* ?','Envoie-moi « MINIMUM ». Je te donne ma séance de 20 minutes.']] },
    { id:'q-5', cat:'exos', t:'Ce réglage change tout', p:[['t','Ce détail change *tout ton exercice*','Et presque personne ne le règle.'],['l','Le siège de ta machine',['Trop bas : l’épaule compense','Trop haut : tu perds de l’amplitude','Bien réglé : tu sens le bon muscle']],['s','Tu notes tes réglages ?',['Oui','Je découvre']],['cta','Montre-moi *ton placement*','Envoie-moi « RÉGLAGE » avec une vidéo de profil. Je te réponds.']] },
    { id:'q-6', cat:'gras', t:'Les protéines du matin', p:[['t','Ton petit-déjeuner te *donne faim* ?','Tartines, jus, café. À 10 h 30, tu cherches un biscuit.'],['c','Essaie l’échange',['Avant',['Tartines confiture','Jus d’orange']],['Après',['Skyr et fruits','Ou œufs et pain']]],['s','Ton petit-déjeuner, c’est…',['Sucré','Salé']],['cta','Tu veux *3 idées* prêtes en 5 minutes ?','Envoie-moi « MATIN » et je te les envoie.']] },
    { id:'q-7', cat:'transfo', t:'Les coulisses du suivi', p:[['t','Voilà ce que je regarde *en premier* dans un bilan','Et ce n’est pas ton poids.'],['e','Dans l’ordre',['Ton sommeil et ton énergie','Tes séances faites','Ta moyenne de la semaine','Et seulement ensuite, le miroir']],['s','Toi, tu regardes quoi en premier ?',['La balance','Mes sensations']],['cta','Tu veux *un vrai suivi* ?','Envoie-moi « SUIVI ». Je te pose trois questions et je te dis si je peux t’aider.']] },
    { id:'q-8', cat:'muscle', t:'Pourquoi tu stagnes', p:[['t','3 mois avec *la même charge* ?','Avant de changer de programme, vérifie ça.'],['l','Le contrôle en 4 points',['Tu dors plus de 7 h','Tu manges assez','Tu vas près de l’échec','Tu notes tes séances']],['s','Combien tu en coches ?',['3 ou 4','Moins de 3']],['cta','On cherche *le point faible* ?','Envoie-moi « STAGNE » et dis-moi lequel te manque.']] }
  ]
};
