(function (root) {
  'use strict';
  const groupes = [['a-recevoir','À recevoir'],['a-faire','Reçus'],['en-cours','Brouillons'],['termine','Traités']];
  const presentation = {'a-recevoir':'À recevoir','a-faire':'Reçu','en-cours':'Brouillon','termine':'Traité'};
  const cle = (ref,semaine) => JSON.stringify([ref,semaine]);
  const dateParis = new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'});
  function date(valeur) {
    if (typeof valeur!=='string') return '';
    const simple=/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}:\d{2}):\d{2})?$/.exec(valeur);
    if (simple) return simple[3]+'/'+simple[2]+'/'+simple[1]+(simple[4]?' à '+simple[4]:'');
    if (/^\d{4}-\d{2}-\d{2}T/.test(valeur) && Number.isFinite(Date.parse(valeur))) return dateParis.format(new Date(valeur));
    return '';
  }
  function uniques(lignes) {
    const groupe=new Map();
    const rang={'a-faire':0,'en-cours':1,termine:2};
    for (const b of lignes || []) {
      if (!Number.isInteger(b?.semaine)||b.semaine<1||b.semaine>26||!Object.hasOwn(rang,b.statut)) continue;
      const precedent=groupe.get(b.semaine);
      if (!precedent || (String(b.version)>String(precedent.version)) ||
          (b.version===precedent.version && rang[b.statut]>rang[precedent.statut])) groupe.set(b.semaine,b);
    }
    return [...groupe.values()].sort((a,b)=>b.semaine-a.semaine);
  }
  function synthese(reponses) {
    return (reponses || []).filter(r=>r && String(r.valeur??'').trim()).map(r=>({
      question:String(r.question||''),valeur:String(r.valeur)
    }));
  }

  function lier(zone,clients,api,esc,ouverture,confirme,brouillons=new Map(),ouvrirProgramme) {
    if (!clients) { zone.textContent='Chargement des clients…'; return; }
    if (!clients.length) { zone.textContent='Aucun client.'; return; }
    const clientsTries = clients.slice().sort((a,b)=>a.nom.localeCompare(b.nom,'fr'));
    const resultats = new Map(), contenus = new Map(), ouverts = new Set();
    let filtre=clientsTries.some(c=>c.ref===ouverture?.ref)?ouverture.ref:'', lecture=false, economie=false;
    if (filtre && ouverture.semaine != null) ouverts.add(cle(filtre,ouverture.semaine));
    const lien = url => /^https:\/\/docs\.google\.com\/spreadsheets\/d\/[\w-]+\//.test(url||'')
      ? '<a class="s ad-lien" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Ouvrir le Google Sheet</a>' : '';
    function zoneReponses(contenu, cible) {
      if (!cible.isConnected) return;
      if (contenu?.etat==='erreur') {
        cible.innerHTML='<p class="lib" role="status">'+esc(contenu.message)+'</p><button class="s" type="button" data-reessayer-detail>Réessayer les réponses</button>';
        return;
      }
      if (!contenu?.bilan) { cible.textContent='Chargement des réponses…'; return; }
      const reponses=synthese(contenu.bilan.reponses);
      cible.innerHTML = reponses.length?'<p class="lib">'+reponses.length+' réponse(s) renseignée(s).</p>'+
        '<details class="nk-bilan-synthese"><summary>Synthèse factuelle · réponses renseignées</summary><dl>'+
        reponses.map(r=>'<dt>'+esc(r.question)+'</dt><dd>'+esc(r.valeur)+'</dd>').join('')+'</dl></details>'+
        '<details class="nk-bilan-synthese"><summary>Toutes les réponses</summary><dl>'+
        contenu.bilan.reponses.map(r=>'<dt>'+esc(r.question)+'</dt><dd>'+esc(String(r.valeur??'').trim()||'—')+'</dd>').join('')+'</dl></details>'
        : '<p class="lib">Aucune réponse renseignée pour ce bilan.</p>';
    }
    function afficher() {
      if (!zone.isConnected) return;
      const selection = filtre ? clientsTries.filter(c=>c.ref===filtre) : clientsTries;
      const incomplets=selection.filter(c=>resultats.get(c.ref)?.erreur);
      const bilans = selection.flatMap(c=>{
        const resultat=resultats.get(c.ref);
        const confirmes=uniques(resultat?.bilans);
        const attendus=[...new Set(resultat?.attendus||[])].filter(s=>Number.isInteger(s)&&s>=1&&s<=26&&!confirmes.some(b=>b.semaine===s));
        return [...confirmes,...attendus.map(semaine=>({semaine,statut:'a-recevoir'}))].map(b=>({...b,client:c,compatible:resultat?.suiviBilans===2}));
      });
      const ordre=groupes.flatMap(([statut])=>bilans.filter(b=>b.statut===statut));
      zone.innerHTML='<div class="ad-actions nk-bilan-filtres"><label>Client <select data-client><option value="">Tous les clients</option>'+
        clientsTries.map(c=>'<option value="'+esc(c.ref)+'"'+(filtre===c.ref?' selected':'')+'>'+esc(c.nom)+'</option>').join('')+
        '</select></label><button class="s" type="button" data-actualiser'+(lecture||economie?' disabled':'')+'>Actualiser</button></div>'+
        (lecture?'<p role="status" class="lib">Chargement des bilans…</p>':'')+
        (incomplets.length?'<p role="status" class="lib">Suivi indisponible pour '+incomplets.length+' client(s). Les anciens résultats restent affichés quand disponibles.</p>':'')+
        groupes.map(([statut,titre])=>{
          const liste=ordre.filter(b=>b.statut===statut);
          if (!liste.length) return '';
          return '<section class="nk-bilan-groupe"><h2>'+titre+' ('+liste.length+')</h2>'+
            (liste.map(b=>{
              const id=cle(b.client.ref,b.semaine);
              const draft=brouillons.get(id);
              const courant=draft?.version===b.version?draft:null;
              const attente=b.statut==='a-recevoir', publie=!!b.valideLe;
              const recu=date(b.envoyeLe||b.version);
              return '<details class="card nk-bilan-fiche" data-index-bilan="'+ordre.indexOf(b)+'"'+(ouverts.has(id)?' open':'')+'><summary><strong>'+esc(b.client.nom)+'</strong> · Semaine '+esc(b.semaine)+
                ' <span class="nk-bilan-pill">'+esc(presentation[b.statut])+'</span><small>'+esc(attente?'En attente de soumission':recu?'Reçu le '+recu:'Date d’envoi indisponible')+'</small></summary>'+
                (attente?'<p class="lib">Le client peut encore compléter son bilan.</p>':
                '<div class="nk-bilan-reponses" data-reponses></div>'+
                '<form data-bilan><label>Statut<select name="statut"'+(publie?' disabled':'')+'>'+groupes.slice(1).map(([id])=>
                  '<option value="'+id+'"'+((courant?.statut??b.statut)===id?' selected':'')+'>'+presentation[id]+'</option>').join('')+
                '</select></label><label>Note privée · décisions du coach<textarea name="note" rows="3" maxlength="1500"'+(publie?' readonly':'')+'>'+esc(courant?.note??b.note)+'</textarea></label>'+
                (b.compatible?'<label>Retour au client<textarea name="retour" aria-label="Retour au client" rows="4" maxlength="1500"'+(publie?' readonly':'')+'>'+esc(courant?.retour??b.retour)+'</textarea></label>':'')+
                '<div class="ad-actions">'+(!publie?'<button class="s" type="submit">Enregistrer</button>'+
                  (b.compatible?'<button class="p" type="button" data-previsualiser>Relire et valider le retour</button>':''):'')+lien(b.url)+
                  (ouvrirProgramme&&b.version?'<button class="s" type="button" data-bilan-decision>Consigner une décision</button>':'')+
                '</div><p role="status" class="lib">'+esc(courant?.message||(publie?'Retour publié '+date(b.valideLe):''))+'</p>'+
                (draft&&!courant?'<p class="lib">Un brouillon concerne une version précédente. Relis-le avant de le reprendre.</p><details><summary>Voir l’ancien brouillon</summary><p class="nk-bilan-texte">'+esc(draft.note)+'\n'+esc(draft.retour)+'</p></details>':'')+
                '</form>')+'</details>';
            }).join('')||'<p class="lib">Aucun bilan.</p>')+'</section>';
        }).join('')+
        (!lecture&&!ordre.length?'<p class="lib">Aucun bilan pour cette sélection.</p>':'')+
        (!lecture&&incomplets.length?'<details class="card"><summary>Classeurs des suivis indisponibles</summary>'+
          incomplets.map(c=>'<p><strong>'+esc(c.nom)+'</strong> '+lien(resultats.get(c.ref)?.classeur)+'</p>').join('')+'</details>':'');
      zone.querySelector('[data-client]').onchange=ev=>{filtre=ev.target.value;afficher();};
      zone.querySelector('[data-actualiser]').onclick=charger;
      zone.querySelectorAll('[data-index-bilan]').forEach(details=>{
        const b=ordre[Number(details.dataset.indexBilan)], id=cle(b.client.ref,b.semaine);
        const form=details.querySelector('form');
        const cible=details.querySelector('[data-reponses]');
        const decision=details.querySelector('[data-bilan-decision]');
        if(decision)decision.onclick=()=>ouvrirProgramme(b.client.ref,'bilan:'+b.semaine+':'+b.version);
        async function chargerDetail(force=false) {
          if (!cible || !details.open || !cible.isConnected) return;
          if (!b.compatible) { cible.textContent='Les réponses sont disponibles dans le classeur.'; return; }
          const detailCle=JSON.stringify([id,b.version]);
          const existant=contenus.get(detailCle);
          if (!existant||force) {
            const demande=api({a:'coach_bilans',op:'detail',ref:b.client.ref,semaine:b.semaine,version:b.version})
              .then(r=>{
                if (r.bilan?.version!==b.version || !Array.isArray(r.bilan.reponses)) throw Error();
                return {bilan:r.bilan};
              }).catch(e=>({etat:'erreur',message:e?.err==='CONFLIT'?'Ce bilan a changé. Actualise la liste.':'Les réponses sont indisponibles.'}));
            contenus.set(detailCle,demande);
          }
          zoneReponses(await contenus.get(detailCle),cible);
          const reessayer=cible.querySelector('[data-reessayer-detail]');
          if (reessayer) reessayer.onclick=()=>chargerDetail(true);
        }
        details.ontoggle=()=>{
          if (!details.isConnected) return;
          if (details.open) { ouverts.add(id); chargerDetail(); }
          else ouverts.delete(id);
        };
        chargerDetail();
        if (!form||b.valideLe) return;
        const status=form.querySelector('[role=status]');
        const controls=[...form.querySelectorAll('button,textarea,select')];
        function garder() {
          const draft={version:b.version,statut:form.elements.statut.value,note:form.elements.note.value,retour:form.elements.retour?.value||''};
          brouillons.set(id,draft);
          return draft;
        }
        async function enregistrer(publier,draft) {
          if(economie||!form.isConnected)return;
          controls.forEach(c=>c.disabled=true);
          zone.querySelector('[data-actualiser]').disabled=true;
          economie=true;
          status.textContent=publier?'Publication du retour…':'Enregistrement…';
          try {
            const statut=publier?'termine':draft.statut==='a-faire'&&draft.retour.trim()?'en-cours':draft.statut;
            const result=await api({a:'coach_bilans',op:publier?'valider':'enregistrer',ref:b.client.ref,
              semaine:b.semaine,version:b.version,revision:b.revision,statut,note:draft.note,
              ...(b.compatible?{retour:draft.retour}:{})});
            if (result.bilan?.semaine!==b.semaine || result.bilan.statut!==statut || (publier&&!result.bilan.valideLe)) throw Error();
            const data=resultats.get(b.client.ref);
            data.bilans=data.bilans.map(x=>x.semaine===b.semaine?result.bilan:x);
            brouillons.delete(id);
            confirme?.(b.client,result.bilan);
            afficher();
          } catch(e) {
            status.textContent=e?.err==='CONFLIT'||e?.err==='DEJA_VALIDE'?'Ce bilan a changé. Actualise avant de réessayer.'
              : e?.err==='TEXTE_LONG'?'Réduis la note ou le retour avant de réessayer.':'Enregistrement impossible. Ta saisie est toujours affichée.';
          } finally {
            economie=false;
            const actualiser=zone.querySelector('[data-actualiser]');
            if(actualiser)actualiser.disabled=lecture;
            controls.forEach(c=>c.disabled=false);
          }
        }
        form.oninput=garder;
        form.onsubmit=ev=>{ev.preventDefault();enregistrer(false,garder());};
        const apercu=form.querySelector('[data-previsualiser]');
        if (apercu) apercu.onclick=()=>{
          const draft=garder();
          if (!draft.retour.trim()) { status.textContent='Rédige un retour avant de le valider.'; return; }
          const dialogue=document.createElement('dialog');
          dialogue.className='ad-dialogue';
          dialogue.setAttribute('aria-label','Valider le retour au client');
          dialogue.innerHTML='<h2>Publier le retour</h2><p>'+esc(b.client.nom)+' · Semaine '+esc(b.semaine)+'</p>'+
            '<p class="nk-bilan-texte">'+esc(draft.retour.trim())+'</p><p class="lib">Ce texte sera visible dans le bilan du client.</p>'+
            '<div class="ad-actions"><button class="s" type="button" data-annuler>Revenir au brouillon</button><button class="p" type="button" data-publier>Confirmer la publication</button></div>';
          zone.append(dialogue);
          dialogue.querySelector('[data-annuler]').onclick=()=>dialogue.close();
          dialogue.querySelector('[data-publier]').onclick=()=>{dialogue.close();enregistrer(true,draft);};
          dialogue.addEventListener('close',()=>dialogue.remove(),{once:true});
          dialogue.showModal();
        };
      });
    }
    async function charger() {
      if(lecture||economie)return;
      lecture=true;
      afficher();
      let index=0;
      async function suivant() {
        while(index<clientsTries.length&&zone.isConnected){
          const c=clientsTries[index++];
          try {
            const r=await api({a:'coach_bilans',op:'lire',ref:c.ref});
            if (!Array.isArray(r.bilans)) throw Error();
            resultats.set(c.ref,r);
          } catch (_) {
            const precedent=resultats.get(c.ref);
            if (precedent?.bilans) { resultats.set(c.ref,{...precedent,erreur:true}); continue; }
            try {
              const acces=await api({a:'coach_admin_acces',op:'lire',ref:c.ref});
              resultats.set(c.ref,{classeur:acces.classeur,erreur:true});
            } catch (_) {resultats.set(c.ref,{erreur:true});}
          }
        }
      }
      await Promise.all(Array.from({length:Math.min(3,clientsTries.length)},suivant));
      lecture=false;
      afficher();
    }
    charger();
  }
  root.NK_BILANS_COACH={lier,uniques,date,synthese};
})(typeof window==='undefined'?globalThis:window);
