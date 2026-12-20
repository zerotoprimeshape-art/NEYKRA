/* Lot 19 — réutilise la question de bilan prévue dans le modèle Google Sheets. */
(function(root){
  'use strict';
  const options=['Vacances','Déplacement professionnel','Horaires inhabituels','Événement familial','Maladie en cours','Salle de sport indisponible','Autre','Aucun événement particulier'];
  const aucun=options[7], prefix='Événements : ', precision='Précision : ';
  const normaliser=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function index(questions){
    return questions.findIndex((q,i)=>i!==1&&i!==3&&/evenement/.test(normaliser(q))&&/semaine (prochaine|suivante)|semaine a venir/.test(normaliser(q)));
  }
  function lire(v){
    v=String(v??'');
    if(!v.startsWith(prefix))return {choix:[],detail:v};
    const m=v.match(/^Événements : ([^\n]*)\nPrécision : ([\s\S]*)$/);
    if(!m)return {choix:[],detail:v};
    const choix=m[1]?m[1].split(' ; '):[];
    if(choix.some(x=>!options.includes(x))||new Set(choix).size!==choix.length||(choix.includes(aucun)&&choix.length!==1))return {choix:[],detail:v};
    return {choix,detail:m[2]};
  }
  function ecrire(choix,detail){
    const c=options.filter(x=>choix.includes(x));
    if(c.includes(aucun)&&c.length>1)throw Error('Choix incompatibles');
    detail=String(detail??'');
    return c.length||detail.trim()?prefix+c.join(' ; ')+'\n'+precision+detail:'';
  }
  function limite(choix){return 2000-(prefix+choix.join(' ; ')+'\n'+precision).length;}
  function modifier(choix,valeur,coche){
    if(!options.includes(valeur))return choix.slice();
    if(!coche)return choix.filter(x=>x!==valeur);
    if(valeur===aucun)return [aucun];
    return options.filter(x=>x!==aucun&&(x===valeur||choix.includes(x)));
  }
  function rendu(q,i,valeur,disabled,esc){
    const data=lire(valeur), d=disabled?' disabled':'';
    return '<div class="card nk-bilan-evenements" role="group" aria-labelledby="bilan-question-'+i+'" data-evenements="'+i+'"><div class="nk-evenement-question" id="bilan-question-'+i+'">'+esc(q.split('\n')[0])+'</div>'+
      '<p class="notes">Plusieurs choix possibles. Ces informations sont transmises à ton coach dans ton bilan.</p>'+
      '<div class="nk-evenements-choix">'+options.map(x=>'<label class="nk-evenement"><input type="checkbox" data-evenement="'+esc(x)+'"'+(data.choix.includes(x)?' checked':'')+d+'><span>'+esc(x)+'</span></label>').join('')+'</div>'+
      '<label for="bilan-'+i+'" class="nk-evenement-detail">Précision (facultative)</label><textarea id="bilan-'+i+'" data-evenement-detail maxlength="'+limite(data.choix)+'" placeholder="Date, durée ou impact sur ton programme…"'+d+'>'+esc(data.detail)+'</textarea><p class="notes" data-evenement-erreur role="status"></p></div>';
  }
  root.NK_BILAN_EVENEMENTS=Object.freeze({options:Object.freeze(options),index,lire,ecrire,limite,modifier,rendu});
})(typeof window==='undefined'?globalThis:window);
