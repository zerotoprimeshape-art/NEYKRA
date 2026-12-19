/* Suivi des tâches, achats et reports sur l’appareil du coach. */
(function (root) {
  'use strict';
  const CLE = 'nk_coach_rappels_v1';
  const paris = new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
  const familles = {retard:'En retard',jour:'Aujourd’hui',avenir:'À venir',libre:'Sans échéance',historique:'Historique'};
  const dateValide = date => typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;
  const aujourdhui = (maintenant=new Date()) => paris.format(maintenant);
  const vide = () => ({taches:{},rappels:{}});
  const etatInitial = () => ({statut:'a-faire',date:''});
  const modifier = (etat, source, id, operation, jour, date, attendu) => {
    const groupe = source==='taches' ? etat.taches : etat.rappels;
    const ligne = Object.hasOwn(groupe,id) ? groupe[id] : null;
    if (source==='taches' && !ligne) throw Error('Tâche introuvable.');
    const suivi = ligne?.suivi || etatInitial();
    if (attendu!==undefined && JSON.stringify(suivi)!==attendu) throw Error('Cette action a changé. Actualise la liste.');
    let suivant;
    if (operation==='annuler') {
      if (!suivi.avant) throw Error('Aucune action à annuler.');
      suivant=suivi.avant;
    } else {
      if (suivi.statut==='fait') throw Error('Cette action est déjà faite.');
      const avant={statut:suivi.statut,date:suivi.date};
      if (operation==='fait') suivant={statut:'fait',date:jour,avant};
      else if (operation==='reporter' && dateValide(date) && date>jour) suivant={statut:'reporte',date,avant};
      else throw Error('Choisis une date de report après aujourd’hui.');
    }
    groupe[id]={...(ligne||{}),suivi:suivant};
    return suivant;
  };

  function projeter(ligne, suivi, jour, envoyee) {
    suivi=suivi||etatInitial();
    const echeance=suivi.statut==='reporte'?suivi.date:ligne.echeance||'';
    const termine=!!envoyee||suivi.statut==='fait';
    const groupe=termine?'historique':!echeance?'libre':echeance<jour?'retard':echeance===jour?'jour':'avenir';
    const statut=envoyee?'Envoyé':termine?(ligne.achat?'Acheté':'Fait'):suivi.statut==='reporte'&&groupe==='avenir'?'Reporté':ligne.achat?'À acheter':ligne.source==='messages'?'À envoyer':'À faire';
    return {...ligne,echeance,groupe,statut,suivi,envoyee,faitLe:envoyee||(termine?suivi.date:''),annulable:!envoyee&&!!suivi.avant};
  }
  function lister(etat, rappels, envois, jour=aujourdhui()) {
    const lignes=rappels.map(l=>projeter(l,etat.rappels[l.id]?.suivi,jour,Object.hasOwn(envois,l.id)?envois[l.id]:''));
    Object.entries(etat.taches).forEach(([id,t])=>{
      lignes.push(projeter({id,source:'taches',action:t.titre,nom:'Coach',achat:t.type==='achat',echeance:t.echeance,reception:t.cree},t.suivi,jour));
    });
    return lignes.sort((a,b)=>(a.echeance||'9999').localeCompare(b.echeance||'9999')||a.action.localeCompare(b.action,'fr')||a.id.localeCompare(b.id));
  }
  function ouvrir(stockage, verrou) {
    const lire=()=>{
      const v=JSON.parse(stockage.getItem(CLE)||'null');
      if (v===null) return vide();
      if (typeof v!=='object' || !v.taches || !v.rappels || Array.isArray(v.taches) || Array.isArray(v.rappels)) throw Error('Les rappels enregistrés sont illisibles.');
      return v;
    };
    function ecrire(operation) {
      const executer=async()=>{
        const etat=lire(), resultat=operation(etat);
        await stockage.setItem(CLE,JSON.stringify(etat));
        return resultat;
      };
      return verrou ? verrou.request(CLE,executer) : Promise.resolve().then(executer);
    }
    function creer(id,titre,type,date,jour=aujourdhui()) {
      return ecrire(etat=>{
        titre=String(titre||'').trim();
        if (!titre||titre.length>120||!['tache','achat'].includes(type)||(date&&!dateValide(date))) throw Error('Vérifie l’intitulé et la date.');
        if (Object.hasOwn(etat.taches,id)) return;
        etat.taches[id]={titre,type,echeance:date||'',cree:jour,suivi:etatInitial()};
      });
    }
    return {lire,creer,modifier:(source,id,operation,jour,date,attendu)=>ecrire(etat=>modifier(etat,source,id,operation,jour,date,attendu))};
  }
  root.NK_COACH_RAPPELS={CLE,familles,dateValide,aujourdhui,modifier,lister,ouvrir,vide};
})(typeof window==='undefined'?globalThis:window);
