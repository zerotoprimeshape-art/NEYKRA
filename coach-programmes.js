(function (root) {
  'use strict';
  function lignes(programme) {
    const resultat=new Map();
    for (const s of programme?.seances||[]) {
      const prefixe='Séance '+(s.i+1);
      resultat.set(s.i+':titre',{label:prefixe,valeur:s.titre});
      for (const x of s.exercices) {
        const serie=x.series.map((p,i)=>[
          'S'+(i+1),p.reps?p.reps+' rép.':'',p.rir?'RIR '+p.rir:'',p.repos?'repos '+p.repos:''
        ].filter(Boolean).join(' · ')).join('\n');
        const valeur=[x.nom,x.variante,serie,x.consignes].filter(Boolean).join('\n');
        resultat.set(s.i+':'+x.e,{label:prefixe+' · exercice '+(x.e+1),valeur});
      }
    }
    return resultat;
  }

  function differences(avant,apres) {
    const a=lignes(avant),b=lignes(apres);
    return [...new Set([...a.keys(),...b.keys()])].flatMap(k=>{
      const x=a.get(k),y=b.get(k);
      return x?.valeur===y?.valeur?[]:[{label:y?.label||x.label,avant:x?.valeur,apres:y?.valeur}];
    });
  }

  function tableau(avant,apres,esc) {
    const changements=differences(avant,apres);
    if (!changements.length) return '<p class="lib">Aucun élément du programme modifié.</p>';
    return '<div class="nk-prg-diff"><table aria-label="Éléments modifiés"><thead><tr><th>Élément</th>'+
      (avant?'<th>Avant</th>':'')+'<th>'+ (avant?'Après':'Programme initial')+'</th></tr></thead><tbody>'+
      changements.map(r=>'<tr><th scope="row">'+esc(r.label)+'</th>'+
        (avant?'<td>'+esc(r.avant??'—')+'</td>':'')+'<td>'+esc(r.apres??'—')+'</td></tr>').join('')+'</tbody></table></div>';
  }

  function texteSource(s) {
    return [s.libelle,s.date,(s.exercices||[]).join(', ')].filter(Boolean).join(' · ');
  }
  function lier(bloc, client, api, esc, ui, ouvrirBilan) {
    const zone=bloc.querySelector('[data-programme-zone]');
    const demander=(op,data={})=>api({a:'coach_programmes',op,ref:client.ref,presentiel:!client.enLigne,...data});
    const vivant=()=>bloc.isConnected;
    const titre=e=>(e.type==='decision'?'Décision · V':'Version ')+e.version+' · '+e.application;
    let charge=false, sequence=0;
    function afficher() {
      if (!vivant()) return;
      const r=ui.reponse;
      if (!r) {
        zone.innerHTML='<p class="lib" role="status">'+esc(ui.message||'Chargement du programme…')+'</p>'+
          (ui.message?'<button type="button" class="s" data-prg-retry>Réessayer</button>':'');
        const retry=zone.querySelector('[data-prg-retry]');
        if(retry)retry.onclick=charger;
        return;
      }
      const entree=ui.detail?.entree, draft=ui.draft;
      const sourceEntree=entree?.source;
      const apercuOuvert=zone.querySelector('[data-prg-apercu]')?.open;
      const peutOuvrir=sourceEntree?.type==='bilan'&&r.sources.some(x=>x.id===sourceEntree.id);
      const historique=r.historique.map(e=>'<option value="'+esc(e.id)+'"'+(ui.selection===e.id?' selected':'')+'>'+esc(titre(e))+'</option>').join('');
      zone.innerHTML='<div class="nk-prg-barre"><button type="button" class="s" data-prg-actualiser'+(ui.ecriture||ui.lecture?' disabled':'')+'>Actualiser depuis Sheets</button>'+
        (r.courant?'<button type="button" class="s" data-prg-nouvelle'+(ui.ecriture||ui.lecture?' disabled':'')+'> '+
          (ui.ouvert?'Fermer le formulaire':'Consigner une mise à jour')+'</button>':'')+'</div>'+
        (historique?'<label>Historique <select data-prg-historique><option value="">Choisir une entrée</option>'+historique+'</select></label>':
          '<p class="lib">Aucune version enregistrée.</p>')+
        (entree?'<article><h3>'+esc(titre(entree))+'</h3><p class="lib">Date d’application · '+esc(entree.application)+'</p>'+
          '<p class="nk-prg-motif">'+esc(entree.motif)+'</p>'+
          (sourceEntree?'<p class="lib">Source · '+esc(texteSource(sourceEntree))+'</p>'+
            (peutOuvrir?'<button type="button" class="s" data-prg-voir-bilan>Voir le bilan</button>':''):'')+
          '<details class="nk-prg-detail"><summary>Éléments modifiés</summary>'+tableau(ui.detail.avant,entree.programme,esc)+'</details>'+
          '<details class="nk-prg-detail"><summary>Programme complet</summary>'+tableau(null,entree.programme,esc)+'</details></article>':'')+
        (ui.ouvert&&r.courant?'<form data-prg-form><h3>'+esc(r.avant?'Consigner une décision':'Enregistrer la version initiale')+'</h3>'+
          '<p class="lib">Programme d’entraînement lu dans Sheets. La date indique quand il a été appliqué.</p>'+
          '<div class="nk-prg-champs"><label>Date d’application<input type="date" name="application" required max="'+esc(r.aujourd)+
          '" min="'+esc(r.historique[0]?.application||'')+'" value="'+esc(draft.application)+'"></label>'+
          '<label>Bilan ou alerte<select name="source"><option value="">Sans lien</option>'+r.sources.map(x=>
          '<option value="'+esc(x.id)+'"'+(draft.source===x.id?' selected':'')+'>'+esc(texteSource(x))+'</option>').join('')+'</select></label></div>'+
          '<label>Motif de la décision<textarea name="motif" maxlength="1000" rows="2" required>'+esc(draft.motif)+'</textarea></label>'+
          '<details data-prg-apercu'+(apercuOuvert?' open':'')+'><summary>Vérifier les éléments modifiés</summary>'+tableau(r.avant,r.courant,esc)+'</details>'+
          '<button type="submit" class="p" '+(ui.ecriture||ui.lecture?'disabled':'')+'>'+
          (differences(r.avant,r.courant).length?'Enregistrer la version':'Enregistrer la décision')+'</button></form>':'')+
        (!r.courant?'<p class="lib">Programme actuel indisponible. Les entrées archivées restent consultables.</p>':'')+
        '<p class="lib" role="status" data-prg-message>'+esc(ui.message||'')+'</p>';

      zone.querySelector('[data-prg-actualiser]').onclick=charger;
      const nouvelle=zone.querySelector('[data-prg-nouvelle]');
      if(nouvelle)nouvelle.onclick=()=>{ui.ouvert=!ui.ouvert;ui.message='';afficher();};
      const h=zone.querySelector('[data-prg-historique]');
      if(h)h.onchange=()=>detail(h.value);
      const voir=zone.querySelector('[data-prg-voir-bilan]');
      if(voir)voir.onclick=()=>ouvrirBilan(sourceEntree);
      const form=zone.querySelector('form');
      if(!form)return;
      form.oninput=()=>{ui.draft={application:form.application.value,motif:form.motif.value,source:form.source.value};};
      form.onsubmit=async ev=>{
        ev.preventDefault();
        if(ui.ecriture||ui.lecture)return;
        form.oninput();
        const data={...ui.draft,revision:r.revision,empreinte:r.empreinte};
        const contenu=JSON.stringify(data);
        if(ui.demande?.contenu!==contenu)ui.demande={contenu,id:crypto.randomUUID()};
        ui.ecriture=true;ui.message='Enregistrement…';afficher();
        try {
          const resultat=await demander('enregistrer',{...data,demande:ui.demande.id});
          ui.ouvert=false;ui.draft=null;ui.demande=null;
          ui.message=resultat.entree.type==='decision'?'Décision enregistrée.':'Version enregistrée.';
          ui.selection=resultat.entree.id;
          if(vivant())await charger(true);
        } catch(e) {
          ui.message=e?.err==='CONFLIT'?'Le programme ou le journal a changé. Actualise puis vérifie la mise à jour.':
            e?.err==='SOURCE'?'Le bilan ou l’alerte a changé. Actualise la liste.':
            e?.err==='DATE'?'La date précède la dernière entrée.':'Enregistrement indisponible. Réessaie.';
        } finally {ui.ecriture=false;afficher();}
      };
    }

    async function detail(id) {
      const n=++sequence;
      ui.selection=id;
      ui.detail=null;
      afficher();
      if(!id)return;
      try {
        const r=await demander('detail',{id});
        if(n===sequence&&vivant()){ui.detail=r;afficher();}
      } catch(_) {
        if(n===sequence&&vivant()){ui.message='Version indisponible.';afficher();}
      }
    }

    async function charger(garderMessage=false) {
      if(charge)return;
      charge=true;ui.lecture=true;
      if(garderMessage!==true)ui.message='';
      afficher();
      try {
        const r=await demander('lire');
        if(!vivant())return;
        ui.reponse=r;
        ui.draft ||= {application:r.aujourd,motif:'',source:''};
        if(ui.sourceDemandee){
          const source=r.sources.find(s=>s.id===ui.sourceDemandee);
          ui.draft.source=source?.id||'';
          if(!source)ui.message='Cette source est indisponible. Choisis un lien dans la liste.';
          ui.sourceDemandee='';
        }
        if(!r.sources.some(s=>s.id===ui.draft.source))ui.draft.source='';
        const selection=ui.selection||r.historique[0]?.id;
        if(selection)await detail(selection); else afficher();
      } catch(_) {
        if(vivant()){ui.message='Historique indisponible. Réessaie.';afficher();}
      } finally {charge=false;ui.lecture=false;afficher();}
    }

    function ouvrir(){if(bloc.open&&!ui.reponse)charger();else if(bloc.open)afficher();}
    bloc.addEventListener('toggle',ouvrir);
    if(bloc.open&&ui.sourceDemandee)charger();
    else ouvrir();
  }

  root.NK_PROGRAMMES={lier,differences};
})(typeof window==='object'?window:globalThis);
