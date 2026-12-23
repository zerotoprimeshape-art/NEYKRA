/* Logbook : règles de progression et montée en gamme.
   Les paramètres individuels sont fournis par l'API authentifiée du carnet.
   Instantané des seuls paramètres techniques EXERCICE autorisé pour le site public le 19/12/2026. */
(function(){
  'use strict';
  var rows=[["HACKSQUAT TECHNOGYM [PL]",5,2.5,"JAMBES",80],["HACKSQUAT HAMMER [PL]",5,2.5,"JAMBES",80],["PENDULUM SISSY SQUAT LESTÉ",null,null,null,null],["PENDULUM SQUAT [PL]",5,1.25,"JAMBES",80],["BELT SQUAT [PL]",5,2.5,"JAMBES",80],["LEG EXTENSION [PIN-L]",2.5,5,null,null],["LEG EXTENSION UNILATÉRAL [PL]",2.5,5,null,null],["SISSY SQUAT [PDC - ASSISTÉ]",5,1.25,null,null],["BACK SQUAT [SM]",5,2.5,"JAMBES",80],["PRESSE À CUISSE HORIZONTALE  [PIN-L]",5,5,"JAMBES",80],["PRESSE À CUISSE HORIZONTALE UNI [PIN-L]",5,5,"JAMBES",80],["GOBLET SQUAT [PL]",5,2,"JAMBES",80],["PRESSE À CUISSE 45° [PL]",5,2.5,"JAMBES",80],["FENTES PIED AVANT SURÉLEVÉ [SM]",5,2.5,"JAMBES",80],["SPLIT SQUAT PIED ARRIÈRE SURÉLEVÉ [H]",5,2,"JAMBES",80],["SPLIT SQUAT PIED AVANT SURÉLEVÉ [H]",5,2,"JAMBES",80],["PRESSE CIRCULAIRE UNILATÉRAL [PL]",5,2.5,"JAMBES",80],["PRESSE À CUISSE 45° UNILATÉRAL [PL]",5,2.5,"JAMBES",80],["HIP PRESSE BILATÉRAL  [PL]",5,2.5,"JAMBES",80],["REVERSE NORDIC CURL [PDC]",0,1.25,null,null],["V-SQUAT BILATÉRAL [PL]",5,2.5,"JAMBES",80],["NORDIC CURL BAND ASSISTED + BLOQUE PORTE",2.5,2.5,null,null],["SOULEVÉ DE TERRE JAMBES TENDUES, BELT SQUAT [PL]",5,2.5,"CHARNIÈRE",80],["SOULEVÉ DE TERRE JAMBES TENDUES [SM]",5,2.5,"CHARNIÈRE",80],["SOULEVÉ DE TERRE JAMBES TENDUES [H]",5,2,"CHARNIÈRE",80],["SOULEVÉ DE TERRE JAMBES TENDUES [BL]",5,2.5,"CHARNIÈRE",80],["RDL [BL]",5,2.5,"CHARNIÈRE",80],["SOULEVÉ DE TERRE JAMBES TENDUES, MACHINE MOLLET ASSIS TECHNOGYM [PL]",2.5,2.5,"CHARNIÈRE",80],["LEG CURL ALLONGÉ UNI [PIN-L]",2.5,5,null,null],["LEG CURL ALLONGÉ [PIN-L]",2.5,5,null,null],["LEG CURL ASSIS TECHNOGYM [PIN-L]",2.5,5,null,null],["LEG CURL ASSIS UNI TECHNOGYM [PIN-L]",2.5,5,null,null],["LEG CURL ASSIS HAMMER [PIN-L]",2.5,5,null,null],["LEG CURL ASSIS UNI HAMMER [PIN-L]",2.5,5,null,null],["LEG CURL DEBOUT UNILATÉRAL [PL]",2.5,1.25,null,null],["HIP EXTENSION 45° [PDC]",0,1.25,null,null],["PRESSE À CUISSE 45° UNIL [PL]",5,2.5,"JAMBES",80],["PRESSE À CUISSE 45° [PL]",5,2.5,"JAMBES",80],["PRESSE À CUISSE HORIZONTALE [PIN-L]",5,5,"JAMBES",80],["PRESSE À CUISSE HORIZONTALE UNI [PIN-L]",5,5,"JAMBES",80],["PRESSE CIRCULAIRE [PL]",5,2.5,"JAMBES",80],["HACKSQUAT ASSIS [PL]",5,2.5,"JAMBES",80],["HACKSQUAT ASSIS UNI [PL]",5,2.5,"JAMBES",80],["HIP THRUST BILATERAL [H]",5,2,"HANCHES",80],["HIP THRUST UNI [H]",5,2,"HANCHES",80],["HIP THRUST [BL]",5,2.5,"HANCHES",80],["HIP THRUST [SM]",5,2.5,"HANCHES",80],["HIP THRUST [PL]",5,1.25,"HANCHES",80],["HIP EXTENSION 45° [PDC]",0,1.25,null,null],["HIP PRESS UNI  [PL]",5,2.5,"JAMBES",80],["ABDUCTEUR MACHINE, PENCHÉ [PIN-L]",2.5,5,null,null],["REAR/MED KIKBACK [POULIE]",2.5,2.5,null,null],["GLUTE MED KICKBACK [POULIE]",2.5,2.5,null,null],["BOOTY BUILDER [PL]",2.5,2.5,"HANCHES",80],["KICKBACK [PL]",2.5,1.25,null,null],["KICKBACK TECHNOGYM [PL]",2.5,1.25,null,null],["FENTES MARCHÉES [H]",5,2,"JAMBES",80],["FENTES BULGARES [SM]",5,2.5,"JAMBES",80],["RDL [SM]",5,2.5,"CHARNIÈRE",80],["RDL [BL]",5,2.5,"CHARNIÈRE",80],["RDL, MACHINE MOLLET ASSISE  [PL]",2.5,2.5,"CHARNIÈRE",80],["RDL, BELT SQUAT [PL]",5,2.5,"CHARNIÈRE",80],["RDL [H]",5,2,"CHARNIÈRE",80],["RDL UNI [H]",5,2,"CHARNIÈRE",80],["STEP UP [H]",2.5,2,"JAMBES",80],["KIKBACK HAMMER [PIN-L]",2.5,5,null,null],["FENTES STATIQUES [H]",5,2,"JAMBES",80],["EXTENSIONS MOLLETS, MACHINE, DEBOUT [PIN-L]",2.5,5,null,null],["EXTENSIONS MOLLETS, ASSIS [PL]",2.5,2.5,null,null],["EXTENSIONS MOLLETS, MACHINE, SEMI-ASSIS [PL]",2.5,2.5,null,null],["EXTENSIONS MOLLETS, JAMBES TENDUES, PRESSE HORIZONTALE [PIN-L]",2.5,5,null,null],["TIRAGE VERTICAL, UNI, MACHINE À POULIE [PIN-L]",2.5,5,null,null],["TIRAGE VERTICAL, PRONATION, STATION [PIN-L]",5,5,null,null],["ROWING MACHINE GYM80 55° (GD)",0.025,2.5,null,null],["TIRAGE VERTICAL, BILATÉRAL, CONVERGENTE , PRONATION, MACHINE TECHNOGYM [PIN-L]",5,5,null,null],["TIRAGE VERTICALE, UNI, BANC INCLINÉ [POULIE]",2.5,2.5,null,null],["TIRAGE VERTICAL, UNI, MACHINE [PL]",5,2.5,null,null],["TIRAGE VERTICAL, BILATÉRAL, POIGNÉES DISSOCIÉES, STATION DE TIRAGE [PIN-L]",5,5,null,null],["TIRAGE VERTICAL, NEUTRE, BILATÉRAL, STATION DE TIRAGE [PIN-L]",5,5,null,null],["TIRAGE HORIZONTAL, UNI, SUR BANC INCLINÉ [POULIE]",2.5,5,null,null],["TIRAGE HORIZONTAL, BILATÉRAL, STATION [PIN-L]",5,5,null,null],["TIRAGE OBLIQUE , BILATÉRAL, MACHINE HAMMER [PL]",5,2.5,null,null],["TIRAGE OBLIQUE , UNI, MACHINE HAMMER [PL]",5,2.5,null,null],["TIRAGE HORIZONTAL, MACHINE, PRISE NEUTRE, ASSIS [PL]",5,2.5,null,null],["TIRAGE HORIZONTAL, UNI, MACHINE, PRISE NEUTRE, ASSIS [PL]",5,2.5,null,null],["TIRAGE BÛCHERON [H]",5,2,null,null],["PULL OVER, UNI [POULIE]",2.5,2.5,null,null],["PULL OVER, BILATÉRAL [POULIE]",2.5,2.5,null,null],["ROWING PRIME [PL]",5,2.5,null,null],["ROWING BUSTE PENCHÉ [H]",5,2,"TIRAGE",80],["TIRAGE HORIZONTAL, LIFE FITNESS, PRISE NEUTRE [PIN-L]",5,5,null,null],["TIRAGE HORIZONTAL, SUPINATION, MACHINE [PIN-L]",5,5,null,null],["TIRAGE HORIZONTAL, UNI, SUPINATION, MACHINE [PIN-L]",5,5,null,null],["TIRAGE HORIZONTAL, MACHINE [PL]",5,2.5,null,null],["ROWING MACHINE GYM80 55°","5,0 %",2.5,null,null],["TIRAGE HORIZONTAL, PRONATION, MACHINE TECHNOGYM [PIN-L]",5,5,null,null],["TRACTIONS, PRONATION [PDC]",0,2.5,null,null],["TIRAGE VERTICAL, PRONATION, STATION [PIN-L]",5,5,null,null],["LOW ROW, BILATÉRAL, HAMMER, PRONATION [PL]",5,2.5,null,null],["ROWING, BUSTE PENCHÉ, PRONATION [BL]",5,2.5,"TIRAGE",80],["ROWING [SM]",5,2.5,null,null],["CHEST SUPPORTED ROW [PL]",5,2.5,null,null],["TRACTION ASSISTÉE (ÉLASTIQUES)","5,0 %",1.25,null,null],["TIRAGE HORIZONTAL, BILATÉRAL, STATION [PIN-L]",5,5,null,null],["ÉLÉVATION POSTÉRIEUR – UNI [POULIE]",2.5,2.5,null,null],["PEC DECK, MACHINE INVERSÉ [PIN-L]",2.5,5,null,null],["DELT CABLE ROW, STATION HORIZONTALE [PIN-L]",2.5,5,null,null],["CHEST SUPPORTED ROW [PL]",5,2.5,null,null],["LOW ROW, BILATÉRAL, HAMMER, NEUTRE [PL]",5,2.5,null,null],["ÉLÉVATIONS LATÉRALES UNILATÉRAL – HAUTEUR HANCHES [POULIE]",2.5,2.5,null,null],["ÉLÉVATIONS LATÉRALES UNILATÉRAL – [POULIE BASSE]",2.5,2.5,null,null],["ÉLÉVATIONS LATÉRALES BILATÉRAL – [POULIES VIS À VIS BASSES]",2.5,2.5,null,null],["ÉLÉVATIONS LATÉRALES – MACHINE [PIN-L]",2.5,5,null,null],["ÉLÉVATIONS LATÉRALES – DEBOUT, PLAN SCAPULAIRE [H]",2.5,2,null,null],["ÉLÉVATIONS LATÉRALES – MACHINE DEBOUT [PL]",2.5,2.5,null,null],["ÉLÉVATION Y BILATÉRAL – [POULIE D'ANGLES]",2.5,2.5,null,null],["ÉLÉVATION Y UNILATÉRAL – [POULIE]",2.5,2.5,null,null],["DÉVELOPPÉ MILITAIRE – [SM]",5,2.5,"POUSSÉE",80],["DÉVELOPPÉ MILITAIRE – [H]",5,2,"POUSSÉE",80],["DEVELOPPE MILITAIRE DEBOUT – [PL]",5,2.5,"POUSSÉE",80],["ÉLÉVATION FRONTALE – [POULIE]",2.5,2.5,null,null],["ÉLÉVATION FRONTALE – [H]",2.5,2,null,null],["SHOULDER PRESS – MACHINE NAUTILUS [PL]",5,2.5,null,null],["SHOULDER PRESS – MACHINE, PRISE NEUTRE [PIN-L]",5,5,null,null],["CHEST PRESS HORIZONTALE – TECHNOGYM, PRISE PRONATION [PL]",5,2.5,null,null],["CHEST PRESS HORIZONTALE CONVERGENTE – HAMMER STRENGTH [PL]",5,2.5,null,null],["CHEST PRESS MACHINE – LIFEFITNESS [PIN-L]",5,5,null,null],["ÉCARTÉS DEBOUT – HAUT DE PECTORAUX [POULIES VIS À VIS]",2.5,2.5,null,null],["ÉCARTÉS DEBOUT – MILIEU DE PECTORAUX [POULIES VIS À VIS]",2.5,2.5,null,null],["ÉCARTÉS DEBOUT – BAS DE PECTORAUX [POULIES VIS À VIS]",2.5,2.5,null,null],["PEC DECK – [PIN-L]",2.5,5,null,null],["DÉVELOPPÉ LÉGÈREMENT INCLINÉ – [SM]",5,2.5,"POUSSÉE",80],["DÉVELOPPÉ INCLINÉ – PRONATION [PL]",5,2.5,"POUSSÉE",80],["ÉCARTÉ MACHINE COUCHÉ GYM80",null,null,null,null],["DÉVELOPPÉ MACHINE DEBOUT PRISE LARGE - PRONATION",5,2.5,null,null],["DÉVELOPPÉ INCLINÉ – [SM]",5,2.5,"POUSSÉE",80],["CHEST PRESS VERTICAL COUCHÉ CONVERGENT [PL]",5,2.5,null,null],["DÉVELOPPÉ COUCHÉ – [SM]",5,2.5,"POUSSÉE",80],["DÉVELOPPÉ LÉGÈREMENT INCLINÉ – [H]",5,2,"POUSSÉE",80],["CHEST PRESS INCLINÉ TECHNOGYM – [PL]",5,2.5,null,null],["CHEST PRESS DÉCLINÉ TECHNOGYM – [PL]",5,2.5,null,null],["DIPS – MACHINE À POULIE [PIN-L]",2.5,5,null,null],["DIPS – MACHINE À DISQUES [PL]",5,2.5,null,null],["DIPS – CHAISE ROMAINE [PDC]",0,2.5,null,null],["CURL BICEPS ,AVANT, BARRE DROITE, SUPINATION [POULIE BASSE]",2.5,2.5,null,null],["CURL – SUPINATION [H]",2.5,2,null,null],["DUAL CABLE CURL, STATION TIRAGE HORIZONTAL, POULIES DOUBLES [PIN-L]",2.5,5,null,null],["CURL PUPITRE – SUPINATION, MACHINE [PIN-L]",2.5,5,null,null],["PREACHER CURL, BANC INCLINÉ, DOSSIER 60°, UNILATÉRAL – SUPINATION [POULIE]",2.5,2.5,null,null],["CURL UNILATÉRAL – HAUTEUR TÊTE, SUPINATION [POULIE]",2.5,2.5,null,null],["CURL INCLINÉ – PRISE NEUTRE [H]",2.5,2,null,null],["CURL INCLINÉ – SUPINATION [H]",2.5,2,null,null],["CURL – PRISE NEUTRE, POULIE BASSE",2.5,2.5,null,null],["BICEPS CURL PUPITRE UNILATÉRAL – BANC 60-75° [H]",2.5,2,null,null],["CURL – MACHINE À DISQUES [PL]",2.5,2.5,null,null],["TRACTIONS – PRISE SUPINATION [PDC]","5,0 %",1.25,null,null],["EXTENSION TRICEPS  – POULIE HAUTE, CORDE",2.5,2.5,null,null],["EXTENSION TRICEPS  – BARRE À LA POULIE",2.5,2.5,null,null],["EXTENSION TRICEPS UNILATÉRALE – POULIE HAUTE",2.5,2.5,null,null],["EXTENSION TRICEPS UNILATÉRALE – [H]",2.5,2,null,null],["DÉVELOPPÉ MACHINE DEBOUT PRISE SERRÉE - NEUTRE",5,2.5,null,null],["EXTENSION KATANA – UNILATÉRALE [POULIE MI-HAUTEUR]",2.5,2.5,null,null],["JM PRESS – [SM]",5,2.5,null,null],["DÉVELOPPÉ COUCHÉ PRISE SERRÉE – [SM]",5,2.5,"POUSSÉE",80],["DIPS – CHAISE ROMAINE [PDC]",0,2.5,null,null],["DIPS – MACHINE À DISQUES [PL]",5,2.5,null,null],["EXTENSION AU FRONT – INCLINÉES [H]",2.5,2,null,null],["KICKBACK UNILATÉRAL – [H]",2.5,2,null,null],["CRUNCH CORDE ou DOUBLE POIGNÉES – POULIE HAUTE + STEPS",2.5,2.5,null,null],["CRUNCH – MACHINE À POULIE ASSISE [PIN-L]",2.5,5,null,null],["CRUNCH - POULIE TRES HAUTE + DOSSIER [PIN-L]",2.5,5,null,null],["RELEVÉ DE JAMBES – GENOUX PLIÉS  [PDC]",0,0,null,null],["RELEVÉ DE JAMBES – JAMBES TENDUES [PDC]",0,0,null,null],["ADDUCTEUR MACHINE [PIN-L]",2.5,5,null,null],["ABDUCTEUR MACHINE [PIN-L]",2.5,5,null,null],["PRESSE A CUISSE  [ÉLASTIQUE]",0,0,null,null],["FRONT SQUAT [ÉLASTIQUE]",0,0,null,null],["FENTES BULGARE [ÉLASTIQUE]",0,0,null,null],["FENTES BULGARE + BANC [ÉLASTIQUE]",0,0,null,null],["LEG EXTENSION UNILATERAL",2.5,2.5,null,null],["FENTES BULGARE ASSISTE [ÉLASTIQUE]",0,0,null,null],["DEVELOPPE COUCHÉ AU SOL [HALTÈRES]",5,2,null,null],["SOULEVE DE TERRE JAMBES TENDUES [ÉLASTIQUE]",0,0,null,null],["LEG CURL ALLONGÉ [ÉLASTIQUE]",0,0,null,null],["LEG CURL DEBOUT  [ÉLASTIQUE]",0,0,null,null],["NORDIC CURL BAND ASSISTED + BLOQUE PORTE",2.5,2.5,null,null],["ROMANIAN DEADLIFT (RDL)  [ÉLASTIQUE]",0,0,null,null],["REAR KIKBACK  NON-FIXÉ [ÉLASTIQUE]",0,0,null,null],["REAR KIKBACK FIXÉ  [ÉLASTIQUE]",0,0,null,null],["ROMANIAN DEADLIFT UNILATERAL (RDL)  [ÉLASTIQUE]",0,0,null,null],["HIPTRUST DEBOUT FIXÉ  [ÉLASTIQUE]",0,0,null,null],["HIPTRUST DEBOUT + GRANDE AMPLITUDE",5,5,null,null],["SQUAT SUMO [ÉLASTIQUE]",0,0,null,null],["GLUTE MED KIKBACK DEBOUT  [ÉLASTIQUE]",0,0,null,null],["CRUNCH AU SOL   [ÉLASTIQUE]",0,0,null,null],["GAINAGE LATERAL",0,0,null,null],["GAINAGE PLANCHE",0,0,null,null],["RELEVE DE JAMBES AU SOL [PDC]",0,0,null,null],["CRUNCH  [PDC]",0,0,null,null],["CRUNCH LESTE [HALTÈRE]",2.5,2,null,null],["ROWING BUSTE PENCHE NON FIXE  [ÉLASTIQUE]",0,0,null,null],["TIRAGE MENTON NON FIXE  [ÉLASTIQUE]",0,0,null,null],["SHRUG  [ÉLASTIQUE]",0,0,null,null],["TIRAGE HORIZONTAL ASISIS COUDES 45°  [ÉLASTIQUE]",0,0,null,null],["TIRAGE HORIZONTAL DEBOUT COUDES OUVERTS  [ÉLASTIQUE]",0,0,null,null],["PULL OVER DEBOUT [ÉLASTIQUE]",0,0,null,null],["PULL OVER COUCHER [ÉLASTIQUE]",0,0,null,null],["TIRAGE ASSIS BANDES DERRIERE PIEDS  [ÉLASTIQUE]",0,0,null,null],["TRACTIONS DELESTE A L ELASTIQUES POINT FIXE HAUT  [ÉLASTIQUE]",0,0,null,null],["DEVELOPPE MILITAIRE  [ÉLASTIQUE]",0,0,null,null],["ELEVATION FRONTAL BILATERAL NON FIXE  [ÉLASTIQUE]",0,0,null,null],["ELEVATION LATERAL BILATERAL NON FIXE  [ÉLASTIQUE]",0,0,null,null],["ELEVATION LATERAL UNILATERAL NON FIXE  [ÉLASTIQUE]",0,0,null,null],["ROTATION EXTERNE DE L'EPAULE  [ÉLASTIQUE]",0,0,null,null],["ROTATION INTERNE DE L'EPAULE  [ÉLASTIQUE]",0,0,null,null],["ÉLEVATION POSTERIEUR   [ÉLASTIQUE]",0,0,null,null],["POMPES ASSISTE A L ELASTIQUE  [ÉLASTIQUE]",0,0,null,null],["POMPES PIEDS SUR UNE CHAISE",2.5,1,null,null],["POMPES SUR LES PIEDS",2.5,1,null,null],["POMPES A GENOUX",2.5,1,null,null],["POMPES LESTE A L'ÉLASTIQUE",0,0,null,null],["ECARTE A L'ÉLASTIQUE",0,0,null,null],["BICEPS CURL SUPINATION  [ÉLASTIQUE]",0,0,null,null],["BICEPS CURL PRISE NEUTRE  [ÉLASTIQUE]",0,0,null,null],["EXTENSION KATANA TRICEPS  [ÉLASTIQUE]",0,0,null,null],["EXTENSION TRICEPS POINT FIXE HAUT [ÉLASTIQUE]",0,0,null,null],["GOOD MORNING [ÉLASTIQUE]",0,0,null,null],["THRUSTER (SQUAT + DEVELOPPE MILITAIRE)  [ÉLASTIQUE]",0,0,null,null],["THRUSTER (SQUAT + DEVELOPPE MILITAIRE)  [HALTÈRE]",5,2,"POUSSÉE",80],["SQUAT PISTOL",5,5,null,null]];
  var catalog=new Map();
  rows.forEach(function(r){
    var key=r[0], val=r.slice(1);
    // Le format de K86 est un vrai pourcentage (2,50 %), contrairement aux
    // valeurs usuelles 2,5 et 5 affichées avec un suffixe dans le modèle.
    if(key==='ROWING MACHINE GYM80 55° (GD)'&&val[0]===.025)val[0]=2.5;
    if(typeof val[0]==='string'&&/^\d+(?:[.,]\d+)?\s*%$/.test(val[0].trim()))val[0]=Number(val[0].replace('%','').trim().replace(',','.'));
    if(!catalog.has(key))catalog.set(key,val);
    else if(JSON.stringify(catalog.get(key))!==JSON.stringify(val))catalog.set(key,null);
  });
  function number(v){if(v==null||!/^\d+(?:[.,]\d+)?$/.test(String(v).trim()))return null;var n=Number(String(v).replace(',','.'));return Number.isFinite(n)?n:null;}
  function range(v){var m=String(v??'').replace(/[–—−]/g,'-').trim().match(/^(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)$/);if(!m)return null;var a=number(m[1]),b=number(m[2]);return a>0&&b>=a?[a,b]:null;}
  function rule(ex){
    var r=ex?.progression;
    if(!r||typeof r!=='object'){
      var c=catalog.get(String(ex?.nom||'').trim());if(!c)return null;
      r={pct:typeof c[0]==='number'?c[0]:null,step:c[1],family:c[2],threshold:c[3]};
    }
    var pct=number(r.pct),step=number(r.step),threshold=number(r.threshold);
    return {pct:pct>=1&&pct<=15?pct:null,step:step>0?step:null,family:typeof r.family==='string'&&r.family.trim()?r.family.trim():null,threshold:threshold>0?threshold:null};
  }
  function round(x,step){return Math.round(x/step)*step;}
  function fixed(x){return Math.round(x*100)/100;}
  /* Élastiques : la case charge contient « élastique.cran » (2.3 = E2, cran 3). 5 élastiques, 4 crans. */
  var el={
    est:function(n){return /[ée]lasti/i.test(String(n||''));},
    aide:function(n){return /assist[ée]|d[ée]lest/i.test(String(n||''));},
    // Case charge = « couleur.cran » (7.2 = noir, cran 2). L'ordre des couleurs est celui classé par le client.
    liste:function(){return window.NK_ELASTIQUES_LISTE?.()||[];},
    lire:function(v){var m=String(v??'').trim().match(/^(1[0-6]|[1-9])[.,]([1-4])$/);return m?{e:+m[1],c:+m[2]}:null;},
    code:function(e,c){return Number(e+'.'+c);},
    couleur:function(e){return window.NK_ELASTIQUES?.couleur(e)?.[1]||'Élastique';},
    nom:function(v){var x=el.lire(v);return x?el.couleur(x.e)+' · cran '+x.c:'';},
    options:function(){var t=[];el.liste().forEach(function(e){for(var c=1;c<=4;c++)t.push([String(el.code(e,c)),el.couleur(e)+' · cran '+c]);});return t;},
    fourchette:function(n){return /latéral|lateral|rotation|posterieur|postérieur|frontal/i.test(String(n||''))?'15-25':'10-20';},
    cible:function(n,target){return range(target)?String(target):el.fourchette(n);}
  };
  function conseilElastique(ex,q,kg,target){
    var name=String(ex?.nom||''),x=el.lire(kg),r=range(el.cible(name,target));
    if(!x||q==null||q>200||!Number.isInteger(q)||!r)return null;
    var dir=q<r[0]?'down':q>=r[1]?'up':'reps',liste=el.liste(),i=liste.indexOf(x.e),c=x.c,aide=el.aide(name),fin=null;
    if(i<0)return null;
    // Anti va-et-vient : un nouvel élastique raté une fois n'est retenté qu'après 5 répétitions de plus sur l'ancien.
    var palier=r[1]+5;
    if(!aide&&dir==='up'&&c===4&&i<liste.length-1&&q<palier){
      var suivant=liste[i+1];
      var rate=(window.NK_ELASTIQUES_HISTORIQUE?.(ex)||[]).some(function(s){var y=el.lire(s[1]),n=number(s[0]);return y&&y.e===suivant&&y.c===1&&n!=null&&n<r[0];});
      if(rate)return {dir:'reps',kg:el.code(x.e,c),pct:null,step:null,texte:'→ Reste sur '+el.nom(kg)+' et monte jusqu’à '+palier+' répétitions avant de retenter '+el.couleur(suivant)};
    }
    if(!aide&&dir==='down'&&c===1&&i>0){
      var avant=liste[i-1];
      return {dir:dir,kg:el.code(avant,4),pct:null,step:null,texte:'↓ Reviens à '+el.couleur(avant)+' · cran 4 et monte jusqu’à '+palier+' répétitions avant de retenter '+el.couleur(x.e)};
    }
    if(dir!=='reps'){
      // Plus dur : plus de tension ; si l'élastique aide, moins d'aide.
      var cran=(dir==='up')!==aide?1:-1;
      if(cran===1){if(c<4)c++;else if(i<liste.length-1){i++;c=1;}else fin=dir;}
      else{if(c>1)c--;else if(i>0){i--;c=3;}else fin=dir;}
    }
    var texte;
    if(dir==='reps')texte='→ Prochaine fois : même réglage ('+el.nom(kg)+'), vise 1 répétition de plus';
    else if(fin==='up')texte=aide?'↑ Prochaine fois : essaie sans élastique':'↑ Réglage maximal : descends en 3 secondes, marque une pause, puis passe sur une jambe ou un bras';
    else if(fin==='down')texte='↓ Demande une version plus facile à ton coach';
    else texte=(dir==='up'?'↑ Prochaine fois : ':'↓ Prochaine fois : ')+el.couleur(liste[i])+' · cran '+c+(aide?(dir==='up'?' (moins d’aide)':' (plus d’aide)'):'');
    return {dir:dir,kg:fin?null:el.code(liste[i],c),pct:null,step:null,texte:texte};
  }
  function advice(ex,reps,kg,target){
    var q=number(reps),k=number(kg),r=range(target),c=rule(ex);
    var name=String(ex?.nom||'');
    if(el.est(name))return conseilElastique(ex,q,kg,target);
    // La charge d'assistance ne varie pas dans le même sens que la résistance.
    if(el.aide(name))return null;
    if(q==null||q>200||!Number.isInteger(q)||!r||k==null||k<=0)return null;
    var dir=q<r[0]?'down':q>=r[1]?'up':'reps', next=null;
    if(c&&c.pct>0&&c.step>0){
      next=dir==='down'?Math.max(0,Math.min(k-c.step,round(k*.95,c.step))):dir==='up'?Math.max(k+c.step,round(k*(1+c.pct/100),c.step)):k;
      // Pour les charges non alignées, ne pas annoncer un palier matériel inventé.
      var barre=/\[BL\]/i.test(name), minimum=barre?20:0;
      if(next<=0||next<minimum||k<minimum||Math.abs(k/c.step-Math.round(k/c.step))>1e-7)next=null;
    }
    return {dir:dir,kg:next==null?null:fixed(next),pct:dir==='down'?5:c?.pct??null,step:c?.step??null};
  }
  // AP du carnet : maximum des six premières séries, seuil O, famille N et palier L.
  function warmupState(ex, performedOnly){
    var c=rule(ex);if(!c||!c.family||!(c.threshold>0)||!(c.step>0))return null;
    var series=(ex.series||[]).slice(0,6);if(!series.some(s=>range(s.cible)))return null;
    if(performedOnly)series=series.filter(s=>Number.isInteger(number(s.reps))&&number(s.reps)>0);
    var k=Math.max(0,...series.map(s=>number(s.kg)||0));
    var base={family:c.family,kg:k,threshold:c.threshold,step:c.step};
    if(k<=0)return {...base,status:'missing'};
    if(k<c.threshold)return {...base,status:'below'};
    var sets=[[.5,'6'],[.7,'3–5'],[.9,'1–2']].map(([p,reps])=>({kg:fixed(round(k*p,c.step)),reps:reps,pct:p*100}));
    if(sets.some(s=>s.kg<=0||s.kg>=k)||sets.some((s,i)=>i>0&&s.kg<=sets[i-1].kg))return {...base,status:'incompatible'};
    return {...base,status:'ready',sets:sets};
  }
  function warmup(exos,index){
    var c=warmupState(exos[index]);if(!c||c.status!=='ready')return null;
    // Un exercice déjà réalisé de la même famille (même hors ordre) peut être pris
    // en compte ; une charge prévue mais non réalisée ne suffit pas.
    var previous=exos.find((ex,i)=>{if(i===index)return false;var p=warmupState(ex,true);return p&&p.status==='ready'&&p.family===c.family;});
    return {...c,previous:previous?.nom||null};
  }
  // Proposition de S-1 : ne jamais écraser une charge planifiée ou une série réalisée.
  function nextCharge(ex,serie,previousReps,previousKg){
    if(!serie||serie.reps!=null||String(serie.kg??'').trim()!=='')return null;
    var a=advice(ex,previousReps,previousKg,serie.cible);
    return a&&a.kg>0?a:null;
  }
  window.NK_TRAINING_PROGRESSION={elastique:el,range,rule,advice,warmup,warmupState,nextCharge};
})();


